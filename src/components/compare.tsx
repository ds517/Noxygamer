"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CATICON } from "@/lib/art";
import { MON, pkr, today } from "@/lib/calc";
import type { Category, Product } from "@/lib/types";
import { ShareButton, useCompare } from "@/components/cards";
import { useStore } from "@/components/store";
import { Art, Demo, Ico } from "@/components/svg";

/** Nøkkeltall per kategori (fra Icecat-dataene våre): nøkkel, etikett, enhet, retning (1 = høyere er bedre, -1 = lavere, 2 = ja er bedre, 0 = ingen). */
const KEY: Record<string, [string, string, string, number][]> = {
  skjermkort: [["vram", "Grafikkminne", "GB", 1]],
  prosessorer: [["cores", "Kjerner", "", 1], ["boost", "Maks klokkefrekvens", "GHz", 1], ["tdp", "Strømforbruk", "W", -1], ["sock", "Sokkel", "", 0]],
  skjermer: [["size", "Størrelse", "\"", 0], ["res", "Oppløsning", "", 0], ["hz", "Oppdateringsfrekvens", "Hz", 1], ["panel", "Paneltype", "", 0]],
  mus: [["weight", "Vekt", "g", -1], ["dpi", "Maks DPI", "", 1], ["poll", "Pollingrate", "Hz", 1], ["wl", "Trådløs", "", 2]],
  headset: [["weight", "Vekt", "g", -1], ["wl", "Trådløs", "", 2], ["plat", "Plattformer", "", 0]],
  tastatur: [["wl", "Trådløs", "", 2], ["poll", "Pollingrate", "Hz", 1]],
  "gaming-laptop": [["gpu", "Skjermkort", "", 0], ["screen", "Skjerm", "", 0], ["hz", "Oppdateringsfrekvens", "Hz", 1], ["ram", "Minne", "GB", 1], ["weight", "Vekt", "kg", -1]],
  "gaming-pc": [["gpu", "Skjermkort", "", 0], ["cpu", "Prosessor", "", 0], ["ram", "Minne", "GB", 1], ["ssd", "Lagring", "TB", 1]],
  lagring: [["cap", "Kapasitet", "TB", 1], ["read", "Lesehastighet", "MB/s", 1], ["gen", "Grensesnitt", "", 0]],
  kontrollere: [["plat", "Plattformer", "", 0], ["wl", "Trådløs", "", 2]],
};

/** Retning for rader i fulle datablad, ut fra navnet på egenskapen. */
const LOWER = /vekt|weight|strømforbruk|power consumption|\btdp\b|støy|noise|responstid|response time|latens|latency|tykkelse|thickness/i;
const HIGHER = /kapasitet|capacity|minne|memory|hastighet|speed|frekvens|frequency|oppdatering|refresh|lysstyrke|brightness|\bdpi\b|\bcpi\b|batteri|battery|kjerner|cores|tråder|threads|cache|kontrast|contrast|båndbredde|bandwidth|polling|akselerasjon|acceleration|garanti|warranty/i;

type Sheet = [string, [string, string][]][];
const num = (v: string) => {
  const m = String(v).replace(/\s/g, "").replace(",", ".").match(/^(\d+(?:\.\d+)?)([a-zA-Z/%"]*)/);
  return m ? { n: +m[1], u: m[2] } : null;
};
function bestIndex(vals: (string | undefined)[], dir: number) {
  if (vals.length < 2 || dir === 0) return -1;
  if (dir === 2) { const yes = vals.map((v) => v === "Ja"); return yes.filter(Boolean).length === 1 ? yes.indexOf(true) : -1; }
  const ns = vals.map((v) => (v == null ? null : num(v)));
  if (ns.some((x) => !x) || new Set(ns.map((x) => x!.u.toLowerCase())).size > 1) return -1;
  const arr = ns.map((x) => x!.n);
  if (arr.every((x) => x === arr[0])) return -1;
  const target = dir === 1 ? Math.max(...arr) : Math.min(...arr);
  return arr.filter((x) => x === target).length === 1 ? arr.indexOf(target) : -1;
}
const fmt = (v: unknown, unit: string) => (v === undefined || v === null || v === "" ? "–" : v === true ? "Ja" : v === false ? "Nei" : `${v}${unit ? (unit === "\"" ? unit : " " + unit) : ""}`);

function Thumb({ p, size = 120 }: { p: Product; size?: number }) {
  return (
    <span className="cthumb" style={{ width: size, height: size }}>
      {p.image ? <img src={p.image} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <Art type={CATICON[p.cat] ?? "gpu"} seed={p.id} />}
    </span>
  );
}
const SearchIco = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>;

export function CompareTool({ cats, products, demo }: { cats: Category[]; products: Product[]; demo: boolean }) {
  const { s, update, toast, ready } = useStore();
  const { toggle } = useCompare();
  const sp = useSearchParams();
  const router = useRouter();
  const [diff, setDiff] = useState(false);
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState<string | null>(null);
  const [model, setModel] = useState<string | null>(null);
  const [show, setShow] = useState(24);
  const [picking, setPicking] = useState(false);
  const [sheets, setSheets] = useState<Record<string, Sheet>>({});
  const [open, setOpen] = useState<Record<string, boolean>>({});

  // Lenke som ?p=slug1,slug2 overstyrer lagret valg (delte lenker).
  const param = sp.get("p");
  useEffect(() => {
    if (!ready || !param) return;
    const ps = param.split(",").map((sl) => products.find((p) => p.slug === sl)).filter(Boolean) as Product[];
    if (!ps.length) return;
    const cat = ps[0].cat;
    update((x) => { x.cmp = { cat, ids: ps.filter((p) => p.cat === cat).slice(0, 4).map((p) => p.id) }; return x; });
  }, [ready, param, products, update]);

  const usable = useMemo(() => cats.filter((c) => products.some((p) => p.cat === c.id)), [cats, products]);
  const cat = s.cmp.cat ?? usable[0]?.id ?? "skjermkort";
  const c = usable.find((x) => x.id === cat) ?? usable[0];
  const items = s.cmp.ids.map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[];
  const n = items.length;
  const pool = useMemo(() => products.filter((p) => p.cat === c?.id).sort((a, b) => (b.hot ?? 0) - (a.hot ?? 0) || Number(!!b.image) - Number(!!a.image)), [products, c]);

  // Filtre: merker og modeller (første ledd i nøkkelinfo, f.eks. «GeForce RTX 5070 Ti»).
  const brands = useMemo(() => [...new Set(pool.map((p) => p.brand))].sort(), [pool]);
  const models = useMemo(() => {
    const cnt = new Map<string, number>();
    for (const p of pool) { const m = p.sub?.split(" · ")[0]; if (m && m.length < 30) cnt.set(m, (cnt.get(m) ?? 0) + 1); }
    const list = [...cnt].filter(([, k]) => k > 1).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([m]) => m);
    return list.length > 1 ? list : [];
  }, [pool]);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = pool.filter((p) => (!brand || p.brand === brand) && (!model || p.sub?.startsWith(model)) && words.every((w) => `${p.brand} ${p.name} ${p.sub ?? ""}`.toLowerCase().includes(w)));

  // Fulle datablad for valgte produkter.
  const idKey = items.map((p) => p.id).join(",");
  useEffect(() => {
    const need = idKey.split(",").filter((id) => id && !(id in sheets));
    if (!need.length || demo) return;
    fetch(`/api/spesifikasjoner?ids=${need.join(",")}`).then((r) => r.json()).then((d) => setSheets((x) => ({ ...x, ...Object.fromEntries(need.map((id) => [id, d[id] ?? []])) }))).catch(() => {});
  }, [idKey, demo, sheets]);

  if (!c) return <div className="empty">Ingen produkter å sammenligne ennå.</div>;

  // Nøkkeltall.
  const keyDefs = KEY[c.id] ?? c.specs.map(([k, l, u, d]) => [k, l, u, d] as [string, string, string, number]);
  const keyRows = keyDefs
    .map(([k, l, u, d]) => {
      const raw = items.map((p) => p.s[k]);
      const vs = raw.map((v) => fmt(v, u));
      return { l, vs, b: bestIndex(raw.map((v) => (v === true ? "Ja" : v === false ? "Nei" : v == null ? undefined : String(v))), d), same: vs.every((v) => v === vs[0]) };
    })
    .filter((r) => r.vs.some((v) => v !== "–"));
  const anyPrice = items.some((p) => p.price > 0);

  // Alle egenskaper fra databladene, gruppert.
  const groups: { name: string; rows: { l: string; vs: string[]; b: number; same: boolean }[] }[] = [];
  if (n) {
    const order: string[] = [];
    const map = new Map<string, Map<string, string[]>>();
    items.forEach((p, i) => {
      for (const [g, rows] of sheets[p.id] ?? []) {
        if (!map.has(g)) { map.set(g, new Map()); order.push(g); }
        const gm = map.get(g)!;
        for (const [k, v] of rows) { if (!gm.has(k)) gm.set(k, Array(n).fill("–")); gm.get(k)![i] = v; }
      }
    });
    for (const g of order) {
      const rows = [...map.get(g)!].map(([l, vs]) => ({ l, vs, same: vs.every((v) => v === vs[0]), b: bestIndex(vs.map((v) => (v === "–" ? undefined : v)), LOWER.test(l) ? -1 : HIGHER.test(l) ? 1 : vs.every((v) => v === "Ja" || v === "Nei" || v === "–") ? 2 : 0) }));
      groups.push({ name: g, rows });
    }
  }
  const wins = items.map((_, i) => keyRows.filter((r) => r.b === i).length + groups.reduce((a, g) => a + g.rows.filter((r) => r.b === i).length, 0));
  const leader = n > 1 && Math.max(...wins) > 0 && wins.filter((w) => w === Math.max(...wins)).length === 1 ? wins.indexOf(Math.max(...wins)) : -1;
  const diffCount = keyRows.filter((r) => !r.same).length + groups.reduce((a, g) => a + g.rows.filter((r) => !r.same).length, 0);

  const slugs = items.map((p) => p.slug).join(",");
  const setCat = (id: string) => { update((x) => { x.cmp = { cat: id, ids: [] }; return x; }); setBrand(null); setModel(null); setQ(""); setShow(24); setPicking(true); router.replace("/sammenlign"); };
  const save = () => {
    if (n < 2) return toast("Velg minst to produkter");
    const d = today();
    update((x) => { x.saved = [{ cat: c.id, ids: [...x.cmp.ids], date: `${d.getDate()}. ${MON[d.getMonth()]}` }, ...x.saved].slice(0, 20); return x; });
    toast("Sammenligningen er lagret");
  };
  const add = (p: Product) => { toggle(p, c.name); if (!s.cmp.ids.includes(p.id) && n + 1 >= 2) setPicking(false); };

  // Populære sammenligninger: to modeller som ofte vurderes mot hverandre, med ekte bilder.
  const pick = (catId: string, re: RegExp) => products.filter((p) => p.cat === catId && p.image && re.test(`${p.name} ${p.sub ?? ""}`) && !/bundle|\+/i.test(p.name)).sort((a, b) => (b.hot ?? 0) - (a.hot ?? 0))[0];
  const popular = ([
    ["skjermkort", /rtx 5080\b/i, /rtx 5070 ?ti\b/i], ["skjermkort", /rx 9070 ?xt/i, /rtx 5070 ?ti\b/i], ["skjermkort", /rtx 5070\b(?! ?ti)/i, /rx 9070\b(?! ?xt)/i],
    ["prosessorer", /9800x3d/i, /7800x3d/i], ["konsoller", /playstation 5 pro|ps5 pro/i, /switch 2/i], ["skjermer", /oled/i, /ips/i],
  ] as [string, RegExp, RegExp][]).map(([k, a, b]) => [pick(k, a), pick(k, b)]).filter((x) => x[0] && x[1] && x[0].id !== x[1].id) as Product[][];

  const showPicker = picking || n < 2;
  return (
    <>
      <nav className="ccats" aria-label="Velg kategori">
        {usable.map((x) => (
          <button key={x.id} className="ccat" aria-pressed={x.id === c.id} onClick={() => x.id !== c.id && setCat(x.id)}>
            <Ico n={x.icon} /><span>{x.name}</span>
          </button>
        ))}
      </nav>

      <section className="cslots" aria-label="Valgte produkter">
        {[0, 1, 2, 3].map((i) => {
          const p = items[i];
          if (!p) return (
            <button key={i} className="cslot empty" onClick={() => setPicking(true)} disabled={i > n}>
              <span className="plus">+</span><b>{i < 2 ? `Velg produkt ${i + 1}` : "Legg til flere"}</b><span className="sm mute">{c.name}</span>
            </button>
          );
          return (
            <div key={p.id} className={`cslot${i === leader ? " lead" : ""}`}>
              <button className="cx" onClick={() => toggle(p)} aria-label={`Fjern ${p.name}`}>×</button>
              {i === leader && <span className="ctag"><Ico n="trophy" />Flest fordeler</span>}
              <Link href={`/produkt/${p.slug}`} className="cimg"><Thumb p={p} size={130} /></Link>
              <span className="sm mute">{p.brand}</span>
              <Link href={`/produkt/${p.slug}`} className="cname">{p.name}</Link>
              {p.sub && <span className="sm mute">{p.sub}</span>}
              <span className={p.price > 0 ? "cprice" : "cprice soon"}>{pkr(p.price)}</span>
            </div>
          );
        })}
      </section>

      {showPicker && (
        <section className="panel cpanel">
          <div className="ph"><h2>{n ? "Legg til produkt" : `Velg ${c.name.toLowerCase()} å sammenligne`}</h2>{n >= 2 && <button className="linkb" onClick={() => setPicking(false)}>Lukk</button>}</div>
          <label className="csearch"><SearchIco /><input type="search" placeholder={`Søk blant ${pool.length} ${c.name.toLowerCase()} …`} value={q} onChange={(e) => { setQ(e.target.value); setShow(24); }} /></label>
          {models.length > 0 && <div className="cfilt"><span className="sm mute">Modell</span><div className="chips">{models.map((m) => <button key={m} className="chip" aria-pressed={model === m} onClick={() => { setModel(model === m ? null : m); setShow(24); }}>{m}</button>)}</div></div>}
          {brands.length > 1 && <div className="cfilt"><span className="sm mute">Merke</span><div className="chips">{brands.map((b) => <button key={b} className="chip" aria-pressed={brand === b} onClick={() => { setBrand(brand === b ? null : b); setShow(24); }}>{b}</button>)}</div></div>}
          <div className="sm mute" style={{ margin: "10px 0 8px" }}>{hits.length} treff{!q && !brand && !model ? " · mest populære først" : ""}</div>
          <div className="cres">
            {hits.slice(0, show).map((p) => {
              const on = s.cmp.ids.includes(p.id);
              return (
                <button key={p.id} className={`citem${on ? " on" : ""}`} onClick={() => add(p)} aria-pressed={on}>
                  <Thumb p={p} size={64} />
                  <span className="cit"><span className="sm mute">{p.brand}</span><b>{p.name}</b>{p.sub && <span className="sm mute">{p.sub}</span>}</span>
                  <span className="cadd">{on ? <Ico n="check" /> : "+"}</span>
                </button>
              );
            })}
          </div>
          {hits.length > show && <div style={{ textAlign: "center", marginTop: 12 }}><button className="btn ghost" onClick={() => setShow(show + 48)}>Vis flere ({hits.length - show})</button></div>}
          {!hits.length && <div className="empty">Ingen treff. Prøv et annet søkeord eller fjern filtrene.</div>}
        </section>
      )}

      {n >= 2 && (
        <section className="panel ccmp">
          <div className="ph ctools">
            <h2>{n} {c.name.toLowerCase()} side om side</h2>
            <div className="cbtns">
              <label className="switch"><input type="checkbox" checked={diff} onChange={(e) => setDiff(e.target.checked)} /><span />Bare forskjeller{diffCount ? ` (${diffCount})` : ""}</label>
              <button className="btn ghost sm2" onClick={save}><Ico n="save" />Lagre</button>
              <ShareButton label="Del" path={`/sammenlign?p=${slugs}`} />
            </div>
          </div>
          <div className="scroll cwrap">
            <table className="ctab2" style={{ ["--n" as string]: n }}>
              <thead>
                <tr><th className="sth" />{items.map((p, i) => <th key={p.id}><div className="chd2"><Thumb p={p} size={56} /><span><b>{p.name}</b>{i === leader && <span className="bt">Flest fordeler</span>}</span></div></th>)}</tr>
              </thead>
              <tbody>
                <tr className="gh"><th colSpan={n + 1}>Nøkkeltall</th></tr>
                <tr className={anyPrice ? "" : "same"} hidden={diff && !anyPrice}><th className="sth">Pris</th>{items.map((p) => <td key={p.id} className={p.price > 0 ? "" : "mute"}>{pkr(p.price)}</td>)}</tr>
                {keyRows.map((r) => (
                  <tr key={r.l} className={r.same ? "same" : ""} hidden={diff && r.same}>
                    <th className="sth">{r.l}</th>
                    {r.vs.map((v, i) => <td key={i} className={i === r.b ? "best" : ""}>{v}{i === r.b && <span className="bt">Best</span>}</td>)}
                  </tr>
                ))}
                {groups.map((g, gi) => {
                  const rows = g.rows.filter((r) => !(diff && r.same));
                  if (!rows.length) return null;
                  const isOpen = open[g.name] ?? (diff || gi < 3);
                  return [
                    <tr key={g.name} className="gh"><th colSpan={n + 1}><button className="gtog" onClick={() => setOpen({ ...open, [g.name]: !isOpen })} aria-expanded={isOpen}>{g.name}<span className="sm mute">{rows.length} egenskaper</span><span className="chev">{isOpen ? "−" : "+"}</span></button></th></tr>,
                    ...(isOpen ? rows.map((r) => (
                      <tr key={g.name + r.l} className={r.same ? "same" : ""}>
                        <th className="sth">{r.l}</th>
                        {r.vs.map((v, i) => <td key={i} className={i === r.b ? "best" : ""}>{v}{i === r.b && <span className="bt">Best</span>}</td>)}
                      </tr>
                    )) : []),
                  ];
                })}
                {!demo && items.some((p) => !(p.id in sheets)) && <tr><td colSpan={n + 1} className="mute">Henter alle spesifikasjoner …</td></tr>}
              </tbody>
            </table>
          </div>
          <p className="sm mute" style={{ margin: "12px 0 0" }}>{demo && <><Demo /> Eksempeldata. </>}«Best» markeres bare der en verdi er entydig bedre (f.eks. lavere vekt eller høyere oppdateringsfrekvens). Spesifikasjoner fra produsentene via Open Icecat.</p>
        </section>
      )}

      {popular.length > 0 && (
        <section className="panel" style={{ marginTop: 16 }}>
          <div className="ph"><h2><Ico n="flame" />Populære sammenligninger</h2></div>
          <div className="cpop">
            {popular.map(([a, b]) => (
              <Link key={a.id + b.id} className="cpc" href={`/sammenlign?p=${a.slug},${b.slug}`}>
                <span className="cpi"><Thumb p={a} size={84} /><i>VS</i><Thumb p={b} size={84} /></span>
                <b>{a.sub?.split(" · ")[0] || a.name}</b><span className="sm mute">mot {b.sub?.split(" · ")[0] || b.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {s.saved.length > 0 && (
        <section className="panel" style={{ marginTop: 16 }}>
          <div className="ph"><h2><Ico n="save" />Lagrede sammenligninger</h2></div>
          <div className="saved">{s.saved.map((x, i) => (
            <div className="sv" key={i}>
              <Link href={`/sammenlign?p=${x.ids.map((id) => products.find((p) => p.id === id)?.slug).filter(Boolean).join(",")}`}><b>{cats.find((k) => k.id === x.cat)?.name}</b>: {x.ids.map((id) => products.find((p) => p.id === id)?.name).filter(Boolean).join(" vs ")}</Link>
              <span className="sm mute">{x.date}</span>
              <button className="ib" style={{ color: "var(--ink)" }} aria-label="Slett" onClick={() => update((y) => { y.saved.splice(i, 1); return y; })}>×</button>
            </div>
          ))}</div>
        </section>
      )}
    </>
  );
}
