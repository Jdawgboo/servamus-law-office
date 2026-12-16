import type { ReactNode } from "react";

/** Editorial row: a quiet label column beside the content column. */
export function RowSection({ label, id, children, className = "" }: { label: string; id?: string; children: ReactNode; className?: string }) {
  const hid = id ? `${id}-label` : undefined;
  return (
    <section id={id} className={`row-section ${className}`} aria-labelledby={hid}>
      <h2 id={hid} className="row-section__label">{label}</h2>
      <div className="row-section__body">{children}</div>
    </section>
  );
}

/** Simple list with hairline separators. Renders nothing when empty. */
export function LineList({ items, columns = 1 }: { items: ReactNode[]; columns?: 1 | 2 }) {
  if (!items.length) return null;
  return (
    <ul className="line-list" data-cols={columns}>
      {items.map((it, i) => <li key={i}>{it}</li>)}
    </ul>
  );
}
