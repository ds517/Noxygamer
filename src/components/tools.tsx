"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CATICON } from "@/lib/art";
import { chg, dealP, fmtSpec, kr, MON, pkr, today } from "@/lib/calc";
import type { BuilderExtra, BuilderPart, Category, Game, Product, Quiz, Upcoming } from "@/lib/types";
import { CompareButton, FavButton, GameCard, ProductCard, ShareButton, useCompare } from "@/components/cards";
import { DEF, useStore, type State } from "@/components/store";
import { Art, Demo, Ico, ProductImage } from "@/components/svg";
import { UpRow } from "@/components/widgets";

/* ---------------- Kategori ---------------- */
export function CategoryBrowser({ cat, items }: { cat: Category; items: Product[] }) {
  const brands = useMemo(() => [...new Set(items.map((p) => p.brand))].sort(), [items]);
  const prices = items.map((p) => p.price).filter((x) => x > 0);
  const hasPrices = prices.length > 1;
  const lo = hasPrices ? Math.min(...prices) : 0, hi = hasPrices ? Math.max(...prices) : 0;
  const hasIdx = items.some((p) => p.idx > 0);
  const hasHot = items.some((p) => (p.hot ?? 0) > 0);
  const defSort = hasIdx ? "idx" : hasHot ? "pop" : "new";
  const [f, setF] = useState({ q: "", brands: [] as string[], max: hi, sort: defSort });
  const [shown, setShown] = useState(48);
  const q = f.q.toLowerCase();
  const P = (x: number) => (x > 0 ? x : Infinity); // produkter uten pris sorteres sist
  const list = items
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => (!hasPrices || p.price === 0 || p.price <= f.max) && (!f.brands.length || f.brands.includes(p.brand)) && (!q || `${p.name} ${p.brand} ${p.sub ?? ""}`.toLowerCase().includes(q)))
    .sort(({ p: a, i: ai }, { p: b, i: bi }) =>
      f.sort === "lo" ? P(a.price) - P(b.price) : f.sort === "hi" ? (b.price || -1) - (a.price || -1) : f.sort === "val" ? (b.price ? b.idx / b.price : -1) - (a.price ? a.idx / a.price : -1) : f.sort === "az" ? a.name.localeCompare(b.name, "nb") : f.sort === "new" ? ai - bi : f.sort === "pop" ? (b.hot ?? 0) - (a.hot ?? 0) || ai - bi : b.idx - a.idx)
    .map(({ p }) => p);
  return (
    <div className="klayout">
      <aside className="panel kf">
        <details className="kfd" ref={(el) => { if (el && !el.dataset.init) { el.dataset.init = "1"; if (window.innerWidth <= 760) el.open = false; } }} open>
        <summary><h3 style={{ fontSize: 17, margin: 0 }}>Filtrer og sorter</h3></summary>
        <label className="field">Søk i {cat.name.toLowerCase()}<input type="search" id="kq" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} autoComplete="off" /></label>
        <div className="field" style={{ marginTop: 14 }}>Merke
          {brands.map((b) => (
            <label className="chk" key={b}><input type="checkbox" checked={f.brands.includes(b)} onChange={(e) => setF({ ...f, brands: e.target.checked ? [...f.brands, b] : f.brands.filter((x) => x !== b) })} /> {b}</label>
          ))}
        </div>
        {hasPrices && (
          <label className="field" style={{ marginTop: 14 }}>Maks pris: <span>{kr(f.max)}</span>
            <input type="range" id="kmax" min={lo} max={hi} step={100} value={f.max} onChange={(e) => setF({ ...f, max: +e.target.value })} style={{ accentColor: "var(--red)" }} />
          </label>
        )}
        <label className="field" style={{ marginTop: 14 }}>Sorter
          <select id="ksort" value={f.sort} onChange={(e) => setF({ ...f, sort: e.target.value })}>
            {hasIdx && <option value="idx">Høyest indeks</option>}{hasHot && <option value="pop">Populært nå</option>}<option value="new">Nyeste først</option>{hasPrices && <><option value="lo">Pris lav–høy</option><option value="hi">Pris høy–lav</option></>}{hasPrices && hasIdx && <option value="val">Mest for pengene</option>}<option value="az">Navn A–Å</option>
          </select>
        </label>
        <button className="btn ghost sm2" style={{ marginTop: 14, width: "100%" }} onClick={() => setF({ q: "", brands: [], max: hi, sort: defSort })}>Nullstill filtre</button>
        </details>
      </aside>
      <div>
        <div className="sm mute" style={{ marginBottom: 10 }}>{list.length} av {items.length} produkter</div>
        <div className="grid g4">{list.length ? list.slice(0, shown).map((p) => <ProductCard key={p.id} p={p} catName={cat.name} />) : <div className="empty" style={{ gridColumn: "1/-1" }}>Ingen produkter passer filtrene.</div>}</div>
        {list.length > shown && <div style={{ textAlign: "center", marginTop: 18 }}><button className="btn ghost" onClick={() => setShown(shown + 48)}>Vis flere ({list.length - shown} til)</button></div>}
      </div>
    </div>
  );
}

/* ---------------- Spill ---------------- */
const GENRES = ["Action", "Adventure", "RPG", "FPS", "Strategi", "Simulation", "Racing", "Horror", "Survival", "Indie", "Open world", "Multiplayer", "Battle royale"];
const PLATS = ["PC", "PlayStation", "Xbox", "Nintendo Switch", "Mobil"];
export function GameBrowser({ games }: { games: Game[] }) {
  const sp = useSearchParams();
  const [f, setF] = useState({ q: "", plat: sp.get("plattform") ?? "", genre: sp.get("sjanger") ?? "", mp: false, f2p: false, up: false, sort: "new" });
  const todayIso = new Date().toISOString().slice(0, 10);
  const isUp = (g: Game) => !!g.release && g.release > todayIso;
  const q = f.q.toLowerCase();
  const list = games
    .filter((g) => (!f.plat || g.plat.includes(f.plat)) && (!f.genre || g.genres.includes(f.genre)) && (!f.mp || g.mp) && (!f.f2p || g.f2p) && (f.up ? isUp(g) : !isUp(g)) && (!q || `${g.name} ${g.dev}`.toLowerCase().includes(q)))
    .sort((a, b) => f.up ? (a.release ?? "").localeCompare(b.release ?? "") : (f.sort === "old" ? a.year - b.year : f.sort === "az" ? a.name.localeCompare(b.name, "nb") : f.sort === "lo" ? (a.price ?? 1e9) - (b.price ?? 1e9) : (b.release ?? String(b.year)).localeCompare(a.release ?? String(a.year))));
  return (
    <>
      <div className="panel gfil">
        <label className="field">Søk<input type="search" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} autoComplete="off" /></label>
        <label className="field">Plattform<select value={f.plat} onChange={(e) => setF({ ...f, plat: e.target.value })}><option value="">Alle</option>{PLATS.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="field">Sjanger<select value={f.genre} onChange={(e) => setF({ ...f, genre: e.target.value })}><option value="">Alle</option>{GENRES.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="field">Sorter<select value={f.sort} onChange={(e) => setF({ ...f, sort: e.target.value })}><option value="new">Nyeste</option><option value="old">Eldste</option><option value="az">Navn A–Å</option><option value="lo">Pris lav–høy</option></select></label>
        <div className="gchk">
          <label className="chk"><input type="checkbox" checked={f.mp} onChange={(e) => setF({ ...f, mp: e.target.checked })} /> Flerspiller</label>
          <label className="chk"><input type="checkbox" checked={f.f2p} onChange={(e) => setF({ ...f, f2p: e.target.checked })} /> Gratis å spille</label>
          <label className="chk"><input type="checkbox" checked={f.up} onChange={(e) => setF({ ...f, up: e.target.checked })} /> Kommende</label>
        </div>
      </div>
      <div className="sm mute" style={{ margin: "14px 0 10px" }}>{list.length} spill</div>
      <div className="grid ggrid">{list.length ? list.map((g) => <GameCard key={g.id} g={g} />) : <div className="empty" style={{ gridColumn: "1/-1" }}>Ingen spill passer filtrene.</div>}</div>
    </>
  );
}

/* ---------------- Sammenligning ---------------- */
export function CompareTool({ cats, products, demo }: { cats: Category[]; products: Product[]; demo: boolean }) {
  const { s, update, toast, ready } = useStore();
  const { toggle } = useCompare();
  const sp = useSearchParams();
  const router = useRouter();
  const [diff, setDiff] = useState(false);

  // Lenke som ?p=slug1,slug2 overstyrer lagret valg (delte lenker).
  const param = sp.get("p");
  useEffect(() => {
    if (!ready || !param) return;
    const ps = param.split(",").map((sl) => products.find((p) => p.slug === sl)).filter(Boolean) as Product[];
    if (!ps.length) return;
    const cat = ps[0].cat;
    update((x) => { x.cmp = { cat, ids: ps.filter((p) => p.cat === cat).slice(0, 4).map((p) => p.id) }; return x; });
  }, [ready, param, products, update]);

  const cat = s.cmp.cat ?? "skjermkort";
  const c = cats.find((x) => x.id === cat) ?? cats[0];
  const items = s.cmp.ids.map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[];
  const pool = products.filter((p) => p.cat === c.id);
  const n = items.length;
  const val = items.map((p) => (p.price > 0 && p.idx > 0 ? p.idx / (p.price / 1000) : 0));
  const anyPrice = items.some((p) => p.price > 0), anyIdx = items.some((p) => p.idx > 0);
  const best = (vals: number[], dir: number) => {
    if (n < 2 || vals.every((v) => v === vals[0])) return -1;
    return vals.indexOf(dir === 1 ? Math.max(...vals) : Math.min(...vals));
  };
  const rows: [string, string[], number, boolean][] = [
    ["Pris", items.map((p) => pkr(p.price)), anyPrice && items.every((p) => p.price > 0) ? best(items.map((p) => p.price), -1) : -1, false],
  ];
  if (anyIdx) rows.push(["Noxygamer-indeks", items.map((p) => (p.idx > 0 ? p.idx.toFixed(1) : "–")), best(items.map((p) => p.idx), 1), false]);
  if (anyPrice && anyIdx) rows.push(["Prisverdi", val.map((v) => (v ? v.toFixed(2) + " per 1000 kr" : "–")), best(val, 1), false]);
  for (const [k, l, u, d] of c.specs) {
    const vs = items.map((p) => p.s[k]);
    const same = vs.every((v) => v === vs[0]);
    let b = -1;
    if (d === 1 || d === -1) b = best(vs.map(Number), d);
    else if (d === 2 && !same) b = vs.indexOf(true);
    rows.push([l, vs.map((v) => fmtSpec(v, u, d)), b, same]);
  }
  const win = best(items.map((p) => p.idx), 1);
  const slugs = items.map((p) => p.slug).join(",");
  const setCat = (id: string) => { update((x) => { x.cmp = { cat: id, ids: [] }; return x; }); router.replace("/sammenlign"); };
  const save = () => {
    if (n < 2) return toast("Velg minst to produkter");
    const d = today();
    update((x) => { x.saved = [{ cat: c.id, ids: [...x.cmp.ids], date: `${d.getDate()}. ${MON[d.getMonth()]}` }, ...x.saved].slice(0, 20); return x; });
    toast("Sammenligningen er lagret");
  };
  const popular = [["GeForce RTX 5080", "GeForce RTX 5070 Ti"], ["Radeon RX 9070 XT", "GeForce RTX 5070 Ti"], ["Ryzen 7 9800X3D", "Ryzen 7 7800X3D"], ["PlayStation 5 Pro", "Xbox Series X"], ["Nintendo Switch 2", "Steam Deck OLED"], ["Viper V3 Pro", "Pro X Superlight 2"]]
    .map((a) => a.map((nm) => products.find((p) => p.name === nm))).filter((a) => a.every(Boolean)) as Product[][];

  return (
    <>
      <div className="panel">
        <div className="cpick">
          <label className="field">Kategori<select id="ccat" value={c.id} onChange={(e) => setCat(e.target.value)}>{cats.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
          <div className="field" style={{ flex: 1 }}>Velg produkter ({n}/4)
            <div className="chips">{pool.map((p) => <button key={p.id} className="chip" aria-pressed={s.cmp.ids.includes(p.id)} onClick={() => toggle(p, c.name)}>{s.cmp.ids.includes(p.id) ? "✓ " : ""}{p.name}</button>)}</div>
          </div>
        </div>
      </div>
      {n ? (
        <div className="panel" style={{ marginTop: 16 }}>
          <div className="ph">
            <h2>{c.name}: {n} produkter</h2>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <label className="chk"><input type="checkbox" checked={diff} onChange={(e) => setDiff(e.target.checked)} /> Vis bare forskjeller</label>
              <button className="btn ghost sm2" onClick={save}><Ico n="save" />Lagre</button>
              <ShareButton label="Kopier lenke" path={`/sammenlign?p=${slugs}`} />
            </div>
          </div>
          {n > 1 && win >= 0 && <div className="verdict"><Ico n="trophy" /><div><b>{items[win].name}</b> har høyest Noxygamer-indeks. Mest for pengene: <b>{items[val.indexOf(Math.max(...val))].name}</b>.</div></div>}
          <div className="scroll">
            <table className="ctab">
              <thead>
                <tr><th className="sth" />
                  {items.map((p) => (
                    <th key={p.id}><div className="chd">
                      <button className="ib x2" onClick={() => toggle(p)} aria-label={`Fjern ${p.name}`}>×</button>
                      <Link href={`/produkt/${p.slug}`}><ProductImage image={p.image} type={CATICON[p.cat]} seed={p.id} alt={p.name} /></Link>
                      <b>{p.name}</b><span className="sm mute">{p.brand}</span>
                    </div></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([l, vs, b, same]) => (
                  <tr key={l} className={same ? "same" : ""} hidden={diff && same && n > 1}>
                    <th className="sth">{l}</th>
                    {vs.map((v, i) => <td key={i} className={i === b ? "best" : ""}>{v}{i === b && <> <span className="bt">Best</span></>}</td>)}
                  </tr>
                ))}
                <tr><th className="sth">Fordeler</th>{items.map((p) => <td key={p.id}><ul className="mini pl">{p.pros.map((x) => <li key={x}><Ico n="check" />{x}</li>)}</ul></td>)}</tr>
                <tr><th className="sth">Ulemper</th>{items.map((p) => <td key={p.id}><ul className="mini cl">{p.cons.map((x) => <li key={x}><Ico n="warn" />{x}</li>)}</ul></td>)}</tr>
              </tbody>
            </table>
          </div>
          <p className="sm mute" style={{ margin: "10px 0 0" }}>{demo && <><Demo /> Priser er eksempler. </>}Indeks beregnes fra spesifikasjoner og pris innen kategorien.</p>
        </div>
      ) : <div className="empty" style={{ marginTop: 16 }}>Velg minst to produkter over for å sammenligne.</div>}

      <section className="panel" style={{ marginTop: 16 }}>
        <div className="ph"><h2><Ico n="save" />Lagrede sammenligninger</h2></div>
        {s.saved.length ? (
          <div className="saved">{s.saved.map((x, i) => (
            <div className="sv" key={i}>
              <Link href={`/sammenlign?p=${x.ids.map((id) => products.find((p) => p.id === id)?.slug).filter(Boolean).join(",")}`}><b>{cats.find((k) => k.id === x.cat)?.name}</b>: {x.ids.map((id) => products.find((p) => p.id === id)?.name).filter(Boolean).join(" vs ")}</Link>
              <span className="sm mute">{x.date}</span>
              <button className="ib" style={{ color: "var(--ink)" }} aria-label="Slett" onClick={() => update((y) => { y.saved.splice(i, 1); return y; })}>×</button>
            </div>
          ))}</div>
        ) : <p className="mute sm" style={{ margin: 0 }}>Ingen lagrede sammenligninger ennå.</p>}
      </section>
      <section className="panel" style={{ marginTop: 16 }}>
        <div className="ph"><h2>Populære sammenligninger</h2></div>
        <div className="chips">{popular.map((a) => <Link key={a[0].id} className="chip" href={`/sammenlign?p=${a.map((p) => p.slug).join(",")}`}>{a.map((p) => p.name).join(" vs ")}</Link>)}</div>
      </section>
    </>
  );
}

/* ---------------- Quiz ---------------- */
export function QuizRunner({ q, products, games, catNames }: { q: Quiz; products: Product[]; games: Game[]; catNames: Record<string, string> }) {
  const [i, setI] = useState(-1);
  const [ans, setAns] = useState<number[]>([]);
  const n = q.q.length;
  const answer = (k: number) => { const a = [...ans]; a[i] = k; setAns(a); setI(i + 1); };
  const redo = () => { setI(0); setAns([]); };

  if (i < 0)
    return (
      <div className="qstart"><span className="qi big"><Ico n="quiz" /></span><h1 className="ptitle">{q.title}</h1><p className="mute">{q.desc} {n} spørsmål.</p><button className="btn" onClick={() => setI(0)}>Start testen <Ico n="arrow" /></button></div>
    );
  if (i < n) {
    const [t, opts] = q.kind === "score" ? [q.q[i][0], q.q[i][1].map((o) => [o])] : [q.q[i][0], q.q[i][1]];
    return (
      <>
        <div className="qprog"><div className="sm mute">Spørsmål {i + 1} av {n}</div><div className="pb"><i style={{ width: (i / n) * 100 + "%" }} /></div></div>
        <h2 className="qq">{t}</h2>
        <div className="qopts">{opts.map((o, k) => <button key={k} className="qo" onClick={() => answer(k)}>{o[0] as string}</button>)}</div>
        {i > 0 && <button className="linkb" onClick={() => setI(i - 1)}><Ico n="back" /> Tilbake</button>}
      </>
    );
  }
  if (q.kind === "score") {
    const right = ans.filter((a, k) => a === q.q[k][2]).length;
    const lvl = right >= 7 ? "Ekspert" : right >= 5 ? "Erfaren gamer" : right >= 3 ? "På god vei" : "Nybegynner";
    return (
      <div className="qres">
        <span className="tag">RESULTAT</span><h1 className="ptitle">{right} av {n} riktige</h1><p className="lead">Nivå: <b>{lvl}</b></p>
        <div className="qrev">{q.q.map((x, k) => (
          <div key={k} className={ans[k] === x[2] ? "ok" : "bad"}><Ico n={ans[k] === x[2] ? "check" : "warn"} /><div><b>{x[0]}</b><span className="sm">Riktig svar: {x[1][x[2]]}{ans[k] !== x[2] ? " · Du svarte: " + x[1][ans[k]] : ""}</span></div></div>
        ))}</div>
        <div className="pdact"><button className="btn" onClick={redo}>Ta testen igjen</button><Link className="btn ghost" href="/tester">Flere tester</Link></div>
      </div>
    );
  }
  const sc: Record<string, number> = {}, why: Record<string, string[]> = {};
  ans.forEach((a, k) => { const [label, pts] = q.q[k][1][a]; for (const [key, v] of Object.entries(pts)) { sc[key] = (sc[key] || 0) + v; (why[key] ||= []).push(label); } });
  const keys = Object.keys(q.res).sort((a, b) => (sc[b] || 0) - (sc[a] || 0));
  const top = keys[0];
  const [title, desc, links] = q.res[top];
  const second = keys[1] && sc[keys[1]] ? q.res[keys[1]][0] : null;
  const ps = links.map((x) => products.find((p) => p.id === x || p.name === x)).filter(Boolean) as Product[];
  const gs = links.map((x) => games.find((g) => g.id === x || g.name === x)).filter(Boolean) as Game[];
  const sameCat = ps.length > 1 && ps.every((p) => p.cat === ps[0].cat);
  return (
    <div className="qres">
      <span className="tag">DITT RESULTAT</span><h1 className="ptitle">{title}</h1><p className="lead">{desc}</p>
      <div className="why"><b>Hvorfor?</b> Det passer best med svarene dine: {(why[top] || []).map((w) => `«${w}»`).join(", ") || "samlet vurdering"}.{second && ` Nest best: ${second}.`}</div>
      <div className="grid g4" style={{ marginTop: 16 }}>
        {ps.map((p) => <ProductCard key={p.id} p={p} catName={catNames[p.cat] ?? ""} />)}
        {gs.map((g) => <GameCard key={g.id} g={g} />)}
      </div>
      <div className="pdact" style={{ marginTop: 16 }}>
        {sameCat && <Link className="btn navy" href={`/sammenlign?p=${ps.map((p) => p.slug).join(",")}`}>Sammenlign anbefalingene</Link>}
        <button className="btn ghost" onClick={redo}>Ta testen igjen</button><Link className="btn ghost" href="/tester">Flere tester</Link>
      </div>
    </div>
  );
}

/* ---------------- PC-bygger ---------------- */
type Opt = BuilderPart & { tdp?: number; perf?: number };
export function PcBuilder({ products, extra }: { products: Product[]; extra: BuilderExtra }) {
  const { s, update, toast } = useStore();
  const O: Record<string, [string, Opt[]]> = useMemo(() => ({
    cpu: ["Prosessor", products.filter((p) => p.cat === "prosessorer").map((p) => ({ id: p.id, name: p.name, price: p.price, sock: String(p.s.sock), tdp: Number(p.s.tdp) }))],
    mobo: ["Hovedkort", extra.mobo],
    ram: ["Minne", extra.ram],
    gpu: ["Skjermkort", products.filter((p) => p.cat === "skjermkort").map((p) => ({ id: p.id, name: p.name, price: p.price, tdp: Number(p.s.tdp), perf: Number(p.s.perf) }))],
    ssd: ["Lagring", products.filter((p) => p.cat === "lagring").map((p) => ({ id: p.id, name: p.name, price: p.price }))],
    psu: ["Strømforsyning", extra.psu],
    case: ["Kabinett", extra.case],
  }), [products, extra]);
  const pick = (name: string) => products.find((p) => p.name === name)?.id;
  const preset = (cpu?: string, mobo?: string, ram?: string, gpu?: string, ssd?: string, psu?: string, cs?: string) => ({ cpu, mobo, ram, gpu, ssd, psu, case: cs });
  const PRE: Record<string, [string, Record<string, string | undefined>]> = {
    budsjett: ["Budsjett 1080p", preset(pick("Ryzen 5 9600X"), "b650", "r16", pick("Arc B580"), pick("NV3 1 TB"), "w650", "c1")],
    "1440p": ["1440p allround", preset(pick("Ryzen 5 9600X"), "b650", "r32", pick("Radeon RX 9070 XT"), pick("WD Black SN850X 2 TB"), "w850", "c2")],
    "4k": ["4K entusiast", preset(pick("Ryzen 7 9800X3D"), "x870", "r32", pick("GeForce RTX 5080"), pick("990 Pro 2 TB"), "w1000", "c2")],
  };
  const first = Object.fromEntries(Object.entries(O).map(([k, [, l]]) => [k, l[0]?.id ?? ""]));
  const [B, setB] = useState<Record<string, string>>(() => ({ ...first, ...Object.fromEntries(Object.entries(PRE["1440p"][1]).filter(([, v]) => v)) }) as Record<string, string>);
  const [pre, setPre] = useState("1440p");
  const get = (k: string) => O[k][1].find((x) => x.id === B[k]) ?? O[k][1][0];
  const cpu = get("cpu"), mb = get("mobo"), gpu = get("gpu"), psu = get("psu");
  const tot = Object.keys(O).reduce((a, k) => a + (get(k)?.price ?? 0), 0);
  const draw = (cpu?.tdp ?? 0) + (gpu?.tdp ?? 0) + 80, rec = Math.ceil((draw * 1.3) / 50) * 50;
  const checks: [boolean, string][] = [
    [cpu?.sock === mb?.sock, `Prosessor og hovedkort: ${cpu?.sock}${cpu?.sock === mb?.sock ? " passer" : " passer ikke med " + mb?.sock}`],
    [(psu?.w ?? 0) >= rec, `Strøm: ca. ${draw} W forbruk, anbefalt ${rec} W – du har ${psu?.w} W`],
    [true, "Minne: DDR5 støttes av alle valgte hovedkort"],
  ];
  const perf = gpu?.perf ?? 0;
  const tier = perf >= 65 ? "4K høy" : perf >= 45 ? "1440p høy" : perf >= 30 ? "1080p høy / 1440p medium" : "1080p medium";
  return (
    <>
      <div className="seg" style={{ margin: "10px 0 16px" }}>{Object.entries(PRE).map(([k, [t, v]]) => <button key={k} aria-pressed={pre === k} onClick={() => { setPre(k); setB({ ...B, ...Object.fromEntries(Object.entries(v).filter(([, x]) => x)) } as Record<string, string>); }}>{t}</button>)}</div>
      <div className="pcb">
        <div className="panel" id="bparts">
          {Object.entries(O).map(([k, [l, list]]) => (
            <label className="field bpart" key={k}><span>{l}</span>
              <select id={`b-${k}`} value={B[k]} onChange={(e) => { setPre(""); setB({ ...B, [k]: e.target.value }); }}>
                {list.map((x) => <option key={x.id} value={x.id}>{x.name}{x.sock && k !== "cpu" ? ` (${x.sock})` : ""} – {kr(x.price)}</option>)}
              </select>
            </label>
          ))}
        </div>
        <aside className="panel bsum">
          <h3>Sammendrag</h3>
          <div className="btot"><span className="sm mute">Totalpris <Demo /></span><b>{kr(tot)}</b></div>
          <div className="bchk">{checks.map(([ok, t]) => <div key={t} className={ok ? "ok" : "bad"}><Ico n={ok ? "check" : "warn"} /><span>{t}</span></div>)}</div>
          <div className="btier"><span className="sm mute">Forventet nivå</span><b>{tier}</b></div>
          <div className="pb"><i style={{ width: perf + "%" }} /></div>
          <button className="btn" style={{ width: "100%", marginTop: 14 }} onClick={() => { update((x) => { x.builds = [{ name: `${cpu?.name} + ${gpu?.name}`, tot, b: { ...B } }, ...x.builds].slice(0, 10); return x; }); toast("Bygget er lagret"); }}><Ico n="save" />Lagre bygg</button>
          <Link className="btn ghost" style={{ width: "100%", marginTop: 8 }} href="/produkter/gaming-pc">Se ferdigbygde PC-er</Link>
        </aside>
      </div>
      <section className="panel" style={{ marginTop: 16 }}>
        <div className="ph"><h2><Ico n="save" />Dine lagrede bygg</h2></div>
        {s.builds.length ? s.builds.map((b, i) => (
          <div className="sv" key={i}><span><b>{b.name}</b> – {kr(b.tot)}</span>
            <button className="btn ghost sm2" onClick={() => { setB(b.b); setPre(""); scrollTo({ top: 0, behavior: "smooth" }); }}>Åpne</button>
            <button className="ib" style={{ color: "var(--ink)" }} aria-label="Slett" onClick={() => update((x) => { x.builds.splice(i, 1); return x; })}>×</button>
          </div>
        )) : <p className="mute sm" style={{ margin: 0 }}>Ingen lagrede bygg ennå.</p>}
      </section>
    </>
  );
}

/* ---------------- Tilbud ---------------- */
export function DealsList({ products, groups, catNames }: { products: Product[]; groups: Record<string, string>; catNames: Record<string, string> }) {
  const [g, setG] = useState("Alle");
  const list = products.filter((p) => dealP(p) && (g === "Alle" || groups[p.cat] === g)).sort((a, b) => chg(a) - chg(b));
  return (
    <>
      <div className="seg" style={{ margin: "14px 0" }}>{["Alle", "PC", "Konsoll", "Tilbehør"].map((t) => <button key={t} aria-pressed={g === t} onClick={() => setG(t)}>{t}</button>)}</div>
      <div className="grid g3">
        {list.length ? list.map((p) => (
          <div className="panel dcard" key={p.id}>
            <div className="row"><span className="pchg" style={{ fontSize: 15 }}>{chg(p)} %</span><FavButton t="p" id={p.id} name={p.name} /></div>
            <Link href={`/produkt/${p.slug}`} className="dart"><ProductImage image={p.image} type={CATICON[p.cat]} seed={p.id} alt={p.name} /></Link>
            <div className="sm mute">{p.brand} · {catNames[p.cat]}</div>
            <h3><Link href={`/produkt/${p.slug}`}>{p.name}</Link></h3>
            <div className="row"><span><b className="price">{kr(p.price)}</b> <s className="mute sm">{kr(p.prev ?? p.price)}</s></span></div>
            <div className="row"><CompareButton p={p} catName={catNames[p.cat]} /><AlertButton p={p} small /></div>
          </div>
        )) : <div className="empty" style={{ gridColumn: "1/-1" }}>Ingen tilbud i denne kategorien nå.</div>}
      </div>
    </>
  );
}

/* ---------------- Prisvarsel og butikk ---------------- */
export function AlertButton({ p, small }: { p: Product; small?: boolean }) {
  const { s, update, toast, modal } = useStore();
  const cur = s.alerts[p.id];
  const open = () =>
    modal(
      <AlertForm p={p} cur={cur} onSave={(v) => { update((x) => { x.alerts[p.id] = v; return x; }); modal(null); toast("Prisvarsel lagret"); }} onRemove={() => { update((x) => { delete x.alerts[p.id]; return x; }); modal(null); }} />,
    );
  if (!(p.price > 0)) return null;
  return <button className={"btn navy" + (small ? " sm2" : "")} onClick={open}><Ico n="bell" />{cur && !small ? "Prisvarsel: " + kr(cur) : small ? "Prisvarsel" : "Sett prisvarsel"}</button>;
}
function AlertForm({ p, cur, onSave, onRemove }: { p: Product; cur?: number; onSave: (v: number) => void; onRemove: () => void }) {
  const [v, setV] = useState(cur ?? Math.round((p.price * 0.9) / 10) * 10);
  return (
    <>
      <h3>Prisvarsel for {p.name}</h3>
      <p className="sm mute">Nå: {kr(p.price)}. Varselet vises under bjella når prisen er under målet ditt. Varsler på e-post kommer med konto.</p>
      <form onSubmit={(e) => { e.preventDefault(); if (v > 0) onSave(v); }}>
        <label className="field">Varsle meg når prisen er under (kr)<input type="number" id="alertv" min={1} step={1} value={v} onChange={(e) => setV(+e.target.value)} required /></label>
        <div className="pdact"><button className="btn" type="submit">Lagre varsel</button>{cur && <button className="btn ghost" type="button" onClick={onRemove}>Fjern varsel</button>}</div>
      </form>
    </>
  );
}
export function MerchantButton({ url, primary }: { url: string | null; primary: boolean }) {
  const { modal } = useStore();
  if (url) return <a className={"btn sm2" + (primary ? "" : " ghost")} href={url} target="_blank" rel="sponsored noopener">Til butikk</a>;
  return <button className={"btn sm2" + (primary ? "" : " ghost")} onClick={() => modal(<><h3>Butikklenker kommer</h3><p className="mute">Når butikkenes produktfeeder er koblet til, sender denne knappen deg til produktet hos butikken med oppdatert pris.</p><button className="btn" onClick={() => modal(null)}>Ok</button></>)}>Til butikk</button>;
}

/* ---------------- Favoritter ---------------- */
export function Favorites({ products, games, articles, upcoming, catNames }: { products: Product[]; games: Game[]; articles: { id: string; slug: string; title: string }[]; upcoming: Upcoming[]; catNames: Record<string, string> }) {
  const { s, update, ready } = useStore();
  if (!ready) return <div className="empty">Laster …</div>;
  const fp = s.fav.p.map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[];
  const fg = s.fav.g.map((id) => games.find((g) => g.id === id)).filter(Boolean) as Game[];
  const fa = s.fav.a.map((id) => articles.find((a) => a.id === id)).filter(Boolean) as typeof articles;
  const al = Object.entries(s.alerts);
  const cmpSet = fp.filter((p) => p.cat === fp[0]?.cat).slice(0, 4);
  return (
    <>
      <section className="panel" style={{ marginTop: 16 }}>
        <div className="ph"><h2>Produkter ({fp.length})</h2>{cmpSet.length > 1 && <Link className="more" href={`/sammenlign?p=${cmpSet.map((p) => p.slug).join(",")}`}>Sammenlign <Ico n="arrow" /></Link>}</div>
        {fp.length ? <div className="grid g4">{fp.map((p) => <ProductCard key={p.id} p={p} catName={catNames[p.cat]} />)}</div> : <div className="empty">Trykk på hjertet på et produkt for å lagre det.</div>}
      </section>
      <section className="panel" style={{ marginTop: 16 }}>
        <div className="ph"><h2>Spill ({fg.length})</h2></div>
        {fg.length ? <div className="grid ggrid">{fg.map((g) => <GameCard key={g.id} g={g} />)}</div> : <div className="empty">Ingen lagrede spill.</div>}
      </section>
      <section className="row2" style={{ marginTop: 16 }}>
        <div className="panel"><div className="ph"><h2>Prisvarsler ({al.length})</h2></div>
          {al.length ? al.map(([id, t]) => { const p = products.find((x) => x.id === id); return p ? (
            <div className="sv" key={id}><Link href={`/produkt/${p.slug}`}><b>{p.name}</b></Link><span className="sm">Varsle under {kr(t)} · nå {kr(p.price)}{p.price <= t && <b style={{ color: "var(--grnk)" }}> Under målet!</b>}</span>
              <button className="ib" style={{ color: "var(--ink)" }} aria-label="Slett" onClick={() => update((x) => { delete x.alerts[id]; return x; })}>×</button></div>
          ) : null; }) : <p className="mute sm" style={{ margin: 0 }}>Ingen prisvarsler.</p>}
        </div>
        <div className="panel"><div className="ph"><h2>Artikler ({fa.length})</h2></div>
          {fa.length ? fa.map((a) => <div className="sv" key={a.id}><Link href={`/nyheter/${a.slug}`}><b>{a.title}</b></Link></div>) : <p className="mute sm" style={{ margin: 0 }}>Ingen lagrede artikler.</p>}
        </div>
      </section>
      <section className="panel" style={{ marginTop: 16 }}>
        <div className="ph"><h2>Følger ({s.follow.length})</h2></div>
        {s.follow.length ? <div className="uplist two">{upcoming.filter((u) => s.follow.includes(u.name)).map((u) => <UpRow key={u.name} u={u} />)}</div> : <p className="mute sm" style={{ margin: 0 }}>Du følger ingen kommende spill.</p>}
      </section>
    </>
  );
}

/* ---------------- Vurderinger ---------------- */
const CRIT: [keyof Omit<State["reviews"][string], "pro" | "con">, string][] = [["perf", "Ytelse"], ["build", "Byggekvalitet"], ["value", "Prisverdi"], ["feat", "Funksjoner"], ["ux", "Brukeropplevelse"]];
export function ReviewsTool({ cats, products, games }: { cats: Category[]; products: Product[]; games: Game[] }) {
  const { s, update, toast } = useStore();
  const [sel, setSel] = useState(products[0]?.id ?? "");
  const [r, setR] = useState({ perf: 7, build: 7, value: 7, feat: 7, ux: 7, pro: "", con: "" });
  const rated = Object.keys(s.reviews);
  return (
    <>
      <div className="panel">
        <div className="ph"><h2><Ico n="users" />Skriv din vurdering</h2></div>
        <form className="revf" onSubmit={(e) => { e.preventDefault(); update((x) => { x.reviews[sel] = { ...r, pro: r.pro.trim(), con: r.con.trim() }; return x; }); toast("Vurderingen er lagret"); }}>
          <label className="field">Produkt eller spill
            <select value={sel} onChange={(e) => setSel(e.target.value)} required>
              {cats.map((c) => <optgroup key={c.id} label={c.name}>{products.filter((p) => p.cat === c.id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>)}
              <optgroup label="Spill">{games.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</optgroup>
            </select>
          </label>
          {CRIT.map(([k, l]) => (
            <label className="field rr" key={k}>{l} <span><input type="range" min={1} max={10} value={r[k]} onChange={(e) => setR({ ...r, [k]: +e.target.value })} style={{ accentColor: "var(--red)" }} /><output>{r[k]}</output></span></label>
          ))}
          <label className="field">Fordeler<input type="text" maxLength={200} value={r.pro} onChange={(e) => setR({ ...r, pro: e.target.value })} /></label>
          <label className="field">Ulemper<input type="text" maxLength={200} value={r.con} onChange={(e) => setR({ ...r, con: e.target.value })} /></label>
          <button className="btn" type="submit">Lagre vurdering</button>
          <p className="sm mute" style={{ margin: 0 }}>Lagres i nettleseren din. Publisering for alle krever konto og moderering (kommer).</p>
        </form>
      </div>
      <section className="panel" style={{ marginTop: 16, gridColumn: "1/-1" }}>
        <div className="ph"><h2>Dine vurderinger</h2></div>
        {rated.length ? (
          <div className="grid g3">{rated.map((id) => {
            const x = s.reviews[id], it = products.find((p) => p.id === id) ?? games.find((g) => g.id === id);
            if (!it) return null;
            const avg = (x.perf + x.build + x.value + x.feat + x.ux) / 5;
            const href = "brand" in it ? `/produkt/${it.slug}` : `/spill/${it.slug}`;
            return (
              <div className="rv" key={id}>
                <div className="row"><Link href={href}><b>{it.name}</b></Link><span className="score">{avg.toFixed(1)}</span></div>
                <div className="sm mute">Ytelse {x.perf} · Bygg {x.build} · Prisverdi {x.value} · Funksjoner {x.feat} · Bruk {x.ux}</div>
                {x.pro && <p className="sm">+ {x.pro}</p>}{x.con && <p className="sm">− {x.con}</p>}
                <button className="sm linkb" onClick={() => update((y) => { delete y.reviews[id]; return y; })}>Slett</button>
              </div>
            );
          })}</div>
        ) : <p className="mute sm" style={{ margin: 0 }}>Du har ikke skrevet noen vurderinger ennå.</p>}
      </section>
    </>
  );
}

/* ---------------- Personvern ---------------- */
export function PrivacyActions() {
  const { s, update, toast, modal } = useStore();
  return (
    <div className="pdact">
      <button className="btn ghost" onClick={async () => { try { await navigator.clipboard.writeText(JSON.stringify(s, null, 2)); toast("Dataene dine er kopiert"); } catch { modal(<><h3>Dine data</h3><textarea readOnly style={{ width: "100%", height: 200 }} value={JSON.stringify(s, null, 2)} /></>); } }}>Kopier mine data</button>
      <button className="btn" onClick={() => modal(<><h3>Slette alle lokale data?</h3><p className="mute">Favoritter, sammenligninger, stemmer, prisvarsler, vurderinger og bygg i denne nettleseren slettes. Det kan ikke angres.</p><div className="pdact"><button className="btn" onClick={() => { update(() => ({ ...structuredClone(DEF), cookie: true })); modal(null); toast("Alle lokale data er slettet"); }}>Slett alt</button><button className="btn ghost" onClick={() => modal(null)}>Avbryt</button></div></>)}>Slett alle mine data</button>
    </div>
  );
}

export { Art };
