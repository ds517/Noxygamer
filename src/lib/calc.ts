import { num } from "@/lib/art";
import type { Category, PricePoint, Product } from "@/lib/types";

export const nf = new Intl.NumberFormat("nb-NO");
export const kr = (v: number) => (v === 0 ? "Gratis" : nf.format(Math.round(v)) + " kr");
/** Pris i butikkens valuta: «459 kr» eller «459 SEK». */
export const money = (v: number, cur = "NOK") => (cur === "NOK" ? nf.format(Math.round(v)) + " kr" : `${nf.format(Math.round(v))} ${cur}`);
/** Omregnet pris: «ca. 429 kr». */
export const approxKr = (v: number, approx?: boolean) => (approx ? "ca. " : "") + nf.format(Math.round(v)) + " kr";
/** Produktpris: 0 betyr at ingen butikk har pris ennå. */
export const pkr = (v: number) => (v > 0 ? nf.format(Math.round(v)) + " kr" : "Pris kommer snart");
export const MON = ["jan", "feb", "mar", "apr", "mai", "jun", "jul", "aug", "sep", "okt", "nov", "des"];
export const MONTHS = ["Januar", "Februar", "Mars", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Desember"];

/** "2027-02-23" -> lokal dato (ikke UTC). */
export const pd = (s: string) => {
  const [y, m, d] = s.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const today = () => {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
};
export const fdate = (s: string) => {
  const d = pd(s);
  return `${d.getDate()}. ${MON[d.getMonth()]} ${d.getFullYear()}`;
};
export const daysUntil = (s: string) => Math.round((pd(s).getTime() - today().getTime()) / 864e5);

function rnd(seed: number) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Demohistorikk: 12 månedspunkter som ender i dagens pris. Brukes bare når produktet er demo. */
export function demoHistory(p: Product): PricePoint[] {
  const r = rnd(num(p.id) + 3);
  const out = [p.price];
  let v = p.price;
  const deal = num(p.id) % 4 === 1;
  for (let i = 0; i < 11; i++) {
    v = v * (1 + (r() - 0.42) * 0.06);
    if (deal && i === 0) v = p.price * (1.12 + r() * 0.08);
    out.unshift(Math.round(v / 10) * 10);
  }
  out[out.length - 1] = p.price;
  const t = today();
  return out.map((price, i) => {
    const d = new Date(t.getFullYear(), t.getMonth() - (out.length - 1 - i), 1);
    return { date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`, price };
  });
}

/** Prisendring i prosent mot forrige punkt (forrige måned for demo, ~30 dager for ekte data). */
export function priceChange(h: PricePoint[]): number {
  if (h.length < 2) return 0;
  const last = h[h.length - 1].price;
  const lastDate = pd(h[h.length - 1].date).getTime();
  const ref = [...h].reverse().find((x) => lastDate - pd(x.date).getTime() >= 25 * 864e5) ?? h[h.length - 2];
  return ref.price ? Math.round(((last - ref.price) / ref.price) * 100) : 0;
}
export const prevPrice = (h: PricePoint[]) => (h.length > 1 ? h[h.length - 2].price : h[0]?.price ?? 0);
/** Et tilbud er et faktisk prisfall på minst 8 % (aldri oppdiktet). */
export const isDeal = (h: PricePoint[]) => priceChange(h) <= -8;

/**
 * Noxygamer-indeks (0–10): beregnet fra spesifikasjoner og pris innen kategorien.
 * Det er ikke en anmeldelse, og vises alltid som «beregnet».
 */
export function indexScore(p: Product, cat: Category, items: Product[]): number {
  // Uten pris eller egne spesifikasjoner gir indeksen ingen mening: vis den ikke (0).
  if (!(p.price > 0)) return 0;
  if (!cat.specs.some(([k, , , d]) => d !== 0 && p.s[k] !== undefined && p.s[k] !== null && p.s[k] !== "")) return 0;
  let t = 0, n = 0;
  for (const [k, , , d] of cat.specs) {
    if (d === 0) continue;
    const vs = items.map((x) => Number(x.s[k]) || 0);
    let v: number;
    if (d === 2) v = p.s[k] ? 1 : 0;
    else {
      const mx = Math.max(...vs), mn = Math.min(...vs.filter((x) => x > 0));
      const pv = Number(p.s[k]) || 0;
      v = d === 1 ? (mx ? pv / mx : 0) : pv ? mn / pv : 0;
    }
    const w = k === "perf" ? 2 : 1;
    t += v * w;
    n += w;
  }
  const mn = Math.min(...items.map((x) => x.price));
  const pv = p.price ? mn / p.price : 0;
  const sc = n ? (t / n) * 0.75 + pv * 0.25 : pv;
  return Math.round((5.5 + sc * 4.4) * 10) / 10;
}

export function indexMap(products: Product[], cats: Category[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const c of cats) {
    const items = products.filter((p) => p.cat === c.id);
    for (const p of items) out[p.id] = indexScore(p, c, items);
  }
  return out;
}

export function fmtSpec(v: unknown, unit: string, dir: number): string {
  if (v === undefined || v === null || v === "") return "–";
  if (dir === 2 || typeof v === "boolean") return v ? "Ja" : "Nei";
  return (typeof v === "number" ? nf.format(v) : String(v)) + (unit ? " " + unit : "");
}

/** Prisendring i prosent siste ~30 dager. 0 når historikk mangler. */
export const chg = (p: { price: number; prev: number | null }) => (p.prev ? Math.round(((p.price - p.prev) / p.prev) * 100) : 0);
/** Tilbud: faktisk prisfall på minst 8 % mot forrige pris. */
export const dealP = (p: { price: number; prev: number | null }) => chg(p) <= -8;

/**
 * IGDB bruker siste dag i perioden når bare året eller kvartalet er kjent (31.12 = bare år, 31.03/30.06/30.09 = kvartal).
 * Returnerer hvor presis datoen er, så vi ikke viser en oppdiktet dag.
 */
export function precision(iso: string): "day" | "quarter" | "year" {
  const md = iso.slice(5, 10);
  if (md === "12-31") return "year";
  if (md === "03-31" || md === "06-30" || md === "09-30") return "quarter";
  return "day";
}
export function fmtRelease(iso: string): string {
  const p = precision(iso), y = iso.slice(0, 4);
  if (p === "year") return y;
  if (p === "quarter") return `Q${Math.ceil(Number(iso.slice(5, 7)) / 3)} ${y}`;
  return fdate(iso);
}
export const exactDate = (iso: string) => precision(iso) === "day";
