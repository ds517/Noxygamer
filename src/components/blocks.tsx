import Link from "next/link";
import { CATICON } from "@/lib/art";
import { kr, MON, pd, today } from "@/lib/calc";
import type { Article, Game, PricePoint, Product, Quiz, Upcoming } from "@/lib/types";
import { Art, Ico } from "@/components/svg";

export function Crumbs({ items }: { items: [string, string?][] }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Hjem", "/"], ...items].map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, ...(href ? { item: href } : {}) })),
  };
  return (
    <nav className="crumbs" aria-label="Brødsmuler">
      <Link href="/">Hjem</Link>
      {items.map(([t, h]) => (
        <span key={t}> › {h ? <Link href={h}>{t}</Link> : <span>{t}</span>}</span>
      ))}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </nav>
  );
}

type ArtSrc = { products: Product[]; games: Game[]; upcoming: Upcoming[] };
/** Bilde for en artikkel: eget bilde, ellers cover/skjermbilde fra et spill i saken, ellers produktillustrasjon. */
export function articleImage(a: Article, c: ArtSrc): string | null {
  if (a.image) return a.image;
  for (const ref of a.games ?? []) {
    const g = c.games.find((x) => x.id === ref || x.name === ref);
    if (g?.screenshots?.[0]) return g.screenshots[0].replace("t_screenshot_med", "t_screenshot_big");
    if (g?.cover) return g.cover;
    const u = c.upcoming.find((x) => x.name === ref);
    if (u?.cover) return u.cover;
  }
  return null;
}
/** Produktbilde fra produktene i saken (brukes i toppen av artikkelen når saken ikke har eget bilde). */
export function articleProductImage(a: Article, c: ArtSrc): string | null {
  for (const id of a.rel) {
    const p = c.products.find((x) => x.id === id);
    if (p?.image) return p.image;
  }
  return null;
}
export function ArticleArt({ a, c }: { a: Article; c: ArtSrc }) {
  const img = articleImage(a, c);
   
  if (img) return <img className="aphoto" src={img} alt="" loading="lazy" />;
  const rel = a.rel.map((id) => c.products.find((p) => p.id === id)).filter(Boolean) as Product[];
  if (!rel.length) return <div className="ad"><Ico n="cal" /></div>;
  return (
    <div className="ad">
      {rel.slice(0, 2).map((p, i) => (
        <span key={p.id} style={{ display: "contents" }}>
          {i > 0 && <b>VS</b>}
          {p.image ?   <img className="pimg" src={p.image} alt="" loading="lazy" /> : <Art type={CATICON[p.cat]} seed={p.id} />}
        </span>
      ))}
    </div>
  );
}

/** Kort for en test eller produktfinner. */
export function QuizCard({ q }: { q: { id: string; title: string; desc: string; icon?: string; tag?: string; n?: number; min?: number } }) {
  return (
    <Link className="qc" href={`/tester/${q.id}`}>
      <span className="qtop"><span className="qi"><Ico n={q.icon ?? "quiz"} /></span>{q.tag && <span className="qtag">{q.tag}</span>}</span>
      <h3>{q.title}</h3>
      <p className="sm mute">{q.desc}</p>
      <span className="qfoot">{q.n ? <span className="sm mute">{q.n} spørsmål · {q.min} min</span> : <span />}<span className="more sm">Start <Ico n="arrow" /></span></span>
    </Link>
  );
}
export const PcbCard = () => (
  <Link className="qc dark" href="/pc-bygger">
    <span className="qtop"><span className="qi"><Ico n="wrench" /></span><span className="qtag">Verktøy</span></span>
    <h3>Bygg din ideelle gaming-PC</h3>
    <p className="sm">Velg deler, sjekk kompatibilitet og strømbehov.</p>
    <span className="qfoot"><span /><span className="more sm">Åpne <Ico n="arrow" /></span></span>
  </Link>
);

/** Prisdiagram som HTML/SVG. Skalerer i bredden; tekst ligger utenfor SVG-en. */
export function Chart({ pts, h = 170 }: { pts: PricePoint[]; h?: number }) {
  if (pts.length < 2) return <div className="empty">Prishistorikken bygges opp etter hvert som prisene oppdateres.</div>;
  const vals = pts.map((p) => p.price);
  const mx = Math.max(...vals), mn = Math.min(...vals), pad = (mx - mn) * 0.15 || mx * 0.05, hi = mx + pad, lo = Math.max(0, mn - pad), W = 600;
  const line = vals.map((v, i) => `${((i * W) / (vals.length - 1)).toFixed(1)},${(h - ((v - lo) / (hi - lo)) * (h - 20) - 10).toFixed(1)}`).join(" ");
  const step = Math.ceil(pts.length / 7);
  return (
    <div className="chart">
      <div className="ylab"><span>{kr(hi)}</span><span>{kr(lo)}</span></div>
      <svg viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none" aria-label="Prisutvikling" style={{ height: h }}>
        <polygon points={`0,${h} ${line} ${W},${h}`} fill="var(--red)" opacity=".1" />
        <polyline points={line} fill="none" stroke="var(--red)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="xlab">{pts.map((p, i) => <span key={p.date}>{i % step === 0 || i === pts.length - 1 ? MON[pd(p.date).getMonth()] : ""}</span>)}</div>
    </div>
  );
}

export function Spark({ pts }: { pts: PricePoint[] }) {
  const vals = pts.map((p) => p.price);
  if (vals.length < 2) return null;
  const mx = Math.max(...vals), mn = Math.min(...vals), W = 100, H = 30;
  const line = vals.map((v, i) => `${((i * W) / (vals.length - 1)).toFixed(1)},${(H - ((v - mn) / (mx - mn || 1)) * (H - 4) - 2).toFixed(1)}`).join(" ");
  return <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="spark" aria-hidden="true"><polyline points={line} fill="none" stroke="var(--grnk)" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>;
}

export function DateBox({ date }: { date: string }) {
  const d = pd(date);
  return <div className="ud"><b>{d.getDate()}</b><span>{MON[d.getMonth()]}</span></div>;
}

export const isPast = (date: string) => pd(date) < today();
