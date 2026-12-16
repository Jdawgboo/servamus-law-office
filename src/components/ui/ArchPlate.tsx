/**
 * Architectural image slot. Renders a quiet, monochrome architectural study as
 * a placeholder until the firm supplies photography (facades, stairwells,
 * light on stone or glass — never gavels, scales or courtrooms).
 */
type Variant = "fins" | "planes" | "stair";

export function ArchPlate({ variant = "fins", label = "Architectural photograph to be supplied", className, ratio = "4 / 5" }: { variant?: Variant; label?: string; className?: string; ratio?: string }) {
  const id = `ap-${variant}`;
  return (
    <figure className={`arch-plate ${className ?? ""}`} style={{ aspectRatio: ratio }}>
      <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F7F8F9" />
            <stop offset="1" stopColor="#DCE4EA" />
          </linearGradient>
          <linearGradient id={`${id}-fin`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#C2CFD9" />
            <stop offset="1" stopColor="#E8ECEF" />
          </linearGradient>
        </defs>
        <rect width="400" height="500" fill={`url(#${id}-sky)`} />
        {variant === "fins" &&
          Array.from({ length: 14 }).map((_, i) => {
            const x = 20 + i * 30 + i * i * 0.9;
            const w = 6 + i * 0.9;
            return <path key={i} d={`M${x} ${-10 + i * 6}L${x + w} ${-10 + i * 6}L${x + w * 1.5} 520L${x + w * 0.4} 520Z`} fill={`url(#${id}-fin)`} opacity={0.35 + i * 0.04} />;
          })}
        {variant === "planes" && (
          <g>
            <path d="M-20 140L260 60L260 560L-20 560Z" fill="#E8ECEF" opacity="0.8" />
            <path d="M120 0L420 90L420 520L120 520Z" fill="#C2CFD9" opacity="0.38" />
            <path d="M210 210L420 160L420 520L210 520Z" fill="#879DAD" opacity="0.18" />
            <path d="M-20 140L260 60" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.9" />
            <path d="M120 0L420 90" stroke="#FFFFFF" strokeWidth="1" opacity="0.7" />
          </g>
        )}
        {variant === "stair" &&
          Array.from({ length: 11 }).map((_, i) => (
            <g key={i}>
              <rect x={-10 + i * 22} y={500 - (i + 1) * 40} width="420" height="40" fill="#E8ECEF" opacity={0.3 + i * 0.05} />
              <path d={`M${-10 + i * 22} ${500 - (i + 1) * 40}H410`} stroke="#FFFFFF" strokeWidth="1.2" />
            </g>
          ))}
      </svg>
      <figcaption className="arch-plate__caption">{label}</figcaption>
    </figure>
  );
}
