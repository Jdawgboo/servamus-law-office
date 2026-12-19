/**
 * Content types, taxonomies and pure helpers — safe to import from client components.
 * (Filesystem loaders live in content.ts, which is server-only.)
 */
/* ─────────────────────────────── Types ─────────────────────────────── */

export type Link = { label: string; href: string };

export type SiteSettings = {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  /** While true the site is excluded from search engines (placeholders are live). */
  prelaunch: boolean;
  contact: {
    addressLines: string[];
    email: string;
    emailHref: string;
    phone: string;
    phoneHref: string;
    hours: string[];
    mapEmbedUrl: string;
    directionsUrl: string;
    recruitmentEmail: string;
    recruitmentEmailHref: string;
  };
  social: { linkedin: string };
};

export type HomeContent = {
  hero: { fixedWord: string; words: string[]; eyebrow: string; disciplines: string[]; intro: string; link: Link };
  introduction: { eyebrow: string; statement: string; body: string[]; link: Link };
  contactInvitation: { eyebrow: string; heading: string; body: string; primary: Link; secondary: Link };
};

export type WeAreVariant =
  | "portraits"
  | "typographic"
  | "philosophy"
  | "index"
  | "interlude"
  | "publications"
  | "closing";

export type WeAreSection = {
  id: string;
  enabled: boolean;
  /** The word that completes "We Are …" */
  statement: string;
  variant: WeAreVariant;
  lede: string;
  body: string[];
  /** Optional short supporting points (rendered by variants that use them). */
  points?: { title: string; text: string }[];
  link: Link;
};

export type FirmContent = {
  overview: { eyebrow: string; heading: string; lede: string; body: string[] };
  philosophy: {
    eyebrow: string;
    heading: string;
    intro: string;
    pillars: { word: string; title: string; body: string }[];
    note: string;
  };
  approach: { eyebrow: string; heading: string; intro: string; steps: { title: string; body: string }[] };
  values: { eyebrow: string; heading: string; note: string; items: { title: string; body: string }[] };
  history: { eyebrow: string; heading: string; body: string[] };
};

export type PracticeArea = {
  slug: string;
  order: number;
  title: string;
  summary: string;
  intro: string;
  description: string[];
  services: string[];
  matters: string[];
  sectors: string[];
  jurisdictions: string[];
  published?: boolean;
};

export type Role = "founder" | "partner" | "senior-associate" | "associate" | "counsel";

export type Person = {
  slug: string;
  order: number;
  name: string;
  role: Role;
  designation: string;
  practiceAreas: string[];
  shortBio: string;
  biography: string[];
  expertise: string[];
  experience: string[];
  education: string[];
  memberships: string[];
  selectedMatters: string[];
  speaking: string[];
  languages: string[];
  email: string;
  phone: string;
  linkedin: string;
  portrait: string | null;
  published?: boolean;
};

export type InsightCategory =
  | "articles"
  | "legal-updates"
  | "case-analysis"
  | "research-papers"
  | "publications"
  | "news"
  | "events";

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "quote"; text: string; cite?: string };

export type Insight = {
  slug: string;
  title: string;
  category: InsightCategory;
  date: string;
  authors: string[];
  practiceAreas: string[];
  excerpt: string;
  body: Block[];
  demo?: boolean;
  published?: boolean;
};

export type Vacancy = {
  slug: string;
  title: string;
  type: string;
  location: string;
  summary: string;
  closingDate: string;
  applyHref: string;
  published?: boolean;
};

export type CareersContent = {
  intro: { eyebrow: string; heading: string; lede: string; body: string[] };
  culture: { heading: string; body: string[]; principles: { title: string; text: string }[] };
  opportunities: { heading: string; intro: string; emptyState: string };
  internships: { heading: string; body: string[]; details: { label: string; value: string }[] };
  process: { heading: string; steps: { title: string; text: string }[] };
  submit: { heading: string; intro: string };
};

export type LegalPage = {
  title: string;
  description: string;
  updated: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
};

/* ───────────────────────────── Taxonomies ───────────────────────────── */

export const ROLES: { id: Role; label: string; plural: string; param: string }[] = [
  { id: "founder", label: "Founder", plural: "Founder", param: "founder" },
  { id: "partner", label: "Partner", plural: "Partners", param: "partners" },
  { id: "counsel", label: "Counsel", plural: "Counsel", param: "counsel" },
  { id: "senior-associate", label: "Senior Associate", plural: "Senior Associates", param: "senior-associates" },
  { id: "associate", label: "Associate", plural: "Associates", param: "associates" },
];

export const CATEGORIES: { id: InsightCategory; label: string; singular: string }[] = [
  { id: "articles", label: "Articles & Commentary", singular: "Article" },
  { id: "legal-updates", label: "Legal Updates", singular: "Legal Update" },
  { id: "case-analysis", label: "Case Analysis", singular: "Case Analysis" },
  { id: "research-papers", label: "Research Papers", singular: "Research Paper" },
  { id: "publications", label: "Publications", singular: "Publication" },
  { id: "news", label: "News & Announcements", singular: "News" },
  { id: "events", label: "Events & Speaking", singular: "Event" },
];

export const categoryLabel = (id: InsightCategory, singular = false) => {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? (singular ? c.singular : c.label) : id;
};

export const roleOf = (id: Role) => ROLES.find((r) => r.id === id)!;

/* ─────────────────────────────── Helpers ─────────────────────────────── */

export function blocksToText(blocks: Block[]): string {
  return blocks
    .map((b) => ("text" in b ? b.text : "items" in b ? b.items.join(" ") : ""))
    .join(" ");
}

export function readingTime(blocks: Block[]): number {
  const words = blocksToText(blocks).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) {
  return new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "UTC" }).format(new Date(iso));
}

/** Lightweight shapes passed to client components (keeps payloads small). */
export type PersonSummary = Pick<Person, "slug" | "name" | "role" | "designation" | "practiceAreas" | "shortBio" | "portrait">;
export type InsightSummary = Pick<Insight, "slug" | "title" | "category" | "date" | "authors" | "practiceAreas" | "excerpt" | "demo"> & {
  authorNames: string[];
  searchText: string;
  readingTime: number;
};

export function toInsightSummary(i: Insight, people: Person[]): InsightSummary {
  return {
    slug: i.slug,
    title: i.title,
    category: i.category,
    date: i.date,
    authors: i.authors,
    practiceAreas: i.practiceAreas,
    excerpt: i.excerpt,
    demo: i.demo,
    authorNames: i.authors.map((a) => people.find((p) => p.slug === a)?.name ?? a),
    searchText: `${i.title} ${i.excerpt} ${blocksToText(i.body)}`.toLowerCase(),
    readingTime: readingTime(i.body),
  };
}
