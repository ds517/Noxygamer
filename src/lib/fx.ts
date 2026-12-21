/**
 * Valutakurser til NOK fra Norges Bank (gratis, oppdateres hver virkedag).
 * Hentes på serveren og mellomlagres i ett døgn. Feiler oppslaget, brukes reservekurser.
 */
const FALLBACK: Record<string, number> = { NOK: 1, EUR: 11.7, SEK: 1.07, DKK: 1.57, GBP: 13.6, USD: 10.9 };

let cache: { at: number; rates: Record<string, number> } | null = null;

export async function nokRates(): Promise<Record<string, number>> {
  if (cache && Date.now() - cache.at < 6 * 36e5) return cache.rates;
  const rates = { ...FALLBACK };
  try {
    const url = "https://data.norges-bank.no/api/data/EXR/B.EUR+SEK+DKK+GBP+USD.NOK.SP?lastNObservations=1&format=sdmx-json";
    const res = await fetch(url, { next: { revalidate: 86400 } } as RequestInit);
    if (res.ok) {
      const j: any = await res.json();
      const st = j?.data?.structure ?? j?.structure;
      const ds = j?.data?.dataSets?.[0] ?? j?.dataSets?.[0];
      const dims: any[] = st?.dimensions?.series ?? [];
      const baseIdx = dims.findIndex((d) => d.id === "BASE_CUR");
      const attrs: any[] = st?.attributes?.series ?? [];
      const multIdx = attrs.findIndex((a) => a.id === "UNIT_MULT");
      for (const [key, s] of Object.entries<any>(ds?.series ?? {})) {
        const cur = dims[baseIdx]?.values?.[Number(key.split(":")[baseIdx])]?.id;
        const obs: any[] = Object.values(s.observations ?? {});
        let v = Number(obs[obs.length - 1]?.[0]);
        if (!cur || !(v > 0)) continue;
        const multPos = multIdx >= 0 ? s.attributes?.[multIdx] : null;
        const mult = multPos != null ? Number(attrs[multIdx]?.values?.[multPos]?.id ?? 0) : 0;
        if (mult) v = v / 10 ** mult;
        const fb = FALLBACK[cur];
        // Sikkerhetssjekk: «per 100 SEK» og lignende skal ikke gi 100 ganger for høy pris.
        if (fb && v / fb > 30) v = v / 100;
        if (!fb || (v / fb > 0.5 && v / fb < 2)) rates[cur] = v;
      }
    }
  } catch {}
  cache = { at: Date.now(), rates };
  return rates;
}

/** Omregner et beløp i valuta `cur` til NOK. */
export function toNok(v: number, cur: string, rates: Record<string, number>) {
  const r = rates[(cur || "NOK").toUpperCase()];
  return r ? v * r : v;
}
