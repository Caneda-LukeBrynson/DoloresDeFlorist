export default function BrandLogo({
  variant = "horizontal", // "horizontal" | "emblem"
  tone = "green",          // "green" | "white" | "charcoal"
  height = 40,
}) {
  const hex =
    tone === "white" ? "#FFFFFF" : tone === "charcoal" ? "#333333" : "#1B4D3E";

  const stemPaths = (
    <g
      fill="none"
      stroke={hex}
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M 110 92 C 145 84, 175 68, 206 44" />
      <path d="M 148 80 C 158 64, 170 50, 182 36" />
      <path
        d="M 142 82 C 134 68, 142 54, 154 50 C 156 64, 148 76, 142 82 Z"
        fill={hex}
        fillOpacity="0.18"
      />
      <path
        d="M 155 78 C 170 84, 184 82, 194 74 C 180 70, 166 72, 155 78 Z"
        fill={hex}
        fillOpacity="0.18"
      />
      <path
        d="M 182 36 C 176 26, 182 18, 189 22 C 193 28, 188 34, 182 36 Z"
        fill={hex}
        fillOpacity="0.25"
      />
      <path
        d="M 206 44 C 204 28, 214 20, 220 26 C 222 34, 214 40, 206 44 Z"
        fill={hex}
        fillOpacity="0.25"
      />
      <path
        d="M 206 44 C 218 32, 232 34, 234 42 C 226 48, 214 46, 206 44 Z"
        fill={hex}
        fillOpacity="0.25"
      />
      <path
        d="M 206 44 C 220 44, 232 52, 228 60 C 218 60, 210 52, 206 44 Z"
        fill={hex}
        fillOpacity="0.25"
      />
    </g>
  );

  if (variant === "emblem") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="95 5 155 105"
        style={{ height, width: "auto", display: "block" }}
        aria-label="Dolores de Florist Emblem"
      >
        {stemPaths}
      </svg>
    );
  }

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        height,
        userSelect: "none",
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="95 5 155 105"
        style={{ height: height * 0.92, width: "auto", display: "block", flexShrink: 0 }}
        aria-hidden="true"
      >
        {stemPaths}
      </svg>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.05, textAlign: "left" }}>
        <span
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontWeight: 700,
            fontSize: height * 0.48,
            color: hex,
            letterSpacing: "-0.01em",
            whiteSpace: "nowrap",
          }}
        >
          Dolores de Florist
        </span>
        <span
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontWeight: 700,
            fontSize: Math.max(9, height * 0.22),
            color: hex,
            opacity: 0.78,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            marginTop: 2,
          }}
        >
          Naga City
        </span>
      </div>
    </div>
  );
}