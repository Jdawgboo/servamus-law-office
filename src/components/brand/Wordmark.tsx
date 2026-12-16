import { INLINE, MONOGRAM_D, SERVAMUS_ONLY, STACKED } from "./wordmark-paths";

type Props = {
  variant?: "stacked" | "inline" | "servamus";
  className?: string;
  /** Accessible name; pass "" when the wordmark sits inside a labelled link. */
  title?: string;
};

/**
 * Servamus wordmark — outlined SVG, coloured with currentColor so it works on
 * white, soft white, charcoal and slate backgrounds.
 */
export function Wordmark({ variant = "stacked", className, title = "Servamus Law Office" }: Props) {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const };
  if (variant === "inline") {
    return (
      <svg viewBox={`0 0 ${INLINE.width} ${INLINE.height}`} className={className} fill="currentColor" {...a11y}>
        <path d={INLINE.servamus} />
        <rect x={INLINE.ruleX} y={INLINE.height * 0.12} width="1.4" height={INLINE.height * 0.76} opacity="0.5" />
        <path d={INLINE.lawOffice} />
      </svg>
    );
  }
  if (variant === "servamus") {
    return (
      <svg viewBox={`0 0 ${SERVAMUS_ONLY.width} ${SERVAMUS_ONLY.height}`} className={className} fill="currentColor" {...a11y}>
        <path d={SERVAMUS_ONLY.d} />
      </svg>
    );
  }
  return (
    <svg viewBox={`0 0 ${STACKED.width} ${STACKED.height}`} className={className} fill="currentColor" {...a11y}>
      <path d={STACKED.servamus} />
      <path d={STACKED.lawOffice} />
      {STACKED.rules.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} opacity="0.5" />
      ))}
    </svg>
  );
}

/** Geometric S monogram — two tangent arcs, the upper bowl slightly smaller than the lower. */
export function Monogram({ className, title = "Servamus", framed = false }: { className?: string; title?: string; framed?: boolean }) {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const };
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" stroke="currentColor" {...a11y}>
      {framed && <circle cx="32" cy="32" r="29.5" strokeWidth="1" opacity="0.45" />}
      <path d={MONOGRAM_D} strokeWidth="3.4" />
    </svg>
  );
}
