/**
 * Nail Art brand symbol — pure SVG, no icon fonts/libraries.
 * Concept: a glass "thumbnail" frame + a gradient play button (the product
 * makes YouTube thumbnails) + a sparkle in the corner (AI-generated).
 * The glass frame and orange→pink→violet gradient match the hero's aesthetic.
 */
export function NailArtSymbol({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label="Nail Art 심볼"
      style={{ display: "block", overflow: "visible" }}
    >
      <defs>
        <linearGradient id="na-logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F97316" />
          <stop offset="0.5" stopColor="#DB2777" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>

      {/* Glass thumbnail frame */}
      <rect
        x="4"
        y="8"
        width="34"
        height="32"
        rx="10"
        fill="#ffffff"
        fillOpacity="0.12"
        stroke="#ffffff"
        strokeOpacity="0.38"
        strokeWidth="1.5"
      />

      {/* Play button (gradient) */}
      <path d="M18 16 L18 32 L31 24 Z" fill="url(#na-logo-g)" />

      {/* AI sparkle, top-right corner */}
      <path
        d="M0,-10 C1.4,-3 3,-1.4 10,0 C3,1.4 1.4,3 0,10 C-1.4,3 -3,1.4 -10,0 C-3,-1.4 -1.4,-3 0,-10 Z"
        transform="translate(39,10) scale(0.72)"
        fill="url(#na-logo-g)"
      />
    </svg>
  );
}

/**
 * Full brand lockup: symbol + "Nail Art" wordmark.
 * The wordmark is HTML text (crisper than SVG text) using the hero's fonts.
 */
export function NailArtLogo({
  size = 40,
  showWordmark = true,
  color = "#ffffff",
}: {
  size?: number;
  showWordmark?: boolean;
  color?: string;
}) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
      <NailArtSymbol size={size} />
      {showWordmark ? (
        <span
          style={{
            fontFamily:
              "'Indie Flower', 'Noto Sans KR', ui-sans-serif, system-ui, sans-serif",
            fontWeight: 700,
            fontSize: size * 0.5,
            letterSpacing: "-0.02em",
            color,
            whiteSpace: "nowrap",
          }}
        >
          Nail<span style={{ opacity: 0.7 }}> Art</span>
        </span>
      ) : null}
    </span>
  );
}
