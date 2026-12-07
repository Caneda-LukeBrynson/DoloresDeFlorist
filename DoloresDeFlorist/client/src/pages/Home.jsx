import { useState } from "react";
import CustomerNavbar from "../components/CustomerNavbar";
import BrandLogo from "../components/BrandLogo";
import { useStore } from "../store";
import { rememberInquiry } from "./Inquiry";

const assetModules = import.meta.glob("../assets/*.{png,jpg,jpeg,webp,avif}", {
  eager: true,
  import: "default",
});
const assetEntries = Object.entries(assetModules);

function pickAsset(keywords, fallbackIndex = 0) {
  for (const kw of keywords) {
    const found = assetEntries.find(([path]) =>
      path.toLowerCase().includes(kw.toLowerCase())
    );
    if (found) return found[1];
  }
  if (assetEntries.length > 0) {
    return assetEntries[fallbackIndex % assetEntries.length][1];
  }
  return "https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=1200&q=80";
}

export const ARRANGEMENTS = [
  {
    id: "cream-rose",
    name: "Ivory & Cream Rose Bouquet",
    category: "Romantic",
    stems: "12 Fresh Roses",
    price: 1800,
    tag: "Most Ordered",
    rating: "4.9",
    desc: "Hand-tied cream roses wrapped in matte botanical paper with satin ribbon.",
    image: pickAsset(["cream", "ivory", "white", "rose"], 0),
  },
  {
    id: "crimson-velvet",
    name: "Crimson Velvet Dozen",
    category: "Romantic",
    stems: "12 Long-Stem Red Roses",
    price: 2200,
    tag: "Anniversary",
    rating: "5.0",
    desc: "Deep ruby roses conditioned at dawn and paired with fresh eucalyptus.",
    image: pickAsset(["red", "crimson", "velvet", "romantic"], 1),
  },
  {
    id: "sunlit-meadow",
    name: "Sunlit Sunflower & Daisy Mix",
    category: "Celebration",
    stems: "5 Sunflowers + Daisies",
    price: 1550,
    tag: "Celebration",
    rating: "4.9",
    desc: "Radiant golden sunflowers accented with white daisies and seasonal foliage.",
    image: pickAsset(["sunflower", "yellow", "daisy", "sun"], 2),
  },
  {
    id: "pastel-peony",
    name: "Blush Garden Keepsake Box",
    category: "Milestones",
    stems: "18 Mixed Pastel Blooms",
    price: 2500,
    tag: "Signature",
    rating: "5.0",
    desc: "Soft blush roses, lisianthus, and baby's breath in a structured gift box.",
    image: pickAsset(["blush", "pink", "pastel", "box", "peony"], 3),
  },
];

export default function Home(props) {
  const { onNavigate, onScrollAnchor, addToCart, theme = "light" } = props;
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [contactSent, setContactSent] = useState(false);
  const { sendInquiry } = useStore();
  const [contactRef, setContactRef] = useState("");
  const [contactErr, setContactErr] = useState("");
  const [contactBusy, setContactBusy] = useState(false);
  const [inqForm, setInqForm] = useState({ name: "", contact: "", message: "" });
  const setInq = (k) => (e) => setInqForm((f) => ({ ...f, [k]: e.target.value }));

  async function submitInquiry(e) {
    e.preventDefault();
    setContactErr("");
    setContactBusy(true);
    const r = await sendInquiry(inqForm);
    setContactBusy(false);
    if (r.error) {
      setContactErr(r.error);
      return;
    }
    rememberInquiry(r.inquiry.reference, r.inquiry.name);
    setContactRef(r.inquiry.reference);
    setContactSent(true);
  }

  const heroImage = pickAsset(["hero", "banner", "bouquet", "studio"], 0);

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
          min-height: 520px;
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
          width: 58%;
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
          padding: 60px 20px;
        }
        .ddf-hero-copy {
          max-width: 600px;
        }
        .ddf-pill-badge {
          display: inline-flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.16);
          border: 1px solid rgba(255, 255, 255, 0.28);
          color: #ffffff;
          padding: 6px 14px;
          border-radius: 999px;
          font-size: 0.8rem;
          font-weight: 600;
          margin-bottom: 16px;
        }
        .ddf-full-hero h1 {
          margin: 0 0 14px;
          font-size: clamp(2.2rem, 4.1vw, 3.35rem);
          line-height: 1.06;
          font-weight: 700;
          color: #ffffff;
        }
        .ddf-full-hero p {
          margin: 0 0 26px;
          color: rgba(255, 255, 255, 0.9);
          font-size: 1.04rem;
        }
        .ddf-hero-btns {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }
        .ddf-btn-light {
          background: #ffffff;
          color: #143a2f;
          border: none;
          padding: 13px 24px;
          border-radius: 10px;
          font-weight: 700;
          font-size: 0.95rem;
          cursor: pointer;
        }
        .ddf-btn-ghost-light {
          background: rgba(255, 255, 255, 0.14);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.36);
          padding: 13px 22px;
          border-radius: 10px;
          font-weight: 600;
          font-size: 0.95rem;
          cursor: pointer;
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
        .ddf-section-head h2 {
          margin: 0;
          font-size: 2rem;
          color: var(--ink);
        }
        .ddf-filter-bar {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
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

        .ddf-bouquet-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 24px;
        }
        .ddf-bouquet-item {
          display: flex;
          flex-direction: column;
          padding-bottom: 18px;
          border-bottom: 1px solid var(--border);
        }
        .ddf-masked-photo {
          position: relative;
          aspect-ratio: 4 / 3;
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 12px;
        }
        .ddf-masked-photo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          -webkit-mask-image: linear-gradient(to bottom, #000 62%, rgba(0,0,0,0.28) 100%);
          mask-image: linear-gradient(to bottom, #000 62%, rgba(0,0,0,0.28) 100%);
        }
        .ddf-masked-photo::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, var(--bg) 0%, transparent 45%);
          pointer-events: none;
        }
        .ddf-photo-tag {
          position: relative;
          z-index: 2;
          font-size: 0.74rem;
          font-weight: 700;
          color: var(--accent-ink);
          margin-bottom: 4px;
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
        .ddf-line-input::placeholder {
          color: var(--muted);
        }
        @media (max-width: 980px) {
          .ddf-bouquet-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .ddf-promise-list { grid-template-columns: 1fr; }
          .ddf-contact-split { grid-template-columns: 1fr; }
          .ddf-full-hero-bg {
            width: 100%;
            opacity: 0.34;
            -webkit-mask-image: linear-gradient(to top, transparent 0%, rgba(0,0,0,0.6) 60%, #000 100%);
            mask-image: linear-gradient(to top, transparent 0%, rgba(0,0,0,0.6) 60%, #000 100%);
          }
          .ddf-full-hero-vignette {
            background: linear-gradient(180deg, rgba(19, 56, 45, 0.78) 0%, rgba(19, 56, 45, 0.95) 100%);
          }
        }
        @media (max-width: 560px) {
          .ddf-bouquet-grid { grid-template-columns: 1fr; }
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
          <div className="ddf-hero-copy">
            <div className="ddf-pill-badge">
              Complimentary Handwritten Gift Card Included
            </div>
            <h1 className="ddf-serif">
              Handcrafted floral arrangements delivered across Naga City, Cebu.
            </h1>
            <p>
              Fresh morning stems conditioned at our Poblacion studio. Order
              online in under two minutes with live delivery tracking and
              daily capacity care.
            </p>
            <div className="ddf-hero-btns">
              <button
                type="button"
                className="ddf-btn-light"
                onClick={() => onNavigate?.("/order")}
              >
                Order Flowers Now
              </button>
              <button
                type="button"
                className="ddf-btn-ghost-light"
                onClick={() => onScrollAnchor?.("collections")}
              >
                Explore Bouquets
              </button>
            </div>
          </div>
        </div>
      </section>

      <section id="collections" className="ddf-open-section">
        <div className="ddf-section-head">
          <div>
            <h2 className="ddf-serif">Curated Studio Bouquets</h2>
            <p style={{ margin: "4px 0 0", color: "var(--muted)" }}>
              Select an arrangement to add it to your bag and pick your delivery date.
            </p>
          </div>

          <div className="ddf-filter-bar" role="group" aria-label="Filter bouquets">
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

        <div className="ddf-bouquet-grid">
          {filtered.map((item) => (
            <article key={item.id} className="ddf-bouquet-item">
              <div className="ddf-masked-photo">
                <img src={item.image} alt={item.name} />
              </div>
              <span className="ddf-photo-tag">
                {item.tag} • {item.stems}
              </span>
              <h3 className="ddf-serif" style={{ margin: "0 0 6px", fontSize: "1.35rem", color: "var(--ink)" }}>
                {item.name}
              </h3>
              <p style={{ margin: "0 0 14px", fontSize: "0.88rem", color: "var(--muted)", flex: 1 }}>
                {item.desc}
              </p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong style={{ fontSize: "1.05rem", color: "var(--ink)" }}>
                  PHP {item.price.toLocaleString()}
                </strong>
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
            </article>
          ))}
        </div>
      </section>

      <section id="studio-promise" className="ddf-open-section">
        <div className="ddf-section-head">
          <div>
            <h2 className="ddf-serif">Crafted for Memorable Moments</h2>
            <p style={{ margin: "4px 0 0", color: "var(--muted)" }}>
              Thoughtful florist standards from stem selection to doorstep handoff.
            </p>
          </div>
        </div>

        <div className="ddf-promise-list">
          <div className="ddf-promise-col">
            <h3 className="ddf-serif" style={{ margin: "0 0 6px", fontSize: "1.35rem", color: "var(--ink)" }}>
              20-Order Daily Quality Cap
            </h3>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--muted)" }}>
              We cap studio production at 20 arrangements per day so every bouquet receives unhurried attention.
            </p>
          </div>

          <div className="ddf-promise-col">
            <h3 className="ddf-serif" style={{ margin: "0 0 6px", fontSize: "1.35rem", color: "var(--ink)" }}>
              Direct Naga City Dispatch
            </h3>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--muted)" }}>
              Dedicated local riders deliver across Poblacion, Tuyan, Inoburan, Minglanilla border, and San Fernando.
            </p>
          </div>

          <div className="ddf-promise-col">
            <h3 className="ddf-serif" style={{ margin: "0 0 6px", fontSize: "1.35rem", color: "var(--ink)" }}>
              Live Order Confirmation
            </h3>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--muted)" }}>
              Receive an instant tracking code upon checkout and confirm receipt directly when your flowers arrive.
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
            <h2 className="ddf-serif" style={{ fontSize: "2rem", margin: "14px 0 8px", color: "var(--ink)" }}>
              Visit or Message Our Naga Studio
            </h2>
            <p style={{ color: "var(--muted)", margin: "0 0 20px", fontSize: "0.94rem" }}>
              Planning a custom wedding bouquet, sympathy wreath, or bulk corporate arrangement? Reach our florist desk directly.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: "0.92rem", color: "var(--ink)" }}>
              <div style={{ paddingBottom: 8, borderBottom: "1px solid var(--border)" }}>
                <strong>Studio Address:</strong> Central Poblacion, City of Naga, 6037 Cebu
              </div>
              <div style={{ paddingBottom: 8, borderBottom: "1px solid var(--border)" }}>
                <strong>Hours:</strong> Monday – Sunday, 7:30 AM – 7:00 PM
              </div>
              <div style={{ paddingBottom: 8, borderBottom: "1px solid var(--border)" }}>
                <strong>Phone / Viber:</strong> 0936 348 7471
              </div>
              <div>
                <strong>Email:</strong> hello@doloresdeflorist.ph
              </div>
            </div>
          </div>

          <div style={{ paddingLeft: 4 }}>
            <h3 className="ddf-serif" style={{ margin: "0 0 12px", fontSize: "1.45rem", color: "var(--ink)" }}>
              Send a Quick Inquiry
            </h3>
            {contactSent ? (
              <div style={{ padding: 14, borderLeft: "3px solid var(--forest)", color: "var(--accent-ink)", fontWeight: 600 }}>
                Thank you. Your inquiry has been received by our Naga City florist desk.
                <div style={{ marginTop: 10, fontWeight: 500, color: "var(--muted)", fontSize: "0.9rem" }}>
                  We will reply on your inquiry page. Keep an eye out there.
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate?.(`/inquiry/${contactRef}`)}
                  style={{
                    marginTop: 10,
                    border: "none",
                    background: "var(--forest)",
                    color: "#ffffff",
                    padding: "9px 18px",
                    borderRadius: 10,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  View my inquiry
                </button>
              </div>
            ) : (
              <form
                onSubmit={submitInquiry}
                style={{ display: "flex", flexDirection: "column", gap: 12 }}
              >
                <input type="text" required placeholder="Your Full Name" className="ddf-line-input" value={inqForm.name} onChange={setInq("name")} />
                <input type="tel" required placeholder="Mobile Number (09XX XXX XXXX)" className="ddf-line-input" value={inqForm.contact} onChange={setInq("contact")} />
                <textarea
                  rows={3}
                  required
                  value={inqForm.message}
                  onChange={setInq("message")}
                  placeholder="Preferred flowers, colors, or target delivery date..."
                  className="ddf-line-input"
                />
                {contactErr && (
                  <div style={{ color: "var(--danger-ink)", fontSize: "0.86rem" }} role="alert">{contactErr}</div>
                )}
                <button
                  type="submit"
                  disabled={contactBusy}
                  style={{
                    alignSelf: "flex-start",
                    border: "none",
                    background: "var(--forest)",
                    color: "#ffffff",
                    padding: "11px 22px",
                    borderRadius: 10,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {contactBusy ? "Sending..." : "Send Inquiry"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer style={{ background: "var(--forest)", color: "#ffffff", padding: "30px 20px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 20 }}>
          <BrandLogo variant="horizontal" tone="white" height={38} />
          <p style={{ margin: 0, color: "rgba(255,255,255,0.84)", fontSize: "0.88rem" }}>
            © {new Date().getFullYear()} Dolores de Florist — City of Naga, Cebu.
          </p>
        </div>
      </footer>
    </div>
  );
}