import Link from "next/link";
import type { ReactNode } from "react";

type Crumb = { label: string; href?: string };

export function PageHeader({
  eyebrow, title, lede, crumbs, children, compact = false,
}: { eyebrow?: string; title: ReactNode; lede?: ReactNode; crumbs?: Crumb[]; children?: ReactNode; compact?: boolean }) {
  return (
    <header className="page-header" data-compact={compact ? "" : undefined}>
      <div className="container">
        {crumbs && crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="breadcrumbs">
            <ol>
              <li><Link href="/">Home</Link></li>
              {crumbs.map((c) => (
                <li key={c.label}>
                  {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {eyebrow && <p className="eyebrow reveal">{eyebrow}</p>}
        <h1 className="page-header__title reveal">{title}</h1>
        {lede && <p className="page-header__lede reveal">{lede}</p>}
        {children}
      </div>
    </header>
  );
}
