import type { Metadata } from "next";
import { PageHeader } from "./PageHeader";
import { getLegal } from "@/lib/content";

export function legalMetadata(key: string, path: string): Metadata {
  const page = getLegal(key);
  return { title: page.title, description: page.description, alternates: { canonical: path } };
}

export function LegalPage({ pageKey }: { pageKey: string }) {
  const page = getLegal(pageKey);
  return (
    <>
      <PageHeader eyebrow="Legal" title={page.title} crumbs={[{ label: page.title }]} compact />
      <div className="container legal">
        <aside className="legal__aside">
          <p className="share__label">Last updated</p>
          <p>{page.updated}</p>
          <nav aria-label="Sections" className="legal__toc">
            <ol>
              {page.sections.map((s, i) => <li key={s.heading}><a href={`#s-${i + 1}`}>{s.heading}</a></li>)}
            </ol>
          </nav>
        </aside>
        <div className="legal__body prose">
          <p className="placeholder-flag">{page.intro}</p>
          {page.sections.map((s, i) => (
            <section key={s.heading} id={`s-${i + 1}`} aria-labelledby={`s-${i + 1}-h`}>
              <h2 id={`s-${i + 1}-h`}>{i + 1}. {s.heading}</h2>
              {s.body.map((p, j) => <p key={j}>{p}</p>)}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
