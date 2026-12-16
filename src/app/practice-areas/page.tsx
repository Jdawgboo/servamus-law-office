import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPracticeAreas } from "@/lib/content";

export const metadata: Metadata = {
  title: "Practice Areas",
  description: "The areas of law in which Servamus Law Office advises and represents clients.",
  alternates: { canonical: "/practice-areas" },
};

export default function PracticeAreasPage() {
  const areas = getPracticeAreas();
  return (
    <>
      <PageHeader
        eyebrow="Practice Areas"
        title="Our work."
        lede="Each area of practice is led by lawyers who know its law, its procedure and the commercial realities that surround it."
      />
      <section className="section section--top-tight" aria-label="All practice areas">
        <div className="container">
          <ol className="pa-list">
            {areas.map((a, i) => (
              <li key={a.slug}>
                <Link href={`/practice-areas/${a.slug}`} className="pa-list__row">
                  <span className="pa-list__n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <span className="pa-list__title">{a.title}</span>
                  <span className="pa-list__summary">{a.summary}</span>
                  <span className="pa-list__arrow" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
