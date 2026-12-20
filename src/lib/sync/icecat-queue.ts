import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { categoryNames, gzLines } from "@/lib/sync/icecat-files";
import { fetchSheet, upsertFromSheet } from "@/lib/sync/icecat";

/**
 * Bygger en importkø av ekte gamingprodukter fra Open Icecat-indeksen (produkter i det norske markedet),
 * og importerer dem gradvis via Live API (bilder, galleri, beskrivelse og spesifikasjoner).
 */

// Icecat-kategorinavn (engelsk) -> vår kategori. «gaming» = krever gaming-navn i modellnavnet.
const CAT_RULES: [RegExp, string, boolean][] = [
  [/^graphics cards$/i, "skjermkort", false],
  [/^processors$/i, "prosessorer", false],
  [/^internal solid state drives$/i, "lagring", false],
  [/^(computer )?monitors$/i, "skjermer", true],
  [/^headphones (&|and) headsets$/i, "headset", true],
  [/^keyboards$/i, "tastatur", true],
  [/^mice$/i, "mus", true],
  [/^notebooks$/i, "gaming-laptop", true],
  [/^pcs\/workstations$/i, "gaming-pc", true],
  [/^(portable )?game consoles$/i, "konsoller", false],
  [/^gaming controllers$|^gamepads$|^joysticks$/i, "kontrollere", false],
  [/gaming chairs|video game chairs/i, "gamingstoler", false],
  [/gaming desks/i, "gamingbord", false],
];
const GAMING_NAME = /gaming|gamer|e-?sport|\brog\b|strix|\btuf\b|aorus|predator|nitro|legion|\bloq\b|\bomen\b|victus|alienware|hyperx|katana|raider|titan|stealth|cyborg|crosshair|odyssey|ultragear|pulsefire|\bcloud\b|alloy|\bmag\b|\bmpg\b|\bmeg\b|sword|vector|pulse|helios|aero|ally|deck/i;
const PER_CAT = Number(process.env.ICECAT_PER_CATEGORY || 150);
const QUEUE = "system/icecat-queue.json";

type Item = { id: number; cat: string; added: string };

export async function resolveCategories() {
  const names = await categoryNames();
  const map = new Map<number, { cat: string; gaming: boolean; name: string }>();
  for (const [id, name] of names) for (const [re, cat, gaming] of CAT_RULES) if (re.test(name.trim())) map.set(id, { cat, gaming, name });
  return map;
}

export async function scanIndex(db: SupabaseClient, opts: { file?: string; country?: string; since?: string } = {}) {
  const t0 = Date.now();
  const cats = await resolveCategories();
  const file = opts.file ?? "EN/on_market.index.csv.gz";
  const country = (opts.country ?? "NO").toUpperCase();
  const since = (opts.since ?? String(new Date().getFullYear() - 3)).replace(/\D/g, "");
  const buckets = new Map<string, Item[]>();
  let header: string[] | null = null, rows = 0, kept = 0;
  let col: Record<string, number> = {};
  for await (const line of gzLines(`https://data.icecat.biz/export/freexml/${file}`)) {
    if (!header) { header = line.split("\t").map((h) => h.trim().toLowerCase()); col = Object.fromEntries(header.map((h, i) => [h, i])); continue; }
    rows++;
    if (Date.now() - t0 > 250_000) break;
    const f = line.split("\t");
    const c = cats.get(+f[col.catid]);
    if (!c) continue;
    if (col.country_market !== undefined && !(f[col.country_market] ?? "").toUpperCase().split(/[;,]/).includes(country)) continue;
    if ((f[col.quality] ?? "").toUpperCase() === "NOEDITOR") continue;
    const added = (f[col.date_added] || f[col.updated] || "").replace(/\D/g, "");
    if (added && added.slice(0, 4) < since) continue;
    if (c.gaming && !GAMING_NAME.test(`${f[col.model_name] ?? ""} ${f[col.prod_id] ?? ""}`)) continue;
    const list = buckets.get(c.cat) ?? [];
    list.push({ id: +f[col.product_id], cat: c.cat, added });
    kept++;
    // Hold minnet nede: behold bare de nyeste per kategori.
    if (list.length > PER_CAT * 4) { list.sort((a, b) => b.added.localeCompare(a.added)); list.length = PER_CAT * 2; }
    buckets.set(c.cat, list);
  }
  const { data: have } = await db.from("products").select("icecat_id").not("icecat_id", "is", null).limit(20000);
  const known = new Set((have ?? []).map((x) => x.icecat_id));
  const queue: Item[] = [];
  const perCat: Record<string, number> = {};
  for (const [cat, list] of buckets) {
    const uniq = [...new Map(list.map((x) => [x.id, x])).values()].sort((a, b) => b.added.localeCompare(a.added)).slice(0, PER_CAT);
    perCat[cat] = uniq.length;
    queue.push(...uniq.filter((x) => !known.has(x.id)));
  }
  // Fordel køen jevnt på kategoriene, så alle kategorier fylles samtidig.
  const byCat = new Map<string, Item[]>();
  for (const it of queue) byCat.set(it.cat, [...(byCat.get(it.cat) ?? []), it]);
  const mixed: Item[] = [];
  for (let i = 0; mixed.length < queue.length; i++) for (const l of byCat.values()) if (l[i]) mixed.push(l[i]);
  await saveQueue(db, mixed);
  return { rows, kept, queued: mixed.length, perCat, categories: [...cats].map(([id, v]) => `${id}:${v.name}→${v.cat}`), seconds: Math.round((Date.now() - t0) / 1000), complete: Date.now() - t0 <= 250_000 };
}

async function saveQueue(db: SupabaseClient, q: Item[]) {
  const { error } = await db.storage.from("bilder").upload(QUEUE, new Blob([JSON.stringify(q)], { type: "application/json" }), { upsert: true, contentType: "application/json", cacheControl: "0" });
  if (error) throw new Error("Storage: " + error.message);
}
async function loadQueue(db: SupabaseClient): Promise<Item[]> {
  const { data } = await db.storage.from("bilder").download(QUEUE);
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
