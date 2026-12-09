import { useState } from "react";
import CustomerNavbar from "../components/CustomerNavbar";
import BrandLogo from "../components/BrandLogo";
import { useStore } from "../store";
import { rememberInquiry } from "./Inquiry";

export const ARRANGEMENTS = [
  {
    id: "promo-1",
    name: "Blush Rose & Ribbon Bouquet",
    category: "Romantic",
    stems: "Fresh Pink Roses + Ribbon",
    price: 1800,
    tag: "Latest",
    desc: "Hand-wrapped pink roses with satin ribbon prepared for Naga City delivery.",
    image: "/images/latest/promotional1.jpg",
  },
  {
    id: "promo-2",
    name: "Lilac & Rose Studio Bouquet",
    category: "Romantic",
    stems: "Roses + Botanical Accent",
    price: 2100,
    tag: "Latest",
    desc: "Pastel wrap floral arrangement conditioned fresh at our studio.",
    image: "/images/latest/promotional2.jpg",
  },
  {
    id: "promo-3",
    name: "Rose & Lily Arrangement",
    category: "Celebration",
    stems: "Roses + Lilies + Greenery",
    price: 2350,
    tag: "Latest",
    desc: "Vibrant blooms paired with lilies for celebrations and special occasions.",
    image: "/images/latest/promotional3.jpg",
  },
  {
    id: "promo-4",
    name: "Crimson & Blush Rose Bouquet",
    category: "Milestones",
    stems: "Crimson & Blush Roses + Lace",
    price: 2200,
    tag: "Latest",
    desc: "Rich crimson and blush roses accented with textured wrap and bow.",
    image: "/images/latest/promotional4.jpg",
  },
];

export default function Home(props) {
  const { onNavigate, onScrollAnchor, addToCart, theme = "light" } = props;
  const [selectedCategory, setSelectedCategory] = useState("All");
  const { sendInquiry } = useStore();
  const [contactSent, setContactSent] = useState(false);
  const [contactForm, setContactForm] = useState({ name: "", contact: "", message: "" });
  const [contactBusy, setContactBusy] = useState(false);
  const [contactErr, setContactErr] = useState("");
  const [contactRef, setContactRef] = useState("");
  const setContactField = (k) => (e) => setContactForm((f) => ({ ...f, [k]: e.target.value }));

  // Sends the message to the florist desk. The reference code is the customer's private key to the thread.
  async function submitContact(e) {
    e.preventDefault();
    setContactErr("");
    setContactBusy(true);
    const r = await sendInquiry({
      name: contactForm.name.trim(),
      contact: contactForm.contact.trim(),
      message: contactForm.message.trim(),
    });
    setContactBusy(false);
    if (r.error) {
      setContactErr(r.error);
      return;
    }
    rememberInquiry(r.inquiry.reference, r.inquiry.name);
    setContactRef(r.inquiry.reference);
    setContactForm({ name: "", contact: "", message: "" });
    setContactSent(true);
  }

  const heroImage = "/images/latest/promotional1.jpg";

  const filtered =
    selectedCategory === "All"
      ? ARRANGEMENTS
      : ARRANGEMENTS.filter((a) => a.category === selectedCategory);

  function handleSelectBouquet(item) {
    addToCart?.(item);
    onNavigate?.("/order");
  }

  return (
    <div>
      <CustomerNavbar active="home" {...props} />

      <style>{`
        #hero-top,
        #collections,
        #studio-promise,
        #contact-studio {
          scroll-margin-top: 84px;
        }
        .ddf-full-hero {
          position: relative;
          width: 100%;
          min-height: 500px;
          background: linear-gradient(115deg, #13382d 0%, #1b4d3e 52%, #245f4d 100%);
          color: #ffffff;
          overflow: hidden;
          display: flex;
          align-items: center;
          border-bottom: 1px solid var(--border);
        }
        .ddf-full-hero-bg {
          position: absolute;
          top: 0;
          right: 0;
          bottom: 0;
          width: 56%;
          background-size: cover;
          background-position: center;
          opacity: 0.72;
          -webkit-mask-image: linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 28%, #000 72%);
          mask-image: linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 28%, #000 72%);
        }
        .ddf-full-hero-vignette {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            rgba(19, 56, 45, 0.96) 0%,
            rgba(27, 77, 62, 0.84) 44%,
            rgba(27, 77, 62, 0.18) 100%
          );
          pointer-events: none;
        }
        .ddf-full-hero-inner {
          position: relative;
          z-index: 2;
          max-width: 1280px;
          width: 100%;
          margin: 0 auto;
          padding: 56px 20px;
        }
        .ddf-open-section {
          max-width: 1280px;
          margin: 0 auto;
          padding: 52px 20px;
          border-bottom: 1px solid var(--border);
        }
        .ddf-open-section:last-of-type {
          border-bottom: none;
        }
        .ddf-section-head {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: flex-end;
          gap: 14px;
          margin-bottom: 24px;
        }
        .ddf-filter-chip {
          border: 1px solid var(--border);
          background: var(--surface);
          color: var(--ink);
          padding: 8px 16px;
          border-radius: 999px;
          font-weight: 600;
          font-size: 0.86rem;
          cursor: pointer;
        }
        .ddf-filter-chip.active {
          background: var(--forest);
          color: #ffffff;
          border-color: var(--forest);
        }

        /* Borderless, line-divided latest poster gallery (not cards) */
        .ddf-latest-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 28px;
        }
        .ddf-latest-entry {
          display: flex;
          flex-direction: column;
          padding-bottom: 18px;
          border-bottom: 1px solid var(--border);
        }
        .ddf-latest-poster {
          aspect-ratio: 3 / 4;
          overflow: hidden;
          margin-bottom: 14px;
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
        .ddf-latest-poster img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .ddf-promise-list {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 28px;
        }
        .ddf-promise-col {
          padding-top: 12px;
          border-top: 2px solid var(--forest);
        }
        .ddf-contact-split {
          display: grid;
          grid-template-columns: 1fr 1.1fr;
          gap: 36px;
          align-items: start;
        }
        .ddf-line-input {
          width: 100%;
          padding: 11px 14px;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: var(--surface);
          color: var(--ink);
          font-family: var(--font-sans);
          font-size: 0.94rem;
        }
        @media (max-width: 980px) {
          .ddf-latest-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .ddf-promise-list { grid-template-columns: 1fr; }
          .ddf-contact-split { grid-template-columns: 1fr; }
        }
        @media (max-width: 560px) {
          .ddf-latest-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <section id="hero-top" className="ddf-full-hero">
        <div
          className="ddf-full-hero-bg"
          style={{ backgroundImage: `url("${heroImage}")` }}
          aria-hidden="true"
        />
        <div className="ddf-full-hero-vignette" aria-hidden="true" />
        <div className="ddf-full-hero-inner">
          <div style={{ maxWidth: 600 }}>
            <h1
              className="ddf-serif"
              style={{
                margin: "0 0 14px",
                fontSize: "clamp(2.2rem, 4.1vw, 3.3rem)",
                lineHeight: 1.08,
                color: "#ffffff",
              }}
            >
              Handcrafted floral arrangements delivered across Naga City, Cebu.
            </h1>
            <p style={{ margin: "0 0 24px", color: "rgba(255,255,255,0.9)", fontSize: "1.02rem" }}>
              Fresh morning stems conditioned at our studio. Order online with live delivery tracking and daily capacity care.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <button
                type="button"
                onClick={() => onNavigate?.("/order")}
                style={{
                  background: "#ffffff",
                  color: "#143a2f",
                  border: "none",
                  padding: "13px 22px",
                  borderRadius: 10,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Order Flowers Now
              </button>
              <button
                type="button"
                onClick={() => onScrollAnchor?.("collections")}
                style={{
                  background: "rgba(255,255,255,0.14)",
                  color: "#ffffff",
                  border: "1px solid rgba(255,255,255,0.36)",
                  padding: "13px 22px",
                  borderRadius: 10,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Explore Latest
              </button>
            </div>
          </div>
        </div>
      </section>

      <section id="collections" className="ddf-open-section">
        <div className="ddf-section-head">
          <div>
            <h2 className="ddf-serif" style={{ margin: 0, fontSize: "2rem" }}>
              Latest Arrangements
            </h2>
            <p style={{ margin: "4px 0 0", color: "var(--muted)" }}>
              Featured arrangements from our latest studio collection.
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {["All", "Romantic", "Celebration", "Milestones"].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`ddf-filter-chip ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="ddf-latest-grid">
          {filtered.map((item) => (
            <div key={item.id} className="ddf-latest-entry">
              <div className="ddf-latest-poster">
                <img src={item.image} alt={item.name} />
              </div>
              <span
                style={{
                  fontSize: "0.74rem",
                  fontWeight: 700,
                  color: "var(--accent-ink)",
                  marginBottom: 4,
                }}
              >
                {item.stems}
              </span>
              <h3 className="ddf-serif" style={{ margin: "0 0 6px", fontSize: "1.35rem" }}>
                {item.name}
              </h3>
              <p style={{ margin: "0 0 14px", fontSize: "0.88rem", color: "var(--muted)", flex: 1 }}>
                {item.desc}
              </p>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: 10,
                  borderTop: "1px solid var(--border)",
                }}
              >
                <strong>PHP {item.price.toLocaleString()}</strong>
                <button
                  type="button"
                  onClick={() => handleSelectBouquet(item)}
                  style={{
                    border: "none",
                    background: "var(--forest)",
                    color: "#ffffff",
                    padding: "9px 15px",
                    borderRadius: 9,
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                  }}
                >
                  Order Bouquet
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="studio-promise" className="ddf-open-section">
        <div className="ddf-section-head">
          <div>
            <h2 className="ddf-serif" style={{ margin: 0, fontSize: "2rem" }}>
              Why Us
            </h2>
            <p style={{ margin: "4px 0 0", color: "var(--muted)" }}>
              Thoughtful florist standards from stem selection to doorstep handoff.
            </p>
          </div>
        </div>

        <div className="ddf-promise-list">
          <div className="ddf-promise-col">
            <h3 className="ddf-serif" style={{ margin: "0 0 6px", fontSize: "1.35rem" }}>
              20-Order Daily Quality Cap
            </h3>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--muted)" }}>
              We cap studio production at 20 orders per day so every bouquet receives care.
            </p>
          </div>
          <div className="ddf-promise-col">
            <h3 className="ddf-serif" style={{ margin: "0 0 6px", fontSize: "1.35rem" }}>
              Naga City, Cebu Dispatch
            </h3>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--muted)" }}>
              Local delivery across Naga City with clear status tracking.
            </p>
          </div>
          <div className="ddf-promise-col">
            <h3 className="ddf-serif" style={{ margin: "0 0 6px", fontSize: "1.35rem" }}>
              Live Order Tracking
            </h3>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--muted)" }}>
              Track your order status and delivery details anytime.
            </p>
          </div>
        </div>
      </section>

      <section id="contact-studio" className="ddf-open-section">
        <div className="ddf-contact-split">
          <div>
            <BrandLogo
              variant="horizontal"
              tone={theme === "dark" ? "white" : "green"}
              height={42}
            />
            <h2 className="ddf-serif" style={{ fontSize: "2rem", margin: "14px 0 8px" }}>
              Contact Our Studio
            </h2>
            <p style={{ color: "var(--muted)", margin: "0 0 20px", fontSize: "0.94rem" }}>
              Questions about custom arrangements or delivery dates in Naga City, Cebu?
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: "0.92rem" }}>
              <div style={{ paddingBottom: 8, borderBottom: "1px solid var(--border)" }}>
                <strong>Location:</strong> Naga City, Cebu
              </div>
              <div style={{ paddingBottom: 8, borderBottom: "1px solid var(--border)" }}>
                <strong>Hours:</strong> Monday – Sunday, 7:30 AM – 7:00 PM
              </div>
              <div>
                <strong>Email:</strong> hello@doloresdeflorist.ph
              </div>
            </div>
          </div>

          <div>
            <h3 className="ddf-serif" style={{ margin: "0 0 12px", fontSize: "1.45rem" }}>
              Send a Message
            </h3>
            {contactSent ? (
              <div
                style={{
                  padding: 14,
                  borderLeft: "3px solid var(--forest)",
                  color: "var(--accent-ink)",
                  fontWeight: 600,
                }}
              >
                Thank you. Your message has been sent.
                <div style={{ fontWeight: 500, fontSize: "0.88rem", color: "var(--muted)", margin: "6px 0 12px" }}>
                  Your reference code is <strong style={{ color: "var(--ink)", letterSpacing: "0.06em" }}>{contactRef}</strong>.
                  We will reply on your inquiry page.
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => onNavigate?.(`/inquiry/${contactRef}`)}
                    style={{
                      border: "none",
                      background: "var(--forest)",
                      color: "#ffffff",
                      padding: "10px 20px",
                      borderRadius: 10,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    View my inquiry
                  </button>
                  <button
                    type="button"
                    onClick={() => setContactSent(false)}
                    style={{
                      border: "1px solid var(--border)",
                      background: "var(--surface)",
                      color: "var(--ink)",
                      padding: "10px 20px",
                      borderRadius: 10,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Send another message
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={submitContact}
                style={{ display: "flex", flexDirection: "column", gap: 12 }}
              >
                <input
                  type="text"
                  required
                  maxLength={100}
                  placeholder="Your Full Name"
                  aria-label="Your full name"
                  className="ddf-line-input"
                  value={contactForm.name}
                  onChange={setContactField("name")}
                />
                <input
                  type="tel"
                  required
                  maxLength={100}
                  placeholder="Mobile Number"
                  aria-label="Mobile number"
                  className="ddf-line-input"
                  value={contactForm.contact}
                  onChange={setContactField("contact")}
                />
                <textarea
                  rows={3}
                  required
                  maxLength={2000}
                  placeholder="How can we help?"
                  aria-label="Your message"
                  className="ddf-line-input"
                  value={contactForm.message}
                  onChange={setContactField("message")}
                />
                {contactErr && (
                  <div role="alert" style={{ color: "var(--danger-ink)", fontSize: "0.86rem", fontWeight: 600 }}>
                    {contactErr}
                  </div>
                )}
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                  <button
                    type="submit"
                    disabled={contactBusy}
                    style={{
                      border: "none",
                      background: "var(--forest)",
                      color: "#ffffff",
                      padding: "11px 22px",
                      borderRadius: 10,
                      fontWeight: 700,
                      cursor: contactBusy ? "default" : "pointer",
                      opacity: contactBusy ? 0.7 : 1,
                    }}
                  >
                    {contactBusy ? "Sending..." : "Send Message"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate?.("/inquiry")}
                    style={{
                      border: "none",
                      background: "transparent",
                      color: "var(--accent-ink)",
                      padding: "11px 4px",
                      fontWeight: 700,
                      cursor: "pointer",
                      textDecoration: "underline",
                    }}
                  >
                    My inquiries
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
      <footer
        style={{
          background: "#1B4D3E",
          color: "#ffffff",
          padding: "28px 24px",
          marginTop: 48,
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <BrandLogo variant="horizontal" tone="white" height={38} />
          <span style={{ fontSize: "0.86rem", color: "rgba(255, 255, 255, 0.88)" }}>
            &copy; 2026 Dolores de Florist &mdash; City of Naga, Cebu
          </span>
        </div>
      </footer>
    </div>
  );
}