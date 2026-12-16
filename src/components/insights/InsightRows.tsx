import Link from "next/link";
import { categoryLabel, formatDate, type InsightSummary } from "@/lib/content-shared";

/** Typographic list of insights — date & category, title, standfirst, authors. */
export function InsightRows({ items, compact = false }: { items: InsightSummary[]; compact?: boolean }) {
  return (
    <ul className="insight-rows" data-compact={compact ? "" : undefined}>
      {items.map((i) => (
        <li key={i.slug}>
          <Link href={`/insights/${i.slug}`} className="insight-row">
            <p className="insight-row__meta meta">
              <time dateTime={i.date}>{formatDate(i.date)}</time>
              <span>{categoryLabel(i.category, true)}</span>
            </p>
            <div className="insight-row__main">
              <h3 className="insight-row__title">{i.title}</h3>
              {!compact && <p className="insight-row__excerpt">{i.excerpt}</p>}
              <p className="insight-row__authors">{i.authorNames.join(", ")}</p>
            </div>
            <span className="insight-row__arrow" aria-hidden="true">→</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
