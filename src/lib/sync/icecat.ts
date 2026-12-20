import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Open Icecat: offisielle produktbilder og spesifikasjoner fra produsentene.
 * Slås opp med strekkode (EAN/GTIN), ellers merke + produsentens varenummer.
 * Brukernavnet (ICECAT_SHOPNAME) er ikke hemmelig. Merker som bare finnes i betalt «Full Icecat» gir 403 og hoppes over.
 */
export async function icecatLookup(shop: string, q: { ean?: string | null; brand?: string | null; mpn?: string | null }) {
  const base = `https://live.icecat.biz/api?lang=NO&shopname=${encodeURIComponent(shop)}&content=GeneralInfo,Image,Gallery`;
  const urls: string[] = [];
  if (q.ean) urls.push(`${base}&GTIN=${encodeURIComponent(q.ean)}`);
  if (q.brand && q.mpn) urls.push(`${base}&Brand=${encodeURIComponent(q.brand)}&ProductCode=${encodeURIComponent(q.mpn)}`);
  for (const url of urls) {
    const r = await fetch(url, { headers: { Accept: "application/json" } });
    if (r.status === 404 || r.status === 403) continue;
    if (!r.ok) throw new Error(`Icecat: HTTP ${r.status}`);
    const d = (await r.json())?.data;
    if (!d?.GeneralInfo) continue;
    const gi = d.GeneralInfo;
    const pick = (x: any) => x?.Pic500x500 || x?.HighPic || x?.Pic || null;
    const main = pick(d.Image);
    const gallery = ((d.Gallery ?? []) as any[])
      .filter((g) => g.IsPrivate !== "1" && (g.Type ?? "ProductImage") === "ProductImage")
      .sort((a, b) => +a.No - +b.No)
      .map((g) => g.Pic500x500 || g.Pic)
      .filter(Boolean)
      .slice(0, 8);
    return {
      icecatId: Number(gi.IcecatId) || null,
      image: main ?? gallery[0] ?? null,
      gallery,
      summary: gi.SummaryDescription?.LongSummaryDescription || gi.SummaryDescription?.ShortSummaryDescription || null,
    };
  }
  return null;
}

/** Beriker produkter som ikke er sjekket mot Icecat ennå. Egne opplastede bilder overskrives aldri. */
export async function enrichFromIcecat(db: SupabaseClient, limit = 120) {
  const shop = process.env.ICECAT_SHOPNAME;
  if (!shop) return { skipped: "ICECAT_SHOPNAME mangler", checked: 0, found: 0 };
  const { data, error } = await db
    .from("products")
    .select("id,ean,brand,mpn,image_source")
    .is("icecat_checked_at", null)
    .or("ean.not.is.null,mpn.not.is.null")
    .limit(limit);
  if (error) throw error;
  let found = 0;
  const started = Date.now();
  for (const p of data ?? []) {
    if (Date.now() - started > 200_000) break; // god margin til tidsgrensen på 300 s
    let hit: Awaited<ReturnType<typeof icecatLookup>> = null;
    try {
      hit = await icecatLookup(shop, p);
    } catch {
      continue; // midlertidig feil: prøves igjen neste natt
    }
    const upd: Record<string, unknown> = { icecat_checked_at: new Date().toISOString() };
    if (hit) {
      found++;
      upd.icecat_id = hit.icecatId;
      upd.gallery = hit.gallery;
      upd.summary = hit.summary;
      if (hit.image && p.image_source !== "manual") {
        upd.image_url = hit.image;
        upd.image_source = "icecat";
      }
    }
    const { error: ue } = await db.from("products").update(upd).eq("id", p.id);
    if (ue) throw ue;
    await new Promise((r) => setTimeout(r, 150));
  }
  return { checked: data?.length ?? 0, found };
}
