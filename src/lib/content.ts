/**
 * Content layer.
 *
 * Every piece of firm content lives as JSON under /content so it can be edited
 * by hand, through the bundled Decap CMS (/admin), or replaced by a headless CMS
 * later. Only this file knows where content comes from — swap these loaders for
 * API calls to migrate to Sanity, Contentful, Storyblok, etc.
 *
 * Server-only: uses the filesystem at build time.
 */
import fs from "node:fs";
import path from "node:path";
import { ROLES, type CareersContent, type FirmContent, type HomeContent, type Insight, type LegalPage, type Person, type PracticeArea, type Role, type SiteSettings, type Vacancy, type WeAreSection } from "./content-shared";

export * from "./content-shared";

const CONTENT_DIR = path.join(process.cwd(), "content");

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, file), "utf8")) as T;
}

function readCollection<T extends { published?: boolean }>(dir: string): T[] {
  const full = path.join(CONTENT_DIR, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
    .map((f) => readJson<T>(path.join(dir, f)))
    .filter((item) => item.published !== false);
}

/* ─────────────────────────────── Loaders ─────────────────────────────── */

export const getSite = () => readJson<SiteSettings>("site.json");
export const getHome = () => readJson<HomeContent>("home.json");
export const getFirm = () => readJson<FirmContent>("firm.json");
export const getCareers = () => readJson<CareersContent>("careers.json");
export const getWeAre = () =>
  readJson<{ sections: WeAreSection[] }>("we-are.json").sections.filter((s) => s.enabled);
export const getLegal = (key: string) => readJson<Record<string, LegalPage>>("legal.json")[key];

export const getPracticeAreas = () =>
  readCollection<PracticeArea>("practice-areas").sort((a, b) => a.order - b.order);
export const getPracticeArea = (slug: string) => getPracticeAreas().find((p) => p.slug === slug);

const roleRank = (r: Role) => ROLES.findIndex((x) => x.id === r);
export const getPeople = () =>
  readCollection<Person>("people").sort((a, b) => roleRank(a.role) - roleRank(b.role) || a.order - b.order);
export const getPerson = (slug: string) => getPeople().find((p) => p.slug === slug);

export const getInsights = () =>
  readCollection<Insight>("insights").sort((a, b) => b.date.localeCompare(a.date));
export const getInsight = (slug: string) => getInsights().find((i) => i.slug === slug);

export const getVacancies = () => readCollection<Vacancy>("vacancies");

