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
