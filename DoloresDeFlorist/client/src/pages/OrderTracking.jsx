import { useState, useEffect } from "react";
import CustomerNavbar from "../components/CustomerNavbar";

const STEPS = [
  { label: "Order Scheduled", detail: "Your web order is confirmed and assigned to our daily production queue." },
  { label: "Floral Preparation", detail: "Stems are conditioned and hand-arranged at our Naga City studio." },
  { label: "Out for Delivery", detail: "Rider is en route to your recipient's address in Naga City, Cebu." },
  { label: "Delivered", detail: "Bouquet has been received at the destination." },
];

export default function OrderTracking(props) {
  const { code = "" } = props;
  const [query, setQuery] = useState(code || "");
  const [orders, setOrders] = useState([]);
  const [matched, setMatched] = useState(null);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("ddf_web_orders") || "[]");
    setOrders(saved);
    if (code) {
      const found = saved.find((o) => o.code.toLowerCase() === code.toLowerCase());
      setMatched(found || saved[0] || null);
    } else if (saved.length > 0) {
      setMatched(saved[0]);
      setQuery(saved[0].code);
    }
  }, [code]);

  function handleSearch(e) {
    e.preventDefault();
    const trimmed = query.trim().toLowerCase();
    const found = orders.find(
      (o) =>
        o.code.toLowerCase() === trimmed ||
        o.customerName.toLowerCase().includes(trimmed)
    );
    setMatched(found || null);
  }

  return (
    <div>
      <CustomerNavbar active="track" {...props} />

      <style>{`
        .ddf-trk-wrap {
          max-width: 1160px;
          margin: 0 auto;
          padding: 36px 20px 64px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 32px;
          align-items: start;
        }
        .ddf-trk-col {
          padding-bottom: 20px;
          border-bottom: 1px solid var(--border);
        }
        .ddf-trk-search {
          display: flex;
          gap: 8px;
          margin: 14px 0 20px;
        }
        .ddf-trk-input {
          flex: 1;
          padding: 10px 12px;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: var(--surface);
          color: var(--ink);
          font-size: 0.92rem;
        }
        .ddf-trk-btn {
          border: none;
          background: var(--forest);
          color: #ffffff;
          padding: 10px 18px;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
        }
        .ddf-step {
          display: flex;
          gap: 12px;
          padding: 12px 0;
          border-bottom: 1px solid var(--border);
        }
        .ddf-step:last-child { border-bottom: none; }
        .ddf-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          margin-top: 4px;
          background: var(--border);
          flex-shrink: 0;
        }
        .ddf-dot.active { background: var(--forest); }
        .ddf-map-frame {
          width: 100%;
          height: 360px;
          border: 1px solid var(--border);
          border-radius: 12px;
          display: block;
        }
        @media (max-width: 860px) {
          .ddf-trk-wrap { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="ddf-trk-wrap">
        <section className="ddf-trk-col">
          <h1 className="ddf-serif" style={{ margin: "0 0 6px", fontSize: "2rem" }}>
            Track Your Delivery
          </h1>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.9rem" }}>
            Enter your tracking code (e.g., DDF-123456) or customer name.
          </p>

          <form onSubmit={handleSearch} className="ddf-trk-search">
            <input
              type="text"
              className="ddf-trk-input"
              placeholder="Tracking code or customer name"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="ddf-trk-btn">Track</button>
          </form>

          {matched ? (
            <div>
              <div style={{ padding: "12px 0 14px", borderBottom: "1px solid var(--border)", marginBottom: 10 }}>
                <div style={{ fontWeight: 700, color: "var(--accent-ink)" }}>
                  {matched.code} — {matched.arrangement}
                </div>
                <div style={{ fontSize: "0.86rem", marginTop: 4 }}>
                  Recipient: <strong>{matched.customerName}</strong> | Delivery Date: <strong>{matched.dueDate}</strong>
                </div>
                <div style={{ fontSize: "0.84rem", color: "var(--muted)", marginTop: 2 }}>
                  Destination: {matched.address}
                </div>
              </div>

              {STEPS.map((st, idx) => (
                <div key={st.label} className="ddf-step">
                  <span className={`ddf-dot ${idx <= 1 ? "active" : ""}`} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.92rem" }}>{st.label}</div>
                    <div style={{ fontSize: "0.84rem", color: "var(--muted)" }}>{st.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
              No matching order found yet. Place a web order first to generate a live tracking code.
            </p>
          )}
        </section>

        <section className="ddf-trk-col">
          <h2 className="ddf-serif" style={{ margin: "0 0 6px", fontSize: "1.5rem" }}>
            Naga City, Cebu Delivery Coverage
          </h2>
          <p style={{ margin: "0 0 14px", color: "var(--muted)", fontSize: "0.88rem" }}>
            Dispatch hub and local delivery coverage area across Naga City, Cebu.
          </p>
          <iframe
            title="Naga City Cebu Delivery Map"
            className="ddf-map-frame"
            src="https://www.openstreetmap.org/export/embed.html?bbox=123.7200%2C10.1850%2C123.7900%2C10.2350&layer=mapnik&marker=10.2097%2C123.7580"
          />
          <div style={{ marginTop: 12, fontSize: "0.84rem", color: "var(--muted)" }}>
            Studio Hub: Naga City, Cebu
          </div>
        </section>
      </div>
    </div>
  );
}