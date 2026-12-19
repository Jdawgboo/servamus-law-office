import Link from "next/link";
import { ArchPlate } from "@/components/ui/ArchPlate";
import { Portrait } from "@/components/ui/Portrait";
import {
  categoryLabel, formatDate, roleOf,
  type FirmContent, type Insight, type Person, type PracticeArea, type WeAreSection,
} from "@/lib/content";

type Data = {
  people: Person[];
  practice: PracticeArea[];
  insights: Insight[];
  philosophy: FirmContent["philosophy"];
};

/**
 * The recurring "We Are" narrative. Each entry in content/we-are.json chooses
 * a composition via `variant`; order, copy and visibility are all content-driven.
 */
export function WeAreNarrative({ sections, data }: { sections: WeAreSection[]; data: Data }) {
  return (
    <div className="weare" aria-label="Who we are">
      {sections.map((s, i) => (
        <WeAreBlock key={s.id} section={s} n={i + 1} total={sections.length} data={data} />
      ))}
    </div>
  );
}

function Title({ s, as: Tag = "h2", className = "" }: { s: WeAreSection; as?: "h2" | "p"; className?: string }) {
  return (
    <Tag className={`weare-title ${className}`}>
      <span className="weare-title__we">We Are</span> <span className="weare-title__word">{s.statement}</span>
    </Tag>
  );
}

function Index({ n, total }: { n: number; total: number }) {
  return (
    <p className="weare-index" aria-hidden="true">
      <span>{String(n).padStart(2, "0")}</span>
      <span className="weare-index__rule" />
      <span>{String(total).padStart(2, "0")}</span>
    </p>
  );
}

function More({ s, light = false }: { s: WeAreSection; light?: boolean }) {
  return (
    <Link href={s.link.href} className={`arrow-link${light ? " arrow-link--light" : ""}`}>
      {s.link.label} <span className="arrow" aria-hidden="true">→</span>
    </Link>
  );
}

function Body({ s }: { s: WeAreSection }) {
  return (
    <>
      {s.body.map((p, i) => (
        <p key={i} className="weare-body">{p}</p>
      ))}
    </>
  );
}

function WeAreBlock({ section: s, n, total, data }: { section: WeAreSection; n: number; total: number; data: Data }) {
  const id = `we-are-${s.id}`;

  switch (s.variant) {
    /* Statement + the founder, with the associates beside them */
    case "portraits": {
      const founder = data.people.find((p) => p.role === "founder") ?? data.people[0];
      const pair = founder ? [founder, ...data.people.filter((p) => p !== founder).slice(0, 2)] : [];
      return (
        <section id={id} className="weare-block weare-portraits" aria-labelledby={`${id}-t`}>
          <div className="container weare-portraits__grid">
            <div className="weare-portraits__text reveal">
              <Index n={n} total={total} />
              <div id={`${id}-t`}><Title s={s} /></div>
              <p className="weare-lede">{s.lede}</p>
              <Body s={s} />
              <More s={s} />
            </div>
            <div className="weare-portraits__figures">
              {pair.map((p, i) => (
                <Link key={p.slug} href={`/our-people/${p.slug}`} className={`weare-portrait reveal weare-portrait--${i + 1}`}>
                  <Portrait src={p.portrait} name={p.name} sizes={i === 0 ? "(min-width: 1024px) 28vw, 60vw" : "(min-width: 1024px) 18vw, 40vw"} />
                  <span className="weare-portrait__name">{p.name}</span>
                  <span className="weare-portrait__role">{roleOf(p.role).label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      );
    }

    /* Full-width typography, right-aligned, with a three-part method below */
    case "typographic":
      return (
        <section id={id} className="weare-block weare-typo" aria-labelledby={`${id}-t`}>
          <div className="container">
            <Index n={n} total={total} />
            <div id={`${id}-t`} className="reveal"><Title s={s} className="weare-title--xl" /></div>
            <div className="weare-typo__row">
              <p className="weare-lede reveal">{s.lede}</p>
              <div className="weare-typo__link"><More s={s} /></div>
            </div>
            {s.points && (
              <ol className="weare-points">
                {s.points.map((p, i) => (
                  <li key={p.title} className="reveal">
                    <span className="weare-points__n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>
      );

    /* Architectural image + statement + the Serve / Protect / Prevail triad */
    case "philosophy":
      return (
        <section id={id} className="weare-block weare-philo" aria-labelledby={`${id}-t`}>
          <div className="container weare-philo__grid">
            <ArchPlate variant="planes" className="weare-philo__plate reveal" />
            <div className="weare-philo__text">
              <Index n={n} total={total} />
              <div id={`${id}-t`} className="reveal"><Title s={s} /></div>
              <p className="weare-lede reveal">{s.lede}</p>
              <Body s={s} />
              <ul className="triad">
                {data.philosophy.pillars.map((p) => (
                  <li key={p.word}>
                    <span className="triad__we">We</span> <span className="triad__word">{p.word}.</span>
                  </li>
                ))}
              </ul>
              <More s={s} />
            </div>
          </div>
        </section>
      );

    /* Practice-area overview as a numbered typographic index */
    case "index":
      return (
        <section id={id} className="weare-block weare-index-block" aria-labelledby={`${id}-t`}>
          <div className="container weare-index-block__grid">
            <div className="weare-index-block__head">
              <Index n={n} total={total} />
              <div id={`${id}-t`} className="reveal"><Title s={s} /></div>
              <p className="weare-lede reveal">{s.lede}</p>
              <More s={s} />
            </div>
            <ol className="practice-index">
              {data.practice.map((p, i) => (
                <li key={p.slug}>
                  <Link href={`/practice-areas/${p.slug}`} className="practice-index__row">
                    <span className="practice-index__n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    <span className="practice-index__title">{p.title}</span>
                    <span className="practice-index__arrow" aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      );

    /* Quiet typographic interlude on a pale band */
    case "interlude":
      return (
        <section id={id} className="weare-block weare-interlude" aria-labelledby={`${id}-t`}>
          <div className="container weare-interlude__inner">
            <div id={`${id}-t`}><Title s={s} className="weare-title--sm" /></div>
            <p className="weare-interlude__statement reveal">{s.lede}</p>
            <More s={s} />
          </div>
        </section>
      );

    /* Selected insights: one featured, two in a typographic list */
    case "publications": {
      const [feature, ...rest] = data.insights.slice(0, 3);
      const names = (slugs: string[]) => slugs.map((a) => data.people.find((p) => p.slug === a)?.name ?? a).join(", ");
      return (
        <section id={id} className="weare-block weare-pubs" aria-labelledby={`${id}-t`}>
          <div className="container">
            <div className="weare-pubs__head">
              <div>
                <Index n={n} total={total} />
                <div id={`${id}-t`} className="reveal"><Title s={s} /></div>
              </div>
              <div>
                <p className="weare-lede reveal">{s.lede}</p>
                <More s={s} />
              </div>
            </div>
            {feature && (
              <div className="weare-pubs__grid">
                <article className="pub-feature reveal">
                  <Link href={`/insights/${feature.slug}`} className="pub-feature__link">
                    <ArchPlate variant="stair" ratio="16 / 10" label="Article image to be supplied" />
                    <p className="meta">
                      <span>{categoryLabel(feature.category, true)}</span>
                      <time dateTime={feature.date}>{formatDate(feature.date)}</time>
                    </p>
                    <h3 className="pub-feature__title">{feature.title}</h3>
                    <p className="pub-feature__author">{names(feature.authors)}</p>
                  </Link>
                </article>
                <ul className="pub-list">
                  {rest.map((i) => (
                    <li key={i.slug} className="reveal">
                      <Link href={`/insights/${i.slug}`} className="pub-list__item">
                        <p className="meta">
                          <span>{categoryLabel(i.category, true)}</span>
                          <time dateTime={i.date}>{formatDate(i.date)}</time>
                        </p>
                        <h3 className="pub-list__title">{i.title}</h3>
                        <p className="pub-list__excerpt">{i.excerpt}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      );
    }

    /* Closing statement — large, left-weighted, two-column copy */
    case "closing":
    default:
      return (
        <section id={id} className="weare-block weare-closing" aria-labelledby={`${id}-t`}>
          <div className="container">
            <Index n={n} total={total} />
            <div id={`${id}-t`} className="reveal"><Title s={s} className="weare-title--xl" /></div>
            <div className="weare-closing__cols">
              <p className="weare-lede reveal">{s.lede}</p>
              <div>
                <Body s={s} />
                <More s={s} />
              </div>
            </div>
          </div>
        </section>
      );
  }
}
