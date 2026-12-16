import type { Metadata } from "next";
import { CvForm } from "@/components/forms/CvForm";
import { ArchPlate } from "@/components/ui/ArchPlate";
import { ContactValue } from "@/components/ui/ContactValue";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDate, getCareers, getSite, getVacancies } from "@/lib/content";

export const metadata: Metadata = {
  title: "Careers",
  description: "Working at Servamus Law Office — current opportunities, internships and how to apply.",
  alternates: { canonical: "/careers" },
};

export default function CareersPage() {
  const c = getCareers();
  const site = getSite();
  const vacancies = getVacancies();
  return (
    <>
      <PageHeader eyebrow={c.intro.eyebrow} title={c.intro.heading} lede={c.intro.lede}>
        <nav className="local-nav" aria-label="On this page">
          <ul>
            <li><a href="#working">Working at Servamus</a></li>
            <li><a href="#opportunities">Current Opportunities</a></li>
            <li><a href="#internships">Internships</a></li>
            <li><a href="#submit-cv">Submit Your CV</a></li>
          </ul>
        </nav>
      </PageHeader>

      <section id="working" className="section" aria-labelledby="working-t">
        <div className="container grid-12">
          <div className="careers-intro">
            <h2 id="working-t" className="section-title">Working at Servamus</h2>
            {c.intro.body.map((p, i) => <p key={i} className="body-lg">{p}</p>)}
            <h3 className="sub-title">{c.culture.heading}</h3>
            {c.culture.body.map((p, i) => <p key={i} className="muted">{p}</p>)}
          </div>
          <ArchPlate variant="stair" className="careers-plate reveal" ratio="4 / 5" label="Office photograph to be supplied" />
        </div>
        <div className="container">
          <ul className="values values--three">
            {c.culture.principles.map((p) => <li key={p.title} className="reveal"><h3>{p.title}</h3><p>{p.text}</p></li>)}
          </ul>
        </div>
      </section>

      <section id="opportunities" className="section section--soft" aria-labelledby="opps-t">
        <div className="container">
          <div className="section-head section-head--row">
            <h2 id="opps-t" className="section-title">{c.opportunities.heading}</h2>
            <p className="section-head__intro">{c.opportunities.intro}</p>
          </div>
          {vacancies.length > 0 ? (
            <ul className="vacancies">
              {vacancies.map((v) => (
                <li key={v.slug} className="vacancy">
                  <div>
                    <h3 className="vacancy__title">{v.title}</h3>
                    <p className="meta"><span>{v.type}</span><span>{v.location}</span>{v.closingDate && <span>Closes {formatDate(v.closingDate)}</span>}</p>
                  </div>
                  <p className="vacancy__summary">{v.summary}</p>
                  <a href={v.applyHref || "#submit-cv"} className="arrow-link">Apply <span className="arrow" aria-hidden="true">→</span></a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty-state empty-state--panel">
              <p>{c.opportunities.emptyState}</p>
              <a href="#submit-cv" className="arrow-link">Submit your CV <span className="arrow" aria-hidden="true">→</span></a>
            </div>
          )}
        </div>
      </section>

      <section id="internships" className="section" aria-labelledby="intern-t">
        <div className="container grid-12">
          <div className="internships__head">
            <h2 id="intern-t" className="section-title">{c.internships.heading}</h2>
          </div>
          <div className="internships__body">
            {c.internships.body.map((p, i) => <p key={i} className="body-lg">{p}</p>)}
            <dl className="facts">
              {c.internships.details.map((d) => <div key={d.label}><dt>{d.label}</dt><dd>{d.value}</dd></div>)}
            </dl>
          </div>
        </div>
      </section>

      <section className="section section--soft" aria-labelledby="process-t">
        <div className="container">
          <h2 id="process-t" className="section-title">{c.process.heading}</h2>
          <ol className="process">
            {c.process.steps.map((s, i) => (
              <li key={s.title} className="reveal">
                <span className="steps__n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="submit-cv" className="section" aria-labelledby="cv-t">
        <div className="container grid-12">
          <div className="form-intro">
            <h2 id="cv-t" className="section-title">{c.submit.heading}</h2>
            <p className="muted">{c.submit.intro}</p>
            <div className="form-intro__contact">
              <p className="share__label">Recruitment contact</p>
              <p><ContactValue value={site.contact.recruitmentEmail} href={site.contact.recruitmentEmailHref} type="email" /></p>
            </div>
          </div>
          <div className="form-wrap"><CvForm positions={vacancies.map((v) => v.title)} /></div>
        </div>
      </section>
    </>
  );
}
