import { useState } from "react";
import CustomerNavbar from "../components/CustomerNavbar";
import { ARRANGEMENTS } from "./Home";

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export default function WebOrderForm(props) {
  const { onNavigate, cart = [], clearCart } = props;

  const initialItem = cart.length > 0 ? cart[0] : ARRANGEMENTS[0];
  const [selectedId, setSelectedId] = useState(initialItem.id);
  const [quantity, setQuantity] = useState(cart.length > 0 ? initialItem.qty : 1);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [dueDate, setDueDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [cardMessage, setCardMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  const chosen =
    ARRANGEMENTS.find((a) => a.id === selectedId) || ARRANGEMENTS[0];
  const totalAmount = chosen.price * quantity;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!customerName.trim() || !address.trim() || !dueDate) return;

    setSubmitting(true);
    const trackingCode = `DDF-${Math.floor(100000 + Math.random() * 900000)}`;
    const summaryLabel = `${quantity}x ${chosen.name}`;

    try {
      await fetch(`${API_BASE}/calendar/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          arrangement: summaryLabel,
          dueDate,
          status: "Scheduled",
          address: address.trim(),
        }),
      });
    } catch {
      // Continues with local persistence if backend is offline
    }

    const orderRecord = {
      code: trackingCode,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      arrangement: summaryLabel,
      dueDate,
      cardMessage: cardMessage.trim(),
      total: totalAmount,
      status: "Scheduled",
    };

    const existing = JSON.parse(localStorage.getItem("ddf_web_orders") || "[]");
    localStorage.setItem(
      "ddf_web_orders",
      JSON.stringify([orderRecord, ...existing])
    );

    clearCart?.();
    setCreatedOrder(orderRecord);
    setSubmitting(false);
  }

  return (
    <div>
      <CustomerNavbar active="order" {...props} />

      <style>{`
        .ddf-order-wrap {
          max-width: 1240px;
          margin: 0 auto;
          padding: 36px 20px 72px;
        }
        .ddf-order-split {
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          gap: 36px;
          align-items: start;
        }
        .ddf-picker-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
          margin-top: 16px;
        }
        .ddf-pick-item {
          border: none;
          border-bottom: 2px solid var(--border);
          background: transparent;
          padding: 0 0 12px;
          text-align: left;
          cursor: pointer;
          color: var(--ink);
        }
        .ddf-pick-item.selected {
          border-bottom-color: var(--forest);
        }
        .ddf-pick-photo {
          position: relative;
          aspect-ratio: 4 / 3;
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 8px;
        }
        .ddf-pick-photo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          -webkit-mask-image: linear-gradient(to bottom, #000 62%, rgba(0,0,0,0.28) 100%);
          mask-image: linear-gradient(to bottom, #000 62%, rgba(0,0,0,0.28) 100%);
        }
        .ddf-pick-photo::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, var(--bg) 0%, transparent 45%);
          pointer-events: none;
        }
        .ddf-order-input {
          width: 100%;
          padding: 11px 14px;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: var(--surface);
          color: var(--ink);
          font-family: var(--font-sans);
          font-size: 0.94rem;
        }
        .ddf-order-label {
          display: block;
          font-size: 0.84rem;
          font-weight: 700;
          margin-bottom: 6px;
          color: var(--ink);
        }
        @media (max-width: 900px) {
          .ddf-order-split { grid-template-columns: 1fr; }
        }
        @media (max-width: 500px) {
          .ddf-picker-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="ddf-order-wrap">
        {createdOrder ? (
          <div style={{ maxWidth: 560, margin: "24px auto", paddingBottom: 24, borderBottom: "1px solid var(--border)" }}>
            <div style={{ color: "var(--accent-ink)", fontWeight: 700, fontSize: "0.84rem", marginBottom: 6 }}>
              Order Confirmed
            </div>
            <h1 className="ddf-serif" style={{ margin: "0 0 8px", fontSize: "2.1rem", color: "var(--ink)" }}>
              Tracking Code: {createdOrder.code}
            </h1>
            <p style={{ color: "var(--muted)", margin: "0 0 20px" }}>
              Your order for <strong>{createdOrder.arrangement}</strong> scheduled on{" "}
              <strong>{createdOrder.dueDate}</strong> is logged.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => onNavigate?.(`/track/${createdOrder.code}`)}
                style={{
                  border: "none",
                  background: "var(--forest)",
                  color: "#ffffff",
                  padding: "12px 22px",
                  borderRadius: 10,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Track Delivery Live
              </button>
              <button
                type="button"
                onClick={() => setCreatedOrder(null)}
                style={{
                  border: "1px solid var(--border)",
                  background: "var(--surface)",
                  color: "var(--ink)",
                  padding: "12px 22px",
                  borderRadius: 10,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Place Another Order
              </button>
            </div>
          </div>
        ) : (
          <div className="ddf-order-split">
            <section style={{ paddingBottom: 20, borderBottom: "1px solid var(--border)" }}>
              <h1 className="ddf-serif" style={{ margin: "0 0 4px", fontSize: "2rem", color: "var(--ink)" }}>
                1. Choose Your Bouquet
              </h1>
              <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.9rem" }}>
                Tap an arrangement below to preview and select it.
              </p>

              <div className="ddf-picker-grid">
                {ARRANGEMENTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`ddf-pick-item ${selectedId === item.id ? "selected" : ""}`}
                    onClick={() => setSelectedId(item.id)}
                  >
                    <div className="ddf-pick-photo">
                      <img src={item.image} alt={item.name} />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--ink)" }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: "0.84rem", color: "var(--accent-ink)", fontWeight: 700, marginTop: 2 }}>
                      PHP {item.price.toLocaleString()}
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <section style={{ paddingBottom: 20, borderBottom: "1px solid var(--border)" }}>
              <h2 className="ddf-serif" style={{ margin: "0 0 4px", fontSize: "2rem", color: "var(--ink)" }}>
                2. Delivery Details
              </h2>
              <p style={{ margin: "0 0 18px", color: "var(--muted)", fontSize: "0.9rem" }}>
                Selected: <strong style={{ color: "var(--ink)" }}>{chosen.name}</strong> • Naga City, Cebu delivery.
              </p>

              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label className="ddf-order-label">Quantity</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                      className="ddf-order-input"
                    />
                  </div>
                  <div>
                    <label className="ddf-order-label">Delivery Date</label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      required
                      className="ddf-order-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="ddf-order-label">Recipient Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Maria Clara Santos"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="ddf-order-input"
                  />
                </div>

                <div>
                  <label className="ddf-order-label">Contact Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="09XX XXX XXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="ddf-order-input"
                  />
                </div>

                <div>
                  <label className="ddf-order-label">Complete Naga City Delivery Address</label>
                  <input
                    type="text"
                    required
                    placeholder="House/Street, Barangay, City of Naga, Cebu"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="ddf-order-input"
                  />
                </div>

                <div>
                  <label className="ddf-order-label">Gift Card Note (Optional)</label>
                  <input
                    type="text"
                    placeholder="Short message for the recipient..."
                    value={cardMessage}
                    onChange={(e) => setCardMessage(e.target.value)}
                    className="ddf-order-input"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    marginTop: 6,
                    border: "none",
                    background: "var(--forest)",
                    color: "#ffffff",
                    padding: "14px 20px",
                    borderRadius: 10,
                    fontSize: "0.98rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {submitting
                    ? "Confirming Order..."
                    : `Place Order — PHP ${totalAmount.toLocaleString()}`}
                </button>
              </form>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}