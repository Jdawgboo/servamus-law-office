"use client";

import Link from "next/link";
import { useState } from "react";
import { FluidBackground } from "./FluidBackground";
import type { HomeContent } from "@/lib/content";

/**
 * Hero statement. The three phrases are set together as one fixed statement —
 * nothing in the type moves. Only the silk background behind it flows, and
 * visitors can pause that motion.
 */
export function Hero({ hero }: { hero: HomeContent["hero"] }) {
  const [paused, setPaused] = useState(false);
  const phrases = hero.words.map((w) => `${hero.fixedWord} ${w}`);
  // Two phrases on the first line, the rest on the second (one per line on small screens).
  const lines = [hero.words.slice(0, 2), hero.words.slice(2)].filter((l) => l.length > 0);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__fallback" />
        <FluidBackground paused={paused} />
        <div className="hero__grain" />
      </div>

      <div className="hero__content container">
        <p className="hero__eyebrow eyebrow">{hero.eyebrow}</p>
        <h1 id="hero-title" className="hero__title">
          <span className="visually-hidden">{phrases.join(" ")}</span>
          <span aria-hidden="true">
            {lines.map((line, li) => (
              <span key={li} className="hero__line">
                {line.map((w) => (
                  <span key={w} className="hero__phrase">
                    <span className="hero__we">{hero.fixedWord}</span> <em className="hero__word">{w}</em>
                  </span>
                ))}
              </span>
            ))}
          </span>
        </h1>
        {hero.disciplines.length > 0 && (
          <p className="hero__disciplines">
            {hero.disciplines.map((d, i) => (
              <span key={d}>
                {i > 0 && <span className="hero__slash" aria-hidden="true">/</span>}
                {d}
              </span>
            ))}
          </p>
        )}
        <p className="hero__intro">{hero.intro}</p>
        <Link href={hero.link.href} className="hero__cta">
          {hero.link.label} <span className="arrow" aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="hero__footer container">
        <a href="#introduction" className="scroll-cue">
          <span className="scroll-cue__line" aria-hidden="true" />
          <span>Scroll</span>
        </a>
        <button type="button" className="motion-toggle" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
          {paused ? (
            <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 2l7 4-7 4z" fill="currentColor" /></svg>
          ) : (
            <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 2h2v8H3zM7 2h2v8H7z" fill="currentColor" /></svg>
          )}
          <span>{paused ? "Play motion" : "Pause motion"}</span>
        </button>
      </div>
    </section>
  );
}
