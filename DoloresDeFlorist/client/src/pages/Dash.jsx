import { useState, useEffect } from "react";
import CalendarAndStockModule from "../components/CalendarAndStockModule";
import OwnerInquiries from "../components/OwnerInquiries";
import { useStore } from "../store";

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export default function Dash({
  tab = "orders",
  onNavigate,
  theme = "light",
  onToggleTheme,
}) {
  const [activeTab, setActiveTab] = useState(tab || "orders");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [recentOrders, setRecentOrders] = useState([]);
  const { user, inquiries, logout } = useStore();
  const newInquiries = inquiries.filter((i) => i.status === "New").length;

  useEffect(() => {
    if (tab) setActiveTab(tab);
  }, [tab]);

  useEffect(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    fetch(`${API_BASE}/calendar/orders?date=${todayIso}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setRecentOrders(Array.isArray(data) ? data : []))
      .catch(() => setRecentOrders([]));
  }, [activeTab]);

  function selectTab(next) {
    setActiveTab(next);
    setSidebarOpen(false);
    if (onNavigate) {
      onNavigate(`/owner/${next}`);
    } else {
      window.location.hash = `#/owner/${next}`;
    }
  }

  function goStorefront() {
    setSidebarOpen(false);
    if (onNavigate) {
      onNavigate("/");
    } else {
      window.location.hash = "#/";
    }
  }

  if (!user || user.role !== "owner") {
    return (
      <div
        data-theme={theme}
        style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "var(--bg)", color: "var(--ink)" }}
      >
        <div style={{ maxWidth: 420, textAlign: "center", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 28 }}>
          <h1 className="ddf-serif" style={{ margin: "0 0 8px", fontSize: "1.7rem" }}>Owner access only</h1>
          <p style={{ color: "var(--muted)", margin: "0 0 18px" }}>
            Please sign in with the Login button on the storefront to open the dashboard.
          </p>
          <button
            type="button"
            onClick={goStorefront}
            style={{ border: "none", background: "var(--forest)", color: "#ffffff", padding: "11px 22px", borderRadius: 10, fontWeight: 700, cursor: "pointer" }}
          >
            Go to storefront
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ddf-owner-layout" data-theme={theme}>
      <style>{`
        .ddf-owner-layout {
          --dash-bg: #f6f5f0;
          --dash-surface: #ffffff;
          --dash-surface-alt: #efeee8;
          --dash-ink: #17231c;
          --dash-muted: #4a5a50;
          --dash-forest: #1b3b2b;
          --dash-forest-hover: #12281d;
          --dash-forest-tint: #e4efe8;
          --dash-on-forest: #ffffff;
          --dash-border: #d2dad0;
          display: flex;
          min-height: 100vh;
          background: var(--dash-bg);
          color: var(--dash-ink);
          font-family: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif;
        }
        .ddf-owner-layout[data-theme="dark"] {
          --dash-bg: #0f1612;
          --dash-surface: #17211b;
          --dash-surface-alt: #1f2c24;
          --dash-ink: #edf2ee;
          --dash-muted: #a3b3a9;
          --dash-forest: #2f6b4c;
          --dash-forest-hover: #24543b;
          --dash-forest-tint: #1e3629;
          --dash-on-forest: #ffffff;
          --dash-border: #2c3d32;
        }
        .ddf-owner-layout *,
        .ddf-owner-layout *::before,
        .ddf-owner-layout *::after {
          box-sizing: border-box;
        }

        /* Left Sidebar — High-Contrast Botanical Forest */
        .ddf-sidebar {
          width: 260px;
          background: #1b3b2b;
          color: #ffffff;
          padding: 24px 16px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          border-right: 1px solid #12281d;
          flex-shrink: 0;
        }
        .ddf-sb-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 10px 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.18);
          margin-bottom: 18px;
        }
        .ddf-sb-title {
          font-size: 1.05rem;
          font-weight: 700;
          color: #ffffff;
          letter-spacing: -0.01em;
        }
        .ddf-sb-role {
          font-size: 0.72rem;
          color: #d6e4dc;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-top: 2px;
        }
        .ddf-sb-nav {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .ddf-sb-btn {
          width: 100%;
          text-align: left;
          border: 1px solid transparent;
          background: transparent;
          color: #e6efe9;
          padding: 11px 14px;
          border-radius: 10px;
          font-size: 0.92rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.15s ease, color 0.15s ease;
        }
        .ddf-sb-btn:hover {
          background: rgba(255, 255, 255, 0.14);
          color: #ffffff;
        }
        .ddf-sb-btn.active {
          background: #ffffff;
          color: #17231c;
          border-color: #ffffff;
        }
        .ddf-sb-footer {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding-top: 14px;
          border-top: 1px solid rgba(255, 255, 255, 0.18);
        }

        /* Main Content Area */
        .ddf-owner-main {
          flex: 1;
          min-width: 0;
          background: var(--dash-bg);
          color: var(--dash-ink);
        }
        .ddf-orders-wrap {
          max-width: 1100px;
          margin: 0 auto;
          padding: 32px 24px;
        }
        .ddf-orders-header {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 24px;
        }
        .ddf-orders-title {
          margin: 0;
          font-size: 1.75rem;
          font-weight: 700;
          color: var(--dash-ink);
          letter-spacing: -0.02em;
        }
        .ddf-orders-sub {
          margin: 4px 0 0;
          font-size: 0.92rem;
          color: var(--dash-muted);
          font-weight: 500;
        }
        .ddf-btn-secondary {
          border: 1px solid var(--dash-border);
          background: var(--dash-surface);
          color: var(--dash-ink);
          padding: 10px 16px;
          border-radius: 10px;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.15s ease;
        }
        .ddf-btn-secondary:hover {
          background: var(--dash-surface-alt);
        }
        .ddf-order-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .ddf-order-card {
          background: var(--dash-surface);
          border: 1px solid var(--dash-border);
          border-radius: 14px;
          padding: 18px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }
        .ddf-order-customer {
          font-size: 1rem;
          font-weight: 700;
          color: var(--dash-ink);
          margin: 0 0 4px;
        }
        .ddf-order-meta {
          font-size: 0.88rem;
          color: var(--dash-muted);
          margin: 0;
        }
        .ddf-status-badge {
          background: var(--dash-forest-tint);
          color: var(--dash-forest);
          border: 1px solid var(--dash-border);
          padding: 5px 12px;
          border-radius: 999px;
          font-size: 0.8rem;
          font-weight: 700;
          white-space: nowrap;
        }

        .ddf-sb-count {
          float: right;
          background: #ffffff;
          color: #17231c;
          font-size: 0.72rem;
          font-weight: 700;
          padding: 1px 8px;
          border-radius: 999px;
        }
        .ddf-sb-btn.active .ddf-sb-count {
          background: #1b3b2b;
          color: #ffffff;
        }

        /* Mobile Topbar */
        .ddf-owner-mobilebar {
          display: none;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          background: #1b3b2b;
          color: #ffffff;
        }
        .ddf-owner-burger {
          border: 1px solid rgba(255, 255, 255, 0.35);
          background: transparent;
          color: #ffffff;
          width: 38px;
          height: 38px;
          border-radius: 8px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        @media (max-width: 860px) {
          .ddf-owner-layout {
            flex-direction: column;
          }
          .ddf-owner-mobilebar {
            display: flex;
          }
          .ddf-sidebar {
            display: none;
            width: 100%;
          }
          .ddf-sidebar.open {
            display: flex;
          }
        }
      `}</style>

      <div className="ddf-owner-mobilebar">
        <strong>Dolores de Florist — Owner</strong>
        <button
          type="button"
          className="ddf-owner-burger"
          aria-label="Toggle owner menu"
          aria-expanded={sidebarOpen}
          onClick={() => setSidebarOpen((p) => !p)}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            {sidebarOpen ? (
              <path
                d="M4 4L14 14M14 4L4 14"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M2.5 4.5H15.5M2.5 9H15.5M2.5 13.5H15.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>
      </div>

      <aside className={`ddf-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div>
          <div className="ddf-sb-brand">
            <svg width="26" height="26" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <path
                d="M7 27C14 24 20 19 27 11M16 21C18 16 21 12 24 9"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
            <div>
              <div className="ddf-sb-title">Dolores de Florist</div>
              <div className="ddf-sb-role">Naga City</div>
            </div>
          </div>

          <nav className="ddf-sb-nav" aria-label="Owner sections">
            <button
              type="button"
              className={`ddf-sb-btn ${activeTab === "orders" ? "active" : ""}`}
              onClick={() => selectTab("orders")}
            >
              Today&apos;s Orders
            </button>
            <button
              type="button"
              className={`ddf-sb-btn ${activeTab === "calendar" ? "active" : ""}`}
              onClick={() => selectTab("calendar")}
            >
              Order Calendar
            </button>
            <button
              type="button"
              className={`ddf-sb-btn ${activeTab === "stock" ? "active" : ""}`}
              onClick={() => selectTab("stock")}
            >
              Flower Stock
            </button>
            <button
              type="button"
              className={`ddf-sb-btn ${activeTab === "inquiries" ? "active" : ""}`}
              onClick={() => selectTab("inquiries")}
            >
              Inquiry Messages
              {newInquiries > 0 && <span className="ddf-sb-count">{newInquiries}</span>}
            </button>
          </nav>
        </div>

        <div className="ddf-sb-footer">
          {onToggleTheme && (
            <button
              type="button"
              className="ddf-sb-btn"
              onClick={() => onToggleTheme()}
            >
              {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </button>
          )}
          <button
            type="button"
            className="ddf-sb-btn"
            onClick={goStorefront}
          >
            &larr; Back to Storefront
          </button>
          <button type="button" className="ddf-sb-btn" onClick={() => logout()}>
            Log out
          </button>
        </div>
      </aside>

      <main className="ddf-owner-main">
        {activeTab === "orders" ? (
          <div className="ddf-orders-wrap">
            <div className="ddf-orders-header">
              <div>
                <h1 className="ddf-orders-title">Today&apos;s Orders</h1>
                <p className="ddf-orders-sub">
                  {recentOrders.length} / 6 daily slots booked
                </p>
              </div>
              <button
                type="button"
                className="ddf-btn-secondary"
                onClick={() => selectTab("calendar")}
              >
                Open Full Calendar
              </button>
            </div>

            {recentOrders.length === 0 ? (
              <div className="ddf-order-card">
                <p className="ddf-order-meta">
                  No web orders scheduled for today yet.
                </p>
              </div>
            ) : (
              <div className="ddf-order-list">
                {recentOrders.map((o) => (
                  <article key={o.id} className="ddf-order-card">
                    <div>
                      <h2 className="ddf-order-customer">{o.customerName}</h2>
                      <p className="ddf-order-meta">
                        {o.address || o.arrangement}
                        {o.address && o.arrangement ? ` — ${o.arrangement}` : ""}
                      </p>
                    </div>
                    <span className="ddf-status-badge">
                      {o.status || "Scheduled"}
                    </span>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === "inquiries" ? (
          <OwnerInquiries />
        ) : (
          <CalendarAndStockModule
            initialSection={activeTab === "stock" ? "stock" : "calendar"}
          />
        )}
      </main>
    </div>
  );
}