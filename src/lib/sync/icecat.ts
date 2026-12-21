import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { slugify } from "@/lib/slug";

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Open Icecat: offisielle produktbilder, beskrivelser og spesifikasjoner fra produsentene (gratis for «sponsor»-merker).
 * Slås opp med strekkode (GTIN/EAN) eller merke + produsentens varenummer. Brukernavnet (ICECAT_SHOPNAME) er ikke hemmelig.
 */

/** Icecat-kategori -> vår kategori. Generelle kategorier (mus, tastatur, skjermer …) krever i tillegg at produktet er laget for gaming. */
export const CATMAP: Record<number, { cat: string; gamingOnly: boolean }> = {
  170: { cat: "skjermkort", gamingOnly: false }, 989: { cat: "prosessorer", gamingOnly: false }, 1563: { cat: "lagring", gamingOnly: false },
  222: { cat: "skjermer", gamingOnly: true }, 1637: { cat: "headset", gamingOnly: true }, 194: { cat: "tastatur", gamingOnly: true }, 195: { cat: "mus", gamingOnly: true },
  151: { cat: "gaming-laptop", gamingOnly: true }, 153: { cat: "gaming-pc", gamingOnly: true }, 1060: { cat: "konsoller", gamingOnly: false }, 2837: { cat: "konsoller", gamingOnly: false },
  193: { cat: "kontrollere", gamingOnly: false }, 4554: { cat: "gamingstoler", gamingOnly: false }, 1212: { cat: "gamingbord", gamingOnly: true }, 5637: { cat: "gamingbord", gamingOnly: true },
};
const GAMING = /gaming|gamer|e-?sport|\brog\b|strix|\btuf\b|aorus|predator|nitro|legion|\bloq\b|\bomen\b|victus|alienware|hyperx|katana|raider|titan|stealth|cyborg|crosshair|odyssey|ultragear|pulsefire|\bcloud\b|alloy|spill/i;

export type Sheet = {
  icecatId: number;
  catId: number;
  brand: string;
  name: string;
  ean: string | null;
  mpn: string | null;
  image: string | null;
  gallery: string[];
  summary: string | null;
  sub: string | null;
  highlights: string[];
  description: string | null;
  features: [string, [string, string][]][];
  featureIds: Record<string, string>; // Icecat feature-ID -> råverdi (for nøkkeltall)
  featureNames: Record<string, string>;
  lang: string;
  gaming: boolean;
  family: string | null;
};

// Engelske gruppe- og egenskapsnavn som ofte forekommer -> norsk (når databladet bare finnes på engelsk).
const NB: Record<string, string> = {
  Performance: "Ytelse", "Ports & interfaces": "Porter og grensesnitt", "Weight & dimensions": "Vekt og mål", "Packaging content": "Innhold i esken", Design: "Design", Power: "Strøm",
  Features: "Egenskaper", Display: "Skjerm", Processor: "Prosessor", Memory: "Minne", Storage: "Lagring", Graphics: "Grafikk", Microphone: "Mikrofon", Headphones: "Hodetelefoner",
  Battery: "Batteri", "Operational conditions": "Driftsforhold", Software: "Programvare", Network: "Nettverk", Ergonomics: "Ergonomi", Keyboard: "Tastatur", "Other features": "Andre egenskaper",
  "Technical details": "Tekniske detaljer", Camera: "Kamera", Audio: "Lyd", Connectivity: "Tilkobling", Security: "Sikkerhet", Mouse: "Mus", Lighting: "Belysning", Controls: "Kontroller",
  Weight: "Vekt", Width: "Bredde", Depth: "Dybde", Height: "Høyde", "Product colour": "Farge", "Product type": "Produkttype", "Connectivity technology": "Tilkobling", "Cable length": "Kabellengde",
  "Compatible products": "Kompatibel med", "Recommended usage": "Anbefalt bruk", "Wearing style": "Bæremåte", "Headset type": "Headset-type", "Detachable cable": "Avtakbar kabel",
  "Headphone frequency": "Frekvensområde", Impedance: "Impedans", "Driver unit": "Elementstørrelse", "Microphone type": "Mikrofontype", "Device interface": "Grensesnitt",
  "Movement resolution": "Oppløsning (DPI)", "Buttons quantity": "Antall knapper", "Form factor": "Formfaktor", "Battery life": "Batteritid", "Refresh rate": "Oppdateringsfrekvens",
  "Display diagonal": "Skjermstørrelse", "Display resolution": "Oppløsning", "Response time": "Responstid", "Panel type": "Paneltype", "Processor family": "Prosessorfamilie",
  "Processor model": "Prosessormodell", "Internal memory": "Minne", "Internal memory type": "Minnetype", "Total storage capacity": "Total lagringskapasitet", "Operating system installed": "Operativsystem",
  "Discrete graphics card model": "Skjermkort", "Graphics processor": "Grafikkprosessor", "Discrete graphics card memory": "Skjermkortminne", "Interface type": "Grensesnitt", "Backlight colour": "Bakgrunnsbelysning",
};
const tr = (s: string) => NB[s] ?? s;
const SKIP_GROUP = /logistics|packaging data|sustainability|certificat/i;
const SKIP_FEATURE = /^quantity$|harmonized system|country of origin|^description$|quick start guide/i;

const COLORS: Record<string, string> = { black: "svart", white: "hvit", pink: "rosa", gray: "grå", grey: "grå", red: "rød", blue: "blå", green: "grønn", silver: "sølv", purple: "lilla", yellow: "gul", orange: "oransje" };

const BRAND_FIX: Record<string, string> = { "sony interactive entertainment": "Sony", gigabyte: "Gigabyte", "asus": "ASUS", "cougar": "Cougar", "logitech g": "Logitech G" };
const cleanBrand = (b: string) => BRAND_FIX[b.toLowerCase()] ?? b;
const KEEP_CAPS = new Set(["AORUS", "RADEON", "NVIDIA", "GDDR", "SSD"]);
/** Fjerner variant-/lagerkoder med bindestrek («E14WGK-094FRY», «C13WEO-1005FRYNN») fra et navn som har andre ord. */
export function stripSku(n: string) {
  if (!/\s/.test(n)) return n;
  const out = n.split(/\s+/).filter((w) => !(/^(?=.*\d)(?=.*[A-Z])[A-Z0-9]{2,}-[A-Z0-9-]{3,}$/.test(w) && w.length >= 8)).join(" ");
  return out.trim() || n;
}

const UPPER_KEEP: Record<string, string> = { GEFORCE: "GeForce", RADEON: "Radeon", NVIDIA: "NVIDIA", AMD: "AMD", INTEL: "Intel" };
/** «GEFORCE RTX 5080 16G VENTUS 3X OC» -> «GeForce RTX 5080 16G Ventus 3X OC». Navn med små bokstaver røres ikke. */
export function niceCase(s: string) {
  if (/[a-zæøå]/.test(s)) return s;
  return s
    .split(/(\s+)/)
    .map((w) => UPPER_KEEP[w] ?? (/\d/.test(w) || w.length <= 3 ? w : w[0] + w.slice(1).toLowerCase()))
    .join("");
}

function cleanHtml(s: string | null | undefined) {
  if (!s) return null;
  const t = s
    .replace(/<(\/?)(b|strong|i|em|ul|ol|li|p)\b[^>]*>/gi, "<$1$2>")
    .replace(/<br\s*\/?>/gi, "<br>")
    .replace(/<(?!\/?(b|strong|i|em|ul|ol|li|p|br)>)[^>]*>/gi, "")
    .replace(/(<br>\s*){3,}/g, "<br><br>")
    .trim();
  return t.length > 30 ? t : null;
}

function productName(gi: any, brand: string): string {
  const strip = (x: string) => (x.toLowerCase().startsWith(brand.toLowerCase() + " ") ? x.slice(brand.length + 1) : x).trim();
  let n = strip(gi.ProductNameInfo?.ProductLocalName?.Value || gi.ProductName || gi.ProductNameInfo?.ProductIntName || "");
  const parts = String(gi.SummaryDescription?.ShortSummaryDescription ?? "").split(",").map((x: string) => x.trim());
  // Korte navn («990 PRO») får med første nøkkelegenskap («2 TB»).
  if (n.length < 12 && parts[1] && parts[1].length <= 10 && !n.includes(parts[1])) n = `${n} ${parts[1]}`;
  if (!n || /^[A-Z0-9.\-_/]+$/.test(n)) n = strip(gi.TitleInfo?.GeneratedIntTitle || gi.Title || n);
  n = n.replace(/\s+(graphics card|skjermkort|gaming monitor|monitor)$/i, "");
  // Varianters varenumre («Cyborg 15 Max C13WEO-1005FRYNN») fjernes når navnet ellers er beskrivende.
  n = stripSku(n);
  n = n.replace(/\s+internal solid state drive$/i, "");
  // ASUS-stil: «Dual -RTX5060TI-O16G-WHITE» -> «Dual RTX 5060 Ti O16G White»
  if (/\s-[A-Z0-9]/.test(n)) n = n.replace(/\s-/g, " ").replace(/\b([A-Z0-9]+)-(?=[A-Z0-9])/g, "$1 ");
  n = n.replace(/\b(RTX|RX|GTX|ARC)(\d)/g, "$1 $2").replace(/(\d)TI\b/g, "$1 Ti").replace(/\bTI\b/g, "Ti");
  // STORE ORD i ellers vanlige navn («Crosshair 16 HX DRAGON STATION») -> «Dragon Station».
  if (/[a-z]/.test(n)) n = n.replace(/\b[A-Z]{5,}\b/g, (w) => (KEEP_CAPS.has(w) ? w : w[0] + w.slice(1).toLowerCase()));
  // Kodeaktige navn («ROG -ASTRAL-RTX5090-P32G-EDITION20») gjøres lesbare.
  if (!/[a-z]/.test(n) && (n.match(/-/g) ?? []).length >= 2) n = n.replace(/\s*-\s*/g, " ").replace(/\b(RTX|RX|GTX|ARC)(\d)/g, "$1 $2").replace(/\s+/g, " ").trim();
  if (n.length > 90) n = n.slice(0, 90).replace(/[\s,;-]+\S*$/, "");
  n = n
    .replace(/\s+-\s+(wired |wireless |trådløs )?(gaming )?(headset|mouse|keyboard|mus|tastatur)\b(\s+-\s+[\w/ |-]+)?/i, (m, _a, _b, _c, tail) => (tail ? " " + tail.replace(/^\s+-\s+/, "– ") : ""))
    .replace(/\(([^)]+)\)/g, (_, c: string) => "(" + c.split(/[-/]/).map((x) => COLORS[x.trim().toLowerCase()] ?? x.trim()).join("/") + ")")
    .replace(/\s{2,}/g, " ")
    .trim();
  return niceCase(n);
}

/** Henter norsk datablad når det finnes, ellers engelsk (mange produkter har ikke norsk utgave ennå). */
export async function fetchSheet(shop: string, q: { ean?: string | null; brand?: string | null; mpn?: string | null; icecatId?: number | null }, lang?: string): Promise<Sheet | null> {
  if (!lang) {
    const no = await fetchSheet(shop, q, "NO");
    if (no?.image) return no;
    // Det norske databladet mangler ofte bilder; da brukes det engelske (eller bare bildene derfra).
    const en = await fetchSheet(shop, q, "EN");
    if (no && en?.image) return { ...no, image: en.image, gallery: en.gallery };
    return en ?? no;
  }
  const base = `https://live.icecat.biz/api?lang=${lang}&shopname=${encodeURIComponent(shop)}&content=GeneralInfo,Image,Gallery,FeatureGroups`;
  const urls: string[] = [];
  if (q.icecatId) urls.push(`${base}&icecat_id=${q.icecatId}`);
  if (q.ean) urls.push(`${base}&GTIN=${encodeURIComponent(q.ean)}`);
  if (q.brand && q.mpn) urls.push(`${base}&Brand=${encodeURIComponent(q.brand)}&ProductCode=${encodeURIComponent(q.mpn)}`);
  for (const url of urls) {
    const r = await fetch(url, { headers: { Accept: "application/json" }, cache: "no-store" });
    if (r.status === 404 || r.status === 403 || r.status === 400) continue;
    if (!r.ok) throw new Error(`Icecat: HTTP ${r.status}`);
    const d = (await r.json())?.data;
    const gi = d?.GeneralInfo;
    if (!gi) continue;
    const brand = cleanBrand(String(gi.BrandInfo?.BrandName || gi.Brand || "").trim());
    // Merkelogoer (img/brand/ eller Type BrandLogo) er ikke produktbilder og skal aldri vises som det.
    const isLogo = (u: unknown) => typeof u === "string" && /\/img\/brand\//i.test(u);
    const pick = (x: any) => [x?.Pic500x500, x?.HighPic, x?.Pic].find((u) => u && !isLogo(u)) || null;
    const gallery = ((d.Gallery ?? []) as any[])
      .filter((g) => g.IsPrivate !== "1" && /^ProductImage/i.test(g.Type ?? "ProductImage"))
      .sort((a, b) => +a.No - +b.No)
      .map((g) => g.Pic500x500 || g.Pic)
      .filter((u) => u && !isLogo(u))
      .slice(0, 10) as string[];
    const features: Sheet["features"] = [];
    const featureIds: Record<string, string> = {};
    const featureNames: Record<string, string> = {};
    for (const grp of (d.FeaturesGroups ?? []) as any[]) {
      const gname = String(grp.FeatureGroup?.Name?.Value ?? "Annet");
      const rows: [string, string][] = [];
      for (const f of grp.Features ?? []) {
        const name = f.Feature?.Name?.Value, val = f.PresentationValue ?? f.Value;
        if (f.Feature?.ID) { featureIds[f.Feature.ID] = String(f.RawValue ?? f.Value ?? ""); featureNames[f.Feature.ID] = name; }
        if (!name || val === undefined || val === "" || SKIP_FEATURE.test(name)) continue;
        rows.push([tr(name), val === "Y" || val === "Yes" ? "Ja" : val === "N" || val === "No" ? "Nei" : String(val)]);
      }
      if (rows.length && !SKIP_GROUP.test(gname)) features.push([tr(gname), rows]);
    }
    const short = String(gi.SummaryDescription?.ShortSummaryDescription ?? "");
    const subParts = short.split(",").map((x) => x.trim()).slice(1, 4).filter((x) => x.length < 28);
    const gtin = ((gi.GTIN ?? []) as string[]).find((g) => g.length === 13) ?? (gi.GTIN ?? [])[0] ?? q.ean ?? null;
    const family = [gi.ProductFamily?.Value, gi.ProductSeries?.Value].filter(Boolean).join(" ") || null;
    const text = `${gi.Title} ${family ?? ""} ${gi.ProductName} ${gi.TitleInfo?.GeneratedIntTitle ?? ""}`;
    return {
      icecatId: Number(gi.IcecatId),
      catId: Number(gi.Category?.CategoryID ?? 0),
      brand,
      name: productName(gi, brand),
      ean: gtin,
      mpn: gi.BrandPartCode || q.mpn || null,
      image: pick(d.Image) ?? gallery[0] ?? null,
      gallery,
      summary: gi.SummaryDescription?.LongSummaryDescription || short || null,
      sub: subParts.length ? subParts.join(" · ") : null,
      highlights: ((gi.BulletPoints?.Values?.length ? gi.BulletPoints.Values : gi.GeneratedBulletPoints?.Values) ?? []).filter((x: string) => x && !x.endsWith(":")).slice(0, 8),
      description: cleanHtml(gi.Description?.LongDesc),
      features,
      featureIds,
      gaming: GAMING.test(text),
      family,
      featureNames,
      lang,
    };
  }
  return null;
}

/** Bakoverkompatibel enkel oppslagsfunksjon (brukes av berikelsen av feed-produkter). */
export async function icecatLookup(shop: string, q: { ean?: string | null; brand?: string | null; mpn?: string | null }) {
  return fetchSheet(shop, q);
}

/** Nøkkeltall i våre kategorier fra Icecats feature-ID-er (språkuavhengige). */
const num = (v: string) => (Number.isFinite(+v) && +v > 0 ? +v : null);
const yes = (re: RegExp) => (v: string) => re.test(v);
const txt = (v: string) => v.trim() || null;
const SPECMAP: Record<string, Record<string, [string, (v: string) => unknown]>> = {
  lagring: { "5586": ["cap", (v) => (num(v) ? Math.round((+v / 1000) * 10) / 10 : null)], "1644": ["read", num], "21": ["gen", (v) => v.replace("PCI Express", "PCIe")] },
  skjermkort: { "18403": ["vram", num] },
  prosessorer: { "6089": ["cores", num], "7978": ["boost", num], "44525": ["tdp", num], "2325": ["sock", txt] },
  skjermer: { "944": ["size", num], "1585": ["res", txt], "7450": ["hz", num], "15285": ["panel", txt] },
  mus: { "94": ["weight", num], "1773": ["dpi", num], "11154": ["poll", num], "1655": ["wl", yes(/wireless/i)] },
  headset: { "94": ["weight", num], "1655": ["wl", yes(/wireless/i)], "2190": ["plat", txt] },
  tastatur: { "1655": ["wl", yes(/wireless/i)], "11154": ["poll", num] },
  "gaming-laptop": { "9018": ["gpu", (v) => v.replace(/\s*Laptop\s*$/i, "").trim()], "944": ["screen", (v) => (num(v) ? `${v}"` : null)], "7450": ["hz", num], "11381": ["ram", num], "94": ["weight", (v) => (num(v) ? Math.round(+v / 100) / 10 : null)] },
  "gaming-pc": { "47": ["cpu", txt], "9018": ["gpu", txt], "11381": ["ram", num], "3318": ["ssd", (v) => (num(v) ? Math.round((+v / 1000) * 10) / 10 : null)] },
  kontrollere: { "2190": ["plat", txt], "1655": ["wl", yes(/wireless/i)] },
};
function mapSpecs(cat: string, s: Sheet): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [fid, [key, fn]] of Object.entries(SPECMAP[cat] ?? {})) {
    const v = s.featureIds[fid];
    if (v !== undefined && v !== "") {
      const x = fn(v);
      if (x !== null && x !== "" && !(typeof x === "number" && !Number.isFinite(x))) out[key] = x;
    }
  }
  return out;
}

/** Lagrer hele databladet (spesifikasjoner, punktliste, beskrivelse) som JSON i Storage; produktsiden leser det derfra. */
let bucketReady = false;
/** Offentlig bøtte «data» for JSON (bildebøtta godtar bare bilder). Lages automatisk første gang. */
export async function ensureDataBucket(db: SupabaseClient) {
  if (bucketReady) return;
  const { error } = await db.storage.createBucket("data", { public: true });
  if (error && !/already exists|duplicate/i.test(error.message)) throw new Error("Storage: " + error.message);
  bucketReady = true;
}

async function storeSheet(db: SupabaseClient, s: Sheet) {
  await ensureDataBucket(db);
  const body = JSON.stringify({ features: s.features, highlights: s.highlights, description: s.description });
  const { error } = await db.storage.from("data").upload(`icecat/${s.icecatId}.json`, new Blob([body], { type: "application/json" }), { upsert: true, contentType: "application/json", cacheControl: "86400" });
  if (error) throw new Error("Storage: " + error.message);
}

/** Oppretter eller oppdaterer et produkt fra et Icecat-datablad. Returnerer status. */
export async function upsertFromSheet(db: SupabaseClient, s: Sheet, forcedCat?: string): Promise<"created" | "updated" | "skipped"> {
  const map = CATMAP[s.catId];
  const cat = forcedCat ?? map?.cat;
  if (!cat || !s.image || !s.brand) return "skipped";
  if (!forcedCat && map?.gamingOnly && !s.gaming) return "skipped";
  if (cat === "lagring" && !/nvme|m\.2/i.test(`${s.name} ${s.summary ?? ""}`)) return "skipped";
  if (cat === "prosessorer" && !/^(amd|intel)$/i.test(s.brand)) return "skipped";
  await storeSheet(db, s);
  const mapped = mapSpecs(cat, s);
  const short = (g: unknown) => String(g ?? "").replace(/^(NVIDIA|AMD|Intel)\s+/i, "").replace(/GeForce\s+/i, "");
  // For maskiner er skjermkort, minne og lagring det som skiller variantene.
  const sub =
    cat === "gaming-laptop" ? [short(mapped.gpu), mapped.ram && `${mapped.ram} GB`, mapped.screen, mapped.hz && `${mapped.hz} Hz`].filter(Boolean).join(" · ")
    : cat === "gaming-pc" ? [short(mapped.gpu), mapped.cpu, mapped.ram && `${mapped.ram} GB`].filter(Boolean).join(" · ")
    : cat === "skjermer" ? [mapped.size && `${mapped.size}"`, mapped.res, mapped.hz && `${mapped.hz} Hz`, mapped.panel].filter(Boolean).join(" · ")
    : s.sub;
  const specs = { ...mapped, ...(sub ? { _sub: sub } : {}) };
  const row = {
    name: s.name, brand: s.brand, category_id: cat, ean: s.ean, mpn: s.mpn, image_url: s.image, image_source: "icecat", gallery: s.gallery,
    summary: s.summary, icecat_id: s.icecatId, icecat_checked_at: new Date().toISOString(), specs, updated_at: new Date().toISOString(),
  };
  const { data: existing } = await db.from("products").select("id,image_source").or(`icecat_id.eq.${s.icecatId}${s.ean ? `,ean.eq.${s.ean}` : ""}`).limit(1).maybeSingle();
  if (existing) {
    const upd: Record<string, unknown> = { ...row };
    if (existing.image_source === "manual") { delete upd.image_url; delete upd.image_source; delete upd.name; }
    delete upd.category_id; // egne endringer av kategori beholdes
    const { error } = await db.from("products").update(upd).eq("id", existing.id);
    if (error) throw error;
    return "updated";
  }
  const slug = `${slugify(`${s.brand} ${s.name}`).slice(0, 80).replace(/-+$/, "")}-${(s.icecatId % 1e6).toString(36)}`;
  const { error } = await db.from("products").insert({ ...row, slug, active: true });
  if (error) { if (error.code === "23505") return "skipped"; throw error; }
  return "created";
}

/** Importerer en liste med strekkoder (eller «merke|kode»). Stopper i god tid før tidsgrensen. */
export async function importList(db: SupabaseClient, items: { ean?: string; brand?: string; mpn?: string; cat?: string }[], budgetMs = 240_000) {
  const shop = process.env.ICECAT_SHOPNAME;
  if (!shop) throw new Error("ICECAT_SHOPNAME mangler");
  const t0 = Date.now();
  const res = { created: 0, updated: 0, skipped: 0, notFound: 0, errors: [] as string[], done: 0 };
  for (const it of items) {
    if (Date.now() - t0 > budgetMs) break;
    try {
      const s = await fetchSheet(shop, it);
      if (!s) res.notFound++;
      else res[await upsertFromSheet(db, s, it.cat)]++;
    } catch (e) {
      res.errors.push(`${it.ean ?? it.mpn}: ${e instanceof Error ? e.message : String(e)}`);
    }
    res.done++;
  }
  return res;
}

/** Beriker produkter (f.eks. fra butikkfeeder) som ikke er sjekket mot Icecat ennå. Egne opplastede bilder overskrives aldri. */
export async function enrichFromIcecat(db: SupabaseClient, limit = 120) {
  const shop = process.env.ICECAT_SHOPNAME;
  if (!shop) return { skipped: "ICECAT_SHOPNAME mangler", checked: 0, found: 0 };
  const { data, error } = await db.from("products").select("id,ean,brand,mpn,category_id").is("icecat_checked_at", null).or("ean.not.is.null,mpn.not.is.null").limit(limit);
  if (error) throw error;
  let found = 0;
  const t0 = Date.now();
  for (const p of data ?? []) {
    if (Date.now() - t0 > 200_000) break;
    let s: Sheet | null = null;
    try {
      s = await fetchSheet(shop, p);
    } catch {
      continue; // midlertidig feil: prøves igjen neste natt
    }
    if (s) {
      found++;
      await upsertFromSheet(db, s, p.category_id);
    } else {
      await db.from("products").update({ icecat_checked_at: new Date().toISOString() }).eq("id", p.id);
    }
  }
  return { checked: data?.length ?? 0, found };
}
