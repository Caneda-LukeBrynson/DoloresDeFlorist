import { useState, useEffect, useCallback } from "react";
import { StoreProvider } from "./store";
import Home from "./pages/Home";
import WebOrderForm from "./pages/WebOrderForm";
import OrderTracking from "./pages/OrderTracking";
import Inquiry from "./pages/Inquiry";
import Dash from "./pages/Dash";

export default function App() {
  const [route, setRoute] = useState(() =>
    window.location.hash.startsWith("#/") ? window.location.hash.slice(1) : "/"
  );

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("ddf_theme");
    return saved === "dark" ? "dark" : "light";
  });

  const [a11y, setA11y] = useState({
    fontScale: 100,
    highContrast: false,
    easyTargets: false,
  });

  const [cart, setCart] = useState([]);

  useEffect(() => {
    localStorage.setItem("ddf_theme", theme);
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.fontSize = `${a11y.fontScale}%`;
  }, [a11y.fontScale]);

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
    window.scrollTo(0, 0);
  }, []);

  const scrollToAnchor = useCallback(
    (id) => {
      const scrollNow = () => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      };

      if (route !== "/" && route !== "") {
        navigate("/");
        setTimeout(scrollNow, 100);
      } else {
        scrollNow();
      }
    },
    [route, navigate]
  );

  function toggleTheme() {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }

  function addToCart(item) {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...item, qty: 1 }];
    });
  }

  function updateCartQty(id, delta) {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  }

  function clearCart() {
    setCart([]);
  }

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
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
      <div className="ddf-theme" data-theme={theme}>
        <style>{`
          .ddf-theme,
          :root {
            --bg: #f7f6f2;
            --surface: #ffffff;
            --surface-alt: #f0efe9;
            --nav-bg: rgba(255, 255, 255, 0.95);
            --ink: #17231c;
            --muted: #55635a;
            --accent-ink: #1b4d3e;
            --forest: #1b4d3e;
            --forest-dark: #12362b;
            --forest-tint: #e4efe8;
            --on-accent: #ffffff;
            --border: #d5dcd3;
            --danger-bg: #fef2f2;
            --danger-border: #dc2626;
            --danger-ink: #991b1b;
            --warn-bg: #fef8e7;
            --warn-ink: #92400e;
            --shadow-soft: 0 12px 28px rgba(0, 0, 0, 0.12);
            --font-serif: "Cormorant Garamond", Georgia, serif;
            --font-sans: "Plus Jakarta Sans", "Inter", system-ui, sans-serif;
          }

          html[data-theme="dark"],
          .ddf-theme[data-theme="dark"] {
            --bg: #0f1612;
            --surface: #17211b;
            --surface-alt: #1f2c24;
            --nav-bg: rgba(15, 22, 18, 0.96);
            --ink: #edf2ee;
            --muted: #a9bab0;
            --accent-ink: #8fd1ae;
            --forest: #2b6648;
            --forest-dark: #215038;
            --forest-tint: #1d3528;
            --on-accent: #ffffff;
            --border: #2c3d32;
            --danger-bg: #36191c;
            --danger-border: #ef4444;
            --danger-ink: #fca5a5;
            --warn-bg: #332912;
            --warn-ink: #fcd34d;
            --shadow-soft: 0 12px 28px rgba(0, 0, 0, 0.45);
          }

          .ddf-theme {
            min-height: 100vh;
            background: var(--bg);
            color: var(--ink);
            font-family: var(--font-sans);
            transition: background-color 0.2s ease, color 0.2s ease;
          }
          .ddf-theme *,
          .ddf-theme *::before,
          .ddf-theme *::after {
            box-sizing: border-box;
          }
          .ddf-serif {
            font-family: var(--font-serif);
          }
        `}</style>

        {page === "order" ? (
          <WebOrderForm {...sharedProps} />
        ) : page === "track" ? (
          <OrderTracking code={arg} {...sharedProps} />
        ) : page === "inquiry" ? (
          <Inquiry code={arg} {...sharedProps} />
        ) : page === "owner" || page === "calendar-stock" ? (
          <Dash tab={arg || "calendar-stock"} {...sharedProps} />
        ) : (
          <Home {...sharedProps} />
        )}
      </div>
    </StoreProvider>
  );
}