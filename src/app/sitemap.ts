import type { MetadataRoute } from "next";
import { getInsights, getPeople, getPracticeAreas } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority = 0.6): MetadataRoute.Sitemap[number] => ({ url: `${SITE_URL}${path}`, lastModified: now, priority });
  return [
    page("/", 1),
    page("/the-firm", 0.9),
    page("/practice-areas", 0.9),
    page("/our-people", 0.9),
    page("/insights", 0.8),
    page("/careers", 0.6),
    page("/contact", 0.8),
    ...getPracticeAreas().map((p) => page(`/practice-areas/${p.slug}`, 0.8)),
    ...getPeople().map((p) => page(`/our-people/${p.slug}`, 0.7)),
    ...getInsights().map((i) => ({ url: `${SITE_URL}/insights/${i.slug}`, lastModified: new Date(i.date), priority: 0.6 })),
    ...["/privacy-policy", "/disclaimer", "/terms-of-use", "/cookie-policy"].map((p) => page(p, 0.2)),
  ];
}
