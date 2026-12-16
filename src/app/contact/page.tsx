import type { Metadata } from "next";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { ContactValue } from "@/components/ui/ContactValue";
import { PageHeader } from "@/components/ui/PageHeader";
import { getSite } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Servamus Law Office — office details, location and enquiry form.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const { contact: c } = getSite();
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Begin with a conversation."
        lede="Whether you are considering a new matter or have a general question, we would be glad to hear from you."
      />

      <section id="details" className="section section--top-tight" aria-labelledby="details-t">
        <div className="container">
          <h2 id="details-t" className="visually-hidden">Contact details</h2>
          <div className="contact-grid">
            <div className="contact-item">
              <p className="share__label">Office</p>
              <address>{c.addressLines.map((l) => <span key={l}>{l}</span>)}</address>
            </div>
            <div className="contact-item">
              <p className="share__label">Telephone</p>
              <p className="contact-item__value"><ContactValue value={c.phone} href={c.phoneHref} type="tel" /></p>
              <p className="share__label">Email</p>
              <p className="contact-item__value"><ContactValue value={c.email} href={c.emailHref} type="email" /></p>
            </div>
            <div className="contact-item">
              <p className="share__label">Office hours</p>
              {c.hours.map((h) => <p key={h}>{h}</p>)}
            </div>
          </div>
        </div>
      </section>

      <section id="location" className="section section--soft" aria-labelledby="location-t">
        <div className="container grid-12">
          <div className="location__text">
            <h2 id="location-t" className="section-title">Office location</h2>
            <address className="body-lg">{c.addressLines.map((l) => <span key={l}>{l}</span>)}</address>
            {c.directionsUrl ? (
              <a href={c.directionsUrl} className="arrow-link" target="_blank" rel="noopener noreferrer">
                Get directions <span className="arrow" aria-hidden="true">→</span><span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            ) : (
              <p className="muted">[Directions link — Placeholder]</p>
            )}
          </div>
          <div className="map">
            {c.mapEmbedUrl ? (
              <iframe src={c.mapEmbedUrl} title="Map showing the Servamus Law Office location" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            ) : (
              <div className="map__placeholder" role="img" aria-label="Map placeholder — the office map will appear here once configured">
                <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                  <rect width="800" height="500" fill="#EEF2F5" />
                  <g stroke="#DCE4EA" strokeWidth="14" fill="none">
                    <path d="M-20 120L820 180" /><path d="M-20 360L820 300" /><path d="M180 -20L240 520" /><path d="M560 -20L520 520" />
                  </g>
                  <g stroke="#E8ECEF" strokeWidth="5" fill="none">
                    <path d="M-20 240L820 250" /><path d="M380 -20L400 520" /><path d="M690 -20L660 520" /><path d="M60 -20L100 520" />
                  </g>
                  <circle cx="390" cy="248" r="9" fill="#405D74" />
                  <circle cx="390" cy="248" r="22" fill="none" stroke="#405D74" strokeOpacity=".35" />
                </svg>
                <span className="map__label">Map embed — to be configured</span>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="enquiry" className="section" aria-labelledby="enquiry-t">
        <div className="container grid-12">
          <div className="form-intro">
            <h2 id="enquiry-t" className="section-title">Enquiry form</h2>
            <p className="muted">Tell us briefly how we may help. A member of the firm will respond as soon as practicable.</p>
          </div>
          <div className="form-wrap"><EnquiryForm fallbackEmail={{ label: c.email, href: c.emailHref }} /></div>
        </div>
      </section>
    </>
  );
}
