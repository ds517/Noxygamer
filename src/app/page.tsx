import Link from "next/link";
import { CATICON, art } from "@/lib/art";
import { chg, exactDate, daysUntil, dealP, demoHistory, fdate, kr } from "@/lib/calc";
import { getCatalog } from "@/lib/data";
import { FINDERS, finderMeta } from "@/lib/finders";
import type { Catalog, Product } from "@/lib/types";
import { ArticleArt, PcbCard, QuizCard, Spark } from "@/components/blocks";
import { ArticleCard } from "@/components/cards";
import { Demo, Ico } from "@/components/svg";
import { HeroCarousel, PollBox, PopularProducts, SetupCard, UpRow } from "@/components/widgets";

export const revalidate = 3600;

const find = (c: Catalog, name: string) => c.products.find((p) => p.name === name);
/** Et utvalg på tvers av kategorier (én fra hver kategori om gangen), helst med bilde. */
function showcase(ps: Product[], n: number, skip = 0) {
  const by = new Map<string, Product[]>();
  for (const p of [...ps].sort((a, b) => Number(!!b.image) - Number(!!a.image) || (b.hot ?? 0) - (a.hot ?? 0) || b.idx - a.idx)) by.set(p.cat, [...(by.get(p.cat) ?? []), p]);
  const out: Product[] = [];
  for (let i = skip; out.length < n && [...by.values()].some((l) => l[i]); i++) for (const l of by.values()) if (l[i] && out.length < n) out.push(l[i]);
  return out;
}
/** Ekte produktbilde (Open Icecat) fra katalogen; pakker og bundles hoppes over. */
const photo = (c: Catalog, cat: string, re: RegExp) =>
  c.products.filter((p) => p.image && p.cat === cat && re.test(p.name) && !/bundle|\+|pakke|edition\b.*\+/i.test(p.name)).sort((a, b) => (b.hot ?? 0) - (a.hot ?? 0) || b.idx - a.idx)[0];
type Pic = { src: string; alt: string };
function Photos({ pics, covers }: { pics: Pic[]; covers?: boolean }) {
  return <div className={covers ? "hph covers" : "hph"} aria-hidden="true">{pics.map((x) => <figure key={x.src}><img src={x.src} alt="" loading="eager" /></figure>)}</div>;
}
const cmpHref = (...ps: (Product | undefined)[]) => (ps.every(Boolean) ? `/sammenlign?p=${ps.map((p) => p!.slug).join(",")}` : "/sammenlign");

function heroBg(a: [string, number], b: [string, number], withArt = true) {
  const bars = Array.from({ length: 26 }, (_, i) => { const h = 60 + ((i * 53) % 140); return `<rect x="${i * 40}" y="${420 - h}" width="34" height="${h}"/>`; }).join("");
  const win = Array.from({ length: 40 }, (_, i) => `<rect x="${(i * 97) % 1000}" y="${300 + ((i * 37) % 100)}" width="4" height="6"/>`).join("");
  return `<svg class="hbg" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="hg${a[1]}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1533"/><stop offset=".55" stop-color="#3b1450"/><stop offset="1" stop-color="#e3122d"/></linearGradient><radialGradient id="hr${a[1]}" cx=".75" cy=".55" r=".45"><stop offset="0" stop-color="#ff6a3d" stop-opacity=".7"/><stop offset="1" stop-color="#ff6a3d" stop-opacity="0"/></radialGradient></defs><rect width="1000" height="420" fill="url(#hg${a[1]})"/><rect width="1000" height="420" fill="url(#hr${a[1]})"/>${withArt ? `<g fill="#0b1533" opacity=".55">${bars}</g><g fill="#ffd27a" opacity=".5">${win}</g>` : ""}</svg>${withArt ? `<div class="hart">${art(a[0], a[1])}<div class="hart2">${art(b[0], b[1])}</div></div>` : ""}`;
}

export default async function Home() {
  const c = await getCatalog();
  const demo = !c.live.products;
  const catNames = Object.fromEntries(c.categories.map((x) => [x.id, x.name]));
  const groups = Object.fromEntries(c.categories.map((x) => [x.id, x.group]));
  const g5080 = find(c, "GeForce RTX 5080") ?? photo(c, "skjermkort", /rtx 5080\b/i), g5070 = find(c, "GeForce RTX 5070 Ti") ?? photo(c, "skjermkort", /rtx 5070 ?ti\b/i), ps5 = find(c, "PlayStation 5 Pro") ?? photo(c, "konsoller", /playstation 5 pro|ps5 pro/i), xsx = find(c, "Xbox Series X") ?? photo(c, "konsoller", /xbox series x/i) ?? photo(c, "konsoller", /switch 2/i);
  const a1 = c.articles.find((a) => a.id === "a1"), a5 = c.articles.find((a) => a.id === "a5");

  const slides = [
    { tag: "SAMMENLIGNING", title: "RTX 5080 eller RTX 5070 Ti: Hvilket skjermkort bør du velge?", lead: "De ligger nær hverandre i ytelse, men prisforskjellen er stor. Vi viser hva som lønner seg.", cta: ["Les guiden", a1 ? `/nyheter/${a1.slug}` : "/nyheter"], cta2: ["Sammenlign", cmpHref(g5080, g5070)], meta: [fdate("2026-12-18"), "6 min lesetid"], art: [["gpu", 0], ["gpu", 1]] },
    { tag: "SPILLUTGIVELSER", title: "Kommende spill i 2027: Datoene som er bekreftet", lead: "Fra Fable til God of War Laufey. Følg spillene og få nedtelling til lansering.", cta: ["Se kalenderen", "/kalender"], cta2: ["Les saken", a5 ? `/nyheter/${a5.slug}` : "/nyheter"], meta: [fdate("2026-12-20"), "3 min lesetid"], art: [["pad", 3], ["console", 1]] },
    { tag: "TEST", title: "Hvilken konsoll bør du kjøpe? Ta testen på ett minutt", lead: "Fem spørsmål om budsjett, spill og hvor du spiller, og du får et begrunnet svar.", cta: ["Start testen", "/tester/konsoll"], cta2: ["Sammenlign konsoller", "/produkter/konsoller"], meta: ["5 spørsmål", "1 min"], art: [["console", 0], ["pad", 1]] },
  ] as const;

  const pic = (p?: Product): Pic[] => (p?.image ? [{ src: p.image, alt: p.name }] : []);
  const gpuA = photo(c, "skjermkort", /rtx 5080\b/i), gpuB = photo(c, "skjermkort", /rtx 5070 ?ti\b/i);
  const ps5p = photo(c, "konsoller", /playstation 5 pro|ps5 pro/i), sw2 = photo(c, "konsoller", /switch 2/i), xbx = photo(c, "konsoller", /xbox series x/i);
  const pcPic = photo(c, "gaming-pc", /rtx 50|rx 90/i) ?? photo(c, "gaming-pc", /./);
  const covers: Pic[] = c.upcoming.filter((u) => u.cover && daysUntil(u.date) >= 0).slice(0, 3).map((u) => ({ src: u.cover!, alt: u.name }));
  const slidePics: { pics: Pic[]; covers?: boolean }[] = [
    { pics: [...pic(gpuA), ...pic(gpuB)] },
    { pics: covers.length >= 3 ? covers : [], covers: true },
    { pics: [...pic(ps5p), ...pic(sw2 ?? xbx)] },
  ];
  const curated = ["p12", "p52", "p35", "p31", "p13", "p42", "p56", "p18", "p2", "p38", "p48", "p58"].map((id) => c.products.find((p) => p.id === id)).filter(Boolean) as Product[];
  const popular = curated.length >= 8 ? curated : showcase(c.products, 16);
  const fresh = demo ? [] : showcase(c.products.filter((p) => p.image), 6, 3);
  const up = c.upcoming.filter((u) => daysUntil(u.date) >= 0 && exactDate(u.date)).slice(0, 4);
  const deals = c.products.filter(dealP).sort((a, b) => chg(a) - chg(b)).slice(0, 4);
  const latest = a5 ?? c.articles[0];

  return (
    <div className="wrap page home">
      <section className="herorow">
        <HeroCarousel n={slides.length}>
          {slides.map((s, i) => (
            <article className="slide" key={s.tag} aria-label={`${i + 1} av ${slides.length}`}>
              <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: heroBg([s.art[0][0], s.art[0][1] + i * 10], [s.art[1][0], s.art[1][1]], slidePics[i].pics.length < 2) }} />
              {slidePics[i].pics.length >= 2 && <Photos pics={slidePics[i].pics} covers={slidePics[i].covers} />}
              <div className="hx">
                <span className="tag">{s.tag}</span>
                {i === 0 ? <h1>{s.title}</h1> : <h2 style={{ fontSize: "clamp(28px,3.6vw,48px)", margin: "14px 0 12px" }}>{s.title}</h2>}
                <p>{s.lead}</p>
                <div className="hcta"><Link className="btn" href={s.cta[1]}>{s.cta[0]} <Ico n="arrow" /></Link><Link className="btn ghostw" href={s.cta2[1]}>{s.cta2[0]}</Link></div>
                <div className="hmeta"><Ico n="cal" />{s.meta[0]} <span><Ico n="clock" />{s.meta[1]}</span></div>
              </div>
            </article>
          ))}
        </HeroCarousel>
        <div className="side">
          <Link className="sidec navyc" href={cmpHref(ps5, xsx)}>
            <div><span className="tag">SAMMENLIGNING</span><h3>PlayStation 5 Pro eller Xbox Series X?</h3><span className="sm">Se forskjellene side om side <Ico n="arrow" /></span></div>
            {ps5p?.image && (xbx ?? sw2)?.image ? <div className="sa duo" aria-hidden="true"><span className="saph"><img src={ps5p.image} alt="" /></span><span className="saph"><img src={(xbx ?? sw2)!.image!} alt="" /></span></div> : ps5p?.image ? <div className="sa" aria-hidden="true"><span className="saph"><img src={ps5p.image} alt="" /></span></div> : <div className="sa" dangerouslySetInnerHTML={{ __html: art("console", 0) }} />}
          </Link>
          <Link className="sidec purc" href="/pc-bygger">
            <div><span className="tag">GUIDE</span><h3>Bygg din egen gaming-PC – steg for steg</h3><span className="sm">Åpne PC-byggeren <Ico n="arrow" /></span></div>
            {pcPic?.image ? <div className="sa" aria-hidden="true"><span className="saph"><img src={pcPic.image} alt="" /></span></div> : <div className="sa" dangerouslySetInnerHTML={{ __html: art("pc", 2) }} />}
          </Link>
        </div>
      </section>

      <nav className="cats scroll" aria-label="Kategorier">
        <Link href="/spill"><Ico n="pad" /><span>Spill</span></Link>
        {c.categories.filter((x) => x.id !== "lagring" && c.products.some((p) => p.cat === x.id)).map((x) => <Link key={x.id} href={`/produkter/${x.id}`}><Ico n={CATICON[x.id]} /><span>{x.name}</span></Link>)}
        <Link href="/produkter"><Ico n="dots" /><span>Alle kategorier</span></Link>
      </nav>

      <section className="row3">
        <div className="panel popular">
          <PopularProducts items={popular} groups={groups} catNames={catNames} />
          {demo && <p className="sm mute" style={{ margin: "10px 0 0" }}><Demo /> Priser og prisendring er eksempler, ikke verifiserte butikkpriser.</p>}
        </div>
        <div className="panel cmppromo">
          <div className="ph"><h2><Ico n="scale" />Sammenlign produkter</h2></div>
          <p className="mute" style={{ margin: "0 0 10px" }}>Velg opptil 4 produkter og se spesifikasjoner, priser og forskjeller side om side.</p>
          <div className="vs" dangerouslySetInnerHTML={{ __html: `${art("gpu", 0)}<b>VS</b>${art("headset", 1)}<b>VS</b>${art("mouse", 2)}` }} />
          <Link className="btn navy" style={{ width: "100%" }} href="/sammenlign">Start sammenligning <Ico n="arrow" /></Link>
        </div>
        {c.polls[0] && <div className="panel"><PollBox p={c.polls[0]} compact demo={!c.live.polls} /></div>}
      </section>

      <section className="row2">
        <div className="panel">
          <div className="ph"><h2><Ico n="news" />Siste nytt og guider</h2><Link className="more" href="/nyheter">Se alle <Ico n="arrow" /></Link></div>
          {latest && (
            <div className="newsgrid">
              <ArticleCard a={latest} big art={<ArticleArt a={latest} c={c} />} />
              <div className="nlist">{c.articles.filter((a) => a.id !== latest.id).slice(0, 3).map((a) => <ArticleCard key={a.id} a={a} art={<ArticleArt a={a} c={c} />} />)}</div>
            </div>
          )}
        </div>
        <div className="panel">
          <div className="ph"><h2><Ico n="cal" />Kommende spillutgivelser</h2><Link className="more" href="/kalender">Hele kalenderen <Ico n="arrow" /></Link></div>
          <div className="uplist">{up.map((u) => <UpRow key={u.name + u.date} u={u} />)}</div>
          <p className="sm mute" style={{ margin: "8px 0 0" }}>{c.live.games ? "Utgivelsesdatoer og bilder fra IGDB.com." : "Datoer fra offentlige utgivelseslister, sjekket 20. des 2026."}</p>
        </div>
      </section>

      <section className="panel">
        <div className="ph"><h2><Ico n="quiz" />Tester og produktfinnere</h2><Link className="more" href="/tester">Alle tester <Ico n="arrow" /></Link></div>
        <div className="quizgrid">{FINDERS.slice(0, 7).map(finderMeta).map((q) => <QuizCard key={q.id} q={q} />)}<PcbCard /></div>
      </section>

      <section className="row2b">
        <div className="panel">
          <div className="ph"><h2><Ico n="tag" />Tilbud {demo && <Demo />}</h2><Link className="more" href="/tilbud">Alle tilbud <Ico n="arrow" /></Link></div>
          <div className="deals">
            {deals.length ? deals.map((p) => (
              <Link className="deal" key={p.id} href={`/produkt/${p.slug}`}>
                {p.image ? <span className="dth"><img src={p.image} alt="" loading="lazy" referrerPolicy="no-referrer" /></span> : <span className="dth" dangerouslySetInnerHTML={{ __html: art(CATICON[p.cat], p.id) }} />}
                <div><h4>{p.name}</h4><div className="sm mute"><s>{kr(p.prev ?? p.price)}</s></div></div>
                {p.demo ? <Spark pts={demoHistory(p)} /> : <span />}
                <div className="dp"><b>{kr(p.price)}</b><span className="pchg">{chg(p)} %</span></div>
              </Link>
            )) : <div className="empty">{demo ? "Ingen prisfall akkurat nå." : "Tilbud vises her så snart butikkenes priser er koblet på. Vi viser bare ekte prisfall."}</div>}
          </div>
        </div>
        <div className="panel">
          {demo ? (
            <>
              <div className="ph"><h2><Ico n="users" />Oppsett-inspirasjon</h2><Link className="more" href="/community">Se flere <Ico n="arrow" /></Link></div>
              <div className="setups">{c.setups.slice(0, 3).map((s) => <SetupCard key={s.id} s={s} products={c.products} />)}</div>
            </>
          ) : (
            <>
              <div className="ph"><h2><Ico n="flame" />Nytt i katalogen</h2><Link className="more" href="/produkter">Alle produkter <Ico n="arrow" /></Link></div>
              <div className="deals">
                {fresh.map((p) => (
                  <Link className="deal" key={p.id} href={`/produkt/${p.slug}`}>
                    <span className="dth">{p.image ? <img src={p.image} alt="" loading="lazy" referrerPolicy="no-referrer" /> : null}</span>
                    <div><h4>{p.brand} {p.name}</h4><div className="sm mute">{catNames[p.cat]}{p.sub ? ` · ${p.sub}` : ""}</div></div>
                    <span />
                    <div className="dp"><b className="sm mute">Pris kommer</b></div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
