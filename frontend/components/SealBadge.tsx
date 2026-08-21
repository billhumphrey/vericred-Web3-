type SealStatus = "valid" | "revoked" | "invalid" | "pending";

const STATUS_STYLES: Record<SealStatus, { ring: string; glyph: string; bg: string }> = {
  valid: { ring: "var(--color-valid)", glyph: "var(--color-valid)", bg: "var(--color-valid-bg)" },
  revoked: { ring: "var(--color-revoked)", glyph: "var(--color-revoked)", bg: "var(--color-revoked-bg)" },
  invalid: { ring: "var(--color-revoked)", glyph: "var(--color-revoked)", bg: "var(--color-revoked-bg)" },
  pending: { ring: "var(--color-brass)", glyph: "var(--color-brass)", bg: "transparent" },
};

/**
 * A scalloped, wax-seal-style medallion — the recurring visual signature of
 * VeriCred. The notched edge and center glyph change with credential status,
 * standing in for the "stamp of authenticity" a paper certificate would use.
 */
export function SealBadge({ status, size = 96 }: { status: SealStatus; size?: number }) {
  const { ring, glyph, bg } = STATUS_STYLES[status];
  const points = 14;
  const outerR = 46;
  const innerR = 40;
  const cx = 50;
  const cy = 50;

  const path = Array.from({ length: points * 2 })
    .map((_, i) => {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (Math.PI * i) / points;
      const x = cx + r * Math.sin(angle);
      const y = cy - r * Math.cos(angle);
      return `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={`Credential status: ${status}`}
    >
      <path d={`${path} Z`} fill={bg} stroke={ring} strokeWidth={1.5} strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={30} fill="none" stroke={ring} strokeWidth={1} opacity={0.55} />

      {status === "valid" && (
        <path
          d="M35 51 L45 61 L66 39"
          fill="none"
          stroke={glyph}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {(status === "revoked" || status === "invalid") && (
        <g stroke={glyph} strokeWidth={5} strokeLinecap="round">
          <path d="M38 38 L62 62" />
          <path d="M62 38 L38 62" />
        </g>
      )}
      {status === "pending" && (
        <g fill={glyph}>
          <circle cx={50} cy={50} r={3.5} />
          <circle cx={38} cy={50} r={3.5} />
          <circle cx={62} cy={50} r={3.5} />
        </g>
      )}
    </svg>
  );
}
