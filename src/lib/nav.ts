import { getPracticeAreas, ROLES, CATEGORIES } from "./content";

export type NavLink = { label: string; href: string };
export type NavGroup = { id: string; label: string; href: string; intro: string; links: NavLink[] };

/** Primary navigation. Areas of expertise are generated from content. */
export function getNavigation(): NavGroup[] {
  const practice = getPracticeAreas();
  return [
    {
      id: "firm",
      label: "The Firm",
      href: "/the-firm",
      intro: "Who we are, what we believe and how we work.",
      links: [
        { label: "Overview", href: "/the-firm#overview" },
        { label: "Our Philosophy", href: "/the-firm#philosophy" },
        { label: "Our Approach", href: "/the-firm#approach" },
        { label: "Our Values", href: "/the-firm#values" },
      ],
    },
    {
      id: "practice",
      label: "Expertise",
      href: "/practice-areas",
      intro: "The areas of law in which we advise and represent.",
      links: [{ label: "All Areas of Expertise", href: "/practice-areas" }, ...practice.map((p) => ({ label: p.title, href: `/practice-areas/${p.slug}` }))],
    },
    {
      id: "people",
      label: "Our People",
      href: "/our-people",
      intro: "The lawyers behind our work.",
      links: [
        { label: "All Professionals", href: "/our-people" },
        ...ROLES.filter((r) => r.id !== "counsel").map((r) => ({ label: r.plural, href: `/our-people?role=${r.param}` })),
      ],
    },
    {
      id: "insights",
      label: "Insights",
      href: "/insights",
      intro: "Commentary, research and news from the firm.",
      links: [
        { label: "All Insights", href: "/insights" },
        ...["articles", "publications", "legal-updates", "case-analysis", "news"].map((id) => {
          const c = CATEGORIES.find((x) => x.id === id)!;
          return { label: c.label, href: `/insights?category=${c.id}` };
        }),
      ],
    },
    {
      id: "careers",
      label: "Careers",
      href: "/careers",
      intro: "Opportunities to build a career at Servamus.",
      links: [
        { label: "Working at Servamus", href: "/careers#working" },
        { label: "Current Opportunities", href: "/careers#opportunities" },
        { label: "Internships", href: "/careers#internships" },
        { label: "Submit Your CV", href: "/careers#submit-cv" },
      ],
    },
    {
      id: "contact",
      label: "Contact",
      href: "/contact",
      intro: "Reach the firm or make an enquiry.",
      links: [
        { label: "Contact Details", href: "/contact#details" },
        { label: "Office Location", href: "/contact#location" },
        { label: "Enquiry Form", href: "/contact#enquiry" },
      ],
    },
  ];
}

export const LEGAL_LINKS: NavLink[] = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Website Disclaimer", href: "/disclaimer" },
  { label: "Terms of Use", href: "/terms-of-use" },
  { label: "Cookie Policy", href: "/cookie-policy" },
];
