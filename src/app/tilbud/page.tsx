import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog, getGameDeals } from "@/lib/data";
import { approxKr } from "@/lib/calc";
import { Crumbs } from "@/components/blocks";
import { Ico } from "@/components/svg";
import { DealsList } from "@/components/tools";

export const revalidate = 1800;
export const metadata: Metadata = { title: "Tilbud og prisfall på gamingutstyr og spill", description: "Ekte prisfall på gamingutstyr og spillkoder, basert på prisene vi måler selv hver dag.", alternates: { canonical: "/tilbud" } };

export default async function Page() {
  const [c, gd] = await Promise.all([getCatalog(), getGameDeals()]);
  const game = (id: string | null) => (id ? c.games.find((g) => g.id === id) : undefined);
  const pricedProducts = c.products.some((p) => p.price > 0);
  return (
    <div className="wrap page">
      <Crumbs items={[["Tilbud"]]} />
      <section className="thero dhero">
        <div>
          <span className="fbadge">Tilbud</span>
          <h1>Ekte prisfall, ingen falske førpriser</h1>
          <p className="lead">Vi måler prisene hos butikkene hver natt. Et tilbud vises bare når prisen faktisk har falt minst 8 % fra den høyeste prisen vi har sett siste 30 dager.</p>
        </div>
        <ul className="thl"><li><Ico n="check" />Prisene oppdateres hver natt</li><li><Ico n="chart" />Prisfall målt av oss, ikke butikkens «før»-pris</li><li><Ico n="bell" />Sett prisvarsel på produktene du følger</li></ul>
      </section>
      {c.source === "demo" && <div className="notice"><Ico n="warn" /><span><b>Forhåndsvisning:</b> Tilbudene og prishistorikken under er demonstrasjonsdata, ikke ekte rabatter.</span></div>}

      <h2 className="fh2"><Ico n="pad" /> Spillkoder med prisfall</h2>
      {gd.drops.length ? (
        <div className="gdeals">{gd.drops.slice(0, 24).map((d) => <DealCard key={d.url} d={d} slug={game(d.gameId)?.slug} cover={game(d.gameId)?.cover} />)}</div>
      ) : <div className="empty">Vi har begynt å måle prisene på spillkoder. Når en pris faller minst 8 %, dukker den opp her automatisk.</div>}

      {gd.cheap.length > 0 && (
        <>
          <h2 className="fh2">Spill du kan kjøpe nå</h2>
          <p className="mute" style={{ marginTop: -6 }}>Laveste pris vi finner på digitale koder for spill i databasen vår. Ikke nødvendigvis på tilbud.</p>
          <div className="gdeals">{gd.cheap.slice(0, 24).map((d) => <DealCard key={d.url} d={d} slug={game(d.gameId)?.slug} cover={game(d.gameId)?.cover} />)}</div>
        </>
      )}

      <h2 className="fh2"><Ico n="gpu" /> Gamingutstyr med prisfall</h2>
      {pricedProducts || c.source === "demo" ? (
        <DealsList products={c.products} groups={Object.fromEntries(c.categories.map((k) => [k.id, k.group]))} catNames={Object.fromEntries(c.categories.map((k) => [k.id, k.name]))} />
      ) : <div className="empty">Prisfall på utstyr vises når vi har koblet på priser fra norske butikker. <Link href="/produkter">Se produktene</Link> i mellomtiden.</div>}
      <p className="sm mute" style={{ marginTop: 16 }}>Annonselenker: Noxygamer kan få provisjon ved kjøp. Priser i utenlandsk valuta er omregnet til NOK etter dagens kurs fra Norges Bank.</p>
    </div>
  );
}

function DealCard({ d, slug, cover }: { d: { title: string; platform: string | null; price: number; was: number | null; pct: number | null; url: string; image: string | null; merchant: string }; slug?: string; cover?: string | null }) {
  const img = cover ?? d.image;
  return (
    <article className="gdeal">
      <div className="gdimg">{img ? <img src={img} alt="" loading="lazy" referrerPolicy="no-referrer" /> : null}{d.pct != null && <span className="gdpct">{d.pct} %</span>}</div>
      <div className="gdb">
        <span className="sm mute">{d.merchant}{d.platform ? ` · ${d.platform}` : ""}</span>
        {slug ? <Link href={`/spill/${slug}`}><b>{d.title}</b></Link> : <b>{d.title}</b>}
        <span className="gdp"><b>{approxKr(d.price, true)}</b>{d.was && <s className="sm mute">{approxKr(d.was, true)}</s>}</span>
        <a className="btn sm2" href={d.url} target="_blank" rel="sponsored noopener noreferrer">Til butikken <Ico n="arrow" /></a>
      </div>
    </article>
  );
}
