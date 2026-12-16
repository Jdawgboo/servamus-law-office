import Link from "next/link";
import { Monogram, Wordmark } from "@/components/brand/Wordmark";
import { ContactValue } from "@/components/ui/ContactValue";
import type { SiteSettings } from "@/lib/content";
import { LEGAL_LINKS, type NavGroup } from "@/lib/nav";

export function Footer({ site, nav }: { site: SiteSettings; nav: NavGroup[] }) {
  const year = new Date().getFullYear();
  const c = site.contact;
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__identity">
            <Link href="/" aria-label="Servamus Law Office — home" className="site-footer__brand">
              <Wordmark className="wordmark" title="" />
            </Link>
            <p className="site-footer__tagline">
              {site.tagline.split(/(?<=\.)\s+/).map((line) => <span key={line}>{line}</span>)}
            </p>
          </div>

          <nav className="site-footer__nav" aria-label="Footer">
            <p className="site-footer__label">Navigate</p>
            <ul>
              {nav.map((g) => (
                <li key={g.id}>
                  <Link href={g.href}>{g.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-footer__contact">
            <p className="site-footer__label">Contact</p>
            <address>
              {c.addressLines.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </address>
            <p>
              <ContactValue value={c.phone} href={c.phoneHref} type="tel" />
              <br />
              <ContactValue value={c.email} href={c.emailHref} type="email" />
            </p>
            <Link href="/contact" className="arrow-link arrow-link--light">
              Contact the firm <span className="arrow" aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="site-footer__social">
            <p className="site-footer__label">Follow</p>
            {site.social.linkedin ? (
              <a href={site.social.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn <span className="visually-hidden">(opens in a new tab)</span>
              </a>
            ) : (
              <span className="placeholder-note">LinkedIn — [Profile URL — Placeholder]</span>
            )}
          </div>
        </div>

        <div className="site-footer__bottom">
          <Monogram className="site-footer__monogram" title="" />
          <ul className="site-footer__legal">
            {LEGAL_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
          <p className="site-footer__copy">
            © {year} {site.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
