// Felles datatyper. Samme form brukes av demo-data og Supabase, slik at sidene ikke bryr seg om kilden.

/** Spesifikasjonsfelt: nøkkel, etikett, enhet, retning (1 høyere bedre, -1 lavere bedre, 0 tekst, 2 ja/nei). */
export type SpecDef = [key: string, label: string, unit: string, dir: -1 | 0 | 1 | 2];

export type Category = {
  id: string; // slug, f.eks. "skjermkort"
  name: string;
  group: "PC" | "Konsoll" | "Tilbehør";
  icon: string;
  desc: string;
  specs: SpecDef[];
};

export type SpecValue = string | number | boolean;

export type Offer = {
  merchant: string;
  price: number; // kroner
  url: string | null; // affiliate-lenke
  stock: string;
  updatedAt: string | null; // ISO-tid for siste oppdatering, null = demo
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  cat: string;
  price: number; // laveste pris i kroner
  image: string | null; // bilde fra feed/produsent; null = illustrasjon
  gallery?: string[]; // flere offisielle bilder (Icecat)
  hot?: number; // «Populært nå»-poeng (0 = ikke på lista)
  sub?: string; // kort nøkkelinfo under navnet, f.eks. «16 GB GDDR7 · 3 vifter»
  summary?: string | null; // kort produsentbeskrivelse (Icecat)
  imageSource?: string | null; // feed | icecat | manual
  s: Record<string, SpecValue>;
  pros: string[];
  cons: string[];
  demo: boolean; // true = pris og historikk er demonstrasjonsdata
  prev: number | null; // pris for ca. 30 dager siden (for prisendring og tilbud)
  idx: number; // Noxygamer-indeks, beregnet innen kategorien
};

export type Game = {
  id: string;
  slug: string;
  name: string;
  dev: string;
  pub: string;
  year: number;
  plat: string[];
  genres: string[];
  mp: boolean;
  f2p: boolean;
  pegi: string;
  price: number | null; // null = ukjent pris
  desc: string;
  cover: string | null;
  release?: string | null; // utgivelsesdato (ISO), når den er kjent
  screenshots: string[];
  igdbId: number | null;
  from?: { price: number; currency: string; approx?: boolean } | null; // laveste pris hos spillbutikker (standardutgave)
};

export type Upcoming = { name: string; date: string; plat: string[]; slug?: string; cover?: string | null };

export type Article = {
  id: string;
  slug: string;
  cat: string;
  title: string;
  lead: string;
  min: number;
  date: string;
  hue: "red" | "navy" | "blue";
  rel: string[]; // produkt-id-er
  games?: string[]; // spill (id eller navn) – gir bilder fra IGDB
  image?: string | null; // eget hovedbilde (pressebilde e.l.)
  body: [string, string][];
  sources?: boolean;
  refs?: [string, string][]; // kilder for saken: [tittel, adresse]
};

export type Poll = { id: string; cat: string; q: string; o: string[]; v: number[]; ends: string };

export type QuizMatch = {
  id: string;
  title: string;
  desc: string;
  kind: "match";
  q: [string, [string, Record<string, number>][]][];
  res: Record<string, [string, string, string[]]>;
};
export type QuizScore = {
  id: string;
  title: string;
  desc: string;
  kind: "score";
  q: [string, string[], number][];
};
export type Quiz = QuizMatch | QuizScore;

export type BuilderPart = { id: string; name: string; price: number; sock?: string; gb?: number; w?: number };
export type BuilderExtra = { mobo: BuilderPart[]; ram: BuilderPart[]; psu: BuilderPart[]; case: BuilderPart[] };
export type Setup = { id: string; name: string; desc: string; items: string[] };

export type Catalog = {
  categories: Category[];
  products: Product[];
  games: Game[];
  upcoming: Upcoming[];
  upcomingSources: [string, string][];
  articles: Article[];
  polls: Poll[];
  quizzes: Quiz[];
  builderExtra: BuilderExtra;
  setups: Setup[];
  source: "demo" | "supabase";
  /** Hvilke deler som kommer fra databasen (resten er demo). */
  live: { products: boolean; games: boolean; articles: boolean; polls: boolean };
};

export type PricePoint = { date: string; price: number };
