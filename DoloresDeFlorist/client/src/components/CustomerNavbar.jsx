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
  onOwnerLoginSuccess,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const { login, logout } = useStore();

  const cartTotal = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1),
    0
  );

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

  async function handleOwnerLogin(e) {
    e.preventDefault();
    setLoginErr("");
    setLoginBusy(true);
    const r = await login(loginUser.trim(), loginPass);
    setLoginBusy(false);
    if (r.error) {
      setLoginErr(r.error);
      return;
    }
    if (r.user.role !== "owner") {
      logout();
      setLoginErr("This login is for the owner only.");
      return;
    }
    setLoginOpen(false);
    setLoginUser("");
    setLoginPass("");
    if (onOwnerLoginSuccess) {
      onOwnerLoginSuccess();
    } else {
      handlePage("/owner");
    }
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
            background: var(--nav-bg, rgba(255, 255, 255, 0.94));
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
            color: var(--accent-ink, var(--forest));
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
            border: 1px solid var(--forest, #1b4d3e);
            background: var(--forest, #1b4d3e);
            color: #ffffff;
          }
          .ddf-icon-btn.primary:hover {
            background: var(--forest-dark, #12362b);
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
            background: rgba(15, 24, 19, 0.56);
            backdrop-filter: blur(5px);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            z-index: 100;
          }
          .ddf-login-card {
            width: 100%;
            max-width: 390px;
            background: #ffffff;
            color: #17231c;
            border-radius: 22px;
            padding: 28px 26px 30px;
            box-shadow: 0 24px 60px rgba(0, 0, 0, 0.28);
          }
          .ddf-login-brand {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            margin-bottom: 16px;
          }
          .ddf-login-title {
            margin: 0 0 6px;
            text-align: center;
            font-size: 1.35rem;
            font-weight: 700;
            color: #17231c;
            letter-spacing: -0.015em;
          }
          .ddf-login-sub {
            margin: 0 0 20px;
            text-align: center;
            font-size: 0.84rem;
            color: #5b6860;
          }
          .ddf-login-input {
            width: 100%;
            padding: 12px 14px;
            border-radius: 10px;
            border: 1px solid #e2e6e3;
            background: #f4f5f4;
            color: #17231c;
            font-family: var(--font-sans);
            font-size: 0.92rem;
            outline: none;
            transition: border-color 0.15s ease, background-color 0.15s ease;
          }
          .ddf-login-input::placeholder {
            color: #8c9690;
          }
          .ddf-login-input:focus {
            background: #ffffff;
            border-color: #1b4d3e;
          }
          .ddf-login-submit {
            width: 100%;
            margin-top: 4px;
            padding: 12px 16px;
            border-radius: 10px;
            border: none;
            background: #1b4d3e;
            color: #ffffff;
            font-family: var(--font-sans);
            font-size: 0.92rem;
            font-weight: 600;
            cursor: pointer;
            transition: background-color 0.15s ease;
          }
          .ddf-login-submit:hover {
            background: #13382d;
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
          @media (max-width: 1180px) {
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
              My Inquiries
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
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" strokeLinecap="round" strokeLinejoin="round" />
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
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="5" r="1.5" fill="currentColor" />
                  <path d="M5 8h14M12 8v5l-3.5 7M12 13l3.5 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="ddf-hide-xs">Accessibility</span>
              </button>

              <button
                type="button"
                className="ddf-icon-btn primary"
                onClick={() => setCartOpen(true)}
                aria-label="Open cart"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="9" cy="20" r="1.5" />
                  <circle cx="18" cy="20" r="1.5" />
                  <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.5L21 7H6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="ddf-hide-xs">Cart</span>
                {cartCount > 0 && <span className="ddf-badge-count">{cartCount}</span>}
              </button>

              <button
                type="button"
                className="ddf-icon-btn secondary"
                onClick={() => {
                  setLoginErr("");
                  setLoginOpen(true);
                }}
                aria-label="Owner Login"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c1.8-4 14.2-4 16 0" strokeLinecap="round" />
                </svg>
                <span className="ddf-hide-xs">Login</span>
              </button>

              <button
                type="button"
                className="ddf-burger"
                aria-label="Toggle navigation menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((p) => !p)}
              >
                {menuOpen ? "✕" : "☰"}
              </button>
            </div>
        </div>

        <div className={`ddf-mobile-drawer ${menuOpen ? "open" : ""}`}>
          <button type="button" className="ddf-nav-item" onClick={() => handleAnchor("hero-top")}>Home</button>
          <button type="button" className="ddf-nav-item" onClick={() => handleAnchor("collections")}>Bouquets</button>
          <button type="button" className="ddf-nav-item" onClick={() => handleAnchor("studio-promise")}>Why Us</button>
          <button type="button" className="ddf-nav-item" onClick={() => handleAnchor("contact-studio")}>Contact</button>
          <button type="button" className="ddf-nav-item" onClick={() => handlePage("/track")}>Track Order</button>
          <button type="button" className="ddf-nav-item" onClick={() => handlePage("/inquiry")}>My Inquiries</button>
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
                checked={!!a11y.highContrast}
                onChange={(e) => setA11y((p) => ({ ...p, highContrast: e.target.checked }))}
              />
              High Contrast
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={!!a11y.easyTargets}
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

      {/* Owner Login Modal matching image_36af99.jpg */}
      {loginOpen && (
        <div
          className="ddf-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ddf-owner-login-title"
          onClick={() => setLoginOpen(false)}
        >
          <div className="ddf-login-card" onClick={(e) => e.stopPropagation()}>
            <div className="ddf-login-brand">
              <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <path
                  d="M6 25C13 22 19 17 26 9M15 19C17 14 20 10 23 7"
                  stroke="#1b4d3e"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
              <div style={{ textAlign: "left", lineHeight: 1.15 }}>
                <div
                  className="ddf-serif"
                  style={{ fontSize: "1.05rem", fontWeight: 600, color: "#17231c" }}
                >
                  Dolores de Florist
                </div>
                <div
                  style={{
                    fontSize: "0.62rem",
                    fontWeight: 700,
                    letterSpacing: "0.14em",
                    color: "#4a5a50",
                    textTransform: "uppercase",
                  }}
                >
                  NAGA CITY
                </div>
              </div>
            </div>

            <h2 id="ddf-owner-login-title" className="ddf-login-title">
              Owner Login
            </h2>
            <p className="ddf-login-sub">
              Sign in to manage daily orders and flower stock.
            </p>

            <form
              onSubmit={handleOwnerLogin}
              style={{ display: "flex", flexDirection: "column", gap: 12 }}
            >
              <input
                type="text"
                placeholder="Username"
                aria-label="Username"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                required
                className="ddf-login-input"
              />
              <input
                type="password"
                placeholder="Password"
                aria-label="Password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                required
                className="ddf-login-input"
              />
              {loginErr && (
                <div
                  role="alert"
                  style={{ color: "#991b1b", fontSize: "0.82rem", fontWeight: 600 }}
                >
                  {loginErr}
                </div>
              )}
              <button type="submit" className="ddf-login-submit" disabled={loginBusy}>
                {loginBusy ? "Signing in..." : "Sign In"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}