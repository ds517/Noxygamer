import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { gzLines } from "@/lib/sync/icecat-files";
import { HOT_IMPORT } from "@/lib/hot";
import { ensureDataBucket, fetchSheet, stripSku, upsertFromSheet } from "@/lib/sync/icecat";

/**
 * Bygger en importkø av ekte gamingprodukter fra Open Icecat-indeksen (produkter i det norske markedet),
 * og importerer dem gradvis via Live API (bilder, galleri, beskrivelse og spesifikasjoner).
 */

// Icecat-kategori-ID -> vår kategori, om modellnavnet må se ut som gaming, og et eventuelt ekstra navnefilter.
export const CAT_IDS: Record<number, { cat: string; gaming: boolean; must?: RegExp; not?: RegExp }> = {
  170: { cat: "skjermkort", gaming: false, must: /rtx|radeon|\brx\b|arc/i, not: /quadro|rtx ?a\d|rtx pro|arc ?pro|firepro|radeon pro|workstation|\bgt ?\d{3,4}\b/i },
  989: { cat: "prosessorer", gaming: false, must: /ryzen|core|\bi[3579]\b/i, not: /xeon|epyc|threadripper|celeron|pentium|athlon/i },
  1563: { cat: "lagring", gaming: false },
  222: { cat: "skjermer", gaming: true },
  1637: { cat: "headset", gaming: true },
  194: { cat: "tastatur", gaming: true },
  195: { cat: "mus", gaming: true },
  151: { cat: "gaming-laptop", gaming: true },
  153: { cat: "gaming-pc", gaming: true },
  1060: { cat: "konsoller", gaming: false },
  2837: { cat: "konsoller", gaming: false },
  193: { cat: "kontrollere", gaming: false },
  4554: { cat: "gamingstoler", gaming: false },
  1212: { cat: "gamingbord", gaming: true },
  5637: { cat: "gamingbord", gaming: true },
};
const GAMING_NAME = /gaming|gamer|e-?sport|\brog\b|strix|\btuf\b|aorus|predator|nitro|legion|\bloq\b|\bomen\b|victus|alienware|hyperx|katana|raider|titan|stealth|cyborg|crosshair|odyssey|ultragear|pulsefire|\bcloud\b|alloy|\bmag\b|\bmpg\b|\bmeg\b|sword|vector|pulse|helios|aero|ally|deck/i;
const PER_CAT = Number(process.env.ICECAT_PER_CATEGORY || 150);
const QUEUE = "system/icecat-queue.json";

type Item = { id: number; cat: string; added: string; key?: string; nordic?: boolean };


export async function scanIndex(db: SupabaseClient, opts: { file?: string; country?: string; since?: string; peek?: number; all?: boolean; prune?: boolean } = {}) {
  const peek: string[] = [];
  const t0 = Date.now();
  const file = opts.file ?? "EN/on_market.index.csv.gz";
  const country = (opts.country ?? "ALL").toUpperCase(); // «ALL»: alle markeder (mange gamingprodukter mangler norsk distributørinfo)
  const since = (opts.since ?? String(new Date().getFullYear() - 2)).replace(/\D/g, "");
  const buckets = new Map<string, Item[]>();
  let header: string[] | null = null, rows = 0, kept = 0;
  let col: Record<string, number> = {};
  for await (const line of gzLines(`https://data.icecat.biz/export/freexml/${file}`)) {
    if (!header) { header = line.split("\t").map((h) => h.trim().toLowerCase()); col = Object.fromEntries(header.map((h, i) => [h, i])); continue; }
    rows++;
    if (Date.now() - t0 > 250_000) break;
    const f = line.split("\t");
    const c = CAT_IDS[+f[col.catid]];
    if (!c) continue;
    if (country !== "ALL" && col.country_market !== undefined && !(f[col.country_market] ?? "").toUpperCase().split(/[;,]/).includes(country)) continue;
    if ((f[col.quality] ?? "").toUpperCase() === "NOEDITOR") continue;
    const added = (f[col.date_added] || f[col.updated] || "").replace(/\D/g, "");
    const nm = `${f[col.model_name] ?? ""} ${f[col.prod_id] ?? ""}`;
    const hot = HOT_IMPORT.test(nm);
    if (!hot && added && added.slice(0, 4) < since) continue;

    if (opts.peek && +f[col.catid] === opts.peek && peek.length < 40) peek.push([f[col.model_name], f[col.prod_id], f[col.supplier_id], f[col.date_added]].join(" | "));
    if (c.gaming && !hot && !GAMING_NAME.test(nm)) continue;
    if ((c.must && !c.must.test(nm)) || (c.not && c.not.test(nm))) continue;
    const list = buckets.get(c.cat) ?? [];
    // Samme modell finnes ofte i mange varianter (land, konfigurasjoner). Én per merke + modellnavn gir et bredere utvalg.
    const key = `${f[col.supplier_id]}|${stripSku(f[col.model_name] ?? "").toLowerCase().replace(/\s+/g, " ").trim()}`;
    const nordic = /^(NO|SE|DK|FI)$/i.test((f[col.country_market] ?? "").trim());
    // Populære modeller prioriteres foran resten (sorteres øverst).
    list.push({ id: +f[col.product_id], cat: c.cat, added: hot ? "9" + added : added, key, nordic });
    kept++;
    // Hold minnet nede: behold bare de nyeste per kategori.
    if (list.length > PER_CAT * 40) { list.sort((a, b) => b.added.localeCompare(a.added)); list.length = PER_CAT * 20; }
    buckets.set(c.cat, list);
  }
  const { data: have } = await db.from("products").select("icecat_id").not("icecat_id", "is", null).limit(20000);
  const known = new Set(opts.all ? [] : (have ?? []).map((x) => x.icecat_id));
  const queue: Item[] = [];
  const perCat: Record<string, number> = {};
  const selected = new Set<number>();
  for (const [cat, list] of buckets) {
    // Nyeste først; innen samme modell foretrekkes nordiske varianter (riktig tastatur, strømplugg osv.).
    const sorted = list.sort((a, b) => b.added.slice(0, 6).localeCompare(a.added.slice(0, 6)) || Number(!!b.nordic) - Number(!!a.nordic) || b.added.localeCompare(a.added));
    const seen = new Set<string>();
    const uniq = sorted.filter((x) => { const k = x.key && !x.key.endsWith("|") ? x.key : String(x.id); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, PER_CAT);
    perCat[cat] = uniq.length;
    for (const x of uniq) selected.add(x.id);
    queue.push(...uniq.filter((x) => !known.has(x.id)).map(({ id, cat, added }) => ({ id, cat, added })));
  }
  // Fordel køen jevnt på kategoriene, så alle kategorier fylles samtidig.
  const byCat = new Map<string, Item[]>();
  for (const it of queue) byCat.set(it.cat, [...(byCat.get(it.cat) ?? []), it]);
  const mixed: Item[] = [];
  for (let i = 0; mixed.length < queue.length; i++) for (const l of byCat.values()) if (l[i]) mixed.push(l[i]);
  await saveQueue(db, mixed);
  // Rydd bort Icecat-produkter som ikke lenger er med i utvalget (f.eks. dupliserte varianter), så lenge de ikke har priser eller egne bilder.
  let pruned = 0;
  if (opts.prune) {
    const { data: all } = await db.from("product_list").select("id,icecat_id,image_source,min_price_ore").not("icecat_id", "is", null).limit(20000);
    const drop = (all ?? []).filter((p) => !selected.has(p.icecat_id) && p.image_source !== "manual" && !p.min_price_ore).map((p) => p.id);
    for (let i = 0; i < drop.length; i += 200) await db.from("products").delete().in("id", drop.slice(i, i + 200));
    pruned = drop.length;
  }
  return { rows, kept, queued: mixed.length, pruned, perCat, seconds: Math.round((Date.now() - t0) / 1000), complete: Date.now() - t0 <= 250_000 };
}

async function saveQueue(db: SupabaseClient, q: Item[]) {
  await ensureDataBucket(db);
  const { error } = await db.storage.from("data").upload(QUEUE, new Blob([JSON.stringify(q)], { type: "application/json" }), { upsert: true, contentType: "application/json", cacheControl: "0" });
  if (error) throw new Error("Storage: " + error.message);
}
async function loadQueue(db: SupabaseClient): Promise<Item[]> {
  const { data } = await db.storage.from("data").download(QUEUE);
  if (!data) return [];
  try { return JSON.parse(await data.text()); } catch { return []; }
}

export async function processQueue(db: SupabaseClient, budgetMs = 200_000) {
  const shop = process.env.ICECAT_SHOPNAME;
  if (!shop) throw new Error("ICECAT_SHOPNAME mangler");
  const t0 = Date.now();
  const q = await loadQueue(db);
  const res = { created: 0, updated: 0, skipped: 0, notFound: 0, errors: 0, left: 0 };
  let i = 0;
  for (; i < q.length && Date.now() - t0 < budgetMs; i++) {
    try {
      const s = await fetchSheet(shop, { icecatId: q[i].id });
      if (!s) res.notFound++;
      else res[await upsertFromSheet(db, s, q[i].cat)]++;
    } catch {
      res.errors++;
    }
  }
  res.left = q.length - i;
  await saveQueue(db, q.slice(i));
  return res;
}
