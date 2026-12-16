import type { Metadata } from "next";
import Link from "next/link";
import { ArchPlate } from "@/components/ui/ArchPlate";
import { PageHeader } from "@/components/ui/PageHeader";
import { getFirm } from "@/lib/content";

export const metadata: Metadata = {
  title: "The Firm",
  description: "The philosophy, approach and values of Servamus Law Office — We Serve. We Protect. We Prevail.",
  alternates: { canonical: "/the-firm" },
};

const LOCAL_NAV = [
  { id: "overview", label: "Overview" },
  { id: "philosophy", label: "Our Philosophy" },
  { id: "approach", label: "Our Approach" },
  { id: "values", label: "Our Values" },
  { id: "history", label: "History" },
];

export default function FirmPage() {
  const f = getFirm();
  return (
    <>
      <PageHeader eyebrow="The Firm" title={f.overview.heading} lede={f.overview.lede}>
        <nav className="local-nav" aria-label="On this page">
          <ul>
            {LOCAL_NAV.map((n) => <li key={n.id}><a href={`#${n.id}`}>{n.label}</a></li>)}
          </ul>
        </nav>
      </PageHeader>

      <section id="overview" className="section firm-overview" aria-labelledby="overview-t">
        <div className="container grid-12">
          <div className="firm-overview__text">
            <p className="eyebrow" id="overview-t">{f.overview.eyebrow}</p>
            {f.overview.body.map((p, i) => <p key={i} className="body-lg">{p}</p>)}
          </div>
          <ArchPlate variant="fins" className="firm-overview__plate reveal" ratio="3 / 4" />
        </div>
      </section>

      <section id="philosophy" className="section section--soft" aria-labelledby="philosophy-t">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">{f.philosophy.eyebrow}</p>
            <h2 id="philosophy-t" className="section-title reveal">{f.philosophy.heading}</h2>
            <p className="section-head__intro">{f.philosophy.intro}</p>
          </div>
          <ol className="pillars">
            {f.philosophy.pillars.map((p, i) => (
              <li key={p.word} className="pillar reveal">
                <span className="pillar__n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="pillar__title"><span className="pillar__we">We</span> <em>{p.word}.</em></h3>
                <p className="pillar__body">{p.body}</p>
              </li>
            ))}
          </ol>
          <p className="fine-print">{f.philosophy.note}</p>
        </div>
      </section>

      <section id="approach" className="section" aria-labelledby="approach-t">
        <div className="container grid-12">
          <div className="approach__head">
            <p className="eyebrow">{f.approach.eyebrow}</p>
            <h2 id="approach-t" className="section-title reveal">{f.approach.heading}</h2>
            <p className="section-head__intro">{f.approach.intro}</p>
          </div>
          <ol className="steps">
            {f.approach.steps.map((s, i) => (
              <li key={s.title} className="steps__item reveal">
                <span className="steps__n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="steps__title">{s.title}</h3>
                <p className="steps__body">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="values" className="section section--soft" aria-labelledby="values-t">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">{f.values.eyebrow}</p>
            <h2 id="values-t" className="section-title reveal">{f.values.heading}</h2>
            <p className="placeholder-flag">{f.values.note}</p>
          </div>
          <ul className="values">
            {f.values.items.map((v) => (
              <li key={v.title} className="reveal">
                <h3>{v.title}</h3>
                <p>{v.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="history" className="section" aria-labelledby="history-t">
        <div className="container grid-12">
          <div className="history__head">
            <p className="eyebrow">{f.history.eyebrow}</p>
            <h2 id="history-t" className="section-title">{f.history.heading}</h2>
          </div>
          <div className="history__body">
            {f.history.body.map((p, i) => <p key={i} className="body-lg">{p}</p>)}
            <div className="inline-links">
              <Link href="/our-people" className="arrow-link">Meet our people <span className="arrow" aria-hidden="true">→</span></Link>
              <Link href="/practice-areas" className="arrow-link">Our practice areas <span className="arrow" aria-hidden="true">→</span></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
