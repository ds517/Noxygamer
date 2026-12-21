import "server-only";
import { nokRates, toNok } from "@/lib/fx";
import { createClient } from "@supabase/supabase-js";
import { demoCatalog } from "@/lib/data/demo";
import type { Article, Catalog, Category, Game, PricePoint, Product, Quiz } from "@/lib/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

/** Offentlig lesetilgang (anon-nøkkel). Radnivåsikkerhet i databasen styrer hva som kan leses. */
function client() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  return createClient(url, key, { auth: { persistSession: false } });
}

/** Supabase gir maks 1000 rader per kall: hent side for side. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function allRows(q: (from: number, to: number) => PromiseLike<{ data: any[] | null; error: any }>, max = 20000) {
  const out: any[] = []; // eslint-disable-line @typescript-eslint/no-explicit-any
  for (let from = 0; from < max; from += 1000) {
    const { data, error } = await q(from, from + 999);
    if (error) return { data: null, error };
    out.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return { data: out, error: null };
}

const kr = (ore: number | null | undefined) => (ore == null ? 0 : Math.round(ore / 100));

export async function supabaseCatalog(): Promise<Catalog> {
  const db = client();
  const today = new Date().toISOString().slice(0, 10);
  const [cats, prods, games, arts, polls, quizzes] = await Promise.all([
    db.from("categories").select("*").order("sort"),
    allRows((from, to) => db.from("product_list").select(PRODUCT_COLS).eq("active", true).order("created_at", { ascending: false }).order("id").range(from, to)),
    db.from("games").select("*").order("release_date", { ascending: false }).limit(2000),
    db.from("articles").select("*").eq("status", "published").lte("publish_at", new Date().toISOString()).order("publish_at", { ascending: false }).limit(200),
    db.from("poll_results").select("*").eq("active", true),
    db.from("quizzes").select("*").eq("active", true),
  ]);
  for (const r of [cats, prods, games, arts, polls, quizzes]) if (r.error) throw new Error("Supabase: " + r.error.message);

  const fallback = demoCatalog();
  const categories: Category[] = (cats.data ?? []).map((c: any) => ({ id: c.id, name: c.name, group: c.grp, icon: c.icon, desc: c.description, specs: c.specs }));
  // Datablader uten ordentlig navn (bare et varenummer) holdes utenfor.
  const products: Product[] = (prods.data ?? []).map(toProduct).filter((p: Product) => !/\b\d{9,}\b/.test(p.name));

  const allGames: Game[] = (games.data ?? []).map((g: any) => ({
    id: g.id, slug: g.slug, name: g.name, dev: g.developer ?? "", pub: g.publisher ?? "", year: g.year ?? 0, plat: g.platforms ?? [], genres: g.genres ?? [],
    mp: !!g.multiplayer, f2p: !!g.free_to_play, pegi: g.pegi ?? "", price: g.price_ore == null ? null : kr(g.price_ore), desc: g.description ?? "", cover: g.cover_url, screenshots: g.screenshots ?? [], igdbId: g.igdb_id,
    release: g.release_date,
  }));
  // Laveste pris per spill fra spillbutikkene (tabellen finnes etter migrering 0005; mangler den, hoppes det over).
  try {
    const { data: go } = await allRows((f, t) => db.from("game_offers").select("game_id,price_ore,currency,edition").not("game_id", "is", null).order("merchant_id").order("external_id").range(f, t));
    const rates = await nokRates();
    const best = new Map<string, { price: number; currency: string; edition: boolean; approx: boolean }>();
    for (const o of go ?? []) {
      const cur = best.get(o.game_id);
      const oc = (o.currency || "NOK").toUpperCase();
      const cand = { price: toNok(o.price_ore / 100, oc, rates), currency: "NOK", edition: o.edition, approx: oc !== "NOK" };
      if (!cur || (cur.edition && !cand.edition) || (cur.edition === cand.edition && cand.price < cur.price)) best.set(o.game_id, cand);
    }
    for (const g of allGames) { const b = best.get(g.id); if (b) g.from = { price: b.price, currency: b.currency, approx: b.approx }; }
  } catch {}
  const articles: Article[] = (arts.data ?? []).map((a: any) => ({
    id: a.id, slug: a.slug, cat: a.category, title: a.title, lead: a.lead, min: a.reading_min, date: String(a.publish_at).slice(0, 10), hue: a.hue ?? "navy",
    rel: a.related_products ?? [], games: a.related_games ?? [], image: a.image_url ?? null, body: a.body ?? [], sources: !!(a.sources && a.sources.length),
  }));
  const upcoming = allGames
    .filter((g: any) => g.release && g.release > today)
    .map((g: any) => ({ name: g.name, date: g.release, plat: g.plat, slug: g.slug, cover: g.cover }))
    .sort((a, b) => a.date.localeCompare(b.date));
  // Ekte produkter tar over for demo først når katalogen har et visst omfang, så siden aldri ser halvtom ut.
  const live = { products: products.length >= Number(process.env.CATALOG_MIN_PRODUCTS ?? 100), games: allGames.length > 0, articles: articles.length > 0, polls: (polls.data ?? []).length > 0 };
  // Hver del brukes fra databasen når den har innhold; ellers demo, så siden aldri blir tom.
  return {
    categories: categories.length ? categories : fallback.categories,
    products: live.products ? products : fallback.products,
    games: live.games ? allGames : fallback.games,
    upcoming: upcoming.length ? upcoming : fallback.upcoming,
    upcomingSources: upcoming.length ? [["IGDB.com", "https://www.igdb.com"]] : fallback.upcomingSources,
    articles: live.articles ? articles : fallback.articles,
    polls: (polls.data ?? []).length ? (polls.data ?? []).map((p: any) => ({ id: p.id, cat: p.category, q: p.question, o: p.options, v: p.votes, ends: p.ends_at })).sort((a: { id: string; ends: string }, b: { id: string; ends: string }) => Number(b.id.startsWith("uke-")) - Number(a.id.startsWith("uke-")) || b.ends.localeCompare(a.ends)) : fallback.polls,
    quizzes: quizzes.data?.length ? (quizzes.data.map((q: any) => ({ id: q.id, title: q.title, desc: q.description, kind: q.kind, ...q.definition })) as Quiz[]) : fallback.quizzes,
    builderExtra: fallback.builderExtra,
    setups: fallback.setups,
    source: live.products || live.games || live.articles ? "supabase" : "demo",
    live,
  };
}

export async function supabasePriceHistory(productId: string): Promise<PricePoint[]> {
  const { data, error } = await client().from("price_history").select("day,min_price_ore").eq("product_id", productId).order("day").limit(400);
  if (error) throw new Error(error.message);
  return (data ?? []).map((r: any) => ({ date: r.day, price: kr(r.min_price_ore) }));
}

export async function supabaseOffers(productId: string) {
  const { data, error } = await client().from("offers").select("price_ore,url,stock,updated_at,merchants(name)").eq("product_id", productId).order("price_ore");
  if (error) throw new Error(error.message);
  return (data ?? []).map((o: any) => ({ merchant: o.merchants?.name ?? "Butikk", price: kr(o.price_ore), url: o.url, stock: o.stock ?? "", updatedAt: o.updated_at }));
}

/** Tunge produktdata som bare trengs på produktsiden: bildegalleri, beskrivelse og alle spesifikasjoner fra Icecat. */
export async function supabaseProductExtra(id: string) {
  const { data, error } = await client().from("products").select("gallery,summary,icecat_id,image_source,ean,mpn").eq("id", id).maybeSingle();
  if (error || !data) return null;
  let sheet: { features?: [string, [string, string][]][]; highlights?: string[]; description?: string | null } = {};
  if (data.icecat_id) {
    try {
      const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/data/icecat/${data.icecat_id}.json`;
      const r = await fetch(url, { next: { revalidate: 86400 } });
      if (r.ok) sheet = await r.json();
    } catch {}
  }
  return { gallery: ((data.gallery ?? []) as string[]).filter((g) => !/\/img\/brand\//i.test(g)), summary: data.summary as string | null, source: data.image_source as string | null, ean: data.ean as string | null, mpn: data.mpn as string | null, ...sheet };
}

const PRODUCT_COLS = "id,slug,name,brand,category_id,image_url,image_source,specs,pros,cons,min_price_ore,prev_price_ore";
function toProduct(p: any): Product {
  return {
    id: p.id, slug: p.slug, name: p.name, brand: p.brand, cat: p.category_id, price: kr(p.min_price_ore), image: p.image_url && !/\/img\/brand\//i.test(p.image_url) ? p.image_url : null, imageSource: p.image_source ?? null,
    s: Object.fromEntries(Object.entries(p.specs ?? {}).filter(([k]) => !k.startsWith("_"))) as Product["s"], sub: (p.specs?._sub as string | undefined) ?? undefined,
    pros: p.pros ?? [], cons: p.cons ?? [], demo: false, prev: p.prev_price_ore ? kr(p.prev_price_ore) : null, idx: 0,
  };
}
export async function supabaseProductBySlug(slug: string): Promise<Product | null> {
  const { data } = await client().from("product_list").select(PRODUCT_COLS).eq("slug", slug).eq("active", true).maybeSingle();
  return data ? toProduct(data) : null;
}

export async function supabaseGameOffers(gameId: string) {
  const { data, error } = await client().from("game_offers").select("title,platform,edition,price_ore,currency,url,updated_at,merchants(name)").eq("game_id", gameId).order("edition").order("price_ore").limit(20);
  if (error) return [];
  const rates = await nokRates();
  return (data ?? []).map((o: any) => {
    const oc = String(o.currency || "NOK").toUpperCase();
    return { title: o.title as string, platform: o.platform as string | null, edition: !!o.edition, price: toNok(o.price_ore / 100, oc, rates), currency: "NOK", origPrice: o.price_ore / 100, origCurrency: oc, url: o.url as string, updatedAt: o.updated_at as string, merchant: o.merchants?.name ?? "Butikk" };
  }).sort((a, b) => Number(a.edition) - Number(b.edition) || a.price - b.price);
}

export type GameDeal = { title: string; platform: string | null; gameId: string | null; price: number; was: number | null; pct: number | null; url: string; image: string | null; merchant: string };
/** Spilltilbud: målte prisfall (game_deals) og rimelige koder for spill vi har sider for. */
export async function supabaseGameDeals(): Promise<{ drops: GameDeal[]; cheap: GameDeal[] }> {
  const db = client();
  const rates = await nokRates();
  const { data: ms } = await db.from("merchants").select("id,name");
  const mname = (id: string) => (ms ?? []).find((m: { id: string; name: string }) => m.id === id)?.name ?? "Butikk";
  const conv = (o: any, was?: number | null): GameDeal => ({ title: o.title, platform: o.platform, gameId: o.game_id, price: toNok(o.price_ore / 100, o.currency, rates), was: was ? toNok(was / 100, o.currency, rates) : null, pct: o.pct ?? null, url: o.url, image: o.image_url, merchant: mname(o.merchant_id) });
  let drops: GameDeal[] = [];
  try {
    const { data, error } = await db.from("game_deals").select("*").eq("edition", false).order("pct").limit(60);
    if (!error) drops = (data ?? []).map((o: any) => conv(o, o.max_ore));
  } catch {}
  const { data: c } = await db.from("game_offers").select("title,platform,game_id,price_ore,currency,url,image_url,merchant_id").not("game_id", "is", null).eq("edition", false).order("price_ore").limit(200);
  const seen = new Set<string>();
  const cheap = (c ?? []).filter((o: any) => (seen.has(o.game_id) ? false : (seen.add(o.game_id), true))).map((o: any) => conv(o));
  return { drops, cheap };
}
