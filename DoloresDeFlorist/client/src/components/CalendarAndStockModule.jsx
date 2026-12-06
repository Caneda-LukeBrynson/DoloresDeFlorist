import { useState, useEffect, useCallback } from "react";

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const DEFAULT_MAX_ORDERS_PER_DAY = 20;

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function formatLocalDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function CalendarAndStockModule({ mode = "calendar" }) {
  const today = new Date();
  const todayStr = formatLocalDate(today);

  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [monthSummary, setMonthSummary] = useState(null);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [dayOrders, setDayOrders] = useState([]);
  const [loadingCalendar, setLoadingCalendar] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [arrangement, setArrangement] = useState("");
  const [dueDate, setDueDate] = useState(todayStr);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  const [stockItems, setStockItems] = useState([]);
  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("Flower");
  const [quantity, setQuantity] = useState(25);
  const [threshold, setThreshold] = useState(10);
  const [unit, setUnit] = useState("stems");
  const [submittingStock, setSubmittingStock] = useState(false);

  const [banner, setBanner] = useState(null);

  const showBanner = useCallback((type, text) => {
    setBanner({ type, text });
  }, []);

  const loadMonthSummary = useCallback(async () => {
    setLoadingCalendar(true);
    try {
      const res = await fetch(`${API_BASE}/calendar/month?year=${year}&month=${month}`);
      if (!res.ok) throw new Error("Calendar load failed");
      const data = await res.json();
      setMonthSummary(data);
    } catch {
      setMonthSummary(null);
    } finally {
      setLoadingCalendar(false);
    }
  }, [year, month]);

  const loadOrdersForDate = useCallback(async (dateStr) => {
    if (!dateStr) return;
    try {
      const res = await fetch(`${API_BASE}/calendar/orders?date=${encodeURIComponent(dateStr)}`);
      if (!res.ok) throw new Error("Day orders load failed");
      const data = await res.json();
      setDayOrders(Array.isArray(data) ? data : []);
    } catch {
      setDayOrders([]);
    }
  }, []);

  const loadStock = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/stock`);
      if (!res.ok) throw new Error("Stock load failed");
      const data = await res.json();
      setStockItems(Array.isArray(data) ? data : []);
    } catch {
      setStockItems([]);
    }
  }, []);

  useEffect(() => {
    loadMonthSummary();
  }, [loadMonthSummary]);

  useEffect(() => {
    loadOrdersForDate(selectedDate);
  }, [selectedDate, loadOrdersForDate]);

  useEffect(() => {
    loadStock();
  }, [loadStock]);

  function stepMonth(delta) {
    let nextMonth = month + delta;
    let nextYear = year;
    if (nextMonth < 1) {
      nextMonth = 12;
      nextYear -= 1;
    } else if (nextMonth > 12) {
      nextMonth = 1;
      nextYear += 1;
    }
    setYear(nextYear);
    setMonth(nextMonth);
  }

  async function handleAddOrder(e) {
    e.preventDefault();
    if (!customerName.trim() || !arrangement.trim() || !dueDate) return;
    setSubmittingOrder(true);
    try {
      const res = await fetch(`${API_BASE}/calendar/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          arrangement: arrangement.trim(),
          dueDate,
          status: "Scheduled",
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      setCustomerName("");
      setArrangement("");
      setSelectedDate(dueDate);
      showBanner("success", `Order scheduled for ${dueDate}.`);
      await Promise.all([loadMonthSummary(), loadOrdersForDate(dueDate)]);
    } catch {
      showBanner("error", "Could not save order. Check Spring Boot on port 8080.");
    } finally {
      setSubmittingOrder(false);
    }
  }

  async function handleAddStock(e) {
    e.preventDefault();
    if (!itemName.trim()) return;
    setSubmittingStock(true);
    try {
      const res = await fetch(`${API_BASE}/stock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: itemName.trim(),
          category,
          quantity: Math.max(0, Number(quantity) || 0),
          lowStockThreshold: Math.max(0, Number(threshold) || 0),
          unit: unit.trim() || "stems",
        }),
      });
      if (!res.ok) throw new Error("Stock save failed");
      setItemName("");
      setQuantity(25);
      setThreshold(10);
      showBanner("success", "Added item to inventory.");
      await loadStock();
    } catch {
      showBanner("error", "Could not add stock item.");
    } finally {
      setSubmittingStock(false);
    }
  }

  async function handleAdjustStock(id, delta) {
    try {
      await fetch(`${API_BASE}/stock/${id}/adjust`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delta }),
      });
      await loadStock();
    } catch {
      showBanner("error", "Could not update count.");
    }
  }

  const maxPerDay = monthSummary?.maxOrdersPerDay ?? DEFAULT_MAX_ORDERS_PER_DAY;
  const monthLabel = `${MONTH_NAMES[(month - 1 + 12) % 12]} ${year}`;
  const lowStockItems = stockItems.filter(
    (item) => Number(item.quantity) <= Number(item.lowStockThreshold)
  );

  return (
    <div style={{ maxWidth: 1040, margin: "0 auto" }}>
      <style>{`
        .ddf-line-field {
          padding: 10px 12px;
          border-radius: 9px;
          border: 1px solid var(--border);
          background: var(--surface);
          color: var(--ink);
          font-family: var(--font-sans);
          font-size: 0.9rem;
        }
        .ddf-line-btn {
          border: 1px solid var(--border);
          background: var(--surface);
          color: var(--ink);
          padding: 8px 14px;
          border-radius: 9px;
          font-weight: 600;
          font-size: 0.86rem;
          cursor: pointer;
        }
        .ddf-line-btn:hover {
          background: var(--forest-tint);
        }
        .ddf-line-primary {
          border: none;
          background: var(--forest);
          color: #ffffff;
          padding: 10px 16px;
          border-radius: 9px;
          font-weight: 700;
          font-size: 0.88rem;
          cursor: pointer;
        }
        .ddf-cal-grid-open {
          display: grid;
          grid-template-columns: repeat(7, minmax(0, 1fr));
          gap: 8px;
          padding-bottom: 24px;
          margin-bottom: 24px;
          border-bottom: 1px solid var(--border);
        }
        .ddf-day-open {
          border: 1px solid var(--border);
          background: var(--surface);
          color: var(--ink);
          border-radius: 10px;
          padding: 10px;
          text-align: left;
          cursor: pointer;
          min-height: 72px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .ddf-day-open.selected {
          border: 2px solid var(--forest);
          background: var(--forest-tint);
        }
        .ddf-day-open.over {
          border: 2px solid var(--danger-border);
          background: var(--danger-bg);
        }
        @media (max-width: 640px) {
          .ddf-cal-grid-open { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
      `}</style>

      {banner && (
        <div
          style={{
            padding: "12px 16px",
            borderBottom: "1px solid var(--border)",
            marginBottom: 18,
            color: banner.type === "error" ? "var(--danger-ink)" : "var(--accent-ink)",
            fontWeight: 600,
          }}
        >
          {banner.text}
        </div>
      )}

      {mode === "stock" ? (
        <div>
          <div style={{ paddingBottom: 14, borderBottom: "1px solid var(--border)", marginBottom: 20 }}>
            <h1 className="ddf-serif" style={{ margin: "0 0 4px", fontSize: "2rem", color: "var(--ink)" }}>
              Flower &amp; Supply Stock
            </h1>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.9rem" }}>
              Track how many stems or wrappers you have left. Use +5 or -5 as flowers are used or restocked.
            </p>
          </div>

          {lowStockItems.length > 0 && (
            <div
              style={{
                padding: "12px 16px",
                borderLeft: "3px solid var(--danger-border)",
                background: "var(--danger-bg)",
                color: "var(--danger-ink)",
                marginBottom: 20,
                fontSize: "0.88rem",
                fontWeight: 600,
              }}
            >
              Low on stock: {lowStockItems.map((i) => `${i.name} (${i.quantity} ${i.unit})`).join(", ")}
            </div>
          )}

          <form
            onSubmit={handleAddStock}
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr auto",
              gap: 10,
              paddingBottom: 20,
              marginBottom: 16,
              borderBottom: "1px solid var(--border)",
            }}
          >
            <input
              type="text"
              placeholder="Item name (e.g., Red Roses)"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              required
              className="ddf-line-field"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="ddf-line-field"
            >
              <option value="Flower">Flower</option>
              <option value="Supply">Supply</option>
            </select>
            <input
              type="number"
              min={0}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Count"
              required
              className="ddf-line-field"
            />
            <input
              type="number"
              min={0}
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              placeholder="Low alert"
              required
              className="ddf-line-field"
            />
            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="stems"
              className="ddf-line-field"
            />
            <button type="submit" disabled={submittingStock} className="ddf-line-primary">
              {submittingStock ? "Saving..." : "+ Add"}
            </button>
          </form>

          {stockItems.length === 0 ? (
            <p style={{ color: "var(--muted)" }}>No stock items added yet.</p>
          ) : (
            <div>
              {stockItems.map((item) => {
                const isLow = Number(item.quantity) <= Number(item.lowStockThreshold);
                return (
                  <div
                    key={item.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 12,
                      padding: "14px 4px",
                      borderBottom: "1px solid var(--border)",
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: "0.98rem", color: "var(--ink)" }}>{item.name}</strong>
                      <div style={{ fontSize: "0.84rem", color: isLow ? "var(--danger-ink)" : "var(--muted)" }}>
                        {isLow
                          ? `Low stock — alert set at ${item.lowStockThreshold} ${item.unit}`
                          : `${item.category} • Restock alert at ${item.lowStockThreshold} ${item.unit}`}
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <button type="button" className="ddf-line-btn" onClick={() => handleAdjustStock(item.id, -5)}>
                        -5
                      </button>
                      <strong style={{ minWidth: 68, textAlign: "center", color: "var(--ink)" }}>
                        {item.quantity} {item.unit}
                      </strong>
                      <button type="button" className="ddf-line-btn" onClick={() => handleAdjustStock(item.id, 5)}>
                        +5
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              paddingBottom: 14,
              borderBottom: "1px solid var(--border)",
              marginBottom: 20,
            }}
          >
            <div>
              <h1 className="ddf-serif" style={{ margin: "0 0 4px", fontSize: "2rem", color: "var(--ink)" }}>
                Order Calendar
              </h1>
              <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.9rem" }}>
                Daily limit: {maxPerDay} orders/day. Click a day to see its scheduled orders.
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button type="button" className="ddf-line-btn" onClick={() => stepMonth(-1)}>
                Prev
              </button>
              <strong style={{ fontSize: "1rem", minWidth: 124, textAlign: "center", color: "var(--ink)" }}>
                {monthLabel}
              </strong>
              <button type="button" className="ddf-line-btn" onClick={() => stepMonth(1)}>
                Next
              </button>
            </div>
          </div>

          {loadingCalendar ? (
            <p style={{ color: "var(--muted)" }}>Loading calendar...</p>
          ) : (
            <div className="ddf-cal-grid-open">
              {(monthSummary?.days || []).map((d) => {
                const isSelected = d.date === selectedDate;
                const isOver = Boolean(d.overbooked);
                return (
                  <button
                    key={d.date}
                    type="button"
                    onClick={() => setSelectedDate(d.date)}
                    className={`ddf-day-open ${isSelected ? "selected" : ""} ${isOver ? "over" : ""}`}
                  >
                    <strong style={{ fontSize: "0.92rem" }}>Day {d.dayOfMonth}</strong>
                    <span style={{ fontSize: "0.78rem", color: isOver ? "var(--danger-ink)" : "var(--muted)" }}>
                      {d.orderCount}/{d.maxPerDay ?? maxPerDay} orders
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 32 }}>
            <div>
              <h2 className="ddf-serif" style={{ margin: "0 0 10px", fontSize: "1.45rem", color: "var(--ink)" }}>
                Orders on {selectedDate}
              </h2>
              {dayOrders.length === 0 ? (
                <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
                  No orders scheduled for this date.
                </p>
              ) : (
                <div>
                  {dayOrders.map((ord) => (
                    <div
                      key={ord.id}
                      style={{
                        padding: "10px 0",
                        borderBottom: "1px solid var(--border)",
                        fontSize: "0.9rem",
                      }}
                    >
                      <strong style={{ color: "var(--ink)" }}>{ord.customerName}</strong> — {ord.arrangement}
                      {ord.address && (
                        <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                          Address: {ord.address}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleAddOrder} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <h2 className="ddf-serif" style={{ margin: "0 0 4px", fontSize: "1.45rem", color: "var(--ink)" }}>
                Schedule Order on Calendar
              </h2>
              <input
                type="text"
                placeholder="Customer Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                className="ddf-line-field"
              />
              <input
                type="text"
                placeholder="Arrangement (e.g., Cream Rose Bouquet)"
                value={arrangement}
                onChange={(e) => setArrangement(e.target.value)}
                required
                className="ddf-line-field"
              />
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
                className="ddf-line-field"
              />
              <button type="submit" disabled={submittingOrder} className="ddf-line-primary" style={{ alignSelf: "flex-start" }}>
                {submittingOrder ? "Saving..." : "Add to Calendar"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}