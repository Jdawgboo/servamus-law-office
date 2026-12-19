import Link from "next/link";
import { categoryLabel, formatDate, type InsightSummary } from "@/lib/content-shared";

/** Typographic list of insights — date & category, then title, standfirst and byline. */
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
              {i.authorNames.length > 0 && <p className="insight-row__authors">By {i.authorNames.join(", ")}</p>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The newest piece, set larger at the head of the journal. */
export function InsightLead({ item: i }: { item: InsightSummary }) {
  return (
    <article className="insight-lead">
      <Link href={`/insights/${i.slug}`} className="insight-lead__link">
        <p className="insight-lead__meta meta">
          <span>Latest</span>
          <span>{categoryLabel(i.category, true)}</span>
          <time dateTime={i.date}>{formatDate(i.date)}</time>
        </p>
        <h2 className="insight-lead__title">{i.title}</h2>
        <div className="insight-lead__foot">
          <p className="insight-lead__excerpt">{i.excerpt}</p>
          <div>
            {i.authorNames.length > 0 && <p className="insight-lead__authors">By {i.authorNames.join(", ")}</p>}
            <span className="insight-lead__more">Read <span className="arrow" aria-hidden="true">→</span></span>
          </div>
        </div>
      </Link>
    </article>
  );
}
