import type { Metadata } from "next";
import Link from "next/link";
import { Portrait } from "@/components/ui/Portrait";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPeople, roleOf, type Person } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our People",
  description: "The founder and lawyers of Servamus Law.",
  alternates: { canonical: "/our-people" },
};

/**
 * A small, curated firm: the founder leads, with the associates beside them.
 * Whoever holds the "founder" role is featured; everyone else published
 * follows in order.
 */
export default function PeoplePage() {
  const people = getPeople();
  const founder = people.find((p) => p.role === "founder") ?? people[0];
  const others = people.filter((p) => p !== founder);

  return (
    <>
      <PageHeader
        eyebrow="Our People"
        title="We are our people."
        lede="Every matter is ultimately carried by individuals — their knowledge, their judgment and their commitment to the client."
      />
      <section className="section section--top-tight" aria-label="Our people">
        <div className="container">
          <div className="people-trio">
            {founder && <PersonFigure person={founder} featured />}
            {others.map((p) => <PersonFigure key={p.slug} person={p} />)}
          </div>
        </div>
      </section>
    </>
  );
}

function PersonFigure({ person, featured = false }: { person: Person; featured?: boolean }) {
  return (
    <article className={`people-trio__item${featured ? " people-trio__item--featured" : ""}`}>
      <Link href={`/our-people/${person.slug}`} className="people-trio__link">
        <Portrait
          src={person.portrait}
          name={person.name}
          priority={featured}
          sizes={featured ? "(min-width: 900px) 40vw, 100vw" : "(min-width: 900px) 24vw, 50vw"}
        />
        <span className="people-trio__role">{roleOf(person.role).label}</span>
        <h2 className="people-trio__name">{person.name}</h2>
        {featured && <span className="people-trio__designation">{person.designation}</span>}
        <span className="people-trio__bio">{person.shortBio}</span>
        <span className="people-trio__more">
          View profile <span className="arrow" aria-hidden="true">→</span>
        </span>
      </Link>
    </article>
  );
}
