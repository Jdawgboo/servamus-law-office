import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/insights/ArticleBody";
import { InsightRows } from "@/components/insights/InsightRows";
import { ShareControls } from "@/components/insights/ShareControls";
import { JsonLd } from "@/components/ui/JsonLd";
import {
  categoryLabel, formatDate, getInsight, getInsights, getPeople, getPracticeAreas, readingTime, roleOf, toInsightSummary,
} from "@/lib/content";
import { SITE_URL } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return getInsights().map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const i = getInsight((await params).slug);
  if (!i) return {};
  const authors = getPeople().filter((p) => i.authors.includes(p.slug)).map((p) => p.name);
  return {
    title: i.title,
    description: i.excerpt,
    alternates: { canonical: `/insights/${i.slug}` },
    authors: authors.map((name) => ({ name })),
    openGraph: { type: "article", title: i.title, description: i.excerpt, publishedTime: i.date, authors },
  };
}

export default async function InsightPage({ params }: Params) {
  const { slug } = await params;
  const insight = getInsight(slug);
  if (!insight) notFound();
  const people = getPeople();
  const authors = people.filter((p) => insight.authors.includes(p.slug));
  const areas = getPracticeAreas().filter((a) => insight.practiceAreas.includes(a.slug));
  const minutes = readingTime(insight.body);
  const url = `${SITE_URL}/insights/${insight.slug}`;

  const related = getInsights()
    .filter((i) => i.slug !== slug)
    .map((i) => ({ i, s: (i.category === insight.category ? 2 : 0) + i.practiceAreas.filter((a) => insight.practiceAreas.includes(a)).length }))
    .sort((a, b) => b.s - a.s || b.i.date.localeCompare(a.i.date))
    .slice(0, 3)
    .map(({ i }) => toInsightSummary(i, people));

  return (
    <>
      <article className="article">
        <header className="article__head container">
          <nav aria-label="Breadcrumb" className="breadcrumbs">
            <ol>
              <li><Link href="/">Home</Link></li>
              <li><Link href="/insights">Insights</Link></li>
              <li><Link href={`/insights?category=${insight.category}`}>{categoryLabel(insight.category)}</Link></li>
            </ol>
          </nav>
          <p className="meta article__meta">
            <span>{categoryLabel(insight.category, true)}</span>
            <time dateTime={insight.date}>{formatDate(insight.date)}</time>
            <span>{minutes} min read</span>
          </p>
          <h1 className="article__title">{insight.title}</h1>
          <p className="article__standfirst">{insight.excerpt}</p>
          {insight.demo && <p className="placeholder-flag">Demonstration content — replace with an article supplied by the firm.</p>}
          <p className="article__byline">
            By{" "}
            {authors.map((a, i) => (
              <span key={a.slug}>
                {i > 0 && (i === authors.length - 1 ? " and " : ", ")}
                <Link href={`/our-people/${a.slug}`} className="text-link">{a.name}</Link>
              </span>
            ))}
          </p>
        </header>

        <div className="container article__layout">
          <aside className="article__aside" aria-label="Article details">
            <ShareControls url={url} title={insight.title} />
            {areas.length > 0 && (
              <div className="article__tags">
                <p className="share__label">Practice areas</p>
                <ul>{areas.map((a) => <li key={a.slug}><Link href={`/practice-areas/${a.slug}`} className="text-link">{a.title}</Link></li>)}</ul>
              </div>
            )}
          </aside>
          <div className="article__body">
            <ArticleBody blocks={insight.body} />
            <p className="article__disclaimer">
              This article is provided for general information only and does not constitute legal advice. See our{" "}
              <Link href="/disclaimer" className="text-link">website disclaimer</Link>.
            </p>

            {authors.length > 0 && (
              <section className="article__authors" aria-label="About the authors">
                {authors.map((a) => (
                  <Link key={a.slug} href={`/our-people/${a.slug}`} className="author-line">
                    <span className="author-line__name">{a.name}</span>
                    <span className="author-line__role">{roleOf(a.role).label}</span>
                    <span className="arrow" aria-hidden="true">→</span>
                  </Link>
                ))}
              </section>
            )}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section section--soft" aria-labelledby="related-t">
          <div className="container">
            <div className="section-head section-head--row">
              <h2 id="related-t" className="section-title">Related insights</h2>
              <Link href="/insights" className="arrow-link">All insights <span className="arrow" aria-hidden="true">→</span></Link>
            </div>
            <InsightRows items={related} />
          </div>
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: insight.title,
          description: insight.excerpt,
          datePublished: insight.date,
          url,
          mainEntityOfPage: url,
          author: authors.map((a) => ({ "@type": "Person", name: a.name, url: `${SITE_URL}/our-people/${a.slug}` })),
          publisher: { "@id": `${SITE_URL}/#organization` },
          articleSection: categoryLabel(insight.category),
        }}
      />
    </>
  );
}
