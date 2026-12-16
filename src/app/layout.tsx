import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import Script from "next/script";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { JsonLd } from "@/components/ui/JsonLd";
import { getSite } from "@/lib/content";
import { getNavigation } from "@/lib/nav";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});
const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const site = getSite();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${site.name} — ${site.tagline}`, template: `%s — ${site.name}` },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: site.name, locale: "en_GB", title: site.name, description: site.description },
  twitter: { card: "summary_large_image", title: site.name, description: site.description },
  robots: site.prelaunch ? { index: false, follow: false } : { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = { themeColor: "#FFFFFF", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const nav = getNavigation();
  const plausible = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  return (
    <html lang="en-GB" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <Header nav={nav} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer site={site} nav={nav} />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "LegalService",
            "@id": `${SITE_URL}/#organization`,
            name: site.name,
            slogan: site.tagline,
            description: site.description,
            url: SITE_URL,
            logo: `${SITE_URL}/brand/servamus-wordmark-stacked.svg`,
            image: `${SITE_URL}/brand/servamus-monogram.svg`,
            // Address, telephone and email are added automatically once real values replace the placeholders.
            ...(site.contact.phoneHref ? { telephone: site.contact.phoneHref } : {}),
            ...(site.contact.emailHref ? { email: site.contact.emailHref } : {}),
            ...(site.social.linkedin ? { sameAs: [site.social.linkedin] } : {}),
          }}
        />
        {plausible && <Script defer data-domain={plausible} src="https://plausible.io/js/script.js" strategy="afterInteractive" />}
      </body>
    </html>
  );
}
