import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InsightRows } from "@/components/insights/InsightRows";
import { JsonLd } from "@/components/ui/JsonLd";
import { Portrait } from "@/components/ui/Portrait";
import { LineList, RowSection } from "@/components/ui/RowSection";
import { getInsights, getPeople, getPerson, getPracticeAreas, roleOf, toInsightSummary } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return getPeople().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getPerson((await params).slug);
  if (!p) return {};
  return {
    title: p.name,
    description: `${p.name}, ${roleOf(p.role).label} at Servamus Law Office. ${p.shortBio}`,
    alternates: { canonical: `/our-people/${p.slug}` },
    openGraph: { type: "profile", title: p.name },
  };
}

export default async function PersonPage({ params }: Params) {
  const { slug } = await params;
  const person = getPerson(slug);
  if (!person) notFound();
  const people = getPeople();
  const areas = getPracticeAreas().filter((a) => person.practiceAreas.includes(a.slug));
  const pubs = getInsights().filter((i) => i.authors.includes(slug)).map((i) => toInsightSummary(i, people));
  const role = roleOf(person.role);

  return (
    <>
      <section className="profile-head">
        <div className="container profile-head__grid">
          <nav aria-label="Breadcrumb" className="breadcrumbs profile-head__crumbs">
            <ol>
              <li><Link href="/">Home</Link></li>
              <li><Link href="/our-people">Our People</Link></li>
              <li><span aria-current="page">{person.name}</span></li>
            </ol>
          </nav>
          <Portrait src={person.portrait} name={person.name} className="profile-head__portrait" priority sizes="(min-width: 900px) 34vw, 100vw" />
          <div className="profile-head__info">
            <p className="eyebrow">{role.label}</p>
            <h1 className="profile-head__name">{person.name}</h1>
            <p className="profile-head__designation">{person.designation}</p>
            <p className="profile-head__bio">{person.shortBio}</p>
            <dl className="facts facts--stacked">
              {areas.length > 0 && (
                <div>
                  <dt>Practice areas</dt>
                  <dd>
                    {areas.map((a, i) => (
                      <span key={a.slug}>{i > 0 && " · "}<Link href={`/practice-areas/${a.slug}`} className="text-link">{a.title}</Link></span>
                    ))}
                  </dd>
                </div>
              )}
              <div>
                <dt>Contact</dt>
                <dd>
                  {person.email ? <a className="text-link" href={`mailto:${person.email}`}>{person.email}</a> : <span>[Direct email — Placeholder]</span>}
                  <br />
                  {person.phone ? <a className="text-link" href={`tel:${person.phone.replace(/\s/g, "")}`}>{person.phone}</a> : <span>[Direct telephone — Placeholder]</span>}
                  {person.linkedin && (<><br /><a className="text-link" href={person.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn<span className="visually-hidden"> (opens in a new tab)</span></a></>)}
                </dd>
              </div>
              {person.languages.length > 0 && (<div><dt>Languages</dt><dd>{person.languages.join(" · ")}</dd></div>)}
            </dl>
          </div>
        </div>
      </section>

      <div className="container profile-body">
        <RowSection label="Biography" id="biography">
          <div className="prose">{person.biography.map((p, i) => <p key={i}>{p}</p>)}</div>
        </RowSection>
        <RowSection label="Areas of expertise" id="expertise"><LineList items={person.expertise} columns={2} /></RowSection>
        <RowSection label="Professional experience" id="experience"><LineList items={person.experience} /></RowSection>
        <RowSection label="Education & qualifications" id="education"><LineList items={person.education} /></RowSection>
        {person.memberships.length > 0 && <RowSection label="Memberships" id="memberships"><LineList items={person.memberships} /></RowSection>}
        {person.selectedMatters.length > 0 && <RowSection label="Selected matters" id="matters"><LineList items={person.selectedMatters} /></RowSection>}
        {pubs.length > 0 && <RowSection label="Publications" id="publications"><InsightRows items={pubs} compact /></RowSection>}
        {person.speaking.length > 0 && <RowSection label="Speaking engagements" id="speaking"><LineList items={person.speaking} /></RowSection>}
        <div className="profile-body__back">
          <Link href="/our-people" className="arrow-link"><span className="arrow arrow--back" aria-hidden="true">←</span> All professionals</Link>
        </div>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: person.name,
          jobTitle: role.label,
          url: `${SITE_URL}/our-people/${person.slug}`,
          worksFor: { "@id": `${SITE_URL}/#organization` },
          ...(person.languages.length ? { knowsLanguage: person.languages } : {}),
        }}
      />
    </>
  );
}
