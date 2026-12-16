import {
  blocksToText, categoryLabel, formatDate, getFirm, getInsights, getPeople, getPracticeAreas, roleOf,
} from "./content";

export type SearchType = "Our People" | "Practice Areas" | "Insights" | "The Firm";
export type SearchItem = { type: SearchType; title: string; description: string; href: string; keywords: string };

/** Builds the global search index from all content collections (runs at build time). */
export function buildSearchIndex(): SearchItem[] {
  const practice = getPracticeAreas();
  const people = getPeople();
  const firm = getFirm();
  const areaName = (slug: string) => practice.find((p) => p.slug === slug)?.title ?? "";
  const kw = (...parts: (string | string[])[]) => parts.flat().join(" ").toLowerCase();

  const items: SearchItem[] = [
    ...people.map((p) => ({
      type: "Our People" as const,
      title: p.name,
      description: [roleOf(p.role).label, ...p.practiceAreas.map(areaName)].filter(Boolean).join(" · "),
      href: `/our-people/${p.slug}`,
      keywords: kw(p.shortBio, p.biography, p.expertise, p.languages, p.designation),
    })),
    ...practice.map((p) => ({
      type: "Practice Areas" as const,
      title: p.title,
      description: p.summary,
      href: `/practice-areas/${p.slug}`,
      keywords: kw(p.intro, p.description, p.services, p.matters, p.sectors, p.jurisdictions),
    })),
    ...getInsights().map((i) => ({
      type: "Insights" as const,
      title: i.title,
      description: `${categoryLabel(i.category, true)} · ${formatDate(i.date)}`,
      href: `/insights/${i.slug}`,
      keywords: kw(i.excerpt, blocksToText(i.body), categoryLabel(i.category)),
    })),
    { type: "The Firm", title: "Overview", description: firm.overview.heading, href: "/the-firm#overview", keywords: kw(firm.overview.lede, firm.overview.body, "about us firm") },
    { type: "The Firm", title: "Our Philosophy", description: firm.philosophy.heading, href: "/the-firm#philosophy", keywords: kw(firm.philosophy.intro, firm.philosophy.pillars.map((p) => `${p.title} ${p.body}`), "serve protect prevail") },
    { type: "The Firm", title: "Our Approach", description: firm.approach.heading, href: "/the-firm#approach", keywords: kw(firm.approach.intro, firm.approach.steps.map((s) => `${s.title} ${s.body}`), "strategy") },
    { type: "The Firm", title: "Our Values", description: firm.values.heading, href: "/the-firm#values", keywords: kw(firm.values.items.map((v) => `${v.title} ${v.body}`)) },
    { type: "The Firm", title: "Careers", description: "Working at Servamus, current opportunities and internships", href: "/careers", keywords: "careers jobs vacancies internships cv apply recruitment work" },
    { type: "The Firm", title: "Contact", description: "Office details and enquiry form", href: "/contact", keywords: "contact address email telephone phone office location map enquiry" },
    { type: "The Firm", title: "Privacy Policy", description: "How we handle personal information", href: "/privacy-policy", keywords: "privacy data protection gdpr" },
    { type: "The Firm", title: "Website Disclaimer", description: "Important information about this website", href: "/disclaimer", keywords: "disclaimer legal notice" },
  ];
  return items;
}
