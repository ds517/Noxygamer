import "server-only";
import { cache } from "react";
import { hotScore } from "@/lib/hot";
import { demoCatalog } from "@/lib/data/demo";
import { demoHistory, indexMap } from "@/lib/calc";
import type { Catalog, Offer, PricePoint, Product } from "@/lib/types";

/**
 * Dataleverandør. Bytter mellom demo-data og Supabase uten at sidene endres.
 * Når NEXT_PUBLIC_SUPABASE_URL og NEXT_PUBLIC_SUPABASE_ANON_KEY er satt, brukes databasen for de delene
 * som har innhold (spill, produkter, artikler), og demo for resten. DATA_SOURCE=demo-only tvinger demo.
 */
export const supabaseEnabled = () =>
  process.env.DATA_SOURCE !== "demo-only" && !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const getCatalog = cache(async (): Promise<Catalog> => {
  let c: Catalog;
  if (!supabaseEnabled()) c = demoCatalog();
  else {
    const { supabaseCatalog } = await import("@/lib/data/supabase");
    try {
      c = await supabaseCatalog();
    } catch (e) {
      // Databasen svarer ikke: vis demo i stedet for en feilside.
      console.error("Supabase utilgjengelig, bruker demo:", e);
      c = demoCatalog();
    }
  }
  // Kun for lokal test: simulerer en ekte katalog uten butikkpriser.
  if (process.env.SIM_NOPRICE === "1") c = { ...c, products: c.products.map((p) => ({ ...p, price: 0, prev: null, demo: false, s: p.id.endsWith("1") ? {} : p.s, sub: "16 GB GDDR7 · 3 vifter" })), live: { ...c.live, products: true }, source: "supabase" };
  const idx = indexMap(c.products, c.categories);
  for (const p of c.products) { p.idx = idx[p.id] ?? 0; p.hot = hotScore(p); }
  if (c.live.products) relinkArticles(c);
  return c;
});


export async function getProductBySlug(slug: string) {
  const c = await getCatalog();
  const hit = c.products.find((p) => p.slug === slug);
  if (hit || !supabaseEnabled() || c.live.products) return hit ?? null;
  // Katalogen viser fortsatt demo (for få ekte produkter ennå), men ekte produktsider kan likevel åpnes direkte.
  const { supabaseProductBySlug } = await import("@/lib/data/supabase");
  return supabaseProductBySlug(slug);
}

export async function getPriceHistory(p: Product): Promise<PricePoint[]> {
  if (p.demo || !supabaseEnabled()) return demoHistory(p);
  const { supabasePriceHistory } = await import("@/lib/data/supabase");
  return supabasePriceHistory(p.id);
}

export async function getOffers(p: Product): Promise<Offer[]> {
  if (p.demo || !supabaseEnabled()) {
    const r = (f: number) => Math.round((p.price * f) / 10) * 10;
    return [
      { merchant: "Butikk A", price: p.price, url: null, stock: "På lager", updatedAt: null },
      { merchant: "Butikk B", price: r(1.03), url: null, stock: "På lager", updatedAt: null },
      { merchant: "Butikk C", price: r(1.06), url: null, stock: "2–5 dager", updatedAt: null },
    ];
  }
  const { supabaseOffers } = await import("@/lib/data/supabase");
  return supabaseOffers(p.id);
}

export async function getProductExtra(p: Product) {
  if (p.demo || !supabaseEnabled()) return null;
  const { supabaseProductExtra } = await import("@/lib/data/supabase");
  return supabaseProductExtra(p.id);
}

/**
 * Demoartiklene peker på demoprodukter (f.eks. «GeForce RTX 5080»). Når ekte produkter har tatt over,
 * kobles de til det beste ekte produktet av samme modell, så sakene får ekte bilder og produktkort.
 */
function relinkArticles(c: Catalog) {
  const demo = demoCatalog().products;
  c.articles = c.articles.map((a) => ({ ...a, rel: [...a.rel] }));
  const ids = new Set(c.products.map((p) => p.id));
  const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (const a of c.articles) {
    if (!a.rel.length || a.rel.every((id) => ids.has(id))) continue;
    a.rel = a.rel.map((id) => {
      if (ids.has(id)) return id;
      const d = demo.find((p) => p.id === id);
      if (!d) return null;
      const core = d.name.replace(/^(geforce|radeon|amd|intel|nvidia)\s+/i, "");
      const tail = /\b(ti|xt|super|pro|x3d|oled)\b/i.test(core) ? "" : "(?!\\s*(ti|xt|super|pro)\\b)";
      const re = new RegExp(core.split(/\s+/).map(esc).join("\\s*") + tail, "i");
      const hits = c.products.filter((p) => p.cat === d.cat && re.test(`${p.name} ${p.sub ?? ""}`) && !/\s\+\s|bundle/i.test(p.name));
      hits.sort((x, y) => Number(!!y.image) - Number(!!x.image) || (y.hot ?? 0) - (x.hot ?? 0));
      return hits[0]?.id ?? null;
    }).filter((x): x is string => !!x);
  }
}

export async function getGameOffers(gameId: string) {
  if (!supabaseEnabled()) return [];
  const { supabaseGameOffers } = await import("@/lib/data/supabase");
  return supabaseGameOffers(gameId);
}

export async function getGameDeals() {
  if (!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) return { drops: [], cheap: [] };
  try {
    const { supabaseGameDeals } = await import("@/lib/data/supabase");
    return await supabaseGameDeals();
  } catch {
    return { drops: [], cheap: [] };
  }
}
