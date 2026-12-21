"use client";
import Link from "next/link";
import { CATICON } from "@/lib/art";
import { approxKr, chg, fmtRelease, kr, pkr } from "@/lib/calc";
import type { Article, Game, Product } from "@/lib/types";
import { useStore } from "@/components/store";
import { Cover, Ico, ProductImage } from "@/components/svg";

export function FavButton({ t, id, name, big }: { t: "p" | "g" | "a"; id: string; name: string; big?: boolean }) {
  const { s, update, toast } = useStore();
  const on = s.fav[t].includes(id);
  const click = () => {
    update((x) => {
      x.fav[t] = on ? x.fav[t].filter((y) => y !== id) : [...x.fav[t], id];
      return x;
    });
    if (!on) toast("Lagret i favoritter");
  };
  if (big)
    return (
      <button className={t === "a" ? "btn ghost sm2" : "btn"} onClick={click} aria-pressed={on}>
        <Ico n={t === "a" ? "save" : "heart"} />
        {on ? "Lagret" : t === "g" ? "Lagre spill" : "Lagre"}
      </button>
    );
  return (
    <button className="fav" onClick={click} aria-pressed={on} aria-label={`Favoritt: ${name}`}>
      <Ico n="heart" />
    </button>
  );
}

export function useCompare() {
  const { s, update, toast } = useStore();
  const toggle = (p: { id: string; cat: string }, catName?: string) =>
    update((x) => {
      const c = x.cmp;
      if (c.ids.includes(p.id)) c.ids = c.ids.filter((y) => y !== p.id);
      else {
        if (c.cat && c.cat !== p.cat && c.ids.length) {
          c.ids = [];
          toast("Ny sammenligning startet for " + (catName ?? p.cat));
        }
        c.cat = p.cat;
        if (c.ids.length >= 4) {
          toast("Du kan sammenligne maks 4. Den eldste ble fjernet.");
          c.ids.shift();
        }
        c.ids.push(p.id);
      }
      return x;
    });
  return { ids: s.cmp.ids, toggle };
}

export function CompareButton({ p, catName }: { p: Product; catName: string }) {
  const { ids, toggle } = useCompare();
  const on = ids.includes(p.id);
  return (
    <button className="cmpb" onClick={() => toggle(p, catName)} aria-pressed={on}>
      {on ? "✓ Valgt" : "Sammenlign"}
    </button>
  );
}

export function ProductCard({ p, catName }: { p: Product; catName: string }) {
  const c = chg(p);
  const href = `/produkt/${p.slug}`;
  return (
    <article className="pc">
      <FavButton t="p" id={p.id} name={p.name} />
      <Link className="art" href={href} aria-label={p.name}>
        <ProductImage image={p.image} type={CATICON[p.cat]} seed={p.id} alt={p.name} />
      </Link>
      <div className="sm mute">{p.brand} · {catName}</div>
      <h3><Link href={href}>{p.name}</Link></h3>
      {p.idx > 0 ? <div className="stars sm"><Ico n="star" />{p.idx.toFixed(1)} <span className="mute" style={{ fontWeight: 500 }}>indeks</span></div> : <div className="sm mute">{p.sub ?? "\u00a0"}</div>}
      <div className="row">
        <span className={"price" + (p.price > 0 ? "" : " soon")}>{pkr(p.price)}</span>
        {c !== 0 && <span className={"pchg" + (c > 0 ? " rise" : "")}>{c > 0 ? "+" : ""}{c} %</span>}
      </div>
      <div className="row">
        <CompareButton p={p} catName={catName} />
        <Link className="sm more" href={href}>Detaljer</Link>
      </div>
    </article>
  );
}

export function GameCard({ g }: { g: Game }) {
  const href = `/spill/${g.slug}`;
  return (
    <article className="gc">
      <FavButton t="g" id={g.id} name={g.name} />
      <Link href={href} className="cv" aria-label={g.name}><Cover g={g} /></Link>
      <div className="gi">
        <h3><Link href={href}>{g.name}</Link></h3>
        <div className="sm mute">{g.year} · {g.genres.slice(0, 2).join(", ")}</div>
        <div className="plats">{g.plat.map((x) => <span key={x}>{x}</span>)}</div>
        <div className="row">
          {g.release && g.release > new Date().toISOString().slice(0, 10) ? <span className="tag or">Kommer {fmtRelease(g.release)}</span> : g.f2p ? <span className="tag blue">Gratis å spille</span> : g.from ? <b className="sm">fra {approxKr(g.from.price, g.from.approx)}</b> : g.price != null ? <b>{kr(g.price)}</b> : null}
        </div>
      </div>
    </article>
  );
}

export function FollowButton({ name }: { name: string }) {
  const { s, update, toast } = useStore();
  const on = s.follow.includes(name);
  return (
    <button
      className="ib bellb"
      aria-pressed={on}
      aria-label={`Følg ${name}`}
      onClick={() => {
        update((x) => {
          x.follow = on ? x.follow.filter((y) => y !== name) : [...x.follow, name];
          return x;
        });
        toast(on ? "Følger ikke lenger " + name : "Du følger nå " + name);
      }}
    >
      <Ico n="bell" />
    </button>
  );
}

export function RateStars({ id }: { id: string }) {
  const { s, update, toast } = useStore();
  const my = s.ratings[id] ?? 0;
  return (
    <>
      <div className="rate" role="group" aria-label="Gi stjerner">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} aria-pressed={my >= n} aria-label={`${n} stjerner`} onClick={() => { update((x) => { x.ratings[id] = n; return x; }); toast("Takk for vurderingen"); }}>
            <Ico n="star" />
          </button>
        ))}
      </div>
      {my > 0 && <p className="sm">Du ga {my} av 5.</p>}
    </>
  );
}

export function ShareButton({ label = "Del", path }: { label?: string; path?: string }) {
  const { toast, modal } = useStore();
  return (
    <button
      className="btn ghost sm2"
      onClick={async () => {
        const url = path ? location.origin + path : location.href;
        try {
          await navigator.clipboard.writeText(url);
          toast("Lenken er kopiert");
        } catch {
          modal(<><h3>Kopier lenken</h3><input readOnly value={url} style={{ width: "100%", height: 44, borderRadius: 10, border: "2px solid var(--line)", padding: "0 10px" }} onFocus={(e) => e.target.select()} /></>);
        }
      }}
    >
      <Ico n="share" />{label}
    </button>
  );
}

export function ArticleCard({ a, big, art }: { a: Article; big?: boolean; art: React.ReactNode }) {
  const tag = a.cat === "Hardware" ? " blue" : a.cat === "Spillutgivelser" ? " or" : "";
  return (
    <Link className={"ac" + (big ? " big" : "")} href={`/nyheter/${a.slug}`}>
      <div className={`aimg h-${a.hue}`}>{art}</div>
      <div className="atx">
        <span className={"tag" + tag}>{a.cat.toUpperCase()}</span>
        <h3>{a.title}</h3>
        {big && <p className="mute">{a.lead}</p>}
        <ArticleMeta date={a.date} min={a.min} />
      </div>
    </Link>
  );
}

function ArticleMeta({ date, min }: { date: string; min: number }) {
  const d = new Date(date + "T12:00:00");
  const MON = ["jan", "feb", "mar", "apr", "mai", "jun", "jul", "aug", "sep", "okt", "nov", "des"];
  return <div className="sm mute meta"><Ico n="cal" />{`${d.getDate()}. ${MON[d.getMonth()]} ${d.getFullYear()}`} · <Ico n="clock" />{min} min</div>;
}
