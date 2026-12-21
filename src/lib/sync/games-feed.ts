import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { FeedRow } from "@/lib/sync/parse";

/**
 * Spillbutikker (nøkler og digitale koder): varene kobles til spill i databasen på navn.
 * Usikre treff kobles ikke (vises da ikke på siden), så vi aldri viser feil pris på feil spill.
 */
const EDITION = /\b(deluxe|gold|ultimate|premium|collector'?s?|complete|definitive|game of the year|goty|season pass|dlc|expansion|soundtrack|bundle|pack|upgrade|vip|points|currency|coins|edition upgrade|add-?on)\b/i;

export function platformOf(t: string): string | null {
  if (/\b(ps5|playstation 5)\b/i.test(t)) return "PS5";
  if (/\b(ps4|playstation 4)\b/i.test(t)) return "PS4";
  if (/\bxbox\b/i.test(t)) return "Xbox";
  if (/\b(switch|nintendo)\b/i.test(t)) return "Switch";
  if (/\b(steam|pc|epic|ea app|origin|ubisoft|uplay|gog|battle\.?net|rockstar|microsoft store|windows)\b/i.test(t)) return "PC";
  return null;
}

/** «Elden Ring: Nightreign (PC) - Steam Key - GLOBAL» -> «elden ring nightreign» */
export function gameKey(t: string) {
  return t
    .toLowerCase()
    .replace(/\(([^)]*)\)|\[([^\]]*)\]/g, " ")
    .replace(/\b(steam|pc|epic games?|ea app|origin|ubisoft connect|uplay|gog|battle\.?net|rockstar|microsoft store|windows|ps5|ps4|playstation \d|xbox( series x\|s| one| series [xs])?|nintendo switch( 2)?|switch|key|cd ?key|code|digital|download|global|europe|eu|uk|us|nordic|row|account|gift)\b/g, " ")
    .replace(/[™®©]/g, "")
    .replace(/[^a-z0-9æøå]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function syncGameOffers(db: SupabaseClient, merchantId: string, currency: string, rows: FeedRow[]) {
  const { data: games, error } = await db.from("games").select("id,name").limit(5000);
  if (error) throw error;
  const byKey = new Map<string, string>();
  for (const g of games ?? []) byKey.set(gameKey(g.name), g.id);
  const seen = new Date().toISOString();
  let matched = 0;
  const out = rows.map((r) => {
    const edition = EDITION.test(r.name);
    let k = gameKey(r.name);
    let id = byKey.get(k) ?? null;
    if (!id && edition) {
      // «Elden Ring Deluxe Edition» -> forsøk grunnspillet, men merk som utgave.
      k = gameKey(r.name.replace(EDITION, " ").replace(/\bedition\b/i, " "));
      id = byKey.get(k) ?? null;
    }
    if (id) matched++;
    return {
      merchant_id: merchantId, external_id: r.externalId, game_id: id, title: r.name, platform: platformOf(`${r.platform ?? ""} ${r.name} ${r.category ?? ""}`),
      edition, price_ore: r.priceOre, currency: r.currency || currency, url: r.url, image_url: r.image, updated_at: seen,
    };
  });
  for (let i = 0; i < out.length; i += 500) {
    const { error: e } = await db.from("game_offers").upsert(out.slice(i, i + 500), { onConflict: "merchant_id,external_id" });
    if (e) throw e;
  }
  // Dagens pris i historikken (tabellen kommer med migrering 0006; mangler den, hoppes det over).
  const day = seen.slice(0, 10);
  for (let i = 0; i < out.length; i += 500) {
    const { error: e } = await db.from("game_offer_prices").upsert(out.slice(i, i + 500).map((o) => ({ merchant_id: o.merchant_id, external_id: o.external_id, day, price_ore: o.price_ore })), { onConflict: "merchant_id,external_id,day" });
    if (e) break;
  }
  // Varer som har forsvunnet fra feeden fjernes.
  await db.from("game_offers").delete().eq("merchant_id", merchantId).lt("updated_at", seen);
  return { rows: rows.length, matched, created: 0 };
}
