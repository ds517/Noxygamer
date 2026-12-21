/* Tolking av produktfeeder. Adtraction og Awin leverer CSV eller XML med ulike kolonnenavn. */

export type FeedRow = {
  externalId: string;
  name: string;
  brand: string | null;
  ean: string | null;
  mpn: string | null;
  category: string | null;
  priceOre: number;
  url: string;
  image: string | null;
  stock: string | null;
  currency: string | null;
  platform: string | null;
  /** Førpris / veiledende pris fra butikken (0 = ukjent). */
  oldPriceOre: number;
};

/** CSV-tolker som håndterer anførselstegn, linjeskift i felt og valgfri skilletegn (, ; tab |). */
export function parseCsv(text: string): Record<string, string>[] {
  text = text.replace(/^\uFEFF/, "");
  const firstLine = text.slice(0, text.indexOf("\n") >>> 0 || text.length);
  const delim = [",", ";", "\t", "|"].sort((a, b) => firstLine.split(b).length - firstLine.split(a).length)[0];
  const rows: string[][] = [];
  let row: string[] = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else q = false;
      } else field += ch;
    } else if (ch === '"') q = true;
    else if (ch === delim) { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((x) => x !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field !== "" || row.length) { row.push(field); if (row.some((x) => x !== "")) rows.push(row); }
  const [head, ...body] = rows;
  if (!head) return [];
  const keys = head.map((h) => h.trim());
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
}

const decode = (s: string) =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&amp;/g, "&").trim();

/** Enkel XML-tolker for flate produktfeeder: <product><Navn>…</Navn>…</product>. */
export function parseXml(text: string): Record<string, string>[] {
  const items = text.match(/<(product|item|entry)\b[^>]*>[\s\S]*?<\/\1>/gi) ?? [];
  return items.map((whole) => {
    const o: Record<string, string> = {};
    const block = whole.replace(/^<[^>]+>/, "").replace(/<\/[^>]+>\s*$/, "");
    for (const m of block.matchAll(/<([A-Za-z_][\w:.-]*)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
      const k = m[1].replace(/^g:/, "");
      if (!(k in o) && !/^(product|item|entry)$/i.test(k)) o[k] = decode(m[2]);
    }
    return o;
  });
}

/** Første ikke-tomme verdi blant mulige kolonnenavn (uten hensyn til store/små bokstaver). */
function pick(r: Record<string, string>, names: string[]): string | null {
  const low: Record<string, string> = {};
  for (const [k, v] of Object.entries(r)) low[k.toLowerCase()] = v;
  for (const n of names) {
    const v = low[n.toLowerCase()];
    if (v) return v;
  }
  return null;
}

/** "1 299,00 NOK" / "1299.00" / "1.299,00" -> øre. */
export function priceToOre(s: string | null): number {
  if (!s) return 0;
  let t = s.replace(/[^\d.,]/g, "");
  if (t.includes(",") && t.includes(".")) t = t.lastIndexOf(",") > t.lastIndexOf(".") ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
  else if (t.includes(",")) t = /,\d{1,2}$/.test(t) ? t.replace(",", ".") : t.replace(/,/g, "");
  const n = parseFloat(t);
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

export function normalize(r: Record<string, string>): FeedRow | null {
  const url = pick(r, ["TrackingUrl", "aw_deep_link", "ProductUrl", "deeplink", "link", "url"]);
  const name = pick(r, ["Name", "product_name", "title", "ProductName"]);
  const priceOre = priceToOre(pick(r, ["Price", "search_price", "store_price", "price", "sale_price", "display_price"]));
  const externalId = pick(r, ["SKU", "aw_product_id", "merchant_product_id", "id", "ProductId", "sku"]) ?? url;
  if (!url || !name || !priceOre || !externalId) return null;
  const ean = pick(r, ["Ean", "ean", "gtin", "EAN13", "upc"]);
  return {
    externalId,
    name,
    brand: pick(r, ["Brand", "brand_name", "brand", "Manufacturer"]),
    ean: ean ? ean.replace(/\D/g, "") || null : null,
    mpn: pick(r, ["Mpn", "mpn", "model_number", "ManufacturerSku"]),
    category: pick(r, ["Category", "merchant_category", "category_name", "product_type", "google_product_category"]),
    priceOre,
    url,
    image: pick(r, ["ImageUrl", "merchant_image_url", "aw_image_url", "image_link", "image", "large_image"]),
    stock: pick(r, ["Instock", "in_stock", "stock_status", "availability", "stock_quantity"]),
    oldPriceOre: priceToOre(pick(r, ["rrp_price", "product_price_old", "old_price", "original_price", "regular_price", "was_price"])),
    currency: (pick(r, ["currency", "Currency", "price_currency"]) ?? "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 3) || null,
    platform: pick(r, ["platform", "Platform", "custom_1", "product_type"]),
  };
}

export function parseFeed(text: string): FeedRow[] {
  const raw = /^\s*</.test(text) ? parseXml(text) : parseCsv(text);
  return raw.map(normalize).filter((x): x is FeedRow => !!x);
}

/** Butikkenes kategoritekst -> vår kategori. Nye varer uten treff venter på manuell plassering i admin. */
const RULES: [RegExp, string][] = [
  [/skjermkort|grafikkort|graphics card|\bgpu\b/i, "skjermkort"],
  [/prosessor|\bcpu\b/i, "prosessorer"],
  [/gaming.?(laptop|bærbar)|bærbar.*gaming/i, "gaming-laptop"],
  [/gaming.?(pc|datamaskin|stasjonær)|stasjonær.*gaming/i, "gaming-pc"],
  [/\bssd\b|nvme|m\.2/i, "lagring"],
  [/skjerm|monitor/i, "skjermer"],
  [/headset|hodetelefon/i, "headset"],
  [/tastatur|keyboard/i, "tastatur"],
  [/\bmus\b|mouse/i, "mus"],
  [/kontroller|håndkontroll|controller|gamepad/i, "kontrollere"],
  [/konsoll|playstation 5|xbox series|nintendo switch|steam deck/i, "konsoller"],
  [/gamingstol|gaming chair|kontorstol.*gaming/i, "gamingstoler"],
  [/gamingbord|gaming desk|skrivebord/i, "gamingbord"],
];
export function guessCategory(text: string | null): string | null {
  if (!text) return null;
  for (const [re, id] of RULES) if (re.test(text)) return id;
  return null;
}
