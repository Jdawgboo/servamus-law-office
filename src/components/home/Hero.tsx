"use client";

import { useEffect, useState } from "react";
import { FluidBackground } from "./FluidBackground";
import type { HomeContent } from "@/lib/content";

const HOLD_MS = 3600;

/**
 * Hero statement. "We" is a separate, static element that never re-renders or
 * moves. Only the second word cycles. All words share one grid cell, so the
 * slot is always as wide as the longest word — zero layout shift.
 */
export function Hero({ hero }: { hero: HomeContent["hero"] }) {
  const words = hero.words;
  const [state, setState] = useState<{ index: number; prev: number | null }>({ index: 0, prev: null });
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || words.length < 2) return;
    const id = window.setInterval(() => {
      setState((s) => ({ prev: s.index, index: (s.index + 1) % words.length }));
    }, HOLD_MS);
    return () => window.clearInterval(id);
  }, [paused, words.length]);

  const fullStatement = words.map((w) => `${hero.fixedWord} ${w}`).join(" ");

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
          <span className="visually-hidden">{fullStatement}</span>
          <span className="hero__line" aria-hidden="true">
            <span className="hero__fixed">{hero.fixedWord}</span>
            <span className="hero__space"> </span>
            <span className="hero__words">
              {words.map((w, i) => (
                <span
                  key={w}
                  className="hero__word"
                  data-state={i === state.index ? "in" : i === state.prev ? "out" : "idle"}
                >
                  {w}
                </span>
              ))}
            </span>
          </span>
        </h1>
        <p className="hero__intro">{hero.intro}</p>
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
