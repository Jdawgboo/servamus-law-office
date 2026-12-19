"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { InsightLead, InsightRows } from "./InsightRows";
import { CATEGORIES, type InsightSummary } from "@/lib/content-shared";

type Option = { value: string; label: string };

/**
 * Insights index, presented like a journal: quiet category links, a keyword
 * search, and the finer filters (expertise, author, year) folded behind
 * "Refine". With no filter applied the newest piece leads the page.
 * All filters live in the URL, so any view can be shared.
 */
export function InsightsExplorer({ items, areas, authors }: { items: InsightSummary[]; areas: Option[]; authors: Option[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const category = params.get("category") ?? "";
  const area = params.get("area") ?? "";
  const author = params.get("author") ?? "";
  const year = params.get("year") ?? "";
  const qParam = params.get("q") ?? "";
  const [q, setQ] = useState(qParam);
  const refined = Boolean(area || author || year);
  const [refineOpen, setRefineOpen] = useState(refined);

  useEffect(() => setQ(qParam), [qParam]);
  useEffect(() => {
    if (refined) setRefineOpen(true);
  }, [refined]);

  const years = useMemo(() => Array.from(new Set(items.map((i) => i.date.slice(0, 4)))).sort().reverse(), [items]);
  const categories = CATEGORIES.filter((c) => items.some((i) => i.category === c.id));

  const update = (patch: Record<string, string>) => {
    // Read the live URL (not a render-time snapshot) so debounced updates never resurrect cleared filters.
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  /* Debounce keyword into the URL so results are shareable */
  useEffect(() => {
    if (q === qParam) return;
    const id = window.setTimeout(() => update({ q: q.trim() }), 250);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const filtered = useMemo(() => {
    const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter(
      (i) =>
        (!category || i.category === category) &&
        (!area || i.practiceAreas.includes(area)) &&
        (!author || i.authors.includes(author)) &&
        (!year || i.date.startsWith(year)) &&
        terms.every((t) => i.searchText.includes(t)),
    );
  }, [items, q, category, area, author, year]);

  const active = Boolean(category || refined || q.trim());
  const [lead, ...rest] = !active && filtered.length > 1 ? filtered : [undefined, ...filtered];

  return (
    <div className="explorer">
      <div className="explorer__bar">
        <nav className="explorer__cats" aria-label="Filter by category">
          <button type="button" className="explorer__cat" aria-pressed={!category} onClick={() => update({ category: "" })}>All</button>
          {categories.map((c) => (
            <button key={c.id} type="button" className="explorer__cat" aria-pressed={category === c.id} onClick={() => update({ category: c.id })}>
              {c.label}
            </button>
          ))}
        </nav>

        <form className="explorer__tools" role="search" aria-label="Search and filter insights" onSubmit={(e) => e.preventDefault()}>
          <div className="explorer__search">
            <label htmlFor="insight-q" className="visually-hidden">Search insights</label>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" strokeWidth="1.3" />
              <path d="M13 13l5 5" stroke="currentColor" strokeWidth="1.3" />
            </svg>
            <input id="insight-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search insights" />
          </div>
          <button
            type="button"
            className="explorer__refine"
            aria-expanded={refineOpen}
            aria-controls="insight-refine"
            onClick={() => setRefineOpen((o) => !o)}
          >
            Refine
            <svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
          </button>
        </form>

        <div id="insight-refine" className="explorer__panel" hidden={!refineOpen}>
          <div className="field">
            <label htmlFor="insight-area">Expertise</label>
            <select id="insight-area" value={area} onChange={(e) => update({ area: e.target.value })}>
              <option value="">All</option>
              {areas.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="insight-author">Author</label>
            <select id="insight-author" value={author} onChange={(e) => update({ author: e.target.value })}>
              <option value="">All</option>
              {authors.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="insight-year">Year</label>
            <select id="insight-year" value={year} onChange={(e) => update({ year: e.target.value })}>
              <option value="">All</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="results-bar">
        <p className="results-count" role="status" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
        </p>
        {active && (
          <button
            type="button"
            className="arrow-link"
            onClick={() => {
              setQ("");
              router.replace(pathname, { scroll: false });
            }}
          >
            Clear all filters
          </button>
        )}
      </div>

      {filtered.length > 0 ? (
        <>
          {lead && <InsightLead item={lead} />}
          {rest.length > 0 && <InsightRows items={rest as InsightSummary[]} />}
        </>
      ) : (
        <div className="empty-state">
          <p>No insights match your search. Try a broader term or clear the filters.</p>
        </div>
      )}
    </div>
  );
}
