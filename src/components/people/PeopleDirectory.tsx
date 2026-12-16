"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { PersonTile } from "./PersonTile";
import { ROLES, type PersonSummary } from "@/lib/content-shared";

type Area = { slug: string; title: string };

export function PeopleDirectory({ people, areas }: { people: PersonSummary[]; areas: Area[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const roleParam = params.get("role") ?? "";
  const areaParam = params.get("area") ?? "";

  const roles = ROLES.filter((r) => people.some((p) => p.role === r.id));
  const role = roles.find((r) => r.param === roleParam);

  const filtered = useMemo(
    () => people.filter((p) => (!role || p.role === role.id) && (!areaParam || p.practiceAreas.includes(areaParam))),
    [people, role, areaParam],
  );

  const update = (key: string, value: string) => {
    // Read the live URL (not a render-time snapshot) so debounced updates never resurrect cleared filters.
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <div className="directory">
      <div className="filters" role="group" aria-label="Filter professionals">
        <div className="tabs" role="group" aria-label="By role">
          <button type="button" className="tab" aria-pressed={!role} onClick={() => update("role", "")}>All professionals</button>
          {roles.map((r) => (
            <button key={r.id} type="button" className="tab" aria-pressed={role?.id === r.id} onClick={() => update("role", r.param)}>
              {r.plural}
            </button>
          ))}
        </div>
        <div className="field field--inline">
          <label htmlFor="people-area">Practice area</label>
          <select id="people-area" value={areaParam} onChange={(e) => update("area", e.target.value)}>
            <option value="">All practice areas</option>
            {areas.map((a) => <option key={a.slug} value={a.slug}>{a.title}</option>)}
          </select>
        </div>
      </div>

      <p className="results-count" role="status" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "professional" : "professionals"}
      </p>

      {filtered.length > 0 ? (
        <div className="people-grid">
          {filtered.map((p) => <PersonTile key={p.slug} person={p} showBio />)}
        </div>
      ) : (
        <div className="empty-state">
          <p>No professionals match these filters.</p>
          <button type="button" className="arrow-link" onClick={() => router.replace(pathname, { scroll: false })}>
            Clear filters <span className="arrow" aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </div>
  );
}
