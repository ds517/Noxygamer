"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { pkr } from "@/lib/calc";
import { CASES, COOLERS, CPUS, CPU_CLASS, GPU_CLASS, MOBOS, PSUS, RAMS, sockOf, type Case, type Cooler, type Mobo, type Psu, type Ram, type Sock } from "@/lib/parts";
import type { Product } from "@/lib/types";
import { useStore } from "@/components/store";
import { Ico } from "@/components/svg";

type Slot = "cpu" | "cooler" | "mobo" | "ram" | "gpu" | "ssd" | "ssd2" | "psu" | "case";
type Build = Partial<Record<Slot, string>>;
type Item = { id: string; name: string; brand: string; sub: string; image?: string | null; price?: number; href?: string; ok: boolean; why?: string };

const SLOTS: [Slot, string, string, boolean][] = [
  ["cpu", "Prosessor", "cpu", true], ["cooler", "CPU-kjøler", "cpu", true], ["mobo", "Hovedkort", "pc", true], ["ram", "Minne", "ssd", true],
  ["gpu", "Skjermkort", "gpu", true], ["ssd", "Lagring", "ssd", true], ["ssd2", "Ekstra lagring", "ssd", false], ["psu", "Strømforsyning", "pc", true], ["case", "Kabinett", "pc", true],
];
const cpuSock = (p?: Product): Sock | null => {
  if (!p) return null;
  const s = sockOf(p.s.sock);
  if (s) return s;
  const n = p.name;
  if (/ryzen \d \d{2}50|ryzen \d [79]\d{3}/i.test(n) || /x3d/i.test(n) && /9\d{3}|7\d{3}/.test(n)) return "AM5";
  if (/ryzen \d 5\d{3}/i.test(n)) return "AM4";
  if (/ultra [579] 2\d{2}/i.test(n)) return "LGA1851";
  if (/1[234]\d{3}k?f?\b/i.test(n)) return "LGA1700";
  return null;
};
const gpuClass = (p?: Product) => (p ? GPU_CLASS.find(([re]) => re.test(`${p.name} ${p.sub ?? ""}`)) : undefined);
const cpuClass = (p?: Product) => (p ? CPU_CLASS.find(([re]) => re.test(p.name)) : undefined);
const enc = (b: Build) => (typeof window === "undefined" ? "" : btoa(unescape(encodeURIComponent(JSON.stringify(b)))).replace(/=+$/, ""));
const dec = (s: string): Build => { try { return JSON.parse(decodeURIComponent(escape(atob(s)))); } catch { return {}; } };

export function PcBuilder2({ products }: { products: Product[] }) {
  const { toast } = useStore();
  // Katalogprosessorer (bare stasjonære spillprosessorer, ikke lavstrømsutgaver) + vår liste over populære modeller.
  const cpus = useMemo(() => {
    const cat = products.filter((p) => p.cat === "prosessorer" && cpuSock(p) && !/\d{4,5}[te]\b|pro \d{4}g|\d{4}ge\b/i.test(p.name));
    const cur: Product[] = CPUS.map((c) => ({ id: c.id, slug: "", name: c.name, brand: c.brand, cat: "prosessorer", price: 0, image: null, s: { sock: c.sock, cores: c.cores, boost: c.boost, tdp: c.tdp }, pros: [], cons: [], idx: 0, hot: 10 } as unknown as Product));
    return [...cur, ...cat.filter((p) => !CPUS.some((c) => p.name.toLowerCase().includes(c.name.toLowerCase().replace(/^core /, ""))))];
  }, [products]);
  const gpus = useMemo(() => products.filter((p) => p.cat === "skjermkort" && gpuClass(p)), [products]);
  const ssds = useMemo(() => products.filter((p) => p.cat === "lagring"), [products]);
  const pick = (list: Product[], re: RegExp) => list.filter((p) => re.test(`${p.name} ${p.sub ?? ""}`)).sort((a, b) => (b.hot ?? 0) - (a.hot ?? 0))[0]?.id;

  const PRESETS: [string, string, Build][] = [
    ["Budsjett 1080p", "Mye spill for pengene", { cpu: "c-9600x", cooler: "k-pa120se", mobo: "m-b650m-mortar", ram: "r-fury-32-6000", gpu: pick(gpus, /rtx 5060 ?ti|rx 9060 ?xt/i), ssd: pick(ssds, /1 ?tb/i), psu: "p-pp12m-750", case: "c-h5flow" }],
    ["1440p allround", "Søtpunktet for de fleste", { cpu: "c-9800x3d", cooler: "k-pa120se", mobo: "m-b650-tomahawk", ram: "r-ven-32-6000", gpu: pick(gpus, /rx 9070 ?xt|rtx 5070 ?ti/i), ssd: pick(ssds, /2 ?tb/i), psu: "p-rm850x", case: "c-lancool216" }],
    ["4K entusiast", "Maks ytelse, ingen kompromiss", { cpu: "c-9800x3d", cooler: "k-lf3-360", mobo: "m-x870e-e", ram: "r-tz5-64-6000", gpu: pick(gpus, /rtx 5090|rtx 5080/i), ssd: pick(ssds, /4 ?tb|2 ?tb/i), psu: "p-rm1000x", case: "c-o11evo" }],
    ["Kompakt ITX", "Liten maskin med stor ytelse", { cpu: "c-7800x3d", cooler: "k-lf3-240", mobo: "m-b650i-ultra", ram: "r-fury-32-6000", gpu: pick(gpus, /sff.*5070|5070.*sff|rtx 5070\b/i), ssd: pick(ssds, /2 ?tb/i), psu: "p-sf750", case: "c-nr200p" }],
  ];

  const [b, setB] = useState<Build>({});
  const [open, setOpen] = useState<Slot | null>(null);
  const [q, setQ] = useState("");
  const [onlyOk, setOnlyOk] = useState(true);
  const [gpuLen, setGpuLen] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  // Start fra delt lenke (?b=), lagret bygg eller et forslag.
  useEffect(() => {
    const u = new URL(window.location.href).searchParams.get("b");
    let saved: Build | null = null;
    try { saved = JSON.parse(localStorage.getItem("nx-build") ?? "null"); } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setB(u ? dec(u) : saved ?? PRESETS[1][2]);
    setReady(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ready) try { localStorage.setItem("nx-build", JSON.stringify(b)); } catch {} }, [b, ready]);

  const cpu = cpus.find((p) => p.id === b.cpu), gpu = gpus.find((p) => p.id === b.gpu);
  const ssd = ssds.find((p) => p.id === b.ssd), ssd2 = ssds.find((p) => p.id === b.ssd2);
  const mobo = MOBOS.find((x) => x.id === b.mobo), ram = RAMS.find((x) => x.id === b.ram), psu = PSUS.find((x) => x.id === b.psu), cs = CASES.find((x) => x.id === b.case), cooler = COOLERS.find((x) => x.id === b.cooler);
  const sock = cpuSock(cpu);

  // Lengden på skjermkortet hentes fra produsentens datablad.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGpuLen(null);
    if (!gpu) return;
    fetch(`/api/spesifikasjoner?ids=${gpu.id}`).then((r) => r.json()).then((d) => {
      const rows: [string, string][] = (d[gpu.id] ?? []).filter((g: [string, unknown]) => !/pakk|packag|emballasje|logisti|innpakning/i.test(g[0])).flatMap((g: [string, [string, string][]]) => g[1]);
      const mm = rows.filter(([k]) => /dybde|depth|lengde|length|bredde|width/i.test(k) && !/pakke|package|emballasje|eske|karton|pall/i.test(k)).map(([, v]) => { const m = String(v).replace(",", ".").match(/([\d.]+)\s*(mm|cm)/i); return m ? +m[1] * (m[2].toLowerCase() === "cm" ? 10 : 1) : 0; });
      const len = Math.max(0, ...mm);
      setGpuLen(len > 120 && len < 450 ? Math.round(len) : null);
    }).catch(() => {});
  }, [gpu]);

  // Kompatibilitet per del.
  const okMobo = (m: Mobo): [boolean, string?] => (sock && m.sock !== sock ? [false, `Sokkel ${m.sock}, prosessoren trenger ${sock}`] : ram && m.mem !== ram.mem ? [false, `Bruker ${m.mem}, minnet er ${ram.mem}`] : cs && !cs.ff.includes(m.ff) ? [false, `${m.ff} passer ikke i ${cs.name}`] : [true]);
  const okCpu = (p: Product): [boolean, string?] => (mobo && cpuSock(p) !== mobo.sock ? [false, `Passer ikke i ${mobo.sock}-hovedkortet`] : [true]);
  const okRam = (r: Ram): [boolean, string?] => (mobo && r.mem !== mobo.mem ? [false, `Hovedkortet bruker ${mobo.mem}`] : !mobo && sock === "AM5" && r.mem === "DDR4" ? [false, "AM5 bruker DDR5"] : [true]);
  const okCooler = (k: Cooler): [boolean, string?] => (sock && !k.socks.includes(sock) ? [false, `Støtter ikke ${sock}`] : cs && k.height && k.height > cs.coolerMax ? [false, `${k.height} mm, kabinettet tar ${cs.coolerMax} mm`] : [true]);
  const okCase = (c: Case): [boolean, string?] => (mobo && !c.ff.includes(mobo.ff) ? [false, `Tar ikke ${mobo.ff}-hovedkort`] : gpuLen && gpuLen > c.gpuMax ? [false, `Skjermkortet er ${gpuLen} mm, maks ${c.gpuMax} mm`] : cooler?.height && cooler.height > c.coolerMax ? [false, `Kjøleren er for høy (${cooler.height} mm)`] : psu && !c.psu.includes(psu.ff) ? [false, `Krever ${c.psu.join("/")}-strømforsyning`] : [true]);
  const okPsu = (x: Psu): [boolean, string?] => (cs && !cs.psu.includes(x.ff) ? [false, `${cs.name} krever ${cs.psu.join("/")}`] : x.w < rec ? [false, `Under anbefalt ${rec} W`] : [true]);
  const okGpu = (p: Product): [boolean, string?] => { const c = gpuClass(p); return c && psu && c[2] + cpuW + 100 > psu.w ? [false, `For lite strøm med ${psu.w} W`] : [true]; };

  // Strøm.
  const cpuW = cpuClass(cpu)?.[2] ?? (Number(cpu?.s.tdp) ? Math.round(Number(cpu?.s.tdp) * 1.35) : 150);
  const gpuW = gpuClass(gpu)?.[2] ?? 0;
  const rest = 50 + (ram ? 10 : 0) + (ssd ? 8 : 0) + (ssd2 ? 8 : 0) + (cooler?.kind === "AIO" ? 15 : 5) + 20;
  const draw = (cpu ? cpuW : 0) + gpuW + rest;
  const rec = Math.max(550, Math.ceil((draw * 1.35) / 50) * 50);

  const checks: ["ok" | "warn" | "bad", string][] = [];
  const add = (lvl: "ok" | "warn" | "bad", t: string) => checks.push([lvl, t]);
  if (cpu && mobo) add(mobo.sock === sock ? "ok" : "bad", mobo.sock === sock ? `Prosessor og hovedkort bruker begge ${sock}` : `Prosessoren (${sock}) passer ikke i hovedkortet (${mobo.sock})`);
  if (mobo && ram) add(mobo.mem === ram.mem ? "ok" : "bad", mobo.mem === ram.mem ? `Minnet er ${ram.mem}, som hovedkortet støtter` : `Hovedkortet bruker ${mobo.mem}, minnet er ${ram.mem}`);
  if (mobo && cs) add(cs.ff.includes(mobo.ff) ? "ok" : "bad", cs.ff.includes(mobo.ff) ? `${mobo.ff}-hovedkortet passer i ${cs.name}` : `${mobo.ff}-hovedkortet passer ikke i ${cs.name}`);
  if (cooler && sock) add(cooler.socks.includes(sock) ? "ok" : "bad", cooler.socks.includes(sock) ? `${cooler.name} støtter ${sock}` : `${cooler.name} støtter ikke ${sock}`);
  if (cooler?.height && cs) add(cooler.height <= cs.coolerMax ? "ok" : "bad", `Kjølerhøyde ${cooler.height} mm, kabinettet tar ${cs.coolerMax} mm`);
  if (cooler?.rad && cs) add("warn", `Sjekk at ${cs.name} har plass til en ${cooler.rad} mm radiator der du vil montere den`);
  if (gpu && cs) add(gpuLen ? (gpuLen <= cs.gpuMax ? "ok" : "bad") : "warn", gpuLen ? `Skjermkortet er ${gpuLen} mm, kabinettet tar ${cs.gpuMax} mm` : `Fant ikke lengden på skjermkortet. Kabinettet tar ${cs.gpuMax} mm`);
  if (psu && cs) add(cs.psu.includes(psu.ff) ? "ok" : "bad", cs.psu.includes(psu.ff) ? `${psu.ff}-strømforsyning passer i kabinettet` : `${cs.name} krever ${cs.psu.join("/")}-strømforsyning`);
  if (psu) add(psu.w >= rec ? "ok" : psu.w >= draw * 1.1 ? "warn" : "bad", `Strøm: ca. ${draw} W under full last, anbefalt ${rec} W, du har ${psu.w} W`);
  if (psu && gpu && /rtx 50/i.test(gpu.name + (gpu.sub ?? ""))) add(psu.atx3 ? "ok" : "warn", psu.atx3 ? "Strømforsyningen har 12V-2x6-kontakt til skjermkortet" : "Strømforsyningen mangler 12V-2x6. Bruk adapteren som følger med skjermkortet");
  if (cpu && !cooler) add("warn", "Velg en kjøler. De fleste nye prosessorer leveres uten");
  if (cpu && cooler && (cpuClass(cpu)?.[2] ?? 0) > 200 && cooler.tdpClass < 3) add("warn", "Prosessoren kan bli varm under full last. Vurder en kraftigere kjøler");
  if (ram && ram.gb < 32) add("warn", "16 GB holder, men 32 GB er anbefalt for nye spill");
  if (sock === "AM5" && ram && ram.mhz > 6400) add("warn", "AM5 er best med DDR5-6000. Høyere hastighet kan kreve finjustering");
  const gIdx = gpuClass(gpu)?.[3] ?? 0, cIdx = cpuClass(cpu)?.[1] ?? 0;
  if (gIdx >= 120 && cIdx && cIdx < 76) add("warn", "Prosessoren kan begrense skjermkortet, særlig i 1080p med høy Hz");
  const bad = checks.filter((c) => c[0] === "bad").length, warn = checks.filter((c) => c[0] === "warn").length;

  const perf = (res: string): [string, number] => {
    const t = res === "1080p" ? [60, 45, 35] : res === "1440p" ? [100, 72, 55] : [145, 110, 80];
    if (!gIdx) return ["–", 0];
    const pct = Math.min(100, Math.round((gIdx / t[0]) * 85));
    return [gIdx >= t[0] ? "Svært god" : gIdx >= t[1] ? "God" : gIdx >= t[2] ? "Grei" : "Krevende", pct];
  };

  const set = (k: Slot, id?: string) => { setB((x) => ({ ...x, [k]: id })); setOpen(null); setQ(""); };
  const cnt = SLOTS.filter(([k, , , req]) => req && b[k]).length, need = SLOTS.filter(([, , , r]) => r).length;

  const itemsFor = (k: Slot): Item[] => {
    const m = (x: [boolean, string?]) => ({ ok: x[0], why: x[1] });
    if (k === "cpu") return cpus.map((p) => ({ id: p.id, name: p.name, brand: p.brand, sub: [cpuSock(p), p.s.cores && (/\D/.test(String(p.s.cores)) ? p.s.cores : `${p.s.cores} kjerner`), p.s.boost && `opptil ${String(p.s.boost).replace(".", ",")} GHz`, p.s.tdp && `${p.s.tdp} W`].filter(Boolean).join(" · "), image: p.image, price: p.slug ? p.price : undefined, href: p.slug ? `/produkt/${p.slug}` : undefined, ...m(okCpu(p)) }));
    if (k === "gpu") return gpus.map((p) => ({ id: p.id, name: p.name, brand: p.brand, sub: p.sub ?? "", image: p.image, price: p.price, href: `/produkt/${p.slug}`, ...m(okGpu(p)) }));
    if (k === "ssd" || k === "ssd2") return ssds.map((p) => ({ id: p.id, name: p.name, brand: p.brand, sub: p.sub ?? "", image: p.image, price: p.price, href: `/produkt/${p.slug}`, ok: true }));
    if (k === "mobo") return MOBOS.map((x) => ({ id: x.id, name: x.name, brand: x.brand, sub: `${x.sock} · ${x.chipset} · ${x.ff} · ${x.mem}${x.wifi ? " · WiFi" : ""}`, ...m(okMobo(x)) }));
    if (k === "ram") return RAMS.map((x) => ({ id: x.id, name: x.name, brand: x.brand, sub: `${x.gb} GB · ${x.mhz} MT/s · CL${x.cl}${x.rgb ? " · RGB" : ""}`, ...m(okRam(x)) }));
    if (k === "psu") return PSUS.map((x) => ({ id: x.id, name: x.name, brand: x.brand, sub: `${x.w} W · 80 Plus ${x.eff} · ${x.ff}${x.atx3 ? " · ATX 3" : ""}`, ...m(okPsu(x)) }));
    if (k === "case") return CASES.map((x) => ({ id: x.id, name: x.name, brand: x.brand, sub: `${x.ff.join("/")} · GPU maks ${x.gpuMax} mm · kjøler maks ${x.coolerMax} mm`, ...m(okCase(x)) }));
    return COOLERS.map((x) => ({ id: x.id, name: x.name, brand: x.brand, sub: x.kind === "AIO" ? `Vannkjøling · ${x.rad} mm radiator` : `Luftkjøler · ${x.height} mm høy`, ...m(okCooler(x)) }));
  };
  const selected = (k: Slot): Item | undefined => itemsFor(k).find((i) => i.id === b[k]);

  const text = () => {
    const lines = SLOTS.map(([k, l]) => { const s = selected(k); return s ? `${l}: ${s.brand} ${s.name}` : null; }).filter(Boolean);
    return `Mitt PC-bygg (Noxygamer)\n${lines.join("\n")}\nEstimert strøm: ${draw} W, anbefalt PSU: ${rec} W\n${location.origin}/pc-bygger?b=${enc(b)}`;
  };
  const copy = async (s: string, msg: string) => { try { await navigator.clipboard.writeText(s); toast(msg); } catch { toast("Kunne ikke kopiere"); } };

  const list = open ? itemsFor(open).filter((i) => (!onlyOk || i.ok || i.id === b[open]) && `${i.brand} ${i.name} ${i.sub}`.toLowerCase().includes(q.toLowerCase())) : [];

  return (
    <div className="bwrap">
      <section className="bpre">
        {PRESETS.map(([t, d, pb]) => <button key={t} className="bpb" onClick={() => { setB(pb); toast(`Startet fra «${t}»`); }}><b>{t}</b><span className="sm mute">{d}</span></button>)}
        <button className="bpb ghost" onClick={() => setB({})}><b>Start fra bunnen</b><span className="sm mute">Tomt bygg</span></button>
      </section>
      <div className="bgrid">
        <section className="panel bslots">
          <div className="ph"><h2>Delene dine</h2><span className="sm mute">{cnt} av {need} valgt</span></div>
          {SLOTS.map(([k, label, icon, req]) => {
            const s = selected(k);
            return (
              <div key={k} className={`bslot${s ? " has" : ""}${s && !s.ok ? " bad" : ""}`}>
                <span className="bico"><Ico n={icon} /></span>
                <div className="binfo">
                  <span className="sm mute">{label}{!req && " (valgfritt)"}</span>
                  {s ? <>{s.href ? <Link href={s.href}><b>{s.brand} {s.name}</b></Link> : <b>{s.brand} {s.name}</b>}<span className="sm mute">{s.sub}</span>{!s.ok && <span className="sm bwarn">{s.why}</span>}</> : <span className="mute">Ikke valgt</span>}
                </div>
                {s?.image && <span className="bthumb"><img src={s.image} alt="" /></span>}
                <div className="bact">
                  <button className="btn sm2" onClick={() => { setOpen(open === k ? null : k); setQ(""); }}>{s ? "Bytt" : "Velg"}</button>
                  {s && <button className="ib bx" aria-label={`Fjern ${label}`} onClick={() => set(k, undefined)}>×</button>}
                </div>
                {open === k && (
                  <div className="bpick">
                    <div className="bptop">
                      <input type="search" placeholder={`Søk i ${label.toLowerCase()} …`} value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
                      <label className="switch"><input type="checkbox" checked={onlyOk} onChange={(e) => setOnlyOk(e.target.checked)} /><span />Bare kompatible</label>
                    </div>
                    <div className="bplist">
                      {list.slice(0, 60).map((i) => (
                        <button key={i.id} className={`bpi${i.id === b[k] ? " on" : ""}${i.ok ? "" : " no"}`} onClick={() => set(k, i.id)}>
                          {i.image ? <span className="bthumb sm"><img src={i.image} alt="" loading="lazy" /></span> : <span className="bico sm"><Ico n={icon} /></span>}
                          <span className="binfo"><b>{i.brand} {i.name}</b><span className="sm mute">{i.sub}</span>{!i.ok && <span className="sm bwarn">{i.why}</span>}</span>
                          <span className="sm bprice">{i.price !== undefined ? pkr(i.price) : ""}</span>
                        </button>
                      ))}
                      {!list.length && <div className="empty">Ingen treff. Slå av «Bare kompatible» for å se alle.</div>}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          <p className="sm mute" style={{ margin: "10px 0 0" }}>Prosessorer, skjermkort og lagring kommer fra katalogen vår. Hovedkort, minne, strømforsyning, kabinett og kjøler er et utvalg populære modeller. Sjekk alltid mål og støtte hos produsenten før du kjøper.</p>
        </section>

        <aside className="bside">
          <section className="panel">
            <div className="ph"><h2>Kompatibilitet</h2><span className={`bstat ${bad ? "bad" : warn ? "warn" : "ok"}`}>{bad ? `${bad} problem` : warn ? `${warn} merknader` : checks.length ? "Alt passer" : "Velg deler"}</span></div>
            <ul className="bchecks">{checks.map(([l, t]) => <li key={t} className={`c-${l}`}><Ico n={l === "ok" ? "check" : "warn"} />{t}</li>)}</ul>
          </section>
          <section className="panel">
            <div className="ph"><h2>Strøm</h2><span className="sm mute">estimat</span></div>
            <div className="bpow"><div className="bpbar"><i style={{ width: `${Math.min(100, (draw / Math.max(rec, psu?.w ?? 0, 1)) * 100)}%` }} />{psu && <em style={{ left: `${Math.min(100, (psu.w / Math.max(rec, psu.w)) * 100)}%` }} />}</div>
              <div className="bpw"><span><b>{draw} W</b><span className="sm mute">maks forbruk</span></span><span><b>{rec} W</b><span className="sm mute">anbefalt</span></span><span><b>{psu ? `${psu.w} W` : "–"}</b><span className="sm mute">din PSU</span></span></div>
              <ul className="sm mute bpl"><li>Prosessor ≈ {cpu ? cpuW : 0} W</li><li>Skjermkort ≈ {gpuW} W</li><li>Resten ≈ {rest} W</li></ul>
            </div>
          </section>
          <section className="panel">
            <div className="ph"><h2>Ytelsesprofil</h2><span className="sm mute">omtrentlig</span></div>
            {gpu ? ["1080p", "1440p", "4K"].map((r) => { const [l, p] = perf(r); return <div key={r} className="bperf"><span>{r}</span><i><em style={{ width: p + "%" }} /></i><b>{l}</b></div>; }) : <p className="mute sm">Velg et skjermkort for å se ytelsen.</p>}
            {gpu && <p className="sm mute" style={{ margin: "8px 0 0" }}>Basert på skjermkortklassen ({gpuClass(gpu)?.[1]}) i nye spill på høye innstillinger, uten oppskalering.</p>}
          </section>
          <section className="panel">
            <div className="ph"><h2>Totalpris</h2></div>
            <p className="bprice-big">{pkr([cpu, gpu, ssd, ssd2].reduce((a, p) => a + (p?.price ?? 0), 0))}</p>
            <p className="sm mute" style={{ marginTop: 0 }}>Priser kommer når butikkene er koblet på.</p>
            <div className="bbtns">
              <button className="btn" onClick={() => copy(`${location.origin}/pc-bygger?b=${enc(b)}`, "Lenken er kopiert")}><Ico n="share" />Del bygget</button>
              <button className="btn ghost" onClick={() => copy(text(), "Delelisten er kopiert")}><Ico n="save" />Kopier deleliste</button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
