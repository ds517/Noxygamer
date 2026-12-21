import type { MetadataRoute } from "next";
import { FINDERS } from "@/lib/finders";
import { getCatalog } from "@/lib/data";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://noxygamer.no";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const c = await getCatalog();
  const now = new Date();
  const fixed = ["", "/produkter", "/spill", "/kalender", "/sammenlign", "/nyheter", "/anmeldelser", "/tester", "/pc-bygger", "/community", "/tilbud", "/om", "/personvern"];
  return [
    ...fixed.map((p) => ({ url: SITE + p, lastModified: now })),
    ...c.categories.map((k) => ({ url: `${SITE}/produkter/${k.id}`, lastModified: now })),
    ...c.products.map((p) => ({ url: `${SITE}/produkt/${p.slug}`, lastModified: now })),
    ...c.games.map((g) => ({ url: `${SITE}/spill/${g.slug}`, lastModified: now })),
    ...c.articles.map((a) => ({ url: `${SITE}/nyheter/${a.slug}`, lastModified: new Date(a.date) })),
    ...FINDERS.map((q) => ({ url: `${SITE}/tester/${q.id}`, lastModified: now })),
  ];
}
