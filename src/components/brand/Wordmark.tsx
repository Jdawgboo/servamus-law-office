import { DIVIDER, MONOGRAM_D, SERVAMUS_ONLY, STACKED } from "./wordmark-paths";

type Props = {
  variant?: "divider" | "stacked" | "servamus";
  className?: string;
  /** Accessible name; pass "" when the wordmark sits inside a labelled link. */
  title?: string;
};

/**
 * Servamus wordmark — outlined SVG, coloured with currentColor so it works on
 * white, soft white, charcoal and slate backgrounds.
 *
 * The divider lockup (SERVAMUS | LAW) is the primary mark. LAW takes the accent
 * colour from --wordmark-accent (slate blue by default) and the rule from
 * --wordmark-rule, so dark surfaces can lighten both.
 */
export function Wordmark({ variant = "divider", className, title = "Servamus Law" }: Props) {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true as const };
  if (variant === "divider") {
    return (
      <svg viewBox={`0 0 ${DIVIDER.width} ${DIVIDER.height}`} className={className} fill="currentColor" {...a11y}>
        <path d={DIVIDER.servamus} />
        <rect className="wordmark__rule" x={DIVIDER.ruleX} y="0" width={DIVIDER.ruleW} height={DIVIDER.height} />
        <path className="wordmark__law" d={DIVIDER.law} />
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
      <path d={STACKED.law} />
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
