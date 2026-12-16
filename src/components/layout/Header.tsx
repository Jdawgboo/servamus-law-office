"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Monogram, Wordmark } from "@/components/brand/Wordmark";
import { SearchDialog } from "@/components/search/SearchDialog";
import type { NavGroup } from "@/lib/nav";

const CLOSE_DELAY = 220;

export function Header({ nav }: { nav: NavGroup[] }) {
  const pathname = usePathname();
  const overlay = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  /* Compact header on scroll */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Close everything on navigation */
  useEffect(() => {
    setOpenId(null);
    setMobileOpen(false);
  }, [pathname]);

  /* Click outside / Escape closes dropdowns */
  useEffect(() => {
    if (!openId) return;
    const onDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpenId(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const id = openId;
        setOpenId(null);
        document.getElementById(`nav-btn-${id}`)?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openId]);

  /* Lock page scroll behind the mobile drawer */
  useEffect(() => {
    document.documentElement.classList.toggle("is-locked", mobileOpen);
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  /* Global shortcut: "/" or Ctrl/⌘+K opens search */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const cancelClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpenId(null), CLOSE_DELAY);
  }, []);

  const isActive = (g: NavGroup) => pathname === g.href || pathname.startsWith(`${g.href}/`);

  return (
    <>
      <header
        ref={headerRef}
        className="site-header"
        data-overlay={overlay && !scrolled && !openId && !mobileOpen ? "" : undefined}
        data-compact={scrolled ? "" : undefined}
        data-menu={openId || mobileOpen ? "" : undefined}
      >
        <div className="site-header__bar container">
          <Link href="/" className="site-header__brand" aria-label="Servamus Law Office — home">
            <Wordmark className="wordmark wordmark--full" title="" />
            <span className="wordmark--compact">
              <Monogram className="monogram" title="" />
              <Wordmark variant="servamus" className="wordmark wordmark--short" title="" />
            </span>
          </Link>

          <nav className="primary-nav" aria-label="Main">
            <ul className="primary-nav__list">
              {nav.map((g) => {
                const open = openId === g.id;
                return (
                  <li
                    key={g.id}
                    className="primary-nav__item"
                    onPointerEnter={(e) => {
                      if (e.pointerType !== "mouse") return;
                      cancelClose();
                      setOpenId(g.id);
                    }}
                    onPointerLeave={(e) => e.pointerType === "mouse" && scheduleClose()}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpenId((cur) => (cur === g.id ? null : cur));
                    }}
                  >
                    <button
                      id={`nav-btn-${g.id}`}
                      type="button"
                      className="primary-nav__trigger"
                      aria-expanded={open}
                      aria-controls={`nav-panel-${g.id}`}
                      data-active={isActive(g) ? "" : undefined}
                      onClick={() => setOpenId(open ? null : g.id)}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowDown") {
                          e.preventDefault();
                          setOpenId(g.id);
                          requestAnimationFrame(() =>
                            document.querySelector<HTMLAnchorElement>(`#nav-panel-${g.id} a`)?.focus(),
                          );
                        }
                      }}
                    >
                      {g.label}
                      <svg className="primary-nav__chevron" viewBox="0 0 10 6" aria-hidden="true">
                        <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" />
                      </svg>
                    </button>
                    <div
                      id={`nav-panel-${g.id}`}
                      className="mega"
                      data-open={open ? "" : undefined}
                      onKeyDown={(e) => {
                        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                        e.preventDefault();
                        const links = Array.from(e.currentTarget.querySelectorAll<HTMLAnchorElement>("a"));
                        const i = links.indexOf(document.activeElement as HTMLAnchorElement);
                        const next = e.key === "ArrowDown" ? (i + 1) % links.length : (i - 1 + links.length) % links.length;
                        links[next]?.focus();
                      }}
                    >
                      <div className="mega__inner container">
                        <div className="mega__intro">
                          <p className="mega__title">{g.label}</p>
                          <p className="mega__text">{g.intro}</p>
                          <Link href={g.href} className="arrow-link" onClick={() => setOpenId(null)}>
                            Overview <span className="arrow" aria-hidden="true">→</span>
                          </Link>
                        </div>
                        <ul className="mega__links" data-many={g.links.length > 5 ? "" : undefined}>
                          {g.links.map((l) => (
                            <li key={l.href}>
                              <Link href={l.href} onClick={() => setOpenId(null)}>
                                {l.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="site-header__tools">
            <button type="button" className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="Search the site">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" strokeWidth="1.3" />
                <path d="M13 13l5 5" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            </button>
            <button
              type="button"
              className="menu-btn"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              onClick={() => setMobileOpen((v) => !v)}
            >
              <span className="menu-btn__label">{mobileOpen ? "Close" : "Menu"}</span>
              <span className="menu-btn__icon" aria-hidden="true" data-open={mobileOpen ? "" : undefined}>
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>

        <div id="mobile-menu" className="mobile-menu" data-open={mobileOpen ? "" : undefined}>
          <nav className="container mobile-menu__inner" aria-label="Main (mobile)">
            {nav.map((g) => (
              <details key={g.id} className="mobile-menu__group">
                <summary data-active={isActive(g) ? "" : undefined}>
                  {g.label}
                  <span aria-hidden="true" className="mobile-menu__plus" />
                </summary>
                <ul>
                  {g.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} onClick={() => setMobileOpen(false)}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
            <button
              type="button"
              className="mobile-menu__search"
              onClick={() => {
                setMobileOpen(false);
                setSearchOpen(true);
              }}
            >
              Search the site <span aria-hidden="true">→</span>
            </button>
          </nav>
        </div>
      </header>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
