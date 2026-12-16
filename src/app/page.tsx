import Link from "next/link";
import { Hero } from "@/components/home/Hero";
import { WeAreNarrative } from "@/components/home/WeAre";
import { getFirm, getHome, getInsights, getPeople, getPracticeAreas, getWeAre } from "@/lib/content";

export default function HomePage() {
  const home = getHome();
  const firm = getFirm();
  const sections = getWeAre();
  const data = { people: getPeople(), practice: getPracticeAreas(), insights: getInsights(), philosophy: firm.philosophy };
  const { introduction: intro, contactInvitation: cta } = home;

  return (
    <>
      <Hero hero={home.hero} />

      <section id="introduction" className="intro" aria-labelledby="intro-title">
        <div className="container intro__grid">
          <p className="eyebrow intro__eyebrow">{intro.eyebrow}</p>
          <h2 id="intro-title" className="intro__statement reveal">{intro.statement}</h2>
          <div className="intro__body">
            {intro.body.map((p, i) => <p key={i}>{p}</p>)}
            <Link href={intro.link.href} className="arrow-link">
              {intro.link.label} <span className="arrow" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <WeAreNarrative sections={sections} data={data} />

      <section className="cta" aria-labelledby="cta-title">
        <div className="container cta__grid">
          <p className="eyebrow">{cta.eyebrow}</p>
          <h2 id="cta-title" className="cta__heading reveal">{cta.heading}</h2>
          <div className="cta__body">
            <p>{cta.body}</p>
            <div className="cta__actions">
              <Link href={cta.primary.href} className="btn">{cta.primary.label}</Link>
              <Link href={cta.secondary.href} className="arrow-link">
                {cta.secondary.label} <span className="arrow" aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
