import { useEffect, useRef, useState } from "react";
import { useStore } from "../store";
import OrderForm from "./OrderForm";

const STATUS_TEXT = { New: "New", Replied: "Replied", Handled: "Handled" };

export default function OwnerInquiries() {
  const { inquiries, reply, handle, refresh } = useStore();
  const [sel, setSel] = useState(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [creating, setCreating] = useState(false);
  const [made, setMade] = useState(null);
  const [copied, setCopied] = useState(false);
  const msgsRef = useRef(null);

  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;
  useEffect(() => {
    const t = setInterval(() => refreshRef.current(), 15000);
    return () => clearInterval(t);
  }, []);

  const cur = inquiries.find((i) => i.id === sel) || null;
  const last = (i) => i.thread[i.thread.length - 1];
  const link = made ? `${window.location.origin}/#/track/${made.id}` : "";

  const threadLen = cur ? cur.thread.length : 0;
  useEffect(() => {
    const el = msgsRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [sel, threadLen, creating, made]);

  function pick(id) {
    setSel(id);
    setCreating(false);
    setMade(null);
    setText("");
    setCopied(false);
  }

  async function sendLink() {
    if (!cur || !made) return;
    setBusy(true);
    await reply(cur.id, `Hi ${made.customer}, your order ${made.id} is confirmed. Track it here: ${link}`);
    setBusy(false);
    setMade(null);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the link stays selectable in the box.
    }
  }

  async function send() {
    const t = text.trim();
    if (!cur || !t) return;
    setBusy(true);
    await reply(cur.id, t);
    setBusy(false);
    setText("");
  }

  return (
    <div className="ddf-orders-wrap">
      <style>{`
        .ddf-inq-split {
          display: grid;
          grid-template-columns: minmax(260px, 340px) 1fr;
          gap: 18px;
          align-items: start;
        }
        .ddf-inq-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .ddf-inq-item {
          text-align: left;
          width: 100%;
          background: var(--dash-surface);
          color: var(--dash-ink);
          border: 1px solid var(--dash-border);
          border-radius: 12px;
          padding: 14px 16px;
          cursor: pointer;
          font-family: inherit;
        }
        .ddf-inq-item:hover {
          background: var(--dash-surface-alt);
        }
        .ddf-inq-item.on {
          border-color: var(--dash-forest);
          box-shadow: 0 0 0 1px var(--dash-forest);
        }
        .ddf-inq-item p {
          margin: 6px 0 8px;
          font-size: 0.86rem;
          color: var(--dash-muted);
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }
        .ddf-inq-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .ddf-inq-tag {
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 0.74rem;
          font-weight: 700;
          background: var(--dash-forest-tint);
          color: var(--dash-forest);
          border: 1px solid var(--dash-border);
          white-space: nowrap;
        }
        .ddf-inq-tag.new {
          background: #fef3c7;
          color: #92400e;
          border-color: #f3d98b;
        }
        .ddf-owner-layout[data-theme="dark"] .ddf-inq-tag {
          color: #8fd1ae;
        }
        .ddf-owner-layout[data-theme="dark"] .ddf-inq-tag.new {
          background: #332912;
          color: #fcd34d;
          border-color: #5a4a1d;
        }
        .ddf-inq-panel {
          background: var(--dash-surface);
          border: 1px solid var(--dash-border);
          border-radius: 14px;
          padding: 20px;
        }
        .ddf-inq-msgs {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin: 16px 0;
          max-height: 420px;
          overflow-y: auto;
        }
        .ddf-inq-msg {
          max-width: 84%;
          padding: 10px 14px;
          border-radius: 14px;
          font-size: 0.92rem;
          line-height: 1.5;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }
        .ddf-inq-msg small {
          display: block;
          margin-bottom: 3px;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          opacity: 0.8;
        }
        .ddf-inq-msg.customer {
          align-self: flex-start;
          background: var(--dash-surface-alt);
          color: var(--dash-ink);
          border: 1px solid var(--dash-border);
        }
        .ddf-inq-msg.owner {
          align-self: flex-end;
          background: var(--dash-forest);
          color: var(--dash-on-forest);
        }
        .ddf-inq-area {
          width: 100%;
          padding: 11px 14px;
          border-radius: 10px;
          border: 1px solid var(--dash-border);
          background: var(--dash-surface-alt);
          color: var(--dash-ink);
          font-family: inherit;
          font-size: 0.92rem;
        }
        .ddf-btn-primary {
          border: 1px solid var(--dash-forest);
          background: var(--dash-forest);
          color: var(--dash-on-forest);
          padding: 10px 18px;
          border-radius: 10px;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
        }
        .ddf-btn-primary:hover {
          background: var(--dash-forest-hover);
        }
        .ddf-btn-primary:disabled {
          opacity: 0.6;
          cursor: default;
        }
        .ddf-inq-secondary {
          border: 1px solid var(--dash-border);
          background: var(--dash-surface);
          color: var(--dash-ink);
          padding: 10px 18px;
          border-radius: 10px;
          font-size: 0.88rem;
          font-weight: 600;
          letter-spacing: 0;
          cursor: pointer;
        }
        .ddf-inq-secondary:hover:not(:disabled) {
          background: var(--dash-surface-alt);
        }
        .ddf-inq-secondary:disabled {
          opacity: 0.6;
          cursor: default;
        }
        .ddf-inq-made h3 {
          margin: 0 0 6px;
          font-family: var(--font-display, Georgia, serif);
          font-size: 1.35rem;
          font-weight: 600;
          color: var(--dash-ink);
        }
        .ddf-inq-made p {
          margin: 0 0 12px;
          font-size: 0.9rem;
          color: var(--dash-muted);
        }
        .ddf-inq-link {
          width: 100%;
          padding: 10px 12px;
          margin-bottom: 12px;
          border-radius: 10px;
          border: 1px solid var(--dash-border);
          background: var(--dash-surface-alt);
          color: var(--dash-ink);
          font-family: inherit;
          font-size: 0.88rem;
        }
        .ddf-inq-ref {
          margin: 2px 0 0;
          font-size: 0.78rem;
          color: var(--dash-muted);
          letter-spacing: 0.04em;
        }
        @media (max-width: 860px) {
          .ddf-inq-split { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="ddf-orders-header">
        <div>
          <h1 className="ddf-orders-title">Inquiry Messages</h1>
          <p className="ddf-orders-sub">Messages customers send from the website. Replies show up on their inquiry page.</p>
        </div>
      </div>

      {inquiries.length === 0 ? (
        <div className="ddf-order-card">
          <p className="ddf-order-meta">No inquiries yet. Messages from the website contact form will appear here.</p>
        </div>
      ) : (
        <div className="ddf-inq-split">
          <div className="ddf-inq-list">
            {inquiries.map((i) => (
              <button
                key={i.id}
                type="button"
                className={`ddf-inq-item ${i.id === sel ? "on" : ""}`}
                onClick={() => pick(i.id)}
              >
                <div className="ddf-inq-top">
                  <strong>{i.name}</strong>
                  <span className={`ddf-inq-tag ${i.status === "New" ? "new" : ""}`}>{STATUS_TEXT[i.status] || i.status}</span>
                </div>
                <p>{last(i).text}</p>
              </button>
            ))}
          </div>

          <div className="ddf-inq-panel">
            {!cur ? (
              <p className="ddf-order-meta">Select an inquiry to read and reply.</p>
            ) : (
              <>
                <div className="ddf-inq-top">
                  <div>
                    <h2 className="ddf-order-customer" style={{ margin: 0 }}>{cur.name}</h2>
                    {cur.contact && <p className="ddf-order-meta">Contact: {cur.contact}</p>}
                    {cur.reference && <p className="ddf-inq-ref">Ref. {cur.reference}</p>}
                  </div>
                  <span className={`ddf-inq-tag ${cur.status === "New" ? "new" : ""}`}>{STATUS_TEXT[cur.status] || cur.status}</span>
                </div>

                {creating ? (
                  <div style={{ marginTop: 16 }}>
                    <OrderForm
                      inq={cur}
                      onDone={(o) => {
                        setCreating(false);
                        setMade(o);
                      }}
                      onCancel={() => setCreating(false)}
                    />
                  </div>
                ) : made ? (
                  <div className="ddf-inq-made" style={{ marginTop: 16 }}>
                    <h3>Order {made.id} created</h3>
                    <p>Send {made.customer} the order link so they can track the order and confirm when it arrives.</p>
                    <input
                      readOnly
                      className="ddf-inq-link"
                      value={link}
                      aria-label="Order link"
                      onFocus={(e) => e.target.select()}
                    />
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button type="button" className="ddf-btn-primary" onClick={sendLink} disabled={busy}>
                        {busy ? "Sending..." : "Send link in reply"}
                      </button>
                      <button type="button" className="ddf-inq-secondary" onClick={copyLink}>
                        {copied ? "Copied" : "Copy link"}
                      </button>
                      <button type="button" className="ddf-inq-secondary" onClick={() => setMade(null)}>
                        Close
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="ddf-inq-msgs" ref={msgsRef}>
                      {cur.thread.map((m, idx) => (
                        <div key={idx} className={`ddf-inq-msg ${m.from === "owner" ? "owner" : "customer"}`}>
                          <small>{m.from === "owner" ? "You" : cur.name}</small>
                          {m.text}
                        </div>
                      ))}
                    </div>

                    <textarea
                      rows={3}
                      className="ddf-inq-area"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="Type a reply"
                      aria-label="Reply"
                    />
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                      <button type="button" className="ddf-btn-primary" onClick={send} disabled={busy || !text.trim()}>
                        {busy ? "Sending..." : "Send reply"}
                      </button>
                      <button type="button" className="ddf-inq-secondary" onClick={() => setCreating(true)}>
                        Create order
                      </button>
                      {cur.status !== "Handled" && (
                        <button type="button" className="ddf-inq-secondary" onClick={() => handle(cur.id)}>
                          Mark as handled
                        </button>
                      )}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
