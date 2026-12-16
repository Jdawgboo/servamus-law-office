import type { Metadata } from "next";
import { Suspense } from "react";
import { InsightRows } from "@/components/insights/InsightRows";
import { InsightsExplorer } from "@/components/insights/InsightsExplorer";
import { PageHeader } from "@/components/ui/PageHeader";
import { getInsights, getPeople, getPracticeAreas, toInsightSummary } from "@/lib/content";

export const metadata: Metadata = {
  title: "Insights",
  description: "Articles, legal updates, case analysis, research and news from Servamus Law Office.",
  alternates: { canonical: "/insights" },
};

export default function InsightsPage() {
  const people = getPeople();
  const items = getInsights().map((i) => toInsightSummary(i, people));
  const areas = getPracticeAreas().map((a) => ({ value: a.slug, label: a.title }));
  const authorSlugs = new Set(items.flatMap((i) => i.authors));
  const authors = people.filter((p) => authorSlugs.has(p.slug)).map((p) => ({ value: p.slug, label: p.name }));

  return (
    <>
      <PageHeader
        eyebrow="Insights"
        title="Considered perspectives."
        lede="Commentary, analysis and research from our lawyers on the developments that shape our clients’ affairs."
      />
      <section className="section section--top-tight" aria-label="All insights">
        <div className="container">
          <Suspense fallback={<InsightRows items={items} />}>
            <InsightsExplorer items={items} areas={areas} authors={authors} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
