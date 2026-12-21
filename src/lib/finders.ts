/**
 * Tester og produktfinnere. Hver test kartlegger brukeren med 8–14 spørsmål, gir poeng til ulike «profiler»
 * og viser ekte produkter (eller spill) fra katalogen som passer profilen som vant, med begrunnelse.
 * Priser brukes aldri som fakta her: budsjett styrer bare hvilken klasse produkter vi foreslår.
 */
import type { Game, Product } from "@/lib/types";

export type Opt = { label: string; hint?: string; w?: Record<string, number>; tag?: string };
export type Step = { id: string; q: string; sub?: string; multi?: boolean; opts: Opt[] };
export type Profile = {
  title: string;
  text: string;
  tips: string[];
  /** Produkter: kategori og filter på navn/nøkkelinfo/spesifikasjoner. */
  cat?: string;
  match?: (p: Product, tags: Set<string>) => boolean;
  /** Spill: sjangre som passer. */
  genres?: string[];
};
export type Finder = {
  id: string;
  title: string;
  desc: string;
  intro: string;
  get: string[];
  icon: string;
  tag: "Produktfinner" | "Personlighet" | "Quiz" | "Spill";
  kind: "match" | "score";
  steps: Step[];
  profiles: Record<string, Profile>;
  /** Quiz: riktig svar (indeks) og forklaring per spørsmål. */
  answers?: [number, string][];
  /** Ekstra rangering av produkter ut fra svarene (f.eks. hvit farge eller liten kasse). */
  rank?: (p: Product, tags: Set<string>) => number;
};

const txt = (p: Product) => `${p.brand} ${p.name} ${p.sub ?? ""}`.toLowerCase();
const has = (re: RegExp) => (p: Product) => re.test(txt(p));
const num = (v: unknown) => (typeof v === "number" ? v : Number.parseFloat(String(v ?? "")) || 0);
const white = (p: Product, t: Set<string>) => (t.has("white") ? (/white|hvit|snow|frost/i.test(p.name) ? 3 : -1) : 0);
const noBundle = (p: Product) => !/bundle|\+|pakke|& /i.test(p.name);

export const FINDERS: Finder[] = [
  {
    id: "konsoll",
    title: "Hvilken konsoll bør du kjøpe?",
    desc: "Ti spørsmål om hvor, hva og med hvem du spiller.",
    intro: "Vi kartlegger hvor du spiller, hvilke spill du vil ha, hvem du spiller med og hva som betyr mest for deg. Så får du konsollen som passer best, med begrunnelse og alternativer.",
    get: ["Konsollen som passer deg best", "Hvorfor den vant over de andre", "Konkrete modeller du kan sammenligne"],
    icon: "console",
    tag: "Produktfinner",
    kind: "match",
    steps: [
      { id: "where", q: "Hvor kommer du til å spille mest?", opts: [
        { label: "På TV-en i stua", w: { ps5: 2, ps5pro: 2, xsx: 2, switch2: 1 } },
        { label: "På farten, i senga eller på reise", w: { switch2: 3, handheld: 3 } },
        { label: "Både på TV og på farten", w: { switch2: 4, handheld: 1 } },
        { label: "Ved skrivebordet med skjerm", w: { xsx: 1, ps5: 1, handheld: 1 } },
      ] },
      { id: "who", q: "Hvem spiller du mest med?", opts: [
        { label: "Alene, jeg liker gode enspillerspill", w: { ps5: 2, ps5pro: 2 } },
        { label: "Familien, også barn", hint: "Lokal flerspiller og spill for alle aldre", w: { switch2: 4 } },
        { label: "Venner i sofaen", w: { switch2: 3, xsx: 1 } },
        { label: "Venner online", w: { ps5: 2, xsx: 2, xss: 1 } },
      ] },
      { id: "games", q: "Hvilke spill vil du ha tilgang til?", sub: "Velg alle som passer.", multi: true, opts: [
        { label: "Mario, Zelda og Pokémon", w: { switch2: 5 } },
        { label: "God of War, Spider-Man og The Last of Us", w: { ps5: 4, ps5pro: 4 } },
        { label: "Halo, Forza og Game Pass-biblioteket", w: { xsx: 4, xss: 3 } },
        { label: "Store flerplattformspill som EA Sports FC, Call of Duty og GTA", w: { ps5: 2, ps5pro: 2, xsx: 2, xss: 1 } },
        { label: "PC-spill fra Steam", w: { handheld: 5 } },
        { label: "Små indiespill", w: { switch2: 1, handheld: 2, xss: 1 } },
      ] },
      { id: "gfx", q: "Hvor viktig er grafikk og bildekvalitet?", opts: [
        { label: "Svært viktig, jeg har en god 4K-TV", tag: "4k", w: { ps5pro: 5, xsx: 2, ps5: 1 } },
        { label: "Viktig, men ikke avgjørende", w: { ps5: 3, xsx: 3 } },
        { label: "Spillene er viktigere enn grafikken", w: { switch2: 3, xss: 2, handheld: 1 } },
      ] },
      { id: "budget", q: "Hvor mye vil du bruke på selve konsollen?", opts: [
        { label: "Så lite som mulig", hint: "Rundt 3 000–4 500 kr", w: { xss: 5, switch2: 1 } },
        { label: "Mellomklasse", hint: "Rundt 4 500–6 500 kr", w: { ps5: 3, switch2: 3, xsx: 2, handheld: 1 } },
        { label: "Jeg vil ha det beste", hint: "Over 7 000 kr", w: { ps5pro: 5, handheld: 2 } },
      ] },
      { id: "friends", q: "Hva spiller vennene dine på?", opts: [
        { label: "PlayStation", w: { ps5: 3, ps5pro: 3 } },
        { label: "Xbox", w: { xsx: 3, xss: 3 } },
        { label: "Nintendo", w: { switch2: 3 } },
        { label: "PC", w: { handheld: 3, xsx: 1 } },
        { label: "Blandet / vet ikke" },
      ] },
      { id: "sub", q: "Er du åpen for et spillabonnement?", sub: "Abonnement gir tilgang til mange spill for en fast månedspris.", opts: [
        { label: "Ja, jeg vil ha mange spill for en fast pris", w: { xsx: 3, xss: 3 } },
        { label: "Kanskje, hvis det er gode spill der", w: { ps5: 1, xsx: 1 } },
        { label: "Nei, jeg kjøper spillene jeg vil ha", w: { ps5: 1, switch2: 1, handheld: 1 } },
      ] },
      { id: "disc", q: "Kjøper du helst fysiske eller digitale spill?", opts: [
        { label: "Fysiske, jeg vil kunne selge eller låne bort", w: { ps5: 1, ps5pro: 1, xsx: 2, switch2: 2 } },
        { label: "Digitale, det er enklest", w: { xss: 2, handheld: 2, ps5: 1 } },
        { label: "Spiller ingen rolle" },
      ] },
      { id: "time", q: "Hvor mye spiller du i en vanlig uke?", opts: [
        { label: "Litt, et par timer", w: { switch2: 2, xss: 1 } },
        { label: "En del, 5–10 timer", w: { ps5: 1, xsx: 1, switch2: 1 } },
        { label: "Mye, over 10 timer", w: { ps5pro: 1, ps5: 1, xsx: 1, handheld: 1 } },
      ] },
      { id: "tinker", q: "Liker du å fikle med innstillinger?", opts: [
        { label: "Ja, jeg liker å justere og installere ting selv", w: { handheld: 4 } },
        { label: "Nei, det skal bare virke", w: { ps5: 2, ps5pro: 1, switch2: 2, xsx: 1, xss: 1 } },
      ] },
    ],
    profiles: {
      ps5: { title: "PlayStation 5", text: "PS5 gir deg Sonys store eksklusive spill, et stort spillbibliotek og en god balanse mellom pris og ytelse. Et trygt valg for deg som spiller mest på TV, alene eller med venner online.", tips: ["Velg utgave med eller uten plate etter om du kjøper fysiske spill", "PS Plus trengs for å spille online", "Sjekk lagringsplassen: store spill tar fort 100 GB"], cat: "konsoller", match: (p) => /playstation 5|ps5/i.test(p.name) && !/pro/i.test(p.name) },
      ps5pro: { title: "PlayStation 5 Pro", text: "PS5 Pro gir skarpere bilde og jevnere bildefrekvens på en god 4K-TV. Den spiller de samme spillene som vanlig PS5, men ser best ut. Passer for deg som vil ha det beste og har TV-en til det.", tips: ["Får mest ut av en 4K-TV med 120 Hz", "Diskstasjon selges separat", "Samme spill som PS5, bare penere"], cat: "konsoller", match: has(/playstation 5 pro|ps5 pro/) },
      switch2: { title: "Nintendo Switch 2", text: "Switch 2 kan spilles både på TV og som håndholdt, og har Nintendos egne serier. Den passer perfekt for familier, sofaspill med venner og deg som vil spille hvor som helst.", tips: ["Nintendos egne spill holder ofte prisen lenge", "Ekstra Joy-Con trengs for flere spillere", "Sjekk om eldre Switch-spill du har virker"], cat: "konsoller", match: has(/switch 2/) },
      xsx: { title: "Xbox Series X", text: "Xbox Series X er kraftig og passer godt med Game Pass, som gir hundrevis av spill for en månedspris. Et smart valg for deg som spiller mye forskjellig og har venner på Xbox.", tips: ["Game Pass gir mange spill fra dag én", "Spiller også mange eldre Xbox-spill", "Har plate-stasjon for fysiske spill"], cat: "konsoller", match: has(/xbox series x/) },
      xss: { title: "Xbox Series S", text: "Series S er den rimeligste veien inn i dagens konsollspill. Den er liten, stillegående og passer perfekt med Game Pass. Grafikken er lavere enn på de dyrere konsollene.", tips: ["Kun digitale spill, ingen plate-stasjon", "Lite lagringsplass, vurder minnekort", "Best på 1080p- eller 1440p-skjerm"], cat: "konsoller", match: has(/xbox series s/) },
      handheld: { title: "Håndholdt gaming-PC", text: "En håndholdt PC (som Steam Deck, ROG Ally eller Legion Go) gir deg PC-spillene dine overalt. Den krever litt mer fikling, men gir størst frihet og tilgang til Steam-biblioteket.", tips: ["Sjekk at spillene dine virker på enheten", "Batteritiden er kort i krevende spill", "Kan kobles til TV med dokkingstasjon"], cat: "konsoller", match: has(/rog (xbox )?ally|legion go|steam deck|claw/) },
    },
    rank: (p) => (noBundle(p) ? 2 : 0),
  },
  {
    id: "skjermkort",
    title: "Hvilket skjermkort passer deg?",
    desc: "Oppløsning, spill, budsjett, strøm og kabinett.",
    intro: "Skjermkortet er den viktigste delen i en gaming-PC. Vi spør om skjermen, spillene, budsjettet og resten av PC-en din, og finner klassen og modellene som passer.",
    get: ["Riktig skjermkortklasse for deg", "Konkrete modeller som passer kabinettet og strømforsyningen", "Ting du bør sjekke før du kjøper"],
    icon: "gpu",
    tag: "Produktfinner",
    kind: "match",
    steps: [
      { id: "res", q: "Hvilken oppløsning spiller du på?", opts: [
        { label: "1080p (Full HD)", w: { entry: 4, mid: 2 } },
        { label: "1440p", w: { mid: 2, upper: 4, high: 1 } },
        { label: "4K", w: { high: 4, top: 3, upper: 1 } },
        { label: "Ultrawide (3440 × 1440)", w: { upper: 3, high: 3 } },
      ] },
      { id: "hz", q: "Hvor mange Hz har skjermen din?", opts: [
        { label: "60 Hz", w: { entry: 2, mid: 1 } },
        { label: "144–180 Hz", w: { mid: 2, upper: 2 } },
        { label: "240 Hz eller mer", w: { upper: 2, high: 3 } },
        { label: "Vet ikke" },
      ] },
      { id: "games", q: "Hva spiller du mest?", multi: true, sub: "Velg alle som passer.", opts: [
        { label: "Konkurransespill som CS2, Valorant og Fortnite", w: { entry: 1, mid: 2 } },
        { label: "Nye, tunge AAA-spill", w: { upper: 3, high: 2 } },
        { label: "Spill med raytracing og maks grafikk", tag: "rt", w: { high: 3, top: 2 } },
        { label: "Simulatorer (fly, racing)", w: { upper: 2, high: 2 } },
        { label: "Lettere spill og indie", w: { entry: 3 } },
      ] },
      { id: "budget", q: "Hva er budsjettet for skjermkortet?", opts: [
        { label: "Under 4 500 kr", w: { entry: 6 } },
        { label: "4 500–7 500 kr", w: { mid: 6 } },
        { label: "7 500–11 000 kr", w: { upper: 6 } },
        { label: "11 000–16 000 kr", w: { high: 6 } },
        { label: "Det beste, uansett pris", w: { top: 7 } },
      ] },
      { id: "brand", q: "Har du et merke du foretrekker?", opts: [
        { label: "Nvidia (GeForce)", tag: "nvidia", hint: "DLSS og sterk raytracing" },
        { label: "AMD (Radeon)", tag: "amd", hint: "Mye ytelse og minne for pengene" },
        { label: "Ingen preferanse" },
      ] },
      { id: "work", q: "Bruker du PC-en til mer enn gaming?", multi: true, opts: [
        { label: "Videoredigering eller 3D", tag: "creator", w: { upper: 1, high: 2 } },
        { label: "Strømming av spill (Twitch, YouTube)", w: { mid: 1, upper: 1 } },
        { label: "AI og maskinlæring", tag: "ai", w: { high: 2, top: 3 } },
        { label: "Bare gaming" },
      ] },
      { id: "psu", q: "Hvor kraftig er strømforsyningen din?", opts: [
        { label: "Under 550 W", tag: "lowpsu", w: { entry: 3, mid: 1 } },
        { label: "550–750 W", w: { mid: 1, upper: 2 } },
        { label: "Over 750 W", w: { high: 2, top: 2 } },
        { label: "Vet ikke / skal kjøpe ny" },
      ] },
      { id: "case", q: "Hvor stort er kabinettet?", opts: [
        { label: "Lite (mini-ITX / SFF)", tag: "sff" },
        { label: "Vanlig midi-tower" },
        { label: "Stort / full tower" },
      ] },
      { id: "look", q: "Hvilken farge skal bygget ha?", opts: [
        { label: "Svart / mørkt" },
        { label: "Hvitt", tag: "white" },
        { label: "Spiller ingen rolle" },
      ] },
      { id: "noise", q: "Hvor viktig er lav støy?", opts: [
        { label: "Veldig viktig", tag: "quiet" },
        { label: "Litt viktig" },
        { label: "Ikke viktig" },
      ] },
      { id: "keep", q: "Hvor lenge vil du at kortet skal holde?", opts: [
        { label: "1–2 år, jeg oppgraderer ofte", w: { entry: 1, mid: 1 } },
        { label: "3–4 år", w: { upper: 2 } },
        { label: "5 år eller mer", tag: "vram", w: { high: 2, top: 1 } },
      ] },
    ],
    profiles: {
      entry: { title: "Inngangsklassen: RTX 5060 / Arc B580 / RX 9060 XT", text: "God 1080p-ytelse til en fornuftig pris. Perfekt for konkurransespill og de fleste nye spill på medium–høy grafikk.", tips: ["Velg 16 GB-utgaven hvis du kan, 8 GB blir fort trangt i nye spill", "Krever sjelden ny strømforsyning", "Sjekk at hovedkortet ditt har PCIe-spor med full bredde"], cat: "skjermkort", match: has(/rtx 50(50|60)\b(?! ?ti)|rtx 5060 ?ti|arc b5[78]0|rx 9060/) },
      mid: { title: "Mellomklassen: RTX 5060 Ti 16 GB / RX 9060 XT 16 GB", text: "Mye ytelse for pengene på 1080p og 1440p, med nok minne til å holde i flere år.", tips: ["16 GB VRAM gir mer levetid enn 8 GB", "Fungerer fint med 550–650 W strømforsyning", "DLSS eller FSR gir ekstra bilder per sekund"], cat: "skjermkort", match: has(/rtx 5060 ?ti|rx 9060 ?xt|rtx 5070\b(?! ?ti)/) },
      upper: { title: "Øvre mellomklasse: RTX 5070 / RX 9070 / RX 9070 XT", text: "Søtpunktet for 1440p med høy oppdateringsfrekvens. Klarer tunge AAA-spill på høye innstillinger.", tips: ["Anbefalt strømforsyning er 650–750 W", "Sjekk lengden på kortet mot kabinettet", "RX 9070 XT har 16 GB minne, RTX 5070 har 12 GB"], cat: "skjermkort", match: has(/rtx 5070\b(?! ?ti)|rx 9070/) },
      high: { title: "Toppklassen: RTX 5070 Ti / RTX 5080", text: "For 1440p på høy Hz og 4K med raytracing. Gir god margin i mange år fremover.", tips: ["Bruk 750–850 W strømforsyning av god kvalitet", "Kortene er store, mål kabinettet", "Begge har 16 GB GDDR7"], cat: "skjermkort", match: has(/rtx 5070 ?ti|rtx 5080/) },
      top: { title: "Det aller beste: RTX 5090", text: "Den raskeste du kan kjøpe. For 4K med alt på maks, krevende kreativt arbeid og AI.", tips: ["Krever 1000 W strømforsyning", "Svært stort og tungt, bruk kortholder", "32 GB minne gir rom for AI-modeller"], cat: "skjermkort", match: has(/rtx 5090/) },
    },
    rank: (p, t) =>
      white(p, t) +
      (t.has("sff") ? (/sff|compact|itx|mini/i.test(p.name) ? 4 : -1) : 0) +
      (t.has("nvidia") ? (/rtx|geforce/i.test(txt(p)) ? 3 : -6) : 0) +
      (t.has("amd") ? (/radeon|rx \d/i.test(txt(p)) ? 3 : -6) : 0) +
      ((t.has("creator") || t.has("ai")) && /rtx|geforce/i.test(txt(p)) ? 1 : 0) +
      (t.has("quiet") && /trio|suprim|strix|tuf|aorus|master|nitro|3x|triple/i.test(p.name) ? 1 : 0) +
      (t.has("vram") && num(p.s.vram) >= 16 ? 2 : 0),
  },
  {
    id: "headset",
    title: "Finn ditt neste gaming-headset",
    desc: "Plattform, trådløst, komfort, mikrofon og lyd.",
    intro: "Et godt headset handler om komfort, lyd og hvor du bruker det. Vi spør om plattform, hvor lenge du spiller og hva du bruker det til, og finner modellene som passer.",
    get: ["Headsettypen som passer deg", "Modeller fra katalogen vår", "Hva du bør se etter før du kjøper"],
    icon: "headset",
    tag: "Produktfinner",
    kind: "match",
    steps: [
      { id: "plat", q: "Hva spiller du på?", multi: true, opts: [
        { label: "PC", tag: "pc", w: { wireless: 1, esport: 2 } },
        { label: "PlayStation", tag: "ps", w: { console: 3 } },
        { label: "Xbox", tag: "xbox", w: { console: 3 } },
        { label: "Nintendo Switch", tag: "switch", w: { console: 2, budget: 1 } },
        { label: "Mobil", w: { wireless: 2 } },
      ] },
      { id: "wl", q: "Trådløst eller med ledning?", opts: [
        { label: "Trådløst, jeg vil bevege meg fritt", tag: "wl", w: { wireless: 4, console: 1 } },
        { label: "Ledning, ingen lading og null forsinkelse", tag: "wired", w: { esport: 3, budget: 2 } },
        { label: "Spiller ingen rolle" },
      ] },
      { id: "hours", q: "Hvor lenge har du headsettet på om gangen?", opts: [
        { label: "Under en time", w: { budget: 2 } },
        { label: "1–3 timer", w: { wireless: 1, esport: 1 } },
        { label: "Flere timer i strekk", tag: "light", w: { esport: 2, wireless: 2 } },
      ] },
      { id: "glasses", q: "Bruker du briller?", opts: [
        { label: "Ja", tag: "glasses" },
        { label: "Nei" },
      ] },
      { id: "games", q: "Hva slags spill spiller du?", multi: true, opts: [
        { label: "Konkurransepregede skytespill", w: { esport: 4 } },
        { label: "Store eventyr og filmatiske spill", w: { wireless: 2, console: 2 } },
        { label: "Spill med venner på Discord eller i party", w: { esport: 1, wireless: 1 } },
        { label: "Rolige spill og musikk", w: { wireless: 2, budget: 1 } },
      ] },
      { id: "mic", q: "Hvor viktig er mikrofonen?", opts: [
        { label: "Veldig, jeg snakker mye eller strømmer", tag: "mic", w: { esport: 2, wireless: 1 } },
        { label: "Litt, den skal bare fungere", w: { budget: 1, console: 1 } },
        { label: "Bruker ikke mikrofon", w: { budget: 1 } },
      ] },
      { id: "env", q: "Hvor spiller du?", opts: [
        { label: "Rolig rom alene", w: { wireless: 1 } },
        { label: "Med andre i rommet, det kan være støy", tag: "closed", w: { esport: 1, console: 1 } },
        { label: "På farten også", tag: "travel", w: { wireless: 2 } },
      ] },
      { id: "budget", q: "Hva vil du bruke?", opts: [
        { label: "Under 800 kr", w: { budget: 6 } },
        { label: "800–1 600 kr", w: { esport: 3, console: 3 } },
        { label: "1 600–3 000 kr", w: { wireless: 4, console: 2 } },
        { label: "Over 3 000 kr", w: { wireless: 5 } },
      ] },
      { id: "look", q: "Har du en fargepreferanse?", opts: [
        { label: "Svart" },
        { label: "Hvitt", tag: "white" },
        { label: "Spiller ingen rolle" },
      ] },
    ],
    profiles: {
      wireless: { title: "Trådløst premium-headset", text: "Et trådløst headset med lang batteritid og god komfort. Du slipper ledninger og får god lyd for lange økter.", tips: ["Velg 2,4 GHz-mottaker for spill, Bluetooth er for tregt", "Se etter minst 30 timers batteri", "Myke puter i stoff er kjøligere enn skinn"], cat: "headset", match: (p) => p.s.wl === true || /wireless|trådløs/i.test(p.name) },
      esport: { title: "Lett headset for konkurransespill", text: "Et lett headset med tydelig stereo, så du hører skritt og retning. God mikrofon gjør deg lett å høre for laget.", tips: ["Lav vekt (under 300 g) betyr mindre trykk over tid", "Stereo er ofte bedre enn virtuell surround for å høre retning", "Avtakbar mikrofon er praktisk"], cat: "headset", match: (p) => p.s.wl !== true || /cloud|arctis|blackshark|g pro/i.test(p.name) },
      console: { title: "Headset for konsoll", text: "Et headset som virker godt med konsollen din, enten med ledning i kontrollen eller trådløst med mottaker.", tips: ["Sjekk at modellen støtter din konsoll", "3,5 mm-plugg virker i nesten alle kontrollere", "Xbox krever egen trådløs støtte"], cat: "headset", match: (p) => /playstation|ps5|ps4|xbox|multi|console/i.test(`${p.name} ${p.s.plat ?? ""}`) },
      budget: { title: "Rimelig og solid headset", text: "Du trenger ikke betale mye for god lyd og en mikrofon som fungerer. Et kablet headset med god komfort er et trygt kjøp.", tips: ["Kablet gir best lyd for pengene", "Se etter utskiftbare puter", "3,5 mm passer både PC, konsoll og mobil"], cat: "headset", match: (p) => p.s.wl !== true },
    },
    rank: (p, t) =>
      white(p, t) +
      (t.has("wl") ? (p.s.wl === true ? 3 : -2) : 0) +
      (t.has("wired") ? (p.s.wl === true ? -2 : 2) : 0) +
      (t.has("light") || t.has("glasses") ? (num(p.s.weight) && num(p.s.weight) < 320 ? 2 : 0) : 0) +
      (t.has("ps") && /playstation|ps5/i.test(`${p.name} ${p.s.plat ?? ""}`) ? 1 : 0) +
      (t.has("xbox") && /xbox/i.test(`${p.name} ${p.s.plat ?? ""}`) ? 2 : 0),
  },
  {
    id: "laptop",
    title: "Hvilken gaming-laptop passer deg?",
    desc: "Spill, budsjett, skjerm og hvor mye du bærer den.",
    intro: "En gaming-laptop er alltid et kompromiss mellom ytelse, vekt og pris. Vi finner balansen som passer hvordan du faktisk bruker den.",
    get: ["Riktig ytelsesklasse", "Modeller med riktig skjerm og vekt", "Hva du bør se etter i spesifikasjonene"],
    icon: "laptop",
    tag: "Produktfinner",
    kind: "match",
    steps: [
      { id: "use", q: "Hva skal laptopen brukes mest til?", opts: [
        { label: "Bare gaming", w: { mid: 1, high: 1 } },
        { label: "Gaming og skole/jobb", tag: "portable", w: { thin: 3, entry: 1 } },
        { label: "Gaming og kreativt arbeid", tag: "creator", w: { high: 2, top: 1 } },
      ] },
      { id: "carry", q: "Hvor ofte bærer du den med deg?", opts: [
        { label: "Nesten hver dag", tag: "portable", w: { thin: 5 } },
        { label: "Av og til", w: { mid: 1, thin: 1 } },
        { label: "Den står stort sett på pulten", w: { high: 2, top: 2 } },
      ] },
      { id: "games", q: "Hva spiller du?", multi: true, opts: [
        { label: "Konkurransespill (CS2, Valorant, Fortnite)", w: { entry: 2, mid: 2 } },
        { label: "Tunge AAA-spill", w: { mid: 2, high: 3 } },
        { label: "Spill med maks grafikk og raytracing", w: { high: 3, top: 3 } },
        { label: "Lettere spill og indie", w: { entry: 3, thin: 2 } },
      ] },
      { id: "screen", q: "Hvilken skjermstørrelse liker du?", opts: [
        { label: "14 tommer, lett å bære", tag: "s14", w: { thin: 3 } },
        { label: "15–16 tommer", tag: "s16" },
        { label: "17–18 tommer, stort og oversiktlig", tag: "s18", w: { top: 1, high: 1 } },
      ] },
      { id: "budget", q: "Hva er budsjettet?", opts: [
        { label: "Under 12 000 kr", w: { entry: 6 } },
        { label: "12 000–20 000 kr", w: { mid: 5, thin: 2 } },
        { label: "20 000–30 000 kr", w: { high: 5, thin: 2 } },
        { label: "Over 30 000 kr", w: { top: 6 } },
      ] },
      { id: "plug", q: "Spiller du med laderen i?", opts: [
        { label: "Ja, nesten alltid", w: { high: 1, top: 1 } },
        { label: "Nei, ofte på batteri", tag: "portable", w: { thin: 3 } },
      ] },
      { id: "noise", q: "Hvor viktig er lav vifte-støy?", opts: [
        { label: "Veldig viktig", w: { thin: 1, mid: 1 } },
        { label: "Ikke så viktig, ytelse først", w: { high: 1, top: 1 } },
      ] },
      { id: "keep", q: "Hvor lenge skal den vare?", opts: [
        { label: "2–3 år", w: { entry: 1, mid: 1 } },
        { label: "4–5 år", w: { high: 2, top: 1 } },
      ] },
    ],
    profiles: {
      entry: { title: "Inngangsklassen: RTX 5050 / 5060", text: "God 1080p-gaming til en fornuftig pris. Passer for konkurransespill og de fleste nye spill på medium.", tips: ["Se etter minst 16 GB RAM", "144 Hz skjerm eller mer", "Sjekk at RAM kan oppgraderes"], cat: "gaming-laptop", match: (p) => /50(50|60)\b/.test(String(p.s.gpu ?? p.sub)) },
      mid: { title: "Mellomklassen: RTX 5060 / 5070", text: "Søtpunktet for de fleste. Klarer nye spill på høye innstillinger på laptopens egen skjerm.", tips: ["1440p-skjerm (QHD) gir skarpere bilde", "Se etter 165 Hz eller mer", "1 TB lagring holder lenger"], cat: "gaming-laptop", match: (p) => /50(60|70)\b(?! ?ti)/.test(String(p.s.gpu ?? p.sub)) },
      high: { title: "Høy ytelse: RTX 5070 Ti / 5080", text: "For tunge spill og kreativt arbeid. God margin for årene som kommer.", tips: ["32 GB RAM er lurt for kreativt arbeid", "Sjekk vekten, disse er ofte over 2,3 kg", "God kjøling betyr mindre struping"], cat: "gaming-laptop", match: (p) => /5070 ?ti|5080/.test(String(p.s.gpu ?? p.sub)) },
      top: { title: "Toppmodell: RTX 5090", text: "Den kraftigste ytelsen du får i en bærbar. Erstatter en stasjonær gaming-PC.", tips: ["Stor og tung, mer stasjonær enn bærbar", "Kraftig lader må med", "Ofte 18 tommer og 240 Hz"], cat: "gaming-laptop", match: (p) => /5090/.test(String(p.s.gpu ?? p.sub)) },
      thin: { title: "Lett og tynn gaming-laptop", text: "En laptop du faktisk orker å bære, som likevel spiller godt. Perfekt for skole, jobb og gaming.", tips: ["Under 2 kg er lett å bære hver dag", "14–16 tommer er en god balanse", "Lading via USB-C er praktisk"], cat: "gaming-laptop", match: (p) => { const w = num(p.s.weight); return (w > 0 && w < 2.1) || /zephyrus|blade|slim|aero|stealth|14/i.test(p.name); } },
    },
    rank: (p, t) => {
      const sz = num(p.s.screen), w = num(p.s.weight);
      return (t.has("s14") && sz && sz < 15 ? 3 : 0) + (t.has("s16") && sz >= 15 && sz < 17 ? 2 : 0) + (t.has("s18") && sz >= 17 ? 3 : 0) + (t.has("portable") && w && w < 2.2 ? 2 : 0) + (t.has("creator") && num(p.s.ram) >= 32 ? 2 : 0);
    },
  },
  {
    id: "skjerm",
    title: "Finn riktig gamingskjerm",
    desc: "Oppløsning, Hz, paneltype og størrelse.",
    intro: "Skjermen er det du ser på hele tiden. Vi spør om spillene, PC-en eller konsollen din og pulten, og finner typen og modellene som passer.",
    get: ["Riktig kombinasjon av oppløsning og Hz", "OLED eller IPS for deg", "Modeller fra katalogen"],
    icon: "monitor",
    tag: "Produktfinner",
    kind: "match",
    steps: [
      { id: "dev", q: "Hva kobler du skjermen til?", opts: [
        { label: "Gaming-PC", w: { qhd: 1, oled: 1 } },
        { label: "PS5 eller Xbox", w: { uhd: 3, qhd: 1 } },
        { label: "Laptop", w: { fhd: 1, qhd: 1 } },
        { label: "Både PC og konsoll", w: { uhd: 2, qhd: 1 } },
      ] },
      { id: "games", q: "Hva spiller du mest?", multi: true, opts: [
        { label: "Konkurransespill der hvert millisekund teller", w: { fhd: 4, oled: 2 } },
        { label: "Store, vakre enspillerspill", w: { uhd: 3, oled: 2 } },
        { label: "Racing og flysimulator", w: { wide: 4 } },
        { label: "Strategi og MMO", w: { wide: 2, qhd: 2 } },
        { label: "Litt av alt", w: { qhd: 3 } },
      ] },
      { id: "gpu", q: "Hvor kraftig er skjermkortet ditt?", opts: [
        { label: "Inngangsklasse (RTX 5060, RX 9060 eller eldre)", w: { fhd: 3, qhd: 1 } },
        { label: "Mellomklasse (RTX 5070, RX 9070)", w: { qhd: 3, oled: 1 } },
        { label: "Toppklasse (RTX 5080 / 5090)", w: { uhd: 2, oled: 3, wide: 1 } },
        { label: "Vet ikke / konsoll" },
      ] },
      { id: "room", q: "Hvordan er lyset i rommet?", opts: [
        { label: "Mørkt eller dempet", w: { oled: 3 } },
        { label: "Lyst, med vindu", tag: "bright", w: { qhd: 1, uhd: 1 } },
        { label: "Varierer" },
      ] },
      { id: "desk", q: "Hvor stor er pulten?", opts: [
        { label: "Liten (under 100 cm)", tag: "small", w: { fhd: 2 } },
        { label: "Vanlig (100–140 cm)", w: { qhd: 1 } },
        { label: "Stor (over 140 cm)", w: { wide: 2, uhd: 1 } },
      ] },
      { id: "static", q: "Har du mye statisk innhold på skjermen i mange timer?", sub: "For eksempel oppgavelinje, kode eller nettleser.", opts: [
        { label: "Ja, mye kontorarbeid også", tag: "office", w: { qhd: 2, uhd: 1, oled: -2 } },
        { label: "Nei, mest spill og video", w: { oled: 2 } },
      ] },
      { id: "budget", q: "Hva er budsjettet?", opts: [
        { label: "Under 3 000 kr", w: { fhd: 5 } },
        { label: "3 000–6 000 kr", w: { qhd: 5 } },
        { label: "6 000–10 000 kr", w: { oled: 4, uhd: 3, wide: 2 } },
        { label: "Over 10 000 kr", w: { oled: 4, wide: 3, uhd: 2 } },
      ] },
      { id: "extras", q: "Er noe av dette viktig?", multi: true, opts: [
        { label: "Justerbar høyde og rotasjon", tag: "stand" },
        { label: "Innebygde høyttalere", tag: "speakers" },
        { label: "USB-C med lading", tag: "usbc" },
        { label: "Ingen av delene" },
      ] },
    ],
    profiles: {
      fhd: { title: "24–25 tommer med høy Hz", text: "En rask 1080p-skjerm med 180–360 Hz gir deg flytende bilde og lav forsinkelse i konkurransespill.", tips: ["24–25 tommer er standard for e-sport", "Se etter 1 ms responstid", "IPS gir bedre farger enn TN"], cat: "skjermer", match: (p) => num(p.s.size) < 26 && num(p.s.hz) >= 165 },
      qhd: { title: "27 tommer 1440p IPS", text: "Den beste allround-skjermen for de fleste: skarpt bilde, 144–240 Hz og gode farger.", tips: ["1440p på 27 tommer er søtpunktet", "Se etter 165 Hz eller mer", "IPS tåler statisk innhold godt"], cat: "skjermer", match: (p) => /2560|1440|qhd/i.test(String(p.s.res ?? "")) && !/oled/i.test(`${p.name} ${p.s.panel ?? ""}`) },
      oled: { title: "OLED for best bilde", text: "OLED gir perfekte svarttoner, uendelig kontrast og ekstremt rask respons. Det beste bildet du kan få i spill.", tips: ["Best i mørke eller dempede rom", "Skjul oppgavelinjen for å unngå innbrenning", "Se etter 3 års garanti mot innbrenning"], cat: "skjermer", match: (p) => /oled/i.test(`${p.name} ${p.s.panel ?? ""}`) },
      uhd: { title: "4K-skjerm", text: "4K gir skarpest bilde, og passer godt for PS5, Xbox og kraftige PC-er.", tips: ["HDMI 2.1 trengs for 4K 120 Hz på konsoll", "27–32 tommer er vanlig", "Krever kraftig skjermkort på PC"], cat: "skjermer", match: (p) => /3840|2160|4k|uhd/i.test(`${p.s.res ?? ""} ${p.name}`) },
      wide: { title: "Ultrawide 34 tommer", text: "Et bredt 21:9-bilde gir innlevelse i racing, simulator og strategi, og mye plass til arbeid.", tips: ["Sjekk at spillene dine støtter 21:9", "Krever bred pult", "Buet skjerm er behagelig på denne størrelsen"], cat: "skjermer", match: (p) => num(p.s.size) >= 33 || /3440|ultrawide|21:9/i.test(`${p.s.res ?? ""} ${p.name}`) },
    },
    rank: (p, t) => (t.has("small") && num(p.s.size) > 28 ? -2 : 0) + (t.has("bright") && /oled/i.test(p.name) ? -1 : 0),
  },
  {
    id: "mus",
    title: "Hvilken gamingmus passer deg?",
    desc: "Grep, håndstørrelse, vekt og spilltype.",
    intro: "Riktig mus handler mest om formen og grepet ditt. Vi spør om hånden din, hvordan du holder musa og hva du spiller.",
    get: ["Musetypen som passer grepet ditt", "Modeller fra katalogen", "Tips til innstillinger"],
    icon: "mouse",
    tag: "Produktfinner",
    kind: "match",
    steps: [
      { id: "hand", q: "Hvor stor er hånden din?", sub: "Mål fra håndleddet til tuppen av langfingeren.", opts: [
        { label: "Liten (under 17 cm)", tag: "small", w: { light: 2 } },
        { label: "Middels (17–19 cm)" },
        { label: "Stor (over 19 cm)", tag: "large", w: { ergo: 2 } },
      ] },
      { id: "grip", q: "Hvordan holder du musa?", opts: [
        { label: "Hele hånden hviler på musa (palm)", w: { ergo: 4 } },
        { label: "Fingertuppene og håndflaten bak (claw)", w: { light: 3, ergo: 1 } },
        { label: "Bare fingertuppene (fingertip)", w: { light: 4 } },
        { label: "Vet ikke", w: { ergo: 1, light: 1 } },
      ] },
      { id: "lefty", q: "Hvilken hånd bruker du?", opts: [
        { label: "Høyre" },
        { label: "Venstre", tag: "lefty", w: { light: 3 } },
      ] },
      { id: "games", q: "Hva spiller du mest?", multi: true, opts: [
        { label: "FPS som CS2, Valorant og Apex", w: { light: 4 } },
        { label: "MMO og MOBA med mange taster", w: { mmo: 5 } },
        { label: "Strategi og bygging", w: { ergo: 2 } },
        { label: "Litt av alt", w: { ergo: 1, light: 1 } },
      ] },
      { id: "wl", q: "Trådløst eller med ledning?", opts: [
        { label: "Trådløst", tag: "wl", w: { light: 1 } },
        { label: "Ledning", tag: "wired", w: { budget: 2 } },
        { label: "Spiller ingen rolle" },
      ] },
      { id: "sens", q: "Hvordan sikter du?", opts: [
        { label: "Med hele armen (lav sensitivitet)", tag: "lowsens", w: { light: 3 } },
        { label: "Med håndleddet (høy sensitivitet)", w: { ergo: 1 } },
        { label: "Vet ikke" },
      ] },
      { id: "budget", q: "Hva vil du bruke?", opts: [
        { label: "Under 500 kr", w: { budget: 6 } },
        { label: "500–1 000 kr", w: { ergo: 2, light: 1, mmo: 1 } },
        { label: "Over 1 000 kr", w: { light: 3, ergo: 1 } },
      ] },
      { id: "look", q: "Farge?", opts: [{ label: "Svart" }, { label: "Hvit", tag: "white" }, { label: "Spiller ingen rolle" }] },
    ],
    profiles: {
      light: { title: "Ultralett mus for FPS", text: "En lett, symmetrisk mus (under 70 g) gjør det lettere å sikte raskt og presist med armen.", tips: ["Bruk stor musematte for lav sensitivitet", "400–1600 DPI er vanlig blant proffer", "Høyere pollingrate gir jevnere bevegelse"], cat: "mus", match: (p) => { const w = num(p.s.weight); return (w > 0 && w < 75) || /superlight|viper|pulsefire haste|harpe|zowie|x2|xm/i.test(p.name); } },
      ergo: { title: "Ergonomisk mus", text: "En formet mus for høyre hånd gir god støtte for hele hånden og er behagelig i lange økter.", tips: ["Prøv å holde den før du kjøper hvis mulig", "70–95 g er fint for palm-grep", "Gummierte sider gir godt grep"], cat: "mus", match: (p) => /deathadder|g502|basilisk|ec\d|kone|rival|aerox 9|model d|ergo/i.test(p.name) || num(p.s.weight) >= 75 },
      mmo: { title: "Mus med mange knapper", text: "Ekstra sideknapper lar deg legge evner og makroer rett under tommelen.", tips: ["Se etter 6–12 sideknapper", "Programvare for profiler er viktig", "Litt tyngre er normalt"], cat: "mus", match: has(/naga|mmo|g600|aerox 9|scimitar|nyx|g502/) },
      budget: { title: "Rimelig og solid mus", text: "Du trenger ikke betale mye for en god sensor og et behagelig grep.", tips: ["Kablet gir mest for pengene", "En god sensor betyr mer enn flest mulig DPI", "Paracord-kabel føles nesten trådløst"], cat: "mus", match: (p) => p.s.wl !== true },
    },
    rank: (p, t) => white(p, t) + (t.has("wl") ? (p.s.wl === true ? 2 : -1) : 0) + (t.has("wired") && p.s.wl === true ? -1 : 0) + (t.has("lefty") && /deathadder|basilisk|g502|ec\d|ergo/i.test(p.name) ? -4 : 0) + (t.has("small") && num(p.s.weight) && num(p.s.weight) < 65 ? 1 : 0),
  },
  {
    id: "oppsett",
    title: "Vurder gaming-oppsettet ditt",
    desc: "Finn ut hva du bør oppgradere først.",
    intro: "Svar ærlig på hvordan oppsettet ditt fungerer i dag. Vi finner flaskehalsen og hva som gir størst forbedring for pengene.",
    get: ["Det viktigste å oppgradere først", "Hvorfor det gir mest for deg", "Konkrete produkter å se på"],
    icon: "wrench",
    tag: "Produktfinner",
    kind: "match",
    steps: [
      { id: "fps", q: "Hvordan går nye spill på PC-en din?", opts: [
        { label: "Hakker selv på lave innstillinger", w: { gpu: 5 } },
        { label: "Greit på medium", w: { gpu: 2 } },
        { label: "Flytende på høye innstillinger", w: { skjerm: 1 } },
        { label: "Jeg spiller på konsoll", w: { skjerm: 1, headset: 1 } },
      ] },
      { id: "stutter", q: "Får du hakking i store spill eller mens mye skjer?", opts: [
        { label: "Ja, ofte", w: { cpu: 3, ssd: 1 } },
        { label: "Av og til", w: { cpu: 1 } },
        { label: "Nei" },
      ] },
      { id: "load", q: "Hvor lang tid tar det å laste inn spill?", opts: [
        { label: "Lenge, jeg har harddisk (HDD)", w: { ssd: 5 } },
        { label: "Greit, men lagringen er snart full", w: { ssd: 3 } },
        { label: "Raskt, jeg har NVMe SSD" },
      ] },
      { id: "monitor", q: "Hva slags skjerm har du?", opts: [
        { label: "60 Hz eller eldre enn 6 år", w: { skjerm: 5 } },
        { label: "144 Hz", w: { skjerm: 1 } },
        { label: "240 Hz eller OLED" },
      ] },
      { id: "mouse", q: "Hva slags mus bruker du?", opts: [
        { label: "Kontormus", w: { mus: 4 } },
        { label: "Eldre gamingmus som slites", w: { mus: 2 } },
        { label: "Ny gamingmus" },
      ] },
      { id: "audio", q: "Hva bruker du for lyd?", opts: [
        { label: "TV- eller skjermhøyttalere", w: { headset: 4 } },
        { label: "Billige ørepropper", w: { headset: 3 } },
        { label: "Gaming-headset eller gode hodetelefoner" },
      ] },
      { id: "kb", q: "Hva slags tastatur har du?", opts: [
        { label: "Vanlig kontortastatur", w: { tastatur: 3 } },
        { label: "Gammelt gamingtastatur", w: { tastatur: 1 } },
        { label: "Mekanisk tastatur jeg liker" },
      ] },
      { id: "chair", q: "Hvordan har du det etter en lang økt?", opts: [
        { label: "Vondt i rygg eller nakke", w: { stol: 5 } },
        { label: "Litt stiv", w: { stol: 2 } },
        { label: "Helt fin" },
      ] },
      { id: "budget", q: "Hvor mye vil du bruke på oppgraderingen?", opts: [
        { label: "Under 1 500 kr", w: { mus: 2, headset: 2, tastatur: 1, ssd: 2 } },
        { label: "1 500–5 000 kr", w: { skjerm: 2, ssd: 1, stol: 1, cpu: 1 } },
        { label: "Over 5 000 kr", w: { gpu: 2, skjerm: 1, cpu: 1 } },
      ] },
    ],
    profiles: {
      gpu: { title: "Oppgrader skjermkortet", text: "Skjermkortet er flaskehalsen din. Et nytt kort gir mest ekstra bilder per sekund i nye spill.", tips: ["Sjekk at strømforsyningen har nok watt", "Mål plassen i kabinettet", "Ta testen «Hvilket skjermkort passer deg?» for å finne riktig klasse"], cat: "skjermkort", match: has(/rtx 50(60|70)|rx 90[67]0/) },
      cpu: { title: "Oppgrader prosessoren", text: "Hakking når mye skjer tyder på at prosessoren ikke henger med. En nyere prosessor gir jevnere spill.", tips: ["AMD X3D-prosessorer er svært gode i spill", "Sjekk at hovedkortet har riktig sokkel", "Ny prosessor kan kreve ny BIOS"], cat: "prosessorer", match: has(/x3d|9700x|9600x|265k/) },
      ssd: { title: "Skaff en rask NVMe SSD", text: "En NVMe SSD gir mye kortere lastetider og et kjappere system. En av de billigste oppgraderingene med størst effekt.", tips: ["2 TB gir god plass til spill", "PCIe 4.0 er mer enn raskt nok for spill", "Sjekk at hovedkortet har ledig M.2-spor"], cat: "lagring", match: (p) => num(p.s.cap) >= 1 },
      skjerm: { title: "Oppgrader skjermen", text: "En skjerm med høy oppdateringsfrekvens gir mest synlig forbedring: alt føles mer flytende og responsivt.", tips: ["Fra 60 til 144 Hz er et stort hopp", "1440p på 27 tommer er søtpunktet", "Ta testen «Finn riktig gamingskjerm»"], cat: "skjermer", match: (p) => num(p.s.hz) >= 144 },
      mus: { title: "Skaff en gamingmus", text: "En god gamingmus med presis sensor og lav vekt gjør mer for siktingen enn du tror.", tips: ["Velg form etter grepet ditt", "Kombiner med en stor musematte", "Ta testen «Hvilken gamingmus passer deg?»"], cat: "mus", match: () => true },
      headset: { title: "Skaff et gaming-headset", text: "Bedre lyd gir både mer innlevelse og bedre retningssans i spill. Og laget hører deg tydelig.", tips: ["Komfort er viktigst for lange økter", "Stereo er nok for de fleste", "Ta testen «Finn ditt neste gaming-headset»"], cat: "headset", match: () => true },
      tastatur: { title: "Skaff et mekanisk tastatur", text: "Et mekanisk tastatur er mer presist, holder lenger og er mer behagelig å bruke.", tips: ["TKL eller 75 % gir mer plass til musa", "Lineære brytere er populære i spill", "Utskiftbare brytere (hot-swap) gir fleksibilitet"], cat: "tastatur", match: () => true },
      stol: { title: "Invester i en god stol", text: "Smerter etter lange økter er et tegn på at stolen ikke støtter deg godt nok. Det påvirker både helse og spill.", tips: ["Justerbar korsryggstøtte er viktigst", "Armlener bør kunne justeres i høyden", "Ta pauser og strekk deg uansett"], cat: "gamingstoler", match: () => true },
    },
  },
  {
    id: "gamer",
    title: "Hvilken type gamer er du?",
    desc: "En personlighetstest i tolv spørsmål.",
    intro: "Spiller du for å vinne, for historien, for å utforske eller for å være sammen med andre? Tolv spørsmål avslører gamer-typen din, og vi foreslår spill som passer.",
    get: ["Gamer-typen din", "Hva som kjennetegner deg", "Spill som passer typen din"],
    icon: "trophy",
    tag: "Personlighet",
    kind: "match",
    steps: [
      { id: "1", q: "Du starter et nytt spill. Hva gjør du først?", opts: [
        { label: "Sjekker rangert modus og hva de beste gjør", w: { comp: 3 } },
        { label: "Leser alt om verdenen og personene", w: { story: 3 } },
        { label: "Går motsatt vei av oppdraget for å se hva som er der", w: { explore: 3 } },
        { label: "Inviterer vennene mine", w: { social: 3 } },
      ] },
      { id: "2", q: "Hva er det beste med å vinne?", opts: [
        { label: "Å være best", w: { comp: 3 } },
        { label: "At planen min fungerte", w: { strat: 3 } },
        { label: "Å feire med laget", w: { social: 2, comp: 1 } },
        { label: "Jeg bryr meg ikke så mye om å vinne", w: { story: 1, explore: 1, chill: 2 } },
      ] },
      { id: "3", q: "Et spill har en svær åpen verden. Hvordan føles det?", opts: [
        { label: "Fantastisk, jeg vil se alt", w: { explore: 3 } },
        { label: "Fint hvis historien er god", w: { story: 2 } },
        { label: "Slitsomt, jeg vil rett på action", w: { comp: 2 } },
        { label: "Perfekt å chille i", w: { chill: 3 } },
      ] },
      { id: "4", q: "Hvilken rolle tar du på et lag?", opts: [
        { label: "Den som bærer laget", w: { comp: 3 } },
        { label: "Den som legger planen", w: { strat: 3 } },
        { label: "Den som holder stemningen oppe", w: { social: 3 } },
        { label: "Jeg spiller helst alene", w: { story: 2, explore: 1 } },
      ] },
      { id: "5", q: "Hva får deg til å slutte med et spill?", opts: [
        { label: "Dårlig balanse og juksemakere", w: { comp: 3 } },
        { label: "Svak historie", w: { story: 3 } },
        { label: "Når det ikke er mer å oppdage", w: { explore: 3 } },
        { label: "Når vennene mine slutter", w: { social: 3 } },
      ] },
      { id: "6", q: "Hvordan liker du vanskelighetsgraden?", opts: [
        { label: "Brutal, jeg vil bli utfordret", w: { comp: 2, strat: 1 } },
        { label: "Normal, så jeg kan nyte historien", w: { story: 2 } },
        { label: "Lett, spill skal være avslappende", w: { chill: 3 } },
        { label: "Det avhenger av hvem jeg spiller med", w: { social: 2 } },
      ] },
      { id: "7", q: "Hva samler du på i spill?", opts: [
        { label: "Rangeringer og statistikk", w: { comp: 3 } },
        { label: "Alle samleobjekter og trofeer", w: { explore: 2, chill: 1 } },
        { label: "Ressurser til en smart plan", w: { strat: 3 } },
        { label: "Skjermbilder og minner med venner", w: { social: 2 } },
      ] },
      { id: "8", q: "Hvilken spilltype frister mest i kveld?", opts: [
        { label: "En rask runde med skytespill", w: { comp: 3 } },
        { label: "Et filmatisk eventyr", w: { story: 3 } },
        { label: "Et strategispill der jeg bygger noe stort", w: { strat: 3 } },
        { label: "Et koselig spill med farming eller bygging", w: { chill: 3 } },
      ] },
      { id: "9", q: "Du står fast. Hva gjør du?", opts: [
        { label: "Prøver igjen og igjen til jeg klarer det", w: { comp: 2 } },
        { label: "Tenker ut en ny strategi", w: { strat: 3 } },
        { label: "Utforsker et annet sted og kommer tilbake", w: { explore: 2 } },
        { label: "Spør vennene mine", w: { social: 2 } },
      ] },
      { id: "10", q: "Hvor lenge spiller du helst om gangen?", opts: [
        { label: "Korte, intense runder", w: { comp: 2 } },
        { label: "Lange kvelder inn i en historie", w: { story: 2, explore: 1 } },
        { label: "Uendelig, ett trekk til …", w: { strat: 3 } },
        { label: "Litt hver dag, rolig", w: { chill: 2 } },
      ] },
      { id: "11", q: "Hva legger du merke til først i et nytt spill?", opts: [
        { label: "Hvor responsiv kontrollen føles", w: { comp: 2 } },
        { label: "Musikken og stemningen", w: { story: 2, chill: 1 } },
        { label: "Hvor stort kartet er", w: { explore: 3 } },
        { label: "Om det har flerspiller", w: { social: 3 } },
      ] },
      { id: "12", q: "Hvilket utsagn passer best?", opts: [
        { label: "Jeg spiller for å vinne", w: { comp: 3 } },
        { label: "Jeg spiller for å oppleve noe", w: { story: 2, explore: 1 } },
        { label: "Jeg spiller for å tenke", w: { strat: 3 } },
        { label: "Jeg spiller for å slappe av eller være sosial", w: { chill: 2, social: 2 } },
      ] },
    ],
    profiles: {
      comp: { title: "Konkurransespilleren", text: "Du lever for mestring og seier. Du liker å bli bedre, klatre på rangstiger og måle deg mot andre.", tips: ["Rask skjerm og lett mus gir deg et forsprang", "Se på opptak av egne kamper for å bli bedre", "Ta pauser for å unngå tilt"], genres: ["FPS", "Battle royale", "Multiplayer", "Racing"] },
      story: { title: "Historiefortelleren", text: "Du spiller for opplevelsen: gode personer, sterke øyeblikk og historier som sitter i lenge.", tips: ["Et godt headset gir mye mer innlevelse", "OLED-skjerm løfter stemningen", "Spill på normal vanskelighetsgrad og nyt reisen"], genres: ["Adventure", "RPG", "Action"] },
      explore: { title: "Utforskeren", text: "Du må alltid se hva som er bak neste fjell. Store verdener, hemmeligheter og frihet er det beste du vet.", tips: ["Åpne verdener med mye å oppdage passer deg", "Bruk tid på sideoppdrag", "Fotomodus er din venn"], genres: ["Open world", "Adventure", "Survival", "RPG"] },
      social: { title: "Lagspilleren", text: "Spill er best sammen med andre. Du er limet i gjengen, og stemningen betyr mer enn resultatet.", tips: ["Godt headset med tydelig mikrofon er viktig", "Samarbeidsspill gir de beste minnene", "Finn en fast spillkveld med venner"], genres: ["Multiplayer", "Survival", "Battle royale"] },
      strat: { title: "Strategen", text: "Du tenker tre trekk frem. Planlegging, optimalisering og smarte løsninger gir deg mest glede.", tips: ["Stor skjerm gir god oversikt", "Mus med ekstra knapper kan hjelpe", "Strategispill belønner tålmodighet"], genres: ["Strategi", "Simulation", "Puzzle"] },
      chill: { title: "Avslapperen", text: "Spill er din måte å koble av på. Du liker rolige, koselige spill uten stress.", tips: ["Håndholdt konsoll er perfekt i sofaen", "Koselige spill er gode å spille litt hver dag", "Ingen grunn til å jage trofeer"], genres: ["Simulation", "Indie", "Puzzle"] },
    },
  },
  {
    id: "spill",
    title: "Finn ditt neste spill",
    desc: "Plattform, stemning, tid og spillestil.",
    intro: "Fortell oss hva du liker, hvor du spiller og hvor mye tid du har, så finner vi spill i databasen vår som passer deg.",
    get: ["Spill som passer smaken din", "Filtrert på plattformen din", "Både nye og kommende spill"],
    icon: "pad",
    tag: "Spill",
    kind: "match",
    steps: [
      { id: "plat", q: "Hvor spiller du?", opts: [
        { label: "PC", tag: "plat:PC" },
        { label: "PlayStation", tag: "plat:PlayStation" },
        { label: "Xbox", tag: "plat:Xbox" },
        { label: "Nintendo Switch", tag: "plat:Nintendo Switch" },
        { label: "Mobil", tag: "plat:Mobil" },
      ] },
      { id: "mood", q: "Hva er du i stemning for?", opts: [
        { label: "Action og adrenalin", w: { action: 4 } },
        { label: "En dyp historie", w: { story: 4 } },
        { label: "Utforske en stor verden", w: { open: 4 } },
        { label: "Noe skummelt", w: { horror: 5 } },
        { label: "Noe avslappende", w: { cozy: 4 } },
        { label: "Konkurranse mot andre", w: { comp: 4 } },
      ] },
      { id: "with", q: "Hvem spiller du med?", opts: [
        { label: "Alene", w: { story: 2, open: 1, horror: 1 } },
        { label: "Med venner online", tag: "mp", w: { comp: 2, survival: 2 } },
        { label: "Begge deler" },
      ] },
      { id: "time", q: "Hvor mye tid har du?", opts: [
        { label: "Korte økter, 30 minutter", w: { comp: 2, cozy: 1 } },
        { label: "Et par timer om kvelden", w: { action: 1, story: 1 } },
        { label: "Jeg vil ha noe jeg kan spille i hundrevis av timer", w: { open: 2, survival: 2, strat: 2 } },
      ] },
      { id: "theme", q: "Hvilke settinger liker du?", multi: true, opts: [
        { label: "Fantasy med magi", w: { story: 1, open: 1 } },
        { label: "Sci-fi og fremtid", w: { action: 1, strat: 1 } },
        { label: "Moderne og realistisk", w: { comp: 1, action: 1 } },
        { label: "Historisk", w: { strat: 2 } },
        { label: "Søtt og fargerikt", w: { cozy: 2 } },
      ] },
      { id: "brain", q: "Hvor mye vil du tenke?", opts: [
        { label: "Lite, jeg vil bare spille", w: { action: 2 } },
        { label: "Litt taktikk er fint", w: { survival: 1, comp: 1 } },
        { label: "Mye, jeg elsker å planlegge", w: { strat: 4 } },
      ] },
      { id: "diff", q: "Hvor vanskelig?", opts: [
        { label: "Utfordrende, gjerne soulslike", w: { action: 3 } },
        { label: "Balansert" },
        { label: "Avslappet", w: { cozy: 2 } },
      ] },
      { id: "build", q: "Liker du å bygge og overleve?", opts: [
        { label: "Ja, crafting og basebygging er gøy", w: { survival: 4 } },
        { label: "Litt", w: { survival: 1 } },
        { label: "Nei" },
      ] },
      { id: "new", q: "Vil du helst ha noe som er ute nå?", opts: [
        { label: "Ja, jeg vil spille i kveld", tag: "out" },
        { label: "Vis gjerne kommende spill også" },
      ] },
    ],
    profiles: {
      action: { title: "Actionfylte spill", text: "Rask action, gode kamper og høyt tempo.", tips: [], genres: ["Action", "FPS"] },
      story: { title: "Historiedrevne eventyr", text: "Spill med sterke historier og minneverdige personer.", tips: [], genres: ["Adventure", "RPG"] },
      open: { title: "Store åpne verdener", text: "Verdener å forsvinne inn i, med mye å oppdage.", tips: [], genres: ["Open world", "RPG", "Adventure"] },
      horror: { title: "Skrekk og spenning", text: "Stemning, spenning og hjertet i halsen.", tips: [], genres: ["Horror", "Survival"] },
      cozy: { title: "Koselige og avslappende spill", text: "Rolige spill du kan koble av med.", tips: [], genres: ["Simulation", "Indie", "Puzzle"] },
      comp: { title: "Konkurranse og flerspiller", text: "Spill der du måler deg mot andre.", tips: [], genres: ["FPS", "Battle royale", "Multiplayer", "Racing"] },
      survival: { title: "Overlevelse og bygging", text: "Samle, bygge og overleve, helst med venner.", tips: [], genres: ["Survival", "Open world", "Multiplayer"] },
      strat: { title: "Strategi og planlegging", text: "Spill som belønner smarte valg og tålmodighet.", tips: [], genres: ["Strategi", "Simulation"] },
    },
  },
  {
    id: "kunnskap",
    title: "Hvor god er gamingkunnskapen din?",
    desc: "Fjorten spørsmål om historie, hardware og spill.",
    intro: "Test deg selv på spillhistorie, hardware og kjente serier. Du får svaret og en forklaring etter hvert spørsmål.",
    get: ["Poengsum og nivå", "Forklaring på hvert svar", "Lær noe nytt underveis"],
    icon: "quiz",
    tag: "Quiz",
    kind: "score",
    steps: [
      { id: "1", q: "Hvilket år kom den første PlayStation i Europa?", opts: [{ label: "1993" }, { label: "1995" }, { label: "1998" }, { label: "2000" }] },
      { id: "2", q: "Hva står GPU for?", opts: [{ label: "General Processing Unit" }, { label: "Graphics Processing Unit" }, { label: "Game Performance Upgrade" }, { label: "Graphic Power Unit" }] },
      { id: "3", q: "Hvilket selskap utviklet Minecraft opprinnelig?", opts: [{ label: "Microsoft" }, { label: "Mojang" }, { label: "Valve" }, { label: "Epic Games" }] },
      { id: "4", q: "Hva betyr 144 Hz på en skjerm?", opts: [{ label: "Skjermen bruker 144 watt" }, { label: "Bildet oppdateres 144 ganger per sekund" }, { label: "Skjermen har 144 lysdioder" }, { label: "Responstiden er 144 ms" }] },
      { id: "5", q: "Hvilket spill fra 1972 regnes som det første kommersielt vellykkede arkadespillet?", opts: [{ label: "Space Invaders" }, { label: "Pac-Man" }, { label: "Pong" }, { label: "Tetris" }] },
      { id: "6", q: "Hva er DLSS?", opts: [{ label: "Et lydformat for headset" }, { label: "Nvidias AI-baserte oppskalering" }, { label: "En type minne" }, { label: "En kabelstandard" }] },
      { id: "7", q: "Under hvilket navn debuterte Mario i Donkey Kong (1981)?", opts: [{ label: "Jumpman" }, { label: "Mr. Video" }, { label: "Plumber" }, { label: "Super Man" }] },
      { id: "8", q: "Hva er AMDs X3D-prosessorer kjent for?", opts: [{ label: "Innebygd skjermkort for 3D" }, { label: "Ekstra stort cache-minne som gir høy ytelse i spill" }, { label: "Tre ganger så mange kjerner" }, { label: "Støtte for VR-briller" }] },
      { id: "9", q: "Hvilket studio står bak The Witcher-spillene?", opts: [{ label: "Bethesda" }, { label: "BioWare" }, { label: "CD Projekt Red" }, { label: "Ubisoft" }] },
      { id: "10", q: "Hva er NVMe?", opts: [{ label: "En protokoll for raske SSD-er over PCIe" }, { label: "Et nettverk for flerspiller" }, { label: "En type skjermpanel" }, { label: "Nvidias minneteknologi" }] },
      { id: "11", q: "Hva startet Nintendo med da selskapet ble grunnlagt i 1889?", opts: [{ label: "Leker i tre" }, { label: "Spillkort" }, { label: "Radioer" }, { label: "Sykler" }] },
      { id: "12", q: "Hvilket år kom World of Warcraft ut?", opts: [{ label: "2001" }, { label: "2004" }, { label: "2007" }, { label: "2010" }] },
      { id: "13", q: "Hvilket norsk spillselskap står bak Conan Exiles?", opts: [{ label: "Funcom" }, { label: "Krillbite" }, { label: "Red Thread Games" }, { label: "Snowcastle" }] },
      { id: "14", q: "Hva er input lag?", opts: [{ label: "Tiden fra du trykker til det skjer på skjermen" }, { label: "Hakking når internett er tregt" }, { label: "At spillet laster sakte" }, { label: "Lav oppløsning" }] },
    ],
    answers: [
      [1, "Den første PlayStation kom i Japan i 1994 og i Europa i september 1995."],
      [1, "GPU står for Graphics Processing Unit, altså grafikkprosessoren som tegner bildene."],
      [1, "Minecraft ble laget av Markus «Notch» Persson og det svenske studioet Mojang. Microsoft kjøpte Mojang i 2014."],
      [1, "Hz (hertz) er hvor mange ganger skjermen viser et nytt bilde hvert sekund. Høyere gir jevnere bevegelser."],
      [2, "Pong fra Atari (1972) ble den første store arkadesuksessen."],
      [1, "DLSS (Deep Learning Super Sampling) bruker AI til å skalere opp bildet, så du får flere bilder per sekund."],
      [0, "Mario het Jumpman i Donkey Kong, og fikk navnet Mario senere."],
      [1, "X3D-prosessorene har 3D V-Cache, et ekstra lag med hurtigminne som hjelper mye i spill."],
      [2, "Det polske studioet CD Projekt Red laget The Witcher-trilogien og Cyberpunk 2077."],
      [0, "NVMe er protokollen moderne SSD-er bruker over PCIe, og den er mye raskere enn gamle SATA-disker."],
      [1, "Nintendo startet som produsent av hanafuda, japanske spillkort."],
      [1, "World of Warcraft kom ut i november 2004."],
      [0, "Funcom fra Oslo står bak Conan Exiles, Anarchy Online og The Longest Journey."],
      [0, "Input lag er forsinkelsen fra du trykker på en knapp til du ser resultatet på skjermen."],
    ],
    profiles: {},
  },
];

export const finder = (id: string) => FINDERS.find((f) => f.id === id);
export const finderMeta = (f: Finder) => ({ id: f.id, title: f.title, desc: f.desc, icon: f.icon, tag: f.tag, n: f.steps.length, min: Math.max(1, Math.round(f.steps.length * 0.25)) });

/** Regner ut resultatet: poeng per profil, begrunnelser og merkelapper. */
export function evaluate(f: Finder, ans: number[][]) {
  const sc: Record<string, number> = Object.fromEntries(Object.keys(f.profiles).map((k) => [k, 0]));
  const why: Record<string, [number, string][]> = {};
  const tags = new Set<string>();
  f.steps.forEach((st, i) => {
    for (const k of ans[i] ?? []) {
      const o = st.opts[k];
      if (!o) continue;
      if (o.tag) tags.add(o.tag);
      for (const [key, v] of Object.entries(o.w ?? {})) { sc[key] = (sc[key] ?? 0) + v; if (v > 0) (why[key] ||= []).push([v, o.label]); }
    }
  });
  const order = Object.keys(f.profiles).sort((a, b) => sc[b] - sc[a]);
  const max = Math.max(1, ...Object.values(sc));
  return { order, sc, max, tags, why: (k: string) => (why[k] ?? []).sort((a, b) => b[0] - a[0]).slice(0, 4).map((x) => x[1]) };
}

/** Velger produkter som passer profilen; varianter av samme modell slås sammen. */
export function pickProducts(f: Finder, key: string, tags: Set<string>, products: Product[], n = 4) {
  const pr = f.profiles[key];
  if (!pr?.cat || !pr.match) return [];
  const seen = new Set<string>();
  return products
    .filter((p) => p.cat === pr.cat && p.image && pr.match!(p, tags))
    .map((p) => ({ p, r: (f.rank?.(p, tags) ?? 0) + (p.hot ?? 0) / 3 + (noBundle(p) ? 0.5 : 0) }))
    .sort((a, b) => b.r - a.r)
    .filter(({ p }) => { const k = `${p.brand} ${p.name.replace(/\b(white|black|svart|hvit|oc|edition)\b/gi, "").replace(/\s+/g, " ").trim()}`.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; })
    .slice(0, n)
    .map((x) => x.p);
}

/** Velger spill som passer sjangrene (og plattformen, hvis valgt). */
export function pickGames(genres: string[], tags: Set<string>, games: Game[], n = 8) {
  const plat = [...tags].find((t) => t.startsWith("plat:"))?.slice(5);
  const now = new Date().toISOString().slice(0, 10);
  return games
    .filter((g) => g.cover && (!plat || g.plat.includes(plat)) && (!tags.has("out") || !g.release || g.release <= now) && (!tags.has("mp") || g.mp))
    .map((g) => ({ g, s: g.genres.filter((x) => genres.includes(x)).length * 3 + (g.release && g.release <= now ? 1 : 0) }))
    .filter((x) => x.s >= 3)
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map((x) => x.g);
}
