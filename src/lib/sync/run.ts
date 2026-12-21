import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { slugify } from "@/lib/slug";
import { guessCategory, parseFeed, type FeedRow } from "@/lib/sync/parse";
import { enrichFromIcecat } from "@/lib/sync/icecat";
import { syncGameOffers } from "@/lib/sync/games-feed";
import { gunzipSync } from "node:zlib";

/** Server-klient med service_role. Brukes bare i synkjobber, aldri i nettleseren. */
export function serviceClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Mangler NEXT_PUBLIC_SUPABASE_URL eller SUPABASE_SERVICE_ROLE_KEY");
  return createClient(url, key, { auth: { persistSession: false } });
}

const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

/* ---------------------------- Butikkfeeder ---------------------------- */
export async function syncFeeds() {
  const db = serviceClient();
  const { data: merchants, error } = await db.from("merchants").select("id,name,feed_url,kind,currency").eq("active", true).not("feed_url", "is", null);
  if (error) throw error;
  const report: Record<string, { rows: number; matched: number; created: number; error?: string }> = {};

  for (const m of merchants ?? []) {
    try {
      const res = await fetch(m.feed_url as string, { headers: { "User-Agent": "NoxygamerBot/1.0 (+https://noxygamer.no/om)" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      // Awin leverer ofte gzip-komprimerte filer (uten Content-Encoding), Adtraction vanlig tekst.
      const buf = Buffer.from(await res.arrayBuffer());
      const text = buf[0] === 0x1f && buf[1] === 0x8b ? gunzipSync(buf).toString("utf8") : buf.toString("utf8");
      const rows = parseFeed(text);
      if (m.kind === "games") {
        report[m.id] = await syncGameOffers(db, m.id, m.currency ?? "NOK", rows);
        continue;
      }
      const seen = new Date().toISOString();
      // 1) Match mot produkter (EAN eller manuell kobling) og opprett nye der kategorien er tydelig. Oppdaterer tilbud.
      const { matched, created, links } = await matchAndCreate(db, m.id, rows);
      // 2) Lagre råvarene med koblingen, så admin ser hva som mangler produkt.
      for (const part of chunk(rows, 500)) {
        const { error: e } = await db.from("feed_items").upsert(
          part.map((r) => ({ merchant_id: m.id, external_id: r.externalId, name: r.name, brand: r.brand, ean: r.ean, mpn: r.mpn, category_text: r.category, price_ore: r.priceOre, url: r.url, image_url: r.image, stock: r.stock, product_id: links.get(r.externalId) ?? null, seen_at: seen })),
          { onConflict: "merchant_id,external_id" },
        );
        if (e) throw e;
      }
      report[m.id] = { rows: rows.length, matched, created };
    } catch (e) {
      report[m.id] = { rows: 0, matched: 0, created: 0, error: e instanceof Error ? e.message : String(e) };
    }
  }
  // 3) Laveste pris per dag til prishistorikk.
  const { data: hist, error: he } = await db.rpc("record_price_history");
  if (he) throw he;
  // 4) Offisielle bilder og spesifikasjoner fra Icecat for nye produkter.
  let icecat: unknown;
  try {
    icecat = await enrichFromIcecat(db);
  } catch (e) {
    icecat = { error: e instanceof Error ? e.message : String(e) };
  }
  return { merchants: report, priceHistoryRows: hist, icecat };
}

async function matchAndCreate(db: SupabaseClient, merchantId: string, rows: FeedRow[]) {
  const eans = [...new Set(rows.map((r) => r.ean).filter(Boolean))] as string[];
  const byEan = new Map<string, string>();
  for (const part of chunk(eans, 300)) {
    const { data, error } = await db.from("products").select("id,ean").in("ean", part);
    if (error) throw error;
    for (const p of data ?? []) byEan.set(p.ean, p.id);
  }
  // Allerede manuelt koblede varer (fra admin) beholdes.
  const { data: linked, error: le } = await db.from("feed_items").select("external_id,product_id").eq("merchant_id", merchantId).not("product_id", "is", null);
  if (le) throw le;
  const byExt = new Map((linked ?? []).map((x) => [x.external_id, x.product_id as string]));

  let created = 0;
  for (const r of rows) {
    if (byExt.has(r.externalId) || (r.ean && byEan.has(r.ean))) continue;
    const cat = guessCategory(`${r.category ?? ""} ${r.name}`);
    if (!cat || !r.ean || !r.brand) continue; // usikre varer venter på manuell plassering
    const name = r.brand && r.name.toLowerCase().startsWith(r.brand.toLowerCase()) ? r.name.slice(r.brand.length).trim() : r.name;
    const base = slugify(`${r.brand} ${name}`).slice(0, 90);
    const { data, error } = await db.from("products").insert({ slug: `${base}-${r.ean.slice(-4)}`, name, brand: r.brand, category_id: cat, ean: r.ean, mpn: r.mpn, image_url: r.image, image_source: r.image ? "feed" : null }).select("id").single();
    if (error) { if (error.code === "23505") continue; throw error; }
    byEan.set(r.ean, data.id);
    created++;
  }

  const offers = rows
    .map((r) => ({ r, pid: byExt.get(r.externalId) ?? (r.ean ? byEan.get(r.ean) : undefined) }))
    .filter((x) => x.pid)
    .map(({ r, pid }) => ({ product_id: pid!, merchant_id: merchantId, price_ore: r.priceOre, url: r.url, stock: r.stock, updated_at: new Date().toISOString() }));
  // Én pris per produkt og butikk: den laveste.
  const best = new Map<string, (typeof offers)[number]>();
  for (const o of offers) if (!best.has(o.product_id) || best.get(o.product_id)!.price_ore > o.price_ore) best.set(o.product_id, o);
  for (const part of chunk([...best.values()], 500)) {
    const { error } = await db.from("offers").upsert(part, { onConflict: "product_id,merchant_id" });
    if (error) throw error;
  }
  const links = new Map(rows.map((r) => [r.externalId, byExt.get(r.externalId) ?? (r.ean ? byEan.get(r.ean) : undefined)] as const).filter((x): x is readonly [string, string] => !!x[1]));
  return { matched: best.size, created, links };
}

/* ---------------------------- IGDB ---------------------------- */
const PLATFORM: Record<number, string> = { 6: "PC", 14: "PC", 3: "PC", 48: "PlayStation", 167: "PlayStation", 49: "Xbox", 169: "Xbox", 130: "Nintendo Switch", 508: "Nintendo Switch", 34: "Mobil", 39: "Mobil" };
const GENRE: Record<string, string> = { Shooter: "FPS", "Role-playing (RPG)": "RPG", Strategy: "Strategi", "Real Time Strategy (RTS)": "Strategi", "Turn-based strategy (TBS)": "Strategi", Simulator: "Simulation", Racing: "Racing", Adventure: "Adventure", Indie: "Indie", Sport: "Sports", Fighting: "Action", Platform: "Action", "Hack and slash/Beat 'em up": "Action", Puzzle: "Puzzle" };
const THEME: Record<string, string> = { Horror: "Horror", Survival: "Survival", "Open world": "Open world", Action: "Action" };
const PEGI: Record<number, string> = { 1: "3", 2: "7", 3: "12", 4: "16", 5: "18" };

async function igdbToken() {
  const id = process.env.TWITCH_CLIENT_ID, secret = process.env.TWITCH_CLIENT_SECRET;
  if (!id || !secret) throw new Error("Mangler TWITCH_CLIENT_ID eller TWITCH_CLIENT_SECRET");
  const r = await fetch(`https://id.twitch.tv/oauth2/token?client_id=${encodeURIComponent(id)}&client_secret=${encodeURIComponent(secret)}&grant_type=client_credentials`, { method: "POST" });
  if (!r.ok) throw new Error(`Twitch-token: HTTP ${r.status}`);
  return { id, token: (await r.json()).access_token as string };
}

/* eslint-disable @typescript-eslint/no-explicit-any */
async function igdb(auth: { id: string; token: string }, body: string): Promise<any[]> {
  const r = await fetch("https://api.igdb.com/v4/games", { method: "POST", headers: { "Client-ID": auth.id, Authorization: `Bearer ${auth.token}`, "Content-Type": "text/plain" }, body });
  if (!r.ok) throw new Error(`IGDB: HTTP ${r.status} ${await r.text()}`);
  await new Promise((res) => setTimeout(res, 300)); // under 4 forespørsler per sekund
  return r.json();
}

export async function syncIgdb() {
  const started = new Date(Date.now() - 1000).toISOString();
  const auth = await igdbToken();
  const db = serviceClient();
  const now = Math.floor(Date.now() / 1000);
  const fields = "fields name,slug,summary,first_release_date,platforms,genres.name,themes.name,game_modes,cover.image_id,screenshots.image_id,involved_companies.company.name,involved_companies.developer,involved_companies.publisher,age_ratings.organization,age_ratings.rating_category,hypes,total_rating_count;";
  const sets = [
    // Kommende spill med oppmerksomhet.
    `${fields} where first_release_date > ${now} & first_release_date < ${now + 400 * 86400} & hypes > 10 & themes != (42) & platforms = (6,48,167,49,169,130,508); sort first_release_date asc; limit 300;`,
    // Populære spill utgitt siste år.
    `${fields} where first_release_date > ${now - 365 * 86400} & first_release_date <= ${now} & total_rating_count > 20 & themes != (42); sort total_rating_count desc; limit 300;`,
    // Populære klassikere.
    `${fields} where total_rating_count > 1500 & themes != (42); sort total_rating_count desc; limit 300;`,
  ];
  const all = new Map<number, any>();
  for (const q of sets) for (const g of await igdb(auth, q)) all.set(g.id, g);

  const rows = [...all.values()].map((g) => {
    const date = g.first_release_date ? new Date(g.first_release_date * 1000).toISOString().slice(0, 10) : null;
    const comp = g.involved_companies ?? [];
    const genres = new Set<string>([...(g.genres ?? []).map((x: any) => GENRE[x.name]).filter(Boolean), ...(g.themes ?? []).map((x: any) => THEME[x.name]).filter(Boolean)]);
    const mp = (g.game_modes ?? []).some((m: number) => m === 2 || m === 3 || m === 5);
    if (mp) genres.add("Multiplayer");
    const pegi = (g.age_ratings ?? []).find((a: any) => a.organization === 2);
    return {
      igdb_id: g.id,
      slug: slugify(g.slug || g.name),
      name: g.name,
      developer: comp.find((c: any) => c.developer)?.company?.name ?? null,
      publisher: comp.find((c: any) => c.publisher)?.company?.name ?? null,
      release_date: date,
      year: date ? +date.slice(0, 4) : null,
      platforms: [...new Set((g.platforms ?? []).map((p: number) => PLATFORM[p]).filter(Boolean))],
      genres: [...genres],
      multiplayer: mp,
      description: g.summary ?? null,
      cover_url: g.cover?.image_id ? `https://images.igdb.com/igdb/image/upload/t_cover_big/${g.cover.image_id}.jpg` : null,
      screenshots: (g.screenshots ?? []).slice(0, 6).map((s: any) => `https://images.igdb.com/igdb/image/upload/t_screenshot_med/${s.image_id}.jpg`),
      pegi: pegi ? PEGI[pegi.rating_category] ?? null : null,
      updated_at: new Date().toISOString(),
    };
  });
  for (const part of chunk(rows, 200)) {
    const { error } = await db.from("games").upsert(part, { onConflict: "igdb_id" });
    if (error) throw error;
  }
  // IGDB-spill som ikke kom med i denne hentingen (filtrert innhold, avlyst e.l.) fjernes. Egne spill uten igdb_id røres ikke.
  if (rows.length < 50) throw new Error(`Uventet få spill fra IGDB (${rows.length}); sletter ingenting`);
  const { error: de } = await db.from("games").delete().not("igdb_id", "is", null).lt("updated_at", started);
  if (de) throw de;
  return { games: rows.length };
}
