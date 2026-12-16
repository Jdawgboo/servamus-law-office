import type { Metadata } from "next";
import { Suspense } from "react";
import { PeopleDirectory } from "@/components/people/PeopleDirectory";
import { PersonTile } from "@/components/people/PersonTile";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPeople, getPracticeAreas, type PersonSummary } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our People",
  description: "The partners and lawyers of Servamus Law Office.",
  alternates: { canonical: "/our-people" },
};

export default function PeoplePage() {
  const people: PersonSummary[] = getPeople().map(({ slug, name, role, designation, practiceAreas, shortBio, portrait }) => ({
    slug, name, role, designation, practiceAreas, shortBio, portrait,
  }));
  const areas = getPracticeAreas().map(({ slug, title }) => ({ slug, title }));
  return (
    <>
      <PageHeader
        eyebrow="Our People"
        title="We are our people."
        lede="Every matter is ultimately carried by individuals — their knowledge, their judgment and their commitment to the client."
      />
      <section className="section section--top-tight" aria-label="Directory">
        <div className="container">
          {/* Fallback is the full, unfiltered directory so the page is complete without JavaScript. */}
          <Suspense fallback={<div className="people-grid">{people.map((p) => <PersonTile key={p.slug} person={p} showBio />)}</div>}>
            <PeopleDirectory people={people} areas={areas} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
