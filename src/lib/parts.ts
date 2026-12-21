/**
 * Deler til PC-byggeren som ikke finnes i Icecat-katalogen vår (hovedkort, minne, strømforsyning, kabinett, kjøler).
 * Bare velkjente modeller, med spesifikasjoner fra produsentene. Mål (mm) kan variere med vifteoppsett: brukeren bes alltid sjekke.
 */
export type Mobo = { id: string; name: string; brand: string; sock: Sock; chipset: string; ff: "ATX" | "mATX" | "ITX"; mem: "DDR4" | "DDR5"; wifi: boolean };
export type Ram = { id: string; name: string; brand: string; mem: "DDR4" | "DDR5"; gb: number; mhz: number; cl: number; sticks: number; rgb: boolean };
export type Psu = { id: string; name: string; brand: string; w: number; eff: "Gold" | "Platinum" | "Titanium"; atx3: boolean; ff: "ATX" | "SFX" };
export type Case = { id: string; name: string; brand: string; ff: ("ATX" | "mATX" | "ITX")[]; gpuMax: number; coolerMax: number; psu: ("ATX" | "SFX")[]; white?: boolean };
export type Cooler = { id: string; name: string; brand: string; kind: "luft" | "AIO"; height?: number; rad?: number; socks: Sock[]; tdpClass: 1 | 2 | 3 };
export type Sock = "AM5" | "AM4" | "LGA1851" | "LGA1700";

export const MOBOS: Mobo[] = [
  { id: "m-x870e-e", name: "ROG Strix X870E-E Gaming WiFi", brand: "ASUS", sock: "AM5", chipset: "X870E", ff: "ATX", mem: "DDR5", wifi: true },
  { id: "m-x870-tomahawk", name: "MAG X870 Tomahawk WiFi", brand: "MSI", sock: "AM5", chipset: "X870", ff: "ATX", mem: "DDR5", wifi: true },
  { id: "m-b650-tomahawk", name: "MAG B650 Tomahawk WiFi", brand: "MSI", sock: "AM5", chipset: "B650", ff: "ATX", mem: "DDR5", wifi: true },
  { id: "m-b650-elite", name: "B650 AORUS Elite AX", brand: "Gigabyte", sock: "AM5", chipset: "B650", ff: "ATX", mem: "DDR5", wifi: true },
  { id: "m-b650-tuf", name: "TUF Gaming B650-Plus WiFi", brand: "ASUS", sock: "AM5", chipset: "B650", ff: "ATX", mem: "DDR5", wifi: true },
  { id: "m-b650m-mortar", name: "MAG B650M Mortar WiFi", brand: "MSI", sock: "AM5", chipset: "B650", ff: "mATX", mem: "DDR5", wifi: true },
  { id: "m-b650i-ultra", name: "B650I AORUS Ultra", brand: "Gigabyte", sock: "AM5", chipset: "B650", ff: "ITX", mem: "DDR5", wifi: true },
  { id: "m-z890-a", name: "ROG Strix Z890-A Gaming WiFi", brand: "ASUS", sock: "LGA1851", chipset: "Z890", ff: "ATX", mem: "DDR5", wifi: true },
  { id: "m-z890-tomahawk", name: "MAG Z890 Tomahawk WiFi", brand: "MSI", sock: "LGA1851", chipset: "Z890", ff: "ATX", mem: "DDR5", wifi: true },
  { id: "m-b860-tuf", name: "TUF Gaming B860M-Plus WiFi", brand: "ASUS", sock: "LGA1851", chipset: "B860", ff: "mATX", mem: "DDR5", wifi: true },
  { id: "m-b860i", name: "ROG Strix B860-I Gaming WiFi", brand: "ASUS", sock: "LGA1851", chipset: "B860", ff: "ITX", mem: "DDR5", wifi: true },
  { id: "m-z790-a", name: "ROG Strix Z790-A Gaming WiFi II", brand: "ASUS", sock: "LGA1700", chipset: "Z790", ff: "ATX", mem: "DDR5", wifi: true },
  { id: "m-b760-tomahawk", name: "MAG B760 Tomahawk WiFi", brand: "MSI", sock: "LGA1700", chipset: "B760", ff: "ATX", mem: "DDR5", wifi: true },
  { id: "m-b550-tomahawk", name: "MAG B550 Tomahawk", brand: "MSI", sock: "AM4", chipset: "B550", ff: "ATX", mem: "DDR4", wifi: false },
  { id: "m-b550-tuf", name: "TUF Gaming B550-Plus WiFi II", brand: "ASUS", sock: "AM4", chipset: "B550", ff: "ATX", mem: "DDR4", wifi: true },
];

export const RAMS: Ram[] = [
  { id: "r-ven-32-6000", name: "Vengeance DDR5-6000 CL30 2×16 GB", brand: "Corsair", mem: "DDR5", gb: 32, mhz: 6000, cl: 30, sticks: 2, rgb: false },
  { id: "r-ven-64-6000", name: "Vengeance DDR5-6000 CL30 2×32 GB", brand: "Corsair", mem: "DDR5", gb: 64, mhz: 6000, cl: 30, sticks: 2, rgb: false },
  { id: "r-tz5-32-6000", name: "Trident Z5 Neo RGB DDR5-6000 CL30 2×16 GB", brand: "G.Skill", mem: "DDR5", gb: 32, mhz: 6000, cl: 30, sticks: 2, rgb: true },
  { id: "r-tz5-64-6000", name: "Trident Z5 Neo RGB DDR5-6000 CL30 2×32 GB", brand: "G.Skill", mem: "DDR5", gb: 64, mhz: 6000, cl: 30, sticks: 2, rgb: true },
  { id: "r-fury-32-6000", name: "Fury Beast DDR5-6000 CL30 2×16 GB", brand: "Kingston", mem: "DDR5", gb: 32, mhz: 6000, cl: 30, sticks: 2, rgb: false },
  { id: "r-fury-32-5600", name: "Fury Beast DDR5-5600 CL36 2×16 GB", brand: "Kingston", mem: "DDR5", gb: 32, mhz: 5600, cl: 36, sticks: 2, rgb: false },
  { id: "r-ven-32-6400", name: "Vengeance RGB DDR5-6400 CL32 2×16 GB", brand: "Corsair", mem: "DDR5", gb: 32, mhz: 6400, cl: 32, sticks: 2, rgb: true },
  { id: "r-lpx-32-3600", name: "Vengeance LPX DDR4-3600 CL18 2×16 GB", brand: "Corsair", mem: "DDR4", gb: 32, mhz: 3600, cl: 18, sticks: 2, rgb: false },
  { id: "r-fury-32-3200", name: "Fury Beast DDR4-3200 CL16 2×16 GB", brand: "Kingston", mem: "DDR4", gb: 32, mhz: 3200, cl: 16, sticks: 2, rgb: false },
];

export const PSUS: Psu[] = [
  { id: "p-rm750x", name: "RM750x", brand: "Corsair", w: 750, eff: "Gold", atx3: true, ff: "ATX" },
  { id: "p-rm850x", name: "RM850x", brand: "Corsair", w: 850, eff: "Gold", atx3: true, ff: "ATX" },
  { id: "p-rm1000x", name: "RM1000x", brand: "Corsair", w: 1000, eff: "Gold", atx3: true, ff: "ATX" },
  { id: "p-hx1500i", name: "HX1500i", brand: "Corsair", w: 1500, eff: "Platinum", atx3: true, ff: "ATX" },
  { id: "p-pp12m-750", name: "Pure Power 12 M 750W", brand: "be quiet!", w: 750, eff: "Gold", atx3: true, ff: "ATX" },
  { id: "p-pp12m-850", name: "Pure Power 12 M 850W", brand: "be quiet!", w: 850, eff: "Gold", atx3: true, ff: "ATX" },
  { id: "p-a850gl", name: "MAG A850GL PCIE5", brand: "MSI", w: 850, eff: "Gold", atx3: true, ff: "ATX" },
  { id: "p-sf750", name: "SF750", brand: "Corsair", w: 750, eff: "Platinum", atx3: false, ff: "SFX" },
  { id: "p-sf1000", name: "SF1000", brand: "Corsair", w: 1000, eff: "Platinum", atx3: true, ff: "SFX" },
];

export const CASES: Case[] = [
  { id: "c-4000d", name: "4000D Airflow", brand: "Corsair", ff: ["ATX", "mATX", "ITX"], gpuMax: 360, coolerMax: 170, psu: ["ATX"] },
  { id: "c-h5flow", name: "H5 Flow", brand: "NZXT", ff: ["ATX", "mATX", "ITX"], gpuMax: 365, coolerMax: 165, psu: ["ATX"] },
  { id: "c-lancool216", name: "Lancool 216", brand: "Lian Li", ff: ["ATX", "mATX", "ITX"], gpuMax: 392, coolerMax: 180, psu: ["ATX"] },
  { id: "c-north", name: "North", brand: "Fractal Design", ff: ["ATX", "mATX", "ITX"], gpuMax: 355, coolerMax: 170, psu: ["ATX"] },
  { id: "c-o11evo", name: "O11 Dynamic EVO", brand: "Lian Li", ff: ["ATX", "mATX", "ITX"], gpuMax: 426, coolerMax: 167, psu: ["ATX"] },
  { id: "c-o11evo-w", name: "O11 Dynamic EVO (hvit)", brand: "Lian Li", ff: ["ATX", "mATX", "ITX"], gpuMax: 426, coolerMax: 167, psu: ["ATX"], white: true },
  { id: "c-nr200p", name: "MasterBox NR200P", brand: "Cooler Master", ff: ["ITX"], gpuMax: 330, coolerMax: 155, psu: ["SFX"] },
];

export const COOLERS: Cooler[] = [
  { id: "k-pa120se", name: "Peerless Assassin 120 SE", brand: "Thermalright", kind: "luft", height: 155, socks: ["AM5", "AM4", "LGA1851", "LGA1700"], tdpClass: 2 },
  { id: "k-ak620", name: "AK620", brand: "DeepCool", kind: "luft", height: 160, socks: ["AM5", "AM4", "LGA1851", "LGA1700"], tdpClass: 2 },
  { id: "k-nhd15", name: "NH-D15", brand: "Noctua", kind: "luft", height: 165, socks: ["AM5", "AM4", "LGA1851", "LGA1700"], tdpClass: 3 },
  { id: "k-lf3-360", name: "Liquid Freezer III 360", brand: "Arctic", kind: "AIO", rad: 360, socks: ["AM5", "AM4", "LGA1851", "LGA1700"], tdpClass: 3 },
  { id: "k-kraken-360", name: "Kraken 360", brand: "NZXT", kind: "AIO", rad: 360, socks: ["AM5", "AM4", "LGA1851", "LGA1700"], tdpClass: 3 },
  { id: "k-lf3-240", name: "Liquid Freezer III 240", brand: "Arctic", kind: "AIO", rad: 240, socks: ["AM5", "AM4", "LGA1851", "LGA1700"], tdpClass: 2 },
];

/** Skjermkortklasser: omtrentlig maksimalt strømforbruk (W, produsentens TGP/TBP) og en relativ ytelsesindeks for spill (RTX 5070 = 100). */
export const GPU_CLASS: [RegExp, string, number, number][] = [
  [/rtx 5090/i, "RTX 5090", 575, 200],
  [/rtx 5080/i, "RTX 5080", 360, 145],
  [/rtx 5070 ?ti/i, "RTX 5070 Ti", 300, 125],
  [/rx 9070 ?xt/i, "RX 9070 XT", 304, 120],
  [/rx 9070/i, "RX 9070", 220, 108],
  [/rtx 5070/i, "RTX 5070", 250, 100],
  [/rtx 5060 ?ti/i, "RTX 5060 Ti", 180, 78],
  [/rx 9060 ?xt/i, "RX 9060 XT", 160, 75],
  [/rtx 5060/i, "RTX 5060", 145, 66],
  [/arc b580/i, "Arc B580", 190, 58],
  [/rtx 5050/i, "RTX 5050", 130, 52],
  [/arc b570/i, "Arc B570", 150, 50],
];
/** Prosessorer: relativ spillindeks (Ryzen 7 9800X3D = 100) og typisk maks forbruk under last. */
export const CPU_CLASS: [RegExp, number, number][] = [
  [/9950x3d/i, 100, 200], [/9800x3d/i, 100, 160], [/9900x3d/i, 96, 160], [/7800x3d/i, 90, 120], [/7950x3d/i, 92, 162],
  [/9950x\b/i, 84, 200], [/9900x\b/i, 82, 162], [/9700x/i, 80, 110], [/9600x/i, 76, 110], [/7700x?\b/i, 74, 142], [/7600x?\b/i, 70, 110],
  [/5800x3d|5700x3d/i, 72, 105], [/5700x\b|5600x?\b/i, 58, 90],
  [/ultra 9 285k/i, 84, 250], [/ultra 7 265k/i, 82, 250], [/ultra 5 245k/i, 76, 160], [/ultra 7 265\b|ultra 5 245\b|ultra 5 225/i, 72, 140],
  [/14900k|13900k/i, 84, 253], [/14700k|13700k/i, 80, 253], [/14600k|13600k/i, 74, 181], [/14400|13400|12400/i, 62, 120],
];

export const sockOf = (v: unknown): Sock | null => {
  const t = String(v ?? "");
  if (/am5/i.test(t)) return "AM5";
  if (/am4/i.test(t)) return "AM4";
  if (/1851/.test(t)) return "LGA1851";
  if (/1700/.test(t)) return "LGA1700";
  return null;
};

/** Populære spillprosessorer (spesifikasjoner fra AMD og Intel). Brukes i byggeren i tillegg til katalogen. */
export type Cpu = { id: string; name: string; brand: string; sock: Sock; cores: string; boost: number; tdp: number };
export const CPUS: Cpu[] = [
  { id: "c-9800x3d", name: "Ryzen 7 9800X3D", brand: "AMD", sock: "AM5", cores: "8 kjerner / 16 tråder", boost: 5.2, tdp: 120 },
  { id: "c-9950x3d", name: "Ryzen 9 9950X3D", brand: "AMD", sock: "AM5", cores: "16 kjerner / 32 tråder", boost: 5.7, tdp: 170 },
  { id: "c-9900x3d", name: "Ryzen 9 9900X3D", brand: "AMD", sock: "AM5", cores: "12 kjerner / 24 tråder", boost: 5.5, tdp: 120 },
  { id: "c-7800x3d", name: "Ryzen 7 7800X3D", brand: "AMD", sock: "AM5", cores: "8 kjerner / 16 tråder", boost: 5.0, tdp: 120 },
  { id: "c-9700x", name: "Ryzen 7 9700X", brand: "AMD", sock: "AM5", cores: "8 kjerner / 16 tråder", boost: 5.5, tdp: 65 },
  { id: "c-9600x", name: "Ryzen 5 9600X", brand: "AMD", sock: "AM5", cores: "6 kjerner / 12 tråder", boost: 5.4, tdp: 65 },
  { id: "c-7600x", name: "Ryzen 5 7600X", brand: "AMD", sock: "AM5", cores: "6 kjerner / 12 tråder", boost: 5.3, tdp: 105 },
  { id: "c-7600", name: "Ryzen 5 7600", brand: "AMD", sock: "AM5", cores: "6 kjerner / 12 tråder", boost: 5.1, tdp: 65 },
  { id: "c-5700x3d", name: "Ryzen 7 5700X3D", brand: "AMD", sock: "AM4", cores: "8 kjerner / 16 tråder", boost: 4.1, tdp: 105 },
  { id: "c-5600x", name: "Ryzen 5 5600X", brand: "AMD", sock: "AM4", cores: "6 kjerner / 12 tråder", boost: 4.6, tdp: 65 },
  { id: "c-285k", name: "Core Ultra 9 285K", brand: "Intel", sock: "LGA1851", cores: "24 kjerner (8P + 16E)", boost: 5.7, tdp: 125 },
  { id: "c-265k", name: "Core Ultra 7 265K", brand: "Intel", sock: "LGA1851", cores: "20 kjerner (8P + 12E)", boost: 5.5, tdp: 125 },
  { id: "c-245k", name: "Core Ultra 5 245K", brand: "Intel", sock: "LGA1851", cores: "14 kjerner (6P + 8E)", boost: 5.2, tdp: 125 },
  { id: "c-14900k", name: "Core i9-14900K", brand: "Intel", sock: "LGA1700", cores: "24 kjerner (8P + 16E)", boost: 6.0, tdp: 125 },
  { id: "c-14700k", name: "Core i7-14700K", brand: "Intel", sock: "LGA1700", cores: "20 kjerner (8P + 12E)", boost: 5.6, tdp: 125 },
  { id: "c-14600k", name: "Core i5-14600K", brand: "Intel", sock: "LGA1700", cores: "14 kjerner (6P + 8E)", boost: 5.3, tdp: 125 },
];
