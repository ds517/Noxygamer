"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { art, CATICON, I } from "@/lib/art";
import { daysUntil, fdate, kr, pkr } from "@/lib/calc";
import { useStore } from "@/components/store";
import { Ico } from "@/components/svg";

export type SearchIndex = {
  cats: { id: string; name: string }[];
  products: { id: string; slug: string; name: string; brand: string; cat: string; catName: string; price: number; image?: string | null }[];
  games: { slug: string; name: string; year: number; genres: string[]; dev: string }[];
  articles: { slug: string; title: string; cat: string }[];
  quizzes: { id: string; title: string }[];
  upcoming: { name: string; date: string }[];
};

const NAV: [string, string, ("prod" | "spill")?][] = [
  ["/", "Hjem"], ["/produkter", "Produkter", "prod"], ["/spill", "Spill", "spill"], ["/sammenlign", "Sammenlign"], ["/nyheter", "Nyheter"],
  ["/anmeldelser", "Anmeldelser"], ["/tester", "Tester & guider"], ["/community", "Community"], ["/tilbud", "Tilbud"],
];
const SECT: [string, string][] = [["/produkt", "/produkter"], ["/kalender", "/spill"], ["/pc-bygger", "/tester"]];
const PAGES: [string, string, string][] = [["Sammenlign produkter", "/sammenlign", "scale"], ["PC-bygger", "/pc-bygger", "wrench"], ["Utgivelseskalender", "/kalender", "cal"], ["Tilbud", "/tilbud", "tag"], ["Avstemninger", "/community", "chart"], ["Favoritter", "/favoritter", "heart"]];

function section(path: string) {
  for (const [a, b] of SECT) if (path.startsWith(a) && !path.startsWith("/produkter")) return b;
  const hit = NAV.filter(([h]) => h !== "/" && path.startsWith(h)).sort((a, b) => b[0].length - a[0].length)[0];
  return hit ? hit[0] : path === "/" ? "/" : "";
}

type Hit = { href: string; thumb: string; title: string; sub: string };

function useSearch(idx: SearchIndex, q: string) {
  return useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return null;
    const sc = (x: string) => {
      x = x.toLowerCase();
      return x.startsWith(t) ? 3 : x.split(/\s+/).some((w) => w.startsWith(t)) ? 2 : x.includes(t) ? 1 : 0;
    };
    function grp<T>(arr: T[], f: (x: T) => number, map: (x: T) => Hit) {
      return arr.map((x) => [x, f(x)] as const).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 5).map((x) => map(x[0]));
    }
    return [
      ["Kategorier", grp(idx.cats, (c) => sc(c.name), (c) => ({ href: `/produkter/${c.id}`, thumb: I[CATICON[c.id]], title: c.name, sub: "Kategori" }))],
      ["Produkter", grp(idx.products, (p) => Math.max(sc(p.name), sc(p.brand) * 0.8, sc(p.catName) * 0.6), (p) => ({ href: `/produkt/${p.slug}`, thumb: p.image ? `<img src="${p.image.replace(/"/g, "")}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:contain;background:#fff">` : art(CATICON[p.cat], p.id), title: p.name, sub: `${p.brand} · ${pkr(p.price)}` }))],
      ["Spill", grp(idx.games, (g) => Math.max(sc(g.name), sc(g.dev) * 0.7, g.genres.some((x) => sc(x)) ? 0.6 : 0), (g) => ({ href: `/spill/${g.slug}`, thumb: I.pad, title: g.name, sub: `${g.year} · ${g.genres.slice(0, 2).join(", ")}` }))],
      ["Artikler og guider", grp(idx.articles, (a) => Math.max(sc(a.title), sc(a.cat) * 0.5), (a) => ({ href: `/nyheter/${a.slug}`, thumb: I.news, title: a.title, sub: a.cat }))],
      ["Tester", grp(idx.quizzes, (x) => sc(x.title), (x) => ({ href: `/tester/${x.id}`, thumb: I.quiz, title: x.title, sub: "Test" }))],
      ["Sider", grp(PAGES, (x) => sc(x[0]), (x) => ({ href: x[1], thumb: I[x[2]], title: x[0], sub: "Verktøy" }))],
    ].filter(([, h]) => (h as Hit[]).length) as [string, Hit[]][];
  }, [idx, q]);
}

export function Header({ idx: base, ga }: { idx: SearchIndex; ga: string }) {
  const path = usePathname();
  const router = useRouter();
  const { s, update, modal } = useStore();
  // Produkter og spill hentes først når søk, varsler eller sammenligning trenger dem.
  const [full, setFull] = useState<Pick<SearchIndex, "products" | "games"> | null>(null);
  const loading = useRef(false);
  const loadIndex = () => {
    if (full || loading.current) return;
    loading.current = true;
    fetch("/api/sok").then((r) => r.json()).then(setFull).catch(() => { loading.current = false; });
  };
  const idx = useMemo(() => (full ? { ...base, ...full } : base), [base, full]);
  const needIdx = s.cmp.ids.length > 0 || Object.keys(s.alerts).length > 0;
  useEffect(() => { if (needIdx) loadIndex(); });
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [hi, setHi] = useState(-1);
  const mq = useRef<HTMLInputElement>(null);
  const res = useSearch(idx, q);
  const flat = res ? res.flatMap(([, h]) => h) : [];
  const cur = section(path);

  // Lukk menyer når siden byttes.
  const [lastPath, setLastPath] = useState(path);
  if (lastPath !== path) {
    setLastPath(path);
    setOpen(false);
    setDrawer(false);
    setQ("");
  }

  useEffect(() => {
    const f = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("#sp,.hsearch,#srchbtn")) setOpen(false);
    };
    document.addEventListener("click", f);
    return () => document.removeEventListener("click", f);
  }, []);

  const addRecent = (t: string) => {
    t = t.trim();
    if (t) update((x) => { x.recent = [t, ...x.recent.filter((y) => y !== t)].slice(0, 6); return x; });
  };
  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setHi((h) => (e.key === "ArrowDown" ? Math.min(flat.length - 1, h + 1) : Math.max(0, h - 1)));
    } else if (e.key === "Enter") {
      const h = flat[hi] ?? flat[0];
      if (h) { addRecent(q); router.push(h.href); (e.target as HTMLInputElement).blur(); }
    } else if (e.key === "Escape") setOpen(false);
  };
  const favN = s.fav.p.length + s.fav.g.length + s.fav.a.length;
  const bellN = Object.keys(s.alerts).length + s.follow.length;

  const bell = () => {
    const al = Object.entries(s.alerts).map(([id, t]) => [idx.products.find((p) => p.id === id), t] as const).filter((x) => x[0]);
    const fo = idx.upcoming.filter((u) => s.follow.includes(u.name));
    modal(
      <>
        <h3>Varsler</h3>
        {!al.length && !fo.length && <p className="mute">Ingen varsler ennå. Sett prisvarsel på et produkt eller følg et kommende spill.</p>}
        {al.map(([p, t]) => (
          <div className="sv" key={p!.id}>
            <Link href={`/produkt/${p!.slug}`} onClick={() => modal(null)}><b>{p!.name}</b></Link>
            <span className="sm">{p!.price <= t ? <b style={{ color: "var(--grnk)" }}>Under målet ditt ({kr(t)})</b> : `Venter på under ${kr(t)} · nå ${kr(p!.price)}`}</span>
          </div>
        ))}
        {fo.map((u) => (
          <div className="sv" key={u.name}><b>{u.name}</b><span className="sm">{daysUntil(u.date) > 0 ? `Lanseres om ${daysUntil(u.date)} dager` : "Ute nå"} · {fdate(u.date)}</span></div>
        ))}
        <p className="sm mute">Varsler på e-post kommer med konto.</p>
      </>,
    );
  };
  const acct = () =>
    modal(
      <>
        <h3>Konto</h3>
        <p className="mute">Brukerkontoer kommer snart. Da kan du synkronisere favoritter, sammenligninger, prisvarsler og vurderinger mellom enheter og få varsler på e-post.</p>
        <p className="sm">Alt du lagrer nå ligger i denne nettleseren. Du trenger ikke konto for å søke og sammenligne.</p>
        <div className="pdact">
          <Link className="btn" href="/favoritter" onClick={() => modal(null)}>Mine favoritter</Link>
          <Link className="btn ghost" href="/personvern" onClick={() => modal(null)}>Personvern og data</Link>
        </div>
      </>,
    );

  const ddp = (
    <div className="dd">
      {idx.cats.map((c) => <Link key={c.id} href={`/produkter/${c.id}`}><Ico n={CATICON[c.id]} />{c.name}</Link>)}
      <Link href="/produkter"><Ico n="dots" />Alle kategorier</Link>
    </div>
  );
  const dds = (
    <div className="dd">
      <Link href="/spill"><Ico n="pad" />Alle spill</Link>
      <Link href="/kalender"><Ico n="cal" />Utgivelseskalender</Link>
      {["RPG", "FPS", "Racing", "Indie", "Simulation"].map((g) => <Link key={g} href={`/spill?sjanger=${g}`}><Ico n="tag" />{g}</Link>)}
      <Link href="/tester/spill"><Ico n="quiz" />Finn ditt neste spill</Link>
    </div>
  );

  return (
    <>
      <a className="skip" href="#app">Hopp til innhold</a>
      <header className="top">
        <div className="wrap hbar">
          <button className="ib burger" onClick={() => setDrawer(true)} aria-label="Meny"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
          <Link className="logo" href="/">
            <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2l16 9v18l-16 9-16-9V11z" fill="#e3122d" /><path d="M13 27V13l14 14V13" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" /></svg>
            <span>Noxy<b>gamer</b></span>
          </Link>
          <nav className="mainnav" aria-label="Hovedmeny">
            {NAV.map(([h, t, dd]) =>
              dd ? (
                <div key={h}>
                  <Link className={"nl" + (cur === h ? " on" : "")} href={h}>{t} <span style={{ width: 16, display: "inline-flex" }}><Ico n="down" /></span></Link>
                  {dd === "prod" ? ddp : dds}
                </div>
              ) : (
                <Link key={h} className={"nl" + (cur === h ? " on" : "")} href={h}>{t}</Link>
              ),
            )}
          </nav>
          <div className="hsearch">
            <input type="search" placeholder="Søk etter spill, produkter eller guider …" aria-label="Søk" autoComplete="off" value={q}
              onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(-1); loadIndex(); }} onFocus={() => { setOpen(true); loadIndex(); }} onKeyDown={onKey} />
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          </div>
          <div className="hicons">
            <button className="ib srch" id="srchbtn" aria-label="Søk" onClick={() => { setOpen(true); setTimeout(() => mq.current?.focus(), 30); }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
            </button>
            <button className="ib" onClick={bell} aria-label="Varsler"><Ico n="bell" />{bellN > 0 && <span className="dot">{bellN}</span>}</button>
            <Link className="ib" href="/favoritter" aria-label="Favoritter"><Ico n="heart" />{favN > 0 && <span className="dot">{favN}</span>}</Link>
            <button className="ib" onClick={acct} aria-label="Konto"><Ico n="users" /></button>
          </div>
        </div>
      </header>

      <div id="drawer" className={drawer ? "open" : ""}>
        <div className="sh" onClick={() => setDrawer(false)} />
        <nav aria-label="Mobilmeny">
          {NAV.map(([h, t]) => (
            <div key={h} style={{ display: "contents" }}>
              <Link href={h}>{t}</Link>
              {h === "/produkter" && idx.cats.map((c) => <Link key={c.id} className="sub" href={`/produkter/${c.id}`}>{c.name}</Link>)}
              {h === "/spill" && <Link className="sub" href="/kalender">Utgivelseskalender</Link>}
            </div>
          ))}
          <Link href="/pc-bygger">PC-bygger</Link>
          <Link href="/favoritter">Favoritter</Link>
        </nav>
      </div>

      <div id="sp" className={open ? "open" : ""} role="dialog" aria-label="Søk">
        <div className="box">
          <input ref={mq} className="mq" type="search" placeholder="Søk i Noxygamer …" aria-label="Søk" value={q} onFocus={loadIndex} onChange={(e) => { setQ(e.target.value); setHi(-1); loadIndex(); }} onKeyDown={onKey} />
          {res ? (
            res.length ? (
              res.map(([title, hits]) => (
                <div key={title}>
                  <h5>{title}</h5>
                  {hits.map((h) => (
                    <Link key={h.href} href={h.href} className={"sr" + (flat[hi] === h ? " hi" : "")} onClick={() => addRecent(q)}>
                      <span className="th" dangerouslySetInnerHTML={{ __html: h.thumb }} />
                      <span><b>{h.title}</b><br /><span className="sm mute">{h.sub}</span></span>
                    </Link>
                  ))}
                </div>
              ))
            ) : (
              <p className="mute" style={{ padding: 10 }}>Ingen treff for «{q}».</p>
            )
          ) : (
            <>
              {s.recent.length > 0 && (
                <>
                  <h5>Nylige søk</h5>
                  <div className="chips">
                    {s.recent.map((r) => <button key={r} onClick={() => setQ(r)}>{r}</button>)}
                    <button style={{ borderStyle: "dashed" }} onClick={() => update((x) => { x.recent = []; return x; })}>Tøm</button>
                  </div>
                </>
              )}
              <h5>Populære søk</h5>
              <div className="chips">{["RTX 5070 Ti", "OLED", "PlayStation", "trådløs mus", "Elden Ring", "headset"].map((r) => <button key={r} onClick={() => setQ(r)}>{r}</button>)}</div>
              <h5>Kategorier</h5>
              <div className="chips">{idx.cats.map((c) => <button key={c.id} onClick={() => router.push(`/produkter/${c.id}`)}>{c.name}</button>)}</div>
            </>
          )}
        </div>
      </div>
      <Tray idx={idx} path={path} />
      <Cookie ga={!!ga} />
      <Analytics id={ga} />
    </>
  );
}

function Tray({ idx, path }: { idx: SearchIndex; path: string }) {
  const { s, update } = useStore();
  const items = s.cmp.ids.map((id) => idx.products.find((p) => p.id === id)).filter(Boolean);
  if (!items.length || path.startsWith("/sammenlign") || path.startsWith("/tester/")) return null;
  return (
    <div id="tray" className="open">
      <div className="tt">{items.map((p) => (p!.image ? <span key={p!.id} title={p!.name} className="tph"><img src={p!.image} alt="" /></span> : <span key={p!.id} title={p!.name} dangerouslySetInnerHTML={{ __html: art(CATICON[p!.cat], p!.id) }} />))}</div>
      <div className="sm"><b>{items.length} av 4 valgt</b><br /><span className="mute">{idx.cats.find((c) => c.id === s.cmp.cat)?.name}</span></div>
      <Link className="btn" href="/sammenlign" style={{ marginLeft: "auto" }}>Sammenlign</Link>
      <button className="ib" style={{ color: "var(--ink)" }} onClick={() => update((x) => { x.cmp = { cat: null, ids: [] }; return x; })} aria-label="Tøm sammenligning">×</button>
    </div>
  );
}

function Cookie({ ga }: { ga: boolean }) {
  const { s, ready, update } = useStore();
  if (!ready || (s.cookie && (!ga || s.consent))) return null;
  const set = (consent: "all" | "necessary") => update((x) => { x.cookie = true; x.consent = consent; return x; });
  return (
    <div id="cookie" style={{ display: "block" }} role="dialog" aria-label="Cookies">
      <b>Cookies og lagring</b>
      <p className="sm mute" style={{ margin: "6px 0 12px" }}>
        Noxygamer lagrer favoritter, sammenligninger og stemmer lokalt i nettleseren din. {ga ? "Med ditt samtykke bruker vi også Google Analytics for å forstå hvordan siden brukes. Vi bruker ingen annonsecookies." : "Vi bruker ingen sporing eller annonsecookies."}
      </p>
      {ga ? (
        <><button className="btn" onClick={() => set("all")}>Godta statistikk</button>{" "}<button className="btn ghost" onClick={() => set("necessary")}>Bare nødvendige</button></>
      ) : (
        <button className="btn" onClick={() => set("necessary")}>Greit</button>
      )}{" "}
      <Link className="sm" href="/personvern" style={{ marginLeft: 10 }}>Les mer</Link>
    </div>
  );
}

/** Google Analytics 4 lastes bare etter samtykke. */
export function Analytics({ id }: { id: string }) {
  const { s, ready } = useStore();
  const path = usePathname();
  const on = ready && s.consent === "all" && !!id;
  useEffect(() => {
    if (!on) return;
    const w = window as unknown as { dataLayer: unknown[]; gtag: (...a: unknown[]) => void };
    if (!document.getElementById("ga4")) {
      const el = document.createElement("script");
      el.id = "ga4"; el.async = true; el.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
      document.head.appendChild(el);
      w.dataLayer = w.dataLayer || [];
      w.gtag = function () { w.dataLayer.push(arguments); }; // eslint-disable-line prefer-rest-params
      w.gtag("js", new Date());
      w.gtag("config", id, { anonymize_ip: true, send_page_view: false });
    }
    w.gtag("event", "page_view", { page_path: path });
  }, [on, id, path]);
  return null;
}
