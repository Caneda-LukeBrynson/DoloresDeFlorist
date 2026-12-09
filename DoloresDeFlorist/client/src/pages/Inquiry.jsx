import { useCallback, useEffect, useState } from "react";
import CustomerNavbar from "../components/CustomerNavbar";
import { useStore } from "../store";

const KEY = "ddf_inquiries";

export function readSavedInquiries() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

// The reference link is the only key to an inquiry, so the browser remembers it for the customer.
export function rememberInquiry(ref, name) {
  const rest = readSavedInquiries().filter((i) => i.ref !== ref);
  try {
    localStorage.setItem(KEY, JSON.stringify([{ ref, name, at: new Date().toISOString() }, ...rest].slice(0, 20)));
  } catch {
    // storage unavailable
  }
}

const STATUS_TEXT = { New: "Waiting for a reply", Replied: "Replied", Handled: "Answered" };

// Makes links in a message tappable, such as the order tracking link the owner sends.
function linkify(text) {
  return text.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <a key={i} href={part} style={{ color: "inherit", textDecoration: "underline", fontWeight: 700 }}>
        {part}
      </a>
    ) : (
      part
    )
  );
}

export default function Inquiry(props) {
  const { code = "", onNavigate, onScrollAnchor } = props;
  const { getInquiry, messageInquiry } = useStore();
  const [inq, setInq] = useState(null);
  const [err, setErr] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const saved = readSavedInquiries();
  const [rows, setRows] = useState({});
  const [refInput, setRefInput] = useState("");

  const load = useCallback(async () => {
    if (!code) return;
    const r = await getInquiry(code);
    if (r.error) {
      setErr(r.error);
      setInq(null);
    } else {
      setInq(r.data);
      setErr("");
      // An inquiry opened with a reference code joins this device's list.
      if (!readSavedInquiries().some((s) => s.ref === code)) rememberInquiry(code, r.data.name);
    }
  }, [code]);

  // Look for owner replies every 15 seconds while the thread is open.
  useEffect(() => {
    setInq(null);
    setErr("");
    load();
    if (!code) return undefined;
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [code]);

  // On the list view, look up each saved inquiry so the customer can see which ones have a reply.
  useEffect(() => {
    if (code) return undefined;
    let live = true;
    const refs = readSavedInquiries().map((s) => s.ref);
    Promise.all(refs.map((ref) => getInquiry(ref).then((r) => [ref, r]))).then((all) => {
      if (!live) return;
      const next = {};
      all.forEach(([ref, r]) => {
        next[ref] = r.error ? { missing: true } : { status: r.data.status, last: r.data.thread[r.data.thread.length - 1] };
      });
      setRows(next);
    });
    return () => {
      live = false;
    };
  }, [code]);

  function openByRef(e) {
    e.preventDefault();
    const ref = refInput.trim().toUpperCase();
    if (ref) onNavigate?.(`/inquiry/${ref}`);
  }

  async function send(e) {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setBusy(true);
    const r = await messageInquiry(code, t);
    setBusy(false);
    if (r.error) {
      setErr(r.error);
    } else {
      setInq(r.data);
      setText("");
      setErr("");
    }
  }

  function goToForm() {
    if (onScrollAnchor) onScrollAnchor("contact-studio");
    else if (onNavigate) onNavigate("/");
  }

  return (
    <div>
      <CustomerNavbar active="inquiry" {...props} />

      <style>{`
        .ddf-inq-wrap {
          max-width: 760px;
          margin: 0 auto;
          padding: 36px 20px 64px;
        }
        .ddf-inq-head {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding-bottom: 14px;
          border-bottom: 1px solid var(--border);
        }
        .ddf-inq-pill {
          background: var(--forest-tint);
          color: var(--accent-ink);
          border: 1px solid var(--border);
          padding: 4px 12px;
          border-radius: 999px;
          font-size: 0.8rem;
          font-weight: 700;
          white-space: nowrap;
        }
        .ddf-inq-thread {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin: 20px 0;
        }
        .ddf-inq-bubble {
          max-width: 82%;
          padding: 11px 14px;
          border-radius: 14px;
          font-size: 0.94rem;
          line-height: 1.5;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }
        .ddf-inq-bubble small {
          display: block;
          margin-bottom: 3px;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          opacity: 0.8;
        }
        .ddf-inq-bubble.owner {
          align-self: flex-start;
          background: var(--surface-alt);
          color: var(--ink);
          border: 1px solid var(--border);
        }
        .ddf-inq-bubble.customer {
          align-self: flex-end;
          background: var(--forest);
          color: #ffffff;
        }
        .ddf-inq-input {
          width: 100%;
          padding: 11px 14px;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: var(--surface);
          color: var(--ink);
          font-family: var(--font-sans);
          font-size: 0.94rem;
        }
        .ddf-inq-btn {
          border: none;
          background: var(--forest);
          color: #ffffff;
          padding: 10px 20px;
          border-radius: 10px;
          font-weight: 700;
          cursor: pointer;
        }
        .ddf-inq-btn:disabled {
          opacity: 0.6;
          cursor: default;
        }
        .ddf-inq-btn.secondary {
          background: var(--surface);
          color: var(--ink);
          border: 1px solid var(--border);
        }
        .ddf-inq-snippet {
          margin-top: 4px;
          font-size: 0.88rem;
          color: var(--muted);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          max-width: 100%;
        }
        .ddf-inq-refform {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 22px;
          padding: 16px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 12px;
        }
        .ddf-inq-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 14px 0;
          border-bottom: 1px solid var(--border);
        }
      `}</style>

      <main className="ddf-inq-wrap">
        {code ? (
          <>
            <div className="ddf-inq-head">
              <h1 className="ddf-serif" style={{ margin: 0, fontSize: "2rem" }}>Your Inquiry</h1>
              {inq && <span className="ddf-inq-pill">{STATUS_TEXT[inq.status] || inq.status}</span>}
            </div>

            <p style={{ color: "var(--muted)", fontSize: "0.84rem", margin: "10px 0 0" }}>
              Reference code: <strong style={{ color: "var(--ink)", letterSpacing: "0.06em" }}>{code}</strong>
              {" "}Keep it to open this inquiry on another device.
            </p>

            {err && !inq && (
              <p style={{ color: "var(--danger-ink)", marginTop: 18 }} role="alert">{err}</p>
            )}
            {!inq && !err && <p style={{ color: "var(--muted)", marginTop: 18 }}>Loading your inquiry...</p>}

            {inq && (
              <>
                <div className="ddf-inq-thread" aria-live="polite">
                  {inq.thread.map((m, i) => (
                    <div key={i} className={`ddf-inq-bubble ${m.from === "owner" ? "owner" : "customer"}`}>
                      <small>{m.from === "owner" ? "Dolores de Florist" : "You"}</small>
                      {linkify(m.text)}
                    </div>
                  ))}
                </div>

                <form onSubmit={send} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <textarea
                    rows={3}
                    className="ddf-inq-input"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Write a message to our florist desk..."
                    aria-label="Your message"
                  />
                  {err && <div style={{ color: "var(--danger-ink)", fontSize: "0.86rem" }} role="alert">{err}</div>}
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button type="submit" className="ddf-inq-btn" disabled={busy || !text.trim()}>
                      {busy ? "Sending..." : "Send message"}
                    </button>
                    <button type="button" className="ddf-inq-btn secondary" onClick={load}>
                      Check for replies
                    </button>
                  </div>
                </form>
              </>
            )}

            <p style={{ marginTop: 26 }}>
              <button type="button" className="ddf-inq-btn secondary" onClick={() => onNavigate?.("/inquiry")}>
                All my inquiries
              </button>
            </p>
          </>
        ) : (
          <>
            <h1 className="ddf-serif" style={{ margin: 0, fontSize: "2rem" }}>My Inquiries</h1>
            <p style={{ color: "var(--muted)", margin: "6px 0 18px" }}>
              Inquiries you sent from this device. Open one to read our replies or write back.
            </p>
            {saved.length === 0 ? (
              <p style={{ color: "var(--muted)" }}>You have not sent an inquiry yet.</p>
            ) : (
              <div>
                {saved.map((s) => {
                  const row = rows[s.ref];
                  return (
                    <div key={s.ref} className="ddf-inq-row">
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                          <strong>{s.name}</strong>
                          {row && !row.missing && (
                            <span className="ddf-inq-pill">{STATUS_TEXT[row.status] || row.status}</span>
                          )}
                        </div>
                        <div style={{ color: "var(--muted)", fontSize: "0.84rem" }}>
                          {new Date(s.at).toLocaleString()} · {s.ref}
                        </div>
                        {row && row.missing && (
                          <div style={{ color: "var(--danger-ink)", fontSize: "0.84rem" }}>
                            We could not find this inquiry anymore.
                          </div>
                        )}
                        {row && !row.missing && row.last && (
                          <div className="ddf-inq-snippet">
                            {row.last.from === "owner" ? "Dolores de Florist: " : "You: "}
                            {row.last.text}
                          </div>
                        )}
                      </div>
                      <button type="button" className="ddf-inq-btn" onClick={() => onNavigate?.(`/inquiry/${s.ref}`)}>
                        Open
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
            <form onSubmit={openByRef} className="ddf-inq-refform">
              <label htmlFor="ddf-inq-ref" style={{ fontWeight: 700, fontSize: "0.88rem" }}>
                Have a reference code from another device?
              </label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  id="ddf-inq-ref"
                  className="ddf-inq-input"
                  style={{ flex: 1, minWidth: 180 }}
                  value={refInput}
                  onChange={(e) => setRefInput(e.target.value)}
                  placeholder="Enter reference code"
                  maxLength={20}
                />
                <button type="submit" className="ddf-inq-btn secondary" disabled={!refInput.trim()}>
                  Open
                </button>
              </div>
            </form>
            <p style={{ marginTop: 22 }}>
              <button type="button" className="ddf-inq-btn secondary" onClick={goToForm}>
                Send a new inquiry
              </button>
            </p>
          </>
        )}
      </main>
    </div>
  );
}
