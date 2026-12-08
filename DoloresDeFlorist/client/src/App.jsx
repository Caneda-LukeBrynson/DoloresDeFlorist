import { useState, useEffect, useCallback } from "react";
import { StoreProvider } from "./store";
import Home from "./pages/Home";
import WebOrderForm from "./pages/WebOrderForm";
import OrderTracking from "./pages/OrderTracking";
import Dash from "./pages/Dash";

export default function App() {
  const [route, setRoute] = useState(() =>
    window.location.hash.startsWith("#/") ? window.location.hash.slice(1) : "/"
  );

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("ddf_theme");
    return saved === "dark" ? "dark" : "light";
  });

  const [a11y, setA11y] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("ddf_a11y") || "{}");
      return {
        fontScale: Number(saved.fontScale) || 100,
        highContrast: Boolean(saved.highContrast),
        easyTargets: Boolean(saved.easyTargets ?? saved.largeTargets),
      };
    } catch {
      return { fontScale: 100, highContrast: false, easyTargets: false };
    }
  });

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ddf_cart") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("ddf_theme", theme);
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("ddf_a11y", JSON.stringify(a11y));
    document.documentElement.style.fontSize = `${a11y.fontScale || 100}%`;
    document.documentElement.setAttribute(
      "data-high-contrast",
      a11y.highContrast ? "true" : "false"
    );
    document.documentElement.setAttribute(
      "data-large-targets",
      a11y.easyTargets ? "true" : "false"
    );
  }, [a11y]);

  useEffect(() => {
    localStorage.setItem("ddf_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    const handleHash = () => {
      const next = window.location.hash.startsWith("#/")
        ? window.location.hash.slice(1)
        : "/";
      setRoute(next);
    };
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  const navigate = useCallback((path) => {
    const clean = path.startsWith("/") ? path : `/${path}`;
    window.location.hash = `#${clean}`;
    setRoute(clean);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const scrollToAnchor = useCallback(
    (sectionId) => {
      const doScroll = () => {
        const el = document.getElementById(sectionId);
        if (el) {
          const navOffset = 88;
          const y = el.getBoundingClientRect().top + window.scrollY - navOffset;
          window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      };

      if (route !== "/" && route !== "") {
        navigate("/");
        setTimeout(doScroll, 90);
      } else {
        doScroll();
      }
    },
    [route, navigate]
  );

  function toggleTheme() {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }

  function addToCart(item) {
    const addQty = Math.max(1, Number(item.qty) || 1);
    setCart((prev) => {
      const idx = prev.findIndex((p) => p.id === item.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: (Number(copy[idx].qty) || 1) + addQty };
        return copy;
      }
      return [...prev, { ...item, qty: addQty }];
    });
  }

  function updateCartQty(id, delta) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? { ...item, qty: Math.max(0, (Number(item.qty) || 1) + delta) }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  }

  function clearCart() {
    setCart([]);
  }

  const cartCount = cart.reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
  const [, page, arg] = route.split("/");

  const sharedProps = {
    onNavigate: navigate,
    onScrollAnchor: scrollToAnchor,
    cart,
    cartCount,
    addToCart,
    updateCartQty,
    clearCart,
    a11y,
    setA11y,
    theme,
    onToggleTheme: toggleTheme,
  };

  return (
    <StoreProvider>
      <div
        className={`ddf-theme ${a11y.highContrast ? "ddf-hc" : ""} ${
          a11y.easyTargets ? "ddf-easy" : ""
        }`}
        data-theme={theme}
        data-high-contrast={a11y.highContrast ? "true" : "false"}
        data-large-targets={a11y.easyTargets ? "true" : "false"}
      >
        <style>{`
          .ddf-theme,
          :root {
            --font-display: 'Cormorant Garamond', Georgia, serif;
            --font-sans: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
            --bg-gradient: radial-gradient(circle at 12% 8%, #eef4ef 0%, #f7f6f1 42%, #eae5d9 100%);
            --bg: #f7f6f2;
            --surface: #ffffff;
            --surface-solid: #ffffff;
            --surface-alt: #f2f0e8;
            --nav-bg: rgba(255, 255, 255, 0.95);
            --ink: #17231c;
            --charcoal: #333333;
            --muted: #4f5e55;
            --accent-ink: #1b4d3e;
            --forest: #1B4D3E;
            --forest-dark: #13382d;
            --forest-tint: #e3efe9;
            --gold-accent: #b8893a;
            --on-accent: #ffffff;
            --border: rgba(27, 77, 62, 0.22);
            --shadow-soft: 0 14px 34px rgba(20, 46, 37, 0.07);
            --danger-bg: #fef2f2;
            --danger-border: #dc2626;
            --danger-ink: #991b1b;
            --warn-bg: #fef8e7;
            --warn-ink: #92400e;
          }

          html[data-theme="dark"],
          .ddf-theme[data-theme="dark"] {
            --bg-gradient: #0f1612;
            --bg: #0f1612;
            --surface: #17211b;
            --surface-solid: #17211b;
            --surface-alt: #1f2c24;
            --nav-bg: rgba(15, 22, 18, 0.96);
            --ink: #edf2ee;
            --muted: #b3c4b9;
            --accent-ink: #8fd1ae;
            --forest: #2b6648;
            --forest-dark: #215038;
            --forest-tint: #1d3528;
            --on-accent: #ffffff;
            --border: #2c3d32;
            --shadow-soft: 0 12px 28px rgba(0, 0, 0, 0.45);
            --danger-bg: #36191c;
            --danger-border: #ef4444;
            --danger-ink: #fca5a5;
            --warn-bg: #332912;
            --warn-ink: #fcd34d;
          }

          /* High Contrast Mode */
          .ddf-theme.ddf-hc,
          .ddf-theme[data-high-contrast="true"] {
            --bg-gradient: #ffffff;
            --bg: #ffffff;
            --surface: #ffffff;
            --surface-solid: #ffffff;
            --surface-alt: #f3f4f6;
            --nav-bg: #ffffff;
            --ink: #000000;
            --muted: #111827;
            --accent-ink: #000000;
            --forest: #0b2e22;
            --forest-dark: #061c14;
            --forest-tint: #e5e7eb;
            --on-accent: #ffffff;
            --border: #000000;
          }

          html[data-theme="dark"] .ddf-theme.ddf-hc,
          .ddf-theme[data-theme="dark"][data-high-contrast="true"] {
            --bg-gradient: #000000;
            --bg: #000000;
            --surface: #0b0f0c;
            --surface-solid: #0b0f0c;
            --surface-alt: #141c17;
            --nav-bg: #000000;
            --ink: #ffffff;
            --muted: #f3f4f6;
            --accent-ink: #ffffff;
            --forest: #1b4d3e;
            --forest-dark: #12362b;
            --forest-tint: #193327;
            --on-accent: #ffffff;
            --border: #ffffff;
          }

          .ddf-theme[data-high-contrast="true"] button,
          .ddf-theme[data-high-contrast="true"] input,
          .ddf-theme[data-high-contrast="true"] select,
          .ddf-theme[data-high-contrast="true"] textarea,
          .ddf-theme[data-high-contrast="true"] a[href] {
            border-color: var(--border) !important;
          }

          /* Large Touch Targets */
          .ddf-theme.ddf-easy button,
          .ddf-theme.ddf-easy input:not([type="checkbox"]):not([type="radio"]),
          .ddf-theme.ddf-easy select,
          .ddf-theme.ddf-easy textarea,
          .ddf-theme.ddf-easy a[href],
          .ddf-theme[data-large-targets="true"] button,
          .ddf-theme[data-large-targets="true"] input:not([type="checkbox"]):not([type="radio"]),
          .ddf-theme[data-large-targets="true"] select,
          .ddf-theme[data-large-targets="true"] textarea,
          .ddf-theme[data-large-targets="true"] a[href] {
            min-height: 48px;
            min-width: 48px;
            padding-top: 12px;
            padding-bottom: 12px;
            font-size: max(1rem, 1.05em);
          }

          .ddf-theme.ddf-easy input[type="checkbox"],
          .ddf-theme.ddf-easy input[type="radio"],
          .ddf-theme[data-large-targets="true"] input[type="checkbox"],
          .ddf-theme[data-large-targets="true"] input[type="radio"] {
            width: 22px;
            height: 22px;
            min-width: 22px;
            min-height: 22px;
            cursor: pointer;
          }

          .ddf-theme {
            min-height: 100vh;
            background: var(--bg-gradient);
            background-attachment: fixed;
            color: var(--ink);
            font-family: var(--font-sans);
            line-height: 1.55;
            transition: background-color 0.2s ease, color 0.2s ease;
          }

          .ddf-theme *,
          .ddf-theme *::before,
          .ddf-theme *::after {
            box-sizing: border-box;
          }

          html {
            scroll-behavior: smooth;
          }

          section[id] {
            scroll-margin-top: 90px;
          }

          .ddf-serif {
            font-family: var(--font-display);
            letter-spacing: -0.015em;
          }
        `}</style>

        {page === "order" ? (
          <WebOrderForm {...sharedProps} />
        ) : page === "track" ? (
          <OrderTracking code={arg} {...sharedProps} />
        ) : page === "owner" || page === "calendar-stock" ? (
          <Dash tab={arg || "calendar-stock"} {...sharedProps} />
        ) : (
          <Home {...sharedProps} />
        )}
      </div>
    </StoreProvider>
  );
}