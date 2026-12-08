import { useState, useEffect, useCallback } from "react";
import CustomerNavbar from "../components/CustomerNavbar";
import { ARRANGEMENTS } from "./Home";

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const MAX_QTY_PER_ITEM = 10;
const MAX_TOTAL_ITEMS_PER_ORDER = 20;

const VARIATIONS = [
  { id: "standard", label: "Standard", multiplier: 1 },
  { id: "deluxe", label: "Deluxe (+30%)", multiplier: 1.3 },
  { id: "grand", label: "Grand (+60%)", multiplier: 1.6 },
];

function getTodayLocalIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function clampInt(val, min, max) {
  const n = Math.floor(Number(val) || min);
  return Math.min(max, Math.max(min, n));
}

export default function WebOrderForm({
  onNavigate,
  onScrollAnchor,
  cart = [],
  cartCount = 0,
  addToCart,
  updateCartQty,
  clearCart,
  a11y,
  setA11y,
  theme = "light",
  onToggleTheme,
}) {
  const todayIso = getTodayLocalIso();
  const [selectedId, setSelectedId] = useState(ARRANGEMENTS[0]?.id || "promo-1");
  const [variationId, setVariationId] = useState(VARIATIONS[0].id);
  const [qty, setQty] = useState(1);
  const [dueDate, setDueDate] = useState(todayIso);
  const [customerName, setCustomerName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [address, setAddress] = useState("");
  const [giftCardNote, setGiftCardNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [orderReceipt, setOrderReceipt] = useState(null);

  const selectedArrangement =
    ARRANGEMENTS.find((item) => item.id === selectedId) || ARRANGEMENTS[0];
  const activeVariation =
    VARIATIONS.find((v) => v.id === variationId) || VARIATIONS[0];
  const unitPrice = Math.round(
    (Number(selectedArrangement?.price) || 0) * activeVariation.multiplier
  );

  const checkDayAvailability = useCallback(async (dateStr) => {
    if (!dateStr) return;
    try {
      await fetch(`${API_BASE}/calendar/day?date=${encodeURIComponent(dateStr)}`);
    } catch {
      // Optional availability check
    }
  }, []);

  useEffect(() => {
    checkDayAvailability(dueDate);
  }, [dueDate, checkDayAvailability]);

  function handleDateChange(e) {
    const val = e.target.value;
    const minNow = getTodayLocalIso();
    if (!val) {
      setDueDate("");
      return;
    }
    if (val < minNow) {
      setDueDate(minNow);
      setErrorMsg("Past dates cannot be selected. Delivery date set to today.");
    } else {
      setDueDate(val);
      setErrorMsg("");
    }
  }

  const orderLines =
    cart.length > 0
      ? cart
      : [
          {
            id: `${selectedArrangement.id}::${activeVariation.id}`,
            name: `${selectedArrangement.name} (${activeVariation.label})`,
            price: unitPrice,
            qty: clampInt(qty, 1, MAX_QTY_PER_ITEM),
          },
        ];

  const totalQty = orderLines.reduce(
    (sum, item) => sum + clampInt(item.qty, 1, MAX_QTY_PER_ITEM),
    0
  );

  const totalAmount = orderLines.reduce(
    (sum, item) =>
      sum + (Number(item.price) || 0) * clampInt(item.qty, 1, MAX_QTY_PER_ITEM),
    0
  );

  function handleAddLine() {
    if (!selectedArrangement) return;
    const addAmount = clampInt(qty, 1, MAX_QTY_PER_ITEM);
    if (totalQty + addAmount > MAX_TOTAL_ITEMS_PER_ORDER) {
      setErrorMsg(
        `Maximum of ${MAX_TOTAL_ITEMS_PER_ORDER} bouquets allowed per order.`
      );
      return;
    }

    const lineId = `${selectedArrangement.id}::${activeVariation.id}`;
    const existingLine = cart.find((c) => c.id === lineId);
    if (
      existingLine &&
      clampInt(existingLine.qty, 1, MAX_QTY_PER_ITEM) + addAmount >
        MAX_QTY_PER_ITEM
    ) {
      setErrorMsg(
        `Maximum of ${MAX_QTY_PER_ITEM} of the same arrangement variation per order.`
      );
      return;
    }

    setErrorMsg("");
    addToCart?.({
      id: lineId,
      name: `${selectedArrangement.name} (${activeVariation.label})`,
      price: unitPrice,
      image: selectedArrangement.image,
      qty: addAmount,
    });
  }

  function handleAdjustLineQty(item, delta) {
    const current = clampInt(item.qty, 1, MAX_QTY_PER_ITEM);
    if (delta > 0) {
      if (current >= MAX_QTY_PER_ITEM) {
        setErrorMsg(`Max ${MAX_QTY_PER_ITEM} per bouquet variation.`);
        return;
      }
      if (totalQty >= MAX_TOTAL_ITEMS_PER_ORDER) {
        setErrorMsg(`Max ${MAX_TOTAL_ITEMS_PER_ORDER} bouquets per order.`);
        return;
      }
    }
    setErrorMsg("");
    updateCartQty?.(item.id, delta);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setOrderReceipt(null);

    const minNow = getTodayLocalIso();
    if (!dueDate || dueDate < minNow) {
      setDueDate(minNow);
      setErrorMsg("Please choose today or a future delivery date.");
      return;
    }
    if (!customerName.trim() || !address.trim()) {
      setErrorMsg("Please complete recipient name and delivery address.");
      return;
    }
    if (totalQty > MAX_TOTAL_ITEMS_PER_ORDER) {
      setErrorMsg(
        `Please limit your order to ${MAX_TOTAL_ITEMS_PER_ORDER} bouquets or fewer.`
      );
      return;
    }

    const summaryLabel = orderLines
      .map(
        (item) =>
          `${item.name} x${clampInt(item.qty, 1, MAX_QTY_PER_ITEM)}`
      )
      .join(", ");

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/calendar/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          contactPhone: contactPhone.trim(),
          address: address.trim(),
          arrangement: summaryLabel,
          dueDate,
          status: "Scheduled",
          giftCardNote: giftCardNote.trim(),
          totalAmount,
        }),
      });
      if (!res.ok) {
        throw new Error(`Request failed (${res.status})`);
      }
      const saved = await res.json();

      setOrderReceipt({
        id: saved?.id ?? "Confirmed",
        customerName: customerName.trim(),
        contactPhone: contactPhone.trim(),
        address: address.trim(),
        dueDate,
        giftCardNote: saved?.giftCardNote ?? giftCardNote.trim(),
        items: orderLines,
        totalAmount,
      });

      if (cart.length > 0 && typeof clearCart === "function") {
        clearCart();
      }
      setCustomerName("");
      setContactPhone("");
      setAddress("");
      setGiftCardNote("");
      setQty(1);
    } catch (err) {
      setErrorMsg(`Could not place order: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <CustomerNavbar
        active="order"
        onNavigate={onNavigate}
        onScrollAnchor={onScrollAnchor}
        cart={cart}
        cartCount={cartCount}
        updateCartQty={updateCartQty}
        clearCart={clearCart}
        a11y={a11y}
        setA11y={setA11y}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      <style>{`
        .ddf-order-wrap {
          max-width: 1200px;
          margin: 0 auto;
          padding: 36px 20px 64px;
        }
        .ddf-order-head {
          padding-bottom: 18px;
          margin-bottom: 28px;
          border-bottom: 1px solid var(--border);
        }
        .ddf-order-head h1 {
          margin: 0 0 6px;
          font-size: 2.1rem;
          color: var(--ink);
        }
        .ddf-order-grid {
          display: grid;
          grid-template-columns: 1.15fr 0.85fr;
          gap: 36px;
          align-items: start;
        }
        .ddf-pick-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
        }
        .ddf-pick-item {
          border: none;
          border-bottom: 1px solid var(--border);
          background: transparent;
          color: var(--ink);
          padding: 0 0 14px;
          text-align: left;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          gap: 8px;
          transition: border-color 0.16s ease, opacity 0.16s ease;
        }
        .ddf-pick-item.is-selected {
          border-bottom: 2.5px solid var(--forest);
        }
        .ddf-pick-item:hover,
        .ddf-pick-item:focus-visible {
          border-bottom-color: var(--forest);
          opacity: 0.92;
        }
        .ddf-pick-media {
          aspect-ratio: 3 / 4;
          overflow: hidden;
          -webkit-mask-image: linear-gradient(
            to bottom,
            transparent 0%,
            #000 6%,
            #000 92%,
            transparent 100%
          );
          mask-image: linear-gradient(
            to bottom,
            transparent 0%,
            #000 6%,
            #000 92%,
            transparent 100%
          );
        }
        .ddf-pick-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .ddf-pick-price {
          font-size: 0.88rem;
          color: var(--muted);
          font-weight: 600;
        }
        .ddf-var-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 14px;
          padding-top: 14px;
          border-top: 1px solid var(--border);
        }
        .ddf-var-btn {
          border: 1px solid var(--border);
          background: var(--surface);
          color: var(--ink);
          padding: 8px 12px;
          border-radius: 9px;
          font-size: 0.84rem;
          font-weight: 600;
          cursor: pointer;
        }
        .ddf-var-btn.active {
          background: var(--forest);
          color: #ffffff;
          border-color: var(--forest);
        }
        .ddf-order-items {
          margin-top: 20px;
          padding-top: 14px;
          border-top: 1px solid var(--border);
        }
        .ddf-order-line {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 8px 0;
          border-bottom: 1px solid var(--border);
          font-size: 0.9rem;
        }
        .ddf-order-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .ddf-order-label {
          display: block;
          font-weight: 600;
          font-size: 0.9rem;
          margin-bottom: 6px;
          color: var(--ink);
        }
        .ddf-order-input {
          width: 100%;
          padding: 11px 14px;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: var(--surface);
          color: var(--ink);
          font-family: var(--font-sans);
          font-size: 0.95rem;
        }
        .ddf-order-submit {
          margin-top: 8px;
          border: none;
          background: var(--forest);
          color: var(--on-accent);
          padding: 13px 20px;
          border-radius: 10px;
          font-weight: 700;
          font-size: 0.96rem;
          cursor: pointer;
        }
        .ddf-order-submit:hover {
          background: var(--forest-dark);
        }
        .ddf-receipt-box {
          padding: 18px 20px;
          margin-bottom: 24px;
          border-radius: 12px;
          background: var(--forest-tint);
          border: 1px solid var(--forest);
          color: var(--ink);
        }
        @media (max-width: 900px) {
          .ddf-order-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 540px) {
          .ddf-pick-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <main className="ddf-order-wrap">
        <div className="ddf-order-head">
          <h1 className="ddf-serif">Order Flowers Online</h1>
          <p style={{ margin: 0, color: "var(--muted)" }}>
            Max {MAX_QTY_PER_ITEM} per bouquet variation • Max{" "}
            {MAX_TOTAL_ITEMS_PER_ORDER} bouquets per order • Naga City, Cebu
            delivery.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            style={{
              padding: "12px 16px",
              marginBottom: 20,
              borderRadius: 10,
              background: "var(--danger-bg)",
              border: `1px solid var(--danger-border)`,
              color: "var(--danger-ink)",
              fontWeight: 600,
            }}
          >
            {errorMsg}
          </div>
        )}

        {orderReceipt && (
          <section aria-label="Order Confirmation" className="ddf-receipt-box">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <h2 className="ddf-serif" style={{ margin: 0, fontSize: "1.5rem" }}>
                Order Confirmed — Ref #{orderReceipt.id}
              </h2>
              <strong>Delivery Date: {orderReceipt.dueDate}</strong>
            </div>
            <p style={{ margin: "6px 0 10px", fontSize: "0.9rem" }}>
              Recipient: <strong>{orderReceipt.customerName}</strong> •{" "}
              {orderReceipt.address}
            </p>
            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 8 }}>
              <strong style={{ fontSize: "0.88rem" }}>Items:</strong>
              <ul style={{ margin: "6px 0 0", paddingLeft: 18, fontSize: "0.9rem" }}>
                {orderReceipt.items.map((item) => {
                  const q = clampInt(item.qty, 1, MAX_QTY_PER_ITEM);
                  return (
                    <li key={item.id}>
                      {item.name} × {q} (PHP{" "}
                      {((Number(item.price) || 0) * q).toLocaleString()})
                    </li>
                  );
                })}
              </ul>
            </div>
            {orderReceipt.giftCardNote && (
              <p style={{ margin: "10px 0 0", fontSize: "0.9rem" }}>
                <strong>Gift Card Note:</strong> &ldquo;{orderReceipt.giftCardNote}&rdquo;
              </p>
            )}
            <div style={{ marginTop: 10, fontWeight: 700, fontSize: "1rem" }}>
              Total: PHP {Number(orderReceipt.totalAmount).toLocaleString()}
            </div>
          </section>
        )}

        <div className="ddf-order-grid">
          <section aria-label="Choose Your Bouquet">
            <h2 className="ddf-serif" style={{ margin: "0 0 4px", fontSize: "1.6rem" }}>
              1. Choose Bouquet &amp; Variation
            </h2>
            <p style={{ margin: "0 0 18px", color: "var(--muted)", fontSize: "0.9rem" }}>
              Tap a bouquet and variation to preview.
            </p>

            <div className="ddf-pick-grid">
              {ARRANGEMENTS.map((item) => {
                const isSelected = selectedArrangement?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`ddf-pick-item ${isSelected ? "is-selected" : ""}`}
                    onClick={() => setSelectedId(item.id)}
                  >
                    <div className="ddf-pick-media">
                      <img src={item.image} alt={item.name} />
                    </div>
                    <strong style={{ fontSize: "0.98rem" }}>{item.name}</strong>
                    <span className="ddf-pick-price">
                      Base PHP {Number(item.price).toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="ddf-var-row" role="group" aria-label="Variations">
              {VARIATIONS.map((v) => {
                const vPrice = Math.round(
                  (Number(selectedArrangement?.price) || 0) * v.multiplier
                );
                return (
                  <button
                    key={v.id}
                    type="button"
                    className={`ddf-var-btn ${variationId === v.id ? "active" : ""}`}
                    onClick={() => setVariationId(v.id)}
                  >
                    {v.label} — PHP {vPrice.toLocaleString()}
                  </button>
                );
              })}
            </div>

            <div className="ddf-order-items">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <strong style={{ fontSize: "0.95rem" }}>
                  Order Summary ({totalQty}/{MAX_TOTAL_ITEMS_PER_ORDER} bouquets)
                </strong>
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={() => clearCart?.()}
                    style={{
                      border: "none",
                      background: "transparent",
                      color: "var(--muted)",
                      fontSize: "0.82rem",
                      textDecoration: "underline",
                      cursor: "pointer",
                    }}
                  >
                    Reset list
                  </button>
                )}
              </div>

              {orderLines.map((item) => {
                const q = clampInt(item.qty, 1, MAX_QTY_PER_ITEM);
                const lineSubtotal = (Number(item.price) || 0) * q;
                return (
                  <div key={item.id} className="ddf-order-line">
                    <div>
                      <strong>{item.name}</strong>
                      <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                        PHP {(Number(item.price) || 0).toLocaleString()} each • PHP{" "}
                        {lineSubtotal.toLocaleString()}
                      </div>
                    </div>
                    {cart.length > 0 && (
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => handleAdjustLineQty(item, -1)}
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: 6,
                            border: "1px solid var(--border)",
                            background: "var(--surface)",
                            color: "var(--ink)",
                            cursor: "pointer",
                          }}
                        >
                          -
                        </button>
                        <span style={{ fontWeight: 700, minWidth: 18, textAlign: "center" }}>
                          {q}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAdjustLineQty(item, 1)}
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: 6,
                            border: "1px solid var(--border)",
                            background: "var(--surface)",
                            color: "var(--ink)",
                            cursor: "pointer",
                          }}
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <form onSubmit={handleSubmit} className="ddf-order-form">
            <h2 className="ddf-serif" style={{ margin: 0, fontSize: "1.6rem" }}>
              2. Delivery Details
            </h2>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label htmlFor="ddf-order-qty" className="ddf-order-label">
                  Quantity (1–{MAX_QTY_PER_ITEM})
                </label>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    id="ddf-order-qty"
                    type="number"
                    min={1}
                    max={MAX_QTY_PER_ITEM}
                    value={qty}
                    onChange={(e) =>
                      setQty(clampInt(e.target.value, 1, MAX_QTY_PER_ITEM))
                    }
                    className="ddf-order-input"
                  />
                  <button
                    type="button"
                    onClick={handleAddLine}
                    style={{
                      border: "1px solid var(--forest)",
                      background: "var(--surface)",
                      color: "var(--ink)",
                      borderRadius: 10,
                      padding: "0 12px",
                      fontWeight: 700,
                      fontSize: "0.82rem",
                      whiteSpace: "nowrap",
                      cursor: "pointer",
                    }}
                  >
                    + Add
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="ddf-order-date" className="ddf-order-label">
                  Delivery Date
                </label>
                <input
                  id="ddf-order-date"
                  type="date"
                  min={todayIso}
                  value={dueDate}
                  onChange={handleDateChange}
                  required
                  className="ddf-order-input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ddf-recipient-name" className="ddf-order-label">
                Recipient Full Name
              </label>
              <input
                id="ddf-recipient-name"
                type="text"
                required
                placeholder="e.g., Maria Clara Santos"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="ddf-order-input"
              />
            </div>

            <div>
              <label htmlFor="ddf-contact-phone" className="ddf-order-label">
                Contact Number
              </label>
              <input
                id="ddf-contact-phone"
                type="tel"
                placeholder="09XX XXX XXXX"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="ddf-order-input"
              />
            </div>

            <div>
              <label htmlFor="ddf-delivery-address" className="ddf-order-label">
                Delivery Address (Naga City, Cebu)
              </label>
              <input
                id="ddf-delivery-address"
                type="text"
                required
                placeholder="Street, Barangay, landmark..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="ddf-order-input"
              />
            </div>

            <div>
              <label htmlFor="ddf-gift-note" className="ddf-order-label">
                Gift Card Note (Optional)
              </label>
              <textarea
                id="ddf-gift-note"
                rows={3}
                maxLength={240}
                placeholder="Write a personal note for the recipient..."
                value={giftCardNote}
                onChange={(e) => setGiftCardNote(e.target.value)}
                className="ddf-order-input"
              />
            </div>

            <button type="submit" disabled={submitting} className="ddf-order-submit">
              {submitting
                ? "Submitting Order..."
                : `Place Order (${totalQty} bouquet${totalQty === 1 ? "" : "s"}) — PHP ${totalAmount.toLocaleString()}`}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}