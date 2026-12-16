"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { SearchItem, SearchType } from "@/lib/search";

const GROUP_ORDER: SearchType[] = ["Our People", "Practice Areas", "Insights", "The Firm"];

function score(item: SearchItem, terms: string[]): number {
  const title = item.title.toLowerCase();
  const desc = item.description.toLowerCase();
  let total = 0;
  for (const t of terms) {
    if (title.includes(t)) total += title.startsWith(t) ? 6 : 4;
    else if (desc.includes(t)) total += 2;
    else if (item.keywords.includes(t)) total += 1;
    else return 0; // every term must match somewhere
  }
  return total;
}

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [index, setIndex] = useState<SearchItem[] | null>(null);
  const [error, setError] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();

  /* Open / close the native dialog (provides focus trapping, Escape and inert background) */
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
      if (!index && !error) {
        fetch("/search-index.json")
          .then((r) => (r.ok ? r.json() : Promise.reject()))
          .then(setIndex)
          .catch(() => setError(true));
      }
    } else if (!open && d.open) {
      d.close();
    }
  }, [open, index, error]);

  const results = useMemo(() => {
    const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!index || terms.length === 0) return [];
    return index
      .map((item) => ({ item, s: score(item, terms) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 30)
      .map((r) => r.item);
  }, [index, q]);

  const grouped = useMemo(
    () => GROUP_ORDER.map((type) => ({ type, items: results.filter((r) => r.type === type) })).filter((g) => g.items.length),
    [results],
  );
  const flat = grouped.flatMap((g) => g.items);

  useEffect(() => setActive(0), [q]);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <dialog
      ref={ref}
      className="search-dialog"
      aria-label="Search the site"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="search-dialog__panel">
        <div className="search-dialog__head container">
          <label htmlFor="site-search" className="visually-hidden">
            Search people, practice areas, insights and firm information
          </label>
          <input
            ref={inputRef}
            id="site-search"
            className="search-dialog__input"
            type="search"
            placeholder="Search Servamus"
            autoComplete="off"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            role="combobox"
            aria-expanded={flat.length > 0}
            aria-controls={listId}
            aria-activedescendant={flat[active] ? `${listId}-${active}` : undefined}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, flat.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter" && flat[active]) {
                e.preventDefault();
                go(flat[active].href);
              }
            }}
          />
          <button type="button" className="search-dialog__close" onClick={onClose}>
            Close <span aria-hidden="true">✕</span>
          </button>
        </div>

        <div className="search-dialog__body container">
          <p className="visually-hidden" role="status" aria-live="polite">
            {q.trim() ? `${flat.length} result${flat.length === 1 ? "" : "s"}` : ""}
          </p>
          {error && <p className="search-dialog__hint">Search is temporarily unavailable. Please try again shortly.</p>}
          {!error && !q.trim() && (
            <p className="search-dialog__hint">Search across our people, practice areas, insights and firm information.</p>
          )}
          {!error && q.trim() && index && flat.length === 0 && (
            <p className="search-dialog__hint">No results for “{q.trim()}”. Try a different or broader term.</p>
          )}
          <div id={listId} role="listbox" aria-label="Search results" className="search-results">
            {grouped.map((g) => (
              <div key={g.type} role="group" aria-label={g.type} className="search-results__group">
                <p className="eyebrow search-results__type" aria-hidden="true">
                  {g.type}
                </p>
                <ul role="presentation">
                  {g.items.map((item) => {
                    const i = flat.indexOf(item);
                    return (
                      <li key={item.href} role="presentation">
                        <Link
                          id={`${listId}-${i}`}
                          role="option"
                          aria-selected={i === active}
                          href={item.href}
                          className="search-result"
                          onClick={onClose}
                          onMouseEnter={() => setActive(i)}
                          tabIndex={-1}
                        >
                          <span className="search-result__title">{item.title}</span>
                          <span className="search-result__desc">{item.description}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </dialog>
  );
}
