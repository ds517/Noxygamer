import type { SupabaseClient } from "@supabase/supabase-js";

/** Spørsmålsbank for «Ukens avstemning». En ny trekkes automatisk hver mandag (nattlig jobb). */
export const BANK: [string, string, string[]][] = [
  ["Spill", "Hva spiller du mest av akkurat nå?", ["Skytespill", "Rollespill (RPG)", "Sport og racing", "Strategi og simulering"]],
  ["Hardware", "Hvilken oppløsning spiller du på?", ["1080p", "1440p", "4K", "Ultrawide"]],
  ["Plattform", "Hvor spiller du oftest?", ["PC", "PlayStation", "Xbox", "Nintendo Switch"]],
  ["Spill", "Hvor mange timer spiller du i en vanlig uke?", ["Under 5", "5–10", "10–20", "Over 20"]],
  ["Utstyr", "Trådløs eller kablet mus?", ["Trådløs", "Kablet", "Har begge", "Bruker kontroller"]],
  ["Spill", "Enspiller eller flerspiller?", ["Mest enspiller", "Mest flerspiller", "Begge like mye", "Samarbeid med venner"]],
  ["Hardware", "Hvor mange Hz har skjermen din?", ["60 Hz", "120–165 Hz", "240 Hz", "Over 240 Hz"]],
  ["Spill", "Hvordan kjøper du helst spill?", ["På salg", "Ved lansering", "Forhåndsbestiller", "Abonnement"]],
  ["Utstyr", "Headset eller høyttalere?", ["Headset", "Høyttalere", "Ørepropper", "TV-lyd"]],
  ["Spill", "Hvilken vanskelighetsgrad velger du?", ["Lett", "Normal", "Vanskelig", "Det vanskeligste som finnes"]],
  ["Hardware", "Hvor mye minne (RAM) har PC-en din?", ["8 GB", "16 GB", "32 GB", "64 GB eller mer"]],
  ["Plattform", "Spiller du på mobil?", ["Ja, daglig", "Av og til", "Sjelden", "Aldri"]],
  ["Spill", "Hva er viktigst i et spill?", ["Historien", "Spillmekanikken", "Grafikken", "Flerspiller"]],
  ["Utstyr", "Hvilket tastatur bruker du?", ["Mekanisk fullstørrelse", "Mekanisk TKL eller mindre", "Membran", "Bruker kontroller"]],
  ["Spill", "Hvor lenge spiller du et spill før du gir det opp?", ["Under en time", "Noen timer", "Til historien er ferdig", "Gir aldri opp"]],
  ["Hardware", "Hvor gammelt er skjermkortet ditt?", ["Under 1 år", "1–3 år", "3–5 år", "Over 5 år"]],
  ["Spill", "Hvilken sjanger savner du flere gode spill i?", ["Strategi", "Skrekk", "Racing", "Plattform"]],
  ["Plattform", "Bruker du et spillabonnement?", ["Game Pass", "PS Plus", "Nintendo Switch Online", "Ingen"]],
  ["Spill", "Spiller du ferdig spillene du starter på?", ["Nesten alltid", "Ofte", "Sjelden", "Nesten aldri"]],
  ["Utstyr", "Hva er neste oppgradering for deg?", ["Skjermkort", "Skjerm", "Mus eller tastatur", "Stol eller pult"]],
  ["Spill", "Hvordan spiller du helst med venner?", ["Online med talechat", "I samme rom", "Via strømming", "Spiller helst alene"]],
  ["Hardware", "Bygger du PC-en selv?", ["Ja, alltid", "Fikk hjelp", "Kjøper ferdigbygget", "Bruker laptop"]],
  ["Spill", "Ser du på andre spille (Twitch, YouTube)?", ["Daglig", "Ukentlig", "Av og til", "Aldri"]],
  ["Spill", "Hvilken tid på døgnet spiller du mest?", ["Morgen", "Ettermiddag", "Kveld", "Natt"]],
  ["Utstyr", "RGB-lys på utstyret?", ["Jo mer, jo bedre", "Litt er fint", "Helst avslått", "Bryr meg ikke"]],
  ["Spill", "Hva synes du om spill med mikrotransaksjoner?", ["Greit om det er kosmetisk", "Unngår dem", "Kjøper gjerne", "Bryr meg ikke"]],
];

/** ISO-uke for en dato. */
export function isoWeek(d = new Date()) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear();
  const w = Math.ceil(((t.getTime() - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
  return { y, w };
}

/** Sørger for at ukens avstemning finnes, og legger eldre ukesavstemninger bort etter seks uker. */
export async function ensureWeeklyPoll(db: SupabaseClient) {
  const now = new Date();
  const { y, w } = isoWeek(now);
  const id = `uke-${y}-${String(w).padStart(2, "0")}`;
  const { data } = await db.from("polls").select("id").eq("id", id).maybeSingle();
  let created = false;
  if (!data) {
    const [cat, q, o] = BANK[(y * 53 + w) % BANK.length];
    const sunday = new Date(now);
    sunday.setUTCDate(now.getUTCDate() + ((7 - (now.getUTCDay() || 7)) % 7));
    const { error } = await db.from("polls").insert({ id, category: `Ukens avstemning · ${cat}`, question: q, options: o, ends_at: sunday.toISOString().slice(0, 10), active: true });
    if (error) throw new Error(error.message);
    created = true;
  }
  const old = new Date(now.getTime() - 42 * 864e5).toISOString().slice(0, 10);
  await db.from("polls").update({ active: false }).like("id", "uke-%").lt("ends_at", old);
  return { id, created };
}
