"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { InsightRows } from "./InsightRows";
import { CATEGORIES, type InsightSummary } from "@/lib/content-shared";

type Option = { value: string; label: string };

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

  useEffect(() => setQ(qParam), [qParam]);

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

  const active = Boolean(category || area || author || year || q.trim());

  return (
    <div className="explorer">
      <div className="tabs tabs--scroll" role="group" aria-label="Filter by category">
        <button type="button" className="tab" aria-pressed={!category} onClick={() => update({ category: "" })}>All</button>
        {categories.map((c) => (
          <button key={c.id} type="button" className="tab" aria-pressed={category === c.id} onClick={() => update({ category: c.id })}>
            {c.label}
          </button>
        ))}
      </div>

      <form className="filters filters--grid" role="search" aria-label="Search and filter insights" onSubmit={(e) => e.preventDefault()}>
        <div className="field field--search">
          <label htmlFor="insight-q">Keyword</label>
          <input id="insight-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles and content" />
        </div>
        <div className="field">
          <label htmlFor="insight-area">Practice area</label>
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
      </form>

      <div className="results-bar">
        <p className="results-count" role="status" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "result" : "results"}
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
        <InsightRows items={filtered} />
      ) : (
        <div className="empty-state">
          <p>No insights match your search. Try a broader term or clear the filters.</p>
        </div>
      )}
    </div>
  );
}
