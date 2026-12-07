import { useState } from "react";
import BrandLogo from "./BrandLogo";
import { useStore } from "../store";

export default function CustomerNavbar({
  active = "home",
  onNavigate,
  onScrollAnchor,
  cart = [],
  cartCount = 0,
  updateCartQty,
  a11y,
  setA11y,
  theme = "light",
  onToggleTheme,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const { user, login, logout } = useStore();

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  function handlePage(path) {
    setMenuOpen(false);
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.hash = `#${path}`;
    }
  }

  function handleAnchor(id) {
    setMenuOpen(false);
    if (onScrollAnchor) {
      onScrollAnchor(id);
      return;
    }

    const runScroll = () => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    const currentHash = window.location.hash || "#/";
    if (currentHash !== "#/" && currentHash !== "#") {
      handlePage("/");
      setTimeout(runScroll, 100);
    } else {
      runScroll();
    }
  }

  // The server checks the login. Nothing about the owner account is stored or hinted in this file.
  async function handleOwnerLogin(e) {
    e.preventDefault();
    setLoginBusy(true);
    const r = await login(loginUser, loginPass);
    setLoginBusy(false);
    if (r.error) {
      setLoginErr(r.error);
      return;
    }
    if (r.user.role !== "owner") {
      logout();
      setLoginErr("This login is for the shop owner only.");
      return;
    }
    setLoginErr("");
    setLoginPass("");
    setLoginOpen(false);
    setTimeout(() => handlePage("/owner"), 0);
  }

  return (
    <>
      <header className="ddf-nav">
        <style>{`
          .ddf-nav {
            position: sticky;
            top: 0;
            z-index: 60;
            width: 100%;
            background: var(--nav-bg);
            backdrop-filter: blur(12px);
            border-bottom: 1px solid var(--border);
          }
          .ddf-nav-inner {
            max-width: 1280px;
            margin: 0 auto;
            height: 72px;
            padding: 0 20px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
          }
          .ddf-brand-btn {
            display: inline-flex;
            align-items: center;
            background: transparent;
            border: none;
            padding: 0;
            cursor: pointer;
            flex-shrink: 0;
          }
          .ddf-nav-links {
            display: flex;
            align-items: center;
            gap: 4px;
          }
          .ddf-nav-item {
            border: none;
            background: transparent;
            color: var(--ink);
            font-family: var(--font-sans);
            font-size: 0.88rem;
            font-weight: 600;
            padding: 8px 12px;
            border-radius: 999px;
            cursor: pointer;
          }
          .ddf-nav-item:hover,
          .ddf-nav-item.active {
            background: var(--forest-tint);
            color: var(--accent-ink);
          }
          .ddf-nav-actions {
            display: flex;
            align-items: center;
            gap: 7px;
          }
          .ddf-icon-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            padding: 8px 12px;
            border-radius: 999px;
            font-family: var(--font-sans);
            font-size: 0.84rem;
            font-weight: 600;
            cursor: pointer;
            white-space: nowrap;
          }
          .ddf-icon-btn.secondary {
            border: 1px solid var(--border);
            background: var(--surface);
            color: var(--ink);
          }
          .ddf-icon-btn.secondary:hover {
            background: var(--forest-tint);
          }
          .ddf-icon-btn.primary {
            border: 1px solid var(--forest);
            background: var(--forest);
            color: #ffffff;
          }
          .ddf-icon-btn.primary:hover {
            background: var(--forest-dark);
          }
          .ddf-badge-count {
            background: #ffffff;
            color: #143a2f;
            font-size: 0.72rem;
            font-weight: 700;
            padding: 1px 6px;
            border-radius: 999px;
          }
          .ddf-burger {
            display: none;
            width: 40px;
            height: 40px;
            border-radius: 10px;
            border: 1px solid var(--border);
            background: var(--surface);
            color: var(--ink);
            align-items: center;
            justify-content: center;
            cursor: pointer;
            flex-shrink: 0;
          }
          .ddf-mobile-drawer {
            display: none;
            flex-direction: column;
            gap: 6px;
            padding: 12px 20px 18px;
            background: var(--surface);
            border-bottom: 1px solid var(--border);
          }
          .ddf-mobile-drawer.open {
            display: flex;
          }
          .ddf-mobile-drawer .ddf-nav-item {
            text-align: left;
            border-radius: 10px;
            padding: 10px 14px;
          }
          .ddf-popover {
            position: absolute;
            right: 20px;
            top: 78px;
            width: min(310px, calc(100vw - 40px));
            background: var(--surface);
            color: var(--ink);
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 18px;
            box-shadow: var(--shadow-soft);
            z-index: 80;
          }
          .ddf-modal-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(10, 18, 14, 0.62);
            backdrop-filter: blur(4px);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            z-index: 100;
          }
          .ddf-modal-card {
            width: 100%;
            max-width: 400px;
            background: var(--surface);
            color: var(--ink);
            border: 1px solid var(--border);
            border-radius: 20px;
            padding: 26px;
          }
          .ddf-drawer-side {
            position: fixed;
            top: 0;
            right: 0;
            bottom: 0;
            width: 100%;
            max-width: 380px;
            background: var(--surface);
            color: var(--ink);
            border-left: 1px solid var(--border);
            padding: 24px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            z-index: 100;
          }
          .ddf-modal-input {
            padding: 11px 14px;
            border-radius: 10px;
            border: 1px solid var(--border);
            background: var(--surface-alt);
            color: var(--ink);
            font-size: 0.94rem;
          }
          @media (max-width: 1040px) {
            .ddf-nav-links { display: none; }
            .ddf-burger { display: inline-flex; }
          }
          @media (max-width: 640px) {
            .ddf-hide-xs { display: none; }
            .ddf-icon-btn { padding: 8px 10px; }
          }
        `}</style>

        <div className="ddf-nav-inner">
          <button
            type="button"
            className="ddf-brand-btn"
            onClick={() => handlePage("/")}
            aria-label="Dolores de Florist Home"
          >
            <BrandLogo
              variant="horizontal"
              tone={theme === "dark" ? "white" : "green"}
              height={38}
            />
          </button>

          <nav className="ddf-nav-links" aria-label="Primary navigation">
            <button
              type="button"
              className={`ddf-nav-item ${active === "home" ? "active" : ""}`}
              onClick={() => handleAnchor("hero-top")}
            >
              Home
            </button>
            <button
              type="button"
              className="ddf-nav-item"
              onClick={() => handleAnchor("collections")}
            >
              Bouquets
            </button>
            <button
              type="button"
              className="ddf-nav-item"
              onClick={() => handleAnchor("studio-promise")}
            >
              Why Us
            </button>
            <button
              type="button"
              className="ddf-nav-item"
              onClick={() => handleAnchor("contact-studio")}
            >
              Contact
            </button>
            <button
              type="button"
              className={`ddf-nav-item ${active === "track" ? "active" : ""}`}
              onClick={() => handlePage("/track")}
            >
              Track Order
            </button>
            <button
              type="button"
              className={`ddf-nav-item ${active === "inquiry" ? "active" : ""}`}
              onClick={() => handlePage("/inquiry")}
            >
              Inquiries
            </button>
          </nav>

          <div className="ddf-nav-actions">
            <button
              type="button"
              className="ddf-icon-btn secondary"
              onClick={() => onToggleTheme?.()}
              aria-label="Toggle dark or light mode"
            >
              {theme === "dark" ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" strokeLinecap="round" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" strokeLinejoin="round" />
                </svg>
              )}
              <span className="ddf-hide-xs">{theme === "dark" ? "Light" : "Dark"}</span>
            </button>

            <button
              type="button"
              className="ddf-icon-btn secondary"
              onClick={() => setA11yOpen((p) => !p)}
              aria-label="Accessibility options"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="5" r="2" />
                <path d="M5 9h14M12 9v6m0 0-3 6m3-6 3 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="ddf-hide-xs">Accessibility</span>
            </button>

            <button
              type="button"
              className="ddf-icon-btn primary"
              onClick={() => setCartOpen(true)}
              aria-label="Open cart"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 6h15l-1.5 9h-12z" strokeLinejoin="round" />
                <path d="M6 6 5 3H2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="9" cy="20" r="1.5" />
                <circle cx="18" cy="20" r="1.5" />
              </svg>
              <span className="ddf-hide-xs">Cart</span>
              {cartCount > 0 && <span className="ddf-badge-count">{cartCount}</span>}
            </button>

            <button
              type="button"
              className="ddf-icon-btn secondary"
              onClick={() => (user?.role === "owner" ? handlePage("/owner") : setLoginOpen(true))}
              aria-label={user?.role === "owner" ? "Owner dashboard" : "Owner Login"}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c1.8-4 14.2-4 16 0" strokeLinecap="round" />
              </svg>
              <span className="ddf-hide-xs">{user?.role === "owner" ? "Dashboard" : "Login"}</span>
            </button>

            <button
              type="button"
              className="ddf-burger"
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((p) => !p)}
            >
              <svg width="19" height="19" viewBox="0 0 18 18" fill="none">
                {menuOpen ? (
                  <path d="M4 4L14 14M14 4L4 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                ) : (
                  <path d="M2.5 4.5H15.5M2.5 9H15.5M2.5 13.5H15.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                )}
              </svg>
            </button>
          </div>
        </div>

        <div className={`ddf-mobile-drawer ${menuOpen ? "open" : ""}`}>
          <button type="button" className="ddf-nav-item" onClick={() => handleAnchor("hero-top")}>Home</button>
          <button type="button" className="ddf-nav-item" onClick={() => handleAnchor("collections")}>Bouquets</button>
          <button type="button" className="ddf-nav-item" onClick={() => handleAnchor("studio-promise")}>Why Us</button>
          <button type="button" className="ddf-nav-item" onClick={() => handleAnchor("contact-studio")}>Contact</button>
          <button type="button" className="ddf-nav-item" onClick={() => handlePage("/track")}>Track Order</button>
          <button type="button" className="ddf-nav-item" onClick={() => handlePage("/inquiry")}>Inquiries</button>
          <button type="button" className="ddf-nav-item" onClick={() => handlePage("/order")}>Order Online</button>
        </div>

        {a11yOpen && a11y && setA11y && (
          <div className="ddf-popover" role="dialog" aria-label="Accessibility options">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong style={{ fontSize: "0.94rem" }}>Accessibility</strong>
              <button
                type="button"
                onClick={() => setA11yOpen(false)}
                style={{ border: "none", background: "transparent", color: "var(--ink)", cursor: "pointer", fontWeight: 700 }}
              >
                Close
              </button>
            </div>
            <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
              {[100, 112, 124].map((scale) => (
                <button
                  key={scale}
                  type="button"
                  onClick={() => setA11y((prev) => ({ ...prev, fontScale: scale }))}
                  style={{
                    flex: 1,
                    padding: "8px",
                    borderRadius: 8,
                    border: "1px solid var(--border)",
                    background: a11y.fontScale === scale ? "var(--forest)" : "var(--surface-alt)",
                    color: a11y.fontScale === scale ? "#ffffff" : "var(--ink)",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {scale === 100 ? "A" : scale === 112 ? "A+" : "A++"}
                </button>
              ))}
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem", marginBottom: 8, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={a11y.highContrast}
                onChange={(e) => setA11y((p) => ({ ...p, highContrast: e.target.checked }))}
              />
              High Contrast
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={a11y.easyTargets}
                onChange={(e) => setA11y((p) => ({ ...p, easyTargets: e.target.checked }))}
              />
              Large Touch Targets
            </label>
          </div>
        )}
      </header>

      {cartOpen && (
        <div className="ddf-modal-backdrop" onClick={() => setCartOpen(false)}>
          <aside className="ddf-drawer-side" onClick={(e) => e.stopPropagation()}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 14, borderBottom: "1px solid var(--border)" }}>
                <h2 className="ddf-serif" style={{ margin: 0, fontSize: "1.55rem", color: "var(--ink)" }}>Your Bag</h2>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  style={{ border: "1px solid var(--border)", background: "var(--surface-alt)", color: "var(--ink)", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontWeight: 600 }}
                >
                  Close
                </button>
              </div>

              {cart.length === 0 ? (
                <p style={{ color: "var(--muted)", marginTop: 24 }}>
                  Your bag is empty. Pick a bouquet to start your order.
                </p>
              ) : (
                <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 10,
                        padding: 12,
                        borderRadius: 10,
                        borderBottom: "1px solid var(--border)",
                        background: "var(--surface-alt)",
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{item.name}</div>
                        <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                          PHP {(item.price * item.qty).toLocaleString()}
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => updateCartQty?.(item.id, -1)}
                          style={{ width: 28, height: 28, borderRadius: 6, border: "1px solid var(--border)", background: "var(--surface)", color: "var(--ink)", cursor: "pointer" }}
                        >
                          -
                        </button>
                        <span style={{ fontWeight: 700, minWidth: 18, textAlign: "center" }}>{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty?.(item.id, 1)}
                          style={{ width: 28, height: 28, borderRadius: 6, border: "1px solid var(--border)", background: "var(--surface)", color: "var(--ink)", cursor: "pointer" }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "1.02rem", marginBottom: 12 }}>
                <span>Subtotal</span>
                <span>PHP {cartTotal.toLocaleString()}</span>
              </div>
              <button
                type="button"
                className="ddf-icon-btn primary"
                style={{ width: "100%", padding: "13px" }}
                onClick={() => {
                  setCartOpen(false);
                  handlePage("/order");
                }}
              >
                Checkout &amp; Schedule Delivery
              </button>
            </div>
          </aside>
        </div>
      )}

      {loginOpen && (
        <div className="ddf-modal-backdrop" onClick={() => setLoginOpen(false)}>
          <div className="ddf-modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
              <BrandLogo
                variant="horizontal"
                tone={theme === "dark" ? "white" : "green"}
                height={38}
              />
            </div>
            <h2 className="ddf-serif" style={{ textAlign: "center", margin: "0 0 6px", fontSize: "1.55rem" }}>
              Owner Login
            </h2>
            <p style={{ textAlign: "center", color: "var(--muted)", fontSize: "0.86rem", margin: "0 0 18px" }}>
              Sign in to manage daily orders and flower stock.
            </p>
            <form onSubmit={handleOwnerLogin} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <input
                type="text"
                placeholder="Username"
                autoComplete="username"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                required
                className="ddf-modal-input"
              />
              <input
                type="password"
                placeholder="Password"
                autoComplete="current-password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                required
                className="ddf-modal-input"
              />
              {loginErr && (
                <div style={{ color: "var(--danger-ink)", fontSize: "0.84rem" }}>{loginErr}</div>
              )}
              <button
                type="submit"
                className="ddf-icon-btn primary"
                style={{ width: "100%", padding: "12px" }}
                disabled={loginBusy}
              >
                {loginBusy ? "Signing in..." : "Sign In"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}