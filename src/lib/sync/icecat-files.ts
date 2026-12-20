import "server-only";
import { Readable } from "node:stream";
import { createGunzip, constants as zlibConstants } from "node:zlib";

/** Nedlasting av Open Icecat-eksportfiler (indekser og referanselister). Krever ICECAT_SHOPNAME og ICECAT_PASSWORD. */
export function icecatAuth(): Record<string, string> {
  // API-token anbefales av Icecat: da sjekkes ikke IP-hvitelisten (Vercel har skiftende IP-adresser).
  if (process.env.ICECAT_API_TOKEN) return { "Api-Token": process.env.ICECAT_API_TOKEN };
  const u = process.env.ICECAT_SHOPNAME, p = process.env.ICECAT_PASSWORD;
  if (!u || !p) throw new Error("Mangler ICECAT_SHOPNAME eller ICECAT_PASSWORD");
  return { Authorization: "Basic " + Buffer.from(`${u}:${p}`).toString("base64") };
}

/** Strømmer en .gz-fil som tekstbiter, uten å holde hele filen i minnet. Tåler gzip med flere deler og søppel på slutten. */
export async function* gzText(url: string): AsyncGenerator<string> {
  const r = await fetch(url, { headers: icecatAuth(), cache: "no-store" });
  if (!r.ok || !r.body) throw new Error(`Icecat-fil ${url.split("/").slice(-2).join("/")}: HTTP ${r.status}`);
  const gunzip = createGunzip({ finishFlush: zlibConstants.Z_SYNC_FLUSH });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const src = Readable.fromWeb(r.body as any);
  src.on("error", (e) => gunzip.destroy(e));
  src.pipe(gunzip);
  const dec = new TextDecoder("utf-8");
  try {
    for await (const chunk of gunzip) yield dec.decode(chunk as Buffer, { stream: true });
  } catch (e) {
    // Noen Icecat-filer har avsluttende søppel etter gzip-strømmen; data før det er gyldige.
    if (!/trailing|unexpected end|incorrect header/i.test(String((e as Error).message))) throw e;
  } finally {
    src.destroy();
  }
  const rest = dec.decode();
  if (rest) yield rest;
}

export async function* gzLines(url: string): AsyncGenerator<string> {
  let buf = "";
  for await (const chunk of gzText(url)) {
    buf += chunk;
    let i: number;
    while ((i = buf.indexOf("\n")) >= 0) {
      yield buf.slice(0, i).replace(/\r$/, "");
      buf = buf.slice(i + 1);
    }
  }
  if (buf) yield buf;
}

/** Engelske kategorinavn fra CategoriesList (id -> navn). */
export async function categoryNames(): Promise<Map<number, string>> {
  const out = new Map<number, string>();
  let carry = "", cur = 0, inParent = 0;
  const re = /<(\/?)(Category|ParentCategory|Name)\b([^>]*?)(\/?)>/g;
  for await (const chunk of gzText("https://data.icecat.biz/export/freexml/refs/CategoriesList.xml.gz")) {
    const text = carry + chunk;
    const cut = text.lastIndexOf("<");
    const body = cut > 0 ? text.slice(0, cut) : text;
    carry = cut > 0 ? text.slice(cut) : "";
    for (const m of body.matchAll(re)) {
      const [, close, tag, attrs, self] = m;
      if (tag === "ParentCategory") { if (close) inParent--; else if (!self) inParent++; continue; }
      if (tag === "Category" && !close) { const id = attrs.match(/\bID="(\d+)"/); if (id) cur = +id[1]; continue; }
      if (tag === "Name" && !close && !inParent && cur && /langid="1"/.test(attrs)) {
        const v = attrs.match(/Value="([^"]*)"/);
        if (v && !out.has(cur)) out.set(cur, v[1].replace(/&amp;/g, "&"));
      }
    }
  }
  return out;
}
