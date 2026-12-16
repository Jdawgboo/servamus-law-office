import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InsightRows } from "@/components/insights/InsightRows";
import { PageHeader } from "@/components/ui/PageHeader";
import { PersonTile } from "@/components/people/PersonTile";
import { LineList, RowSection } from "@/components/ui/RowSection";
import { getInsights, getPeople, getPracticeArea, getPracticeAreas, toInsightSummary } from "@/lib/content";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return getPracticeAreas().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const area = getPracticeArea((await params).slug);
  if (!area) return {};
  return { title: area.title, description: area.summary, alternates: { canonical: `/practice-areas/${area.slug}` } };
}

export default async function PracticeAreaPage({ params }: Params) {
  const { slug } = await params;
  const area = getPracticeArea(slug);
  if (!area) notFound();
  const all = getPracticeAreas();
  const index = all.findIndex((a) => a.slug === slug);
  const everyone = getPeople();
  const people = everyone.filter((p) => p.practiceAreas.includes(slug));
  const insights = getInsights().filter((i) => i.practiceAreas.includes(slug)).map((i) => toInsightSummary(i, everyone));
  const next = all[(index + 1) % all.length];

  return (
    <>
      <PageHeader
        eyebrow={`Practice Area ${String(index + 1).padStart(2, "0")}`}
        title={area.title}
        lede={area.intro}
        crumbs={[{ label: "Practice Areas", href: "/practice-areas" }, { label: area.title }]}
      />

      <div className="container detail-layout">
        <nav className="detail-layout__aside" aria-label="On this page">
          <ul className="toc">
            <li><a href="#overview">Overview</a></li>
            <li><a href="#services">Services</a></li>
            <li><a href="#matters">Matters</a></li>
            {(area.sectors.length > 0 || area.jurisdictions.length > 0) && <li><a href="#sectors">Sectors &amp; jurisdictions</a></li>}
            {people.length > 0 && <li><a href="#people">People</a></li>}
            {insights.length > 0 && <li><a href="#insights">Insights</a></li>}
          </ul>
          <Link href="/contact#enquiry" className="btn btn--ghost toc__cta">Discuss a matter</Link>
        </nav>

        <div className="detail-layout__main">
          <RowSection label="Overview" id="overview">
            <div className="prose">{area.description.map((p, i) => <p key={i}>{p}</p>)}</div>
          </RowSection>
          <RowSection label="Services" id="services">
            <LineList items={area.services} columns={2} />
          </RowSection>
          <RowSection label="Types of matters" id="matters">
            <LineList items={area.matters} />
          </RowSection>
          {(area.sectors.length > 0 || area.jurisdictions.length > 0) && (
            <RowSection label="Sectors & jurisdictions" id="sectors">
              <dl className="facts">
                {area.sectors.length > 0 && (<div><dt>Sectors</dt><dd>{area.sectors.join(" · ")}</dd></div>)}
                {area.jurisdictions.length > 0 && (<div><dt>Jurisdictions</dt><dd>{area.jurisdictions.join(" · ")}</dd></div>)}
              </dl>
            </RowSection>
          )}
          {people.length > 0 && (
            <RowSection label="Associated lawyers" id="people">
              <div className="people-grid people-grid--compact">
                {people.map((p) => <PersonTile key={p.slug} person={p} />)}
              </div>
            </RowSection>
          )}
          {insights.length > 0 && (
            <RowSection label="Related insights" id="insights">
              <InsightRows items={insights.slice(0, 4)} compact />
            </RowSection>
          )}
        </div>
      </div>

      <section className="detail-cta" aria-label="Contact">
        <div className="container detail-cta__inner">
          <p className="detail-cta__text">Would you like to discuss a matter concerning {area.title}?</p>
          <div className="cta__actions">
            <Link href="/contact#enquiry" className="btn">Make an enquiry</Link>
            {next && next.slug !== slug && (
              <Link href={`/practice-areas/${next.slug}`} className="arrow-link">
                Next: {next.title} <span className="arrow" aria-hidden="true">→</span>
              </Link>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
