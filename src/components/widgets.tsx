"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CATICON } from "@/lib/art";
import { daysUntil, exactDate, fdate, fmtRelease, kr, MON, nf, pd } from "@/lib/calc";
import type { Poll, Product, Setup, Upcoming } from "@/lib/types";
import { FollowButton, ProductCard } from "@/components/cards";
import { useStore } from "@/components/store";
import { Art, Demo, Ico } from "@/components/svg";

export function UpRow({ u }: { u: Upcoming }) {
  const exact = exactDate(u.date);
  const d = daysUntil(u.date);
  const dt = pd(u.date);
  return (
    <div className="up">
      {u.cover ?   <img className="ucov" src={u.cover} alt="" loading="lazy" /> : <div className="ud"><b>{dt.getDate()}</b><span>{MON[dt.getMonth()]}</span></div>}
      <div><h4>{u.slug ? <Link href={`/spill/${u.slug}`}>{u.name}</Link> : u.name}</h4>{u.cover && <div className="sm mute">{fmtRelease(u.date)}</div>}<div className="sm mute">{u.plat.join(" · ")}</div></div>
      <div className="sm cd">{!exact ? "Dato ikke satt" : d > 0 ? `om ${d} dager` : d === 0 ? "i dag" : "utgitt"}</div>
      <FollowButton name={u.name} />
    </div>
  );
}

export function PollBox({ p, compact, demo }: { p: Poll; compact?: boolean; demo: boolean }) {
  const { s, update } = useStore();
  const my = s.votes[p.id];
  const v = p.v.map((n, i) => n + (my === i ? 1 : 0));
  const tot = v.reduce((a, b) => a + b, 0) || 1;
  const ended = daysUntil(p.ends) < 0;
  const vote = (i: number | null) => update((x) => { if (i === null) delete x.votes[p.id]; else x.votes[p.id] = i; return x; });
  return (
    <>
      <div className="ph">
        <h2><Ico n="chart" />Avstemning</h2>
        {compact ? <Link className="more sm" href="/community">Flere <Ico n="arrow" /></Link> : <span className="sm mute">{p.cat}</span>}
      </div>
      <h3 className="pq">{p.q}</h3>
      <div className="popts">
        {p.o.map((o, i) => {
          const pc = Math.round((v[i] / tot) * 100);
          return my == null && !ended ? (
            <button key={o} className="popt" onClick={() => vote(i)}><span className="rd" />{o}</button>
          ) : (
            <div key={o} className={"pres" + (my === i ? " mine" : "")}>
              <div className="pl"><span>{o}{my === i ? " ✓" : ""}</span><b>{pc} %</b></div>
              <div className="pb"><i style={{ width: pc + "%" }} /></div>
            </div>
          );
        })}
      </div>
      <div className="sm mute pfoot">
        <span><Ico n="users" />{nf.format(v.reduce((a, b) => a + b, 0))} stemmer {demo && <Demo />}</span>
        <span>{ended ? "Avsluttet" : "Stenger " + fdate(p.ends)}</span>
      </div>
      {my != null && <button className="sm linkb" onClick={() => vote(null)}>Endre stemme</button>}
    </>
  );
}

export function SetupCard({ s, products }: { s: Setup; products: Product[] }) {
  const { update, toast } = useStore();
  const items = s.items.map((x) => products.find((p) => p.id === x || p.name === x)).filter(Boolean) as Product[];
  const tot = items.reduce((a, p) => a + p.price, 0);
  return (
    <div className="setup">
      <div className="sthumbs">{items.slice(0, 4).map((p) => <Link key={p.id} href={`/produkt/${p.slug}`} title={p.name}><Art type={CATICON[p.cat]} seed={p.id} /></Link>)}</div>
      <h4>{s.name}</h4>
      <p className="sm mute">{s.desc}</p>
      <div className="row sm"><span>{items.length} produkter</span><b>{kr(tot)}</b></div>
      <details>
        <summary className="sm more">Se produktene</summary>
        <ul className="sm">{items.map((p) => <li key={p.id}><Link href={`/produkt/${p.slug}`}>{p.name}</Link> – {kr(p.price)}</li>)}</ul>
        <button className="btn sm2 ghost" onClick={() => { update((x) => { for (const p of items) if (!x.fav.p.includes(p.id)) x.fav.p.push(p.id); return x; }); toast("Alle produktene er lagret"); }}>Lagre alle som favoritter</button>
      </details>
    </div>
  );
}

export function PopularProducts({ items, groups, catNames }: { items: Product[]; groups: Record<string, string>; catNames: Record<string, string> }) {
  const [g, setG] = useState("Alle");
  const list = items.filter((p) => g === "Alle" || groups[p.cat] === g).slice(0, 8);
  return (
    <>
      <div className="ph">
        <h2><Ico n="flame" />Populære produkter nå</h2>
        <div className="seg">{["Alle", "PC", "Konsoll", "Tilbehør"].map((t) => <button key={t} aria-pressed={g === t} onClick={() => setG(t)}>{t}</button>)}</div>
      </div>
      <div className="hscroll">{list.map((p) => <ProductCard key={p.id} p={p} catName={catNames[p.cat]} />)}</div>
    </>
  );
}

export function HeroCarousel({ children, n }: { children: React.ReactNode; n: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const t = setInterval(() => {
      if (el.matches(":hover")) return;
      const i = (Math.round(el.scrollLeft / el.clientWidth) + 1) % n;
      el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
    }, 7000);
    return () => clearInterval(t);
  }, [n]);
  return (
    <div className="hero" aria-roledescription="karusell">
      <div className="slides" ref={ref} onScroll={(e) => setCur(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>{children}</div>
      <div className="dots">
        {Array.from({ length: n }, (_, i) => (
          <button key={i} aria-label={`Vis sak ${i + 1}`} aria-current={cur === i ? "true" : undefined} onClick={() => ref.current?.scrollTo({ left: i * ref.current.clientWidth, behavior: "smooth" })} />
        ))}
      </div>
    </div>
  );
}
