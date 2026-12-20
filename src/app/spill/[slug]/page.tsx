import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fmtRelease, kr } from "@/lib/calc";
import { getCatalog } from "@/lib/data";
import { Crumbs } from "@/components/blocks";
import { FavButton, GameCard, RateStars, ShareButton } from "@/components/cards";
import { Cover, Demo } from "@/components/svg";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getCatalog()).games.map((g) => ({ slug: g.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = (await getCatalog()).games.find((x) => x.slug === slug);
  if (!g) return {};
  return { title: `${g.name} (${g.year}) – plattformer, sjanger og info`, description: `${g.desc} Utviklet av ${g.dev}. Tilgjengelig på ${g.plat.join(", ")}.`.slice(0, 300), alternates: { canonical: `/spill/${g.slug}` } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await getCatalog();
  const g = c.games.find((x) => x.slug === slug);
  if (!g) notFound();
  const rel = c.games.filter((x) => x.id !== g.id && x.genres.some((y) => g.genres.includes(y))).slice(0, 5);
  const ld = { "@context": "https://schema.org", "@type": "VideoGame", name: g.name, genre: g.genres, gamePlatform: g.plat, author: { "@type": "Organization", name: g.dev }, publisher: { "@type": "Organization", name: g.pub }, datePublished: String(g.year) };
  return (
    <div className="wrap page">
      <Crumbs items={[["Spill", "/spill"], [g.name]]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <section className="gtop">
        <div className="gcov"><Cover g={g} /></div>
        <div className="panel">
          <div className="sm mute">{g.dev} · {g.year}</div>
          <h1 className="ptitle">{g.name}</h1>
          <div className="plats big">{g.plat.map((x) => <span key={x}>{x}</span>)}</div>
          <p style={{ maxWidth: "65ch" }}>{g.desc}</p>
          <div className="pdact"><FavButton t="g" id={g.id} name={g.name} big /><ShareButton /></div>
          <table className="spec"><tbody>
            <tr><th>Utvikler</th><td>{g.dev}</td></tr><tr><th>Utgiver</th><td>{g.pub}</td></tr><tr><th>Utgitt</th><td>{g.year || "Ikke fastsatt"}</td></tr>
            <tr><th>Sjangre</th><td>{g.genres.join(", ")}</td></tr><tr><th>Flerspiller</th><td>{g.mp ? "Ja" : "Nei"}</td></tr><tr><th>Gratis å spille</th><td>{g.f2p ? "Ja" : "Nei"}</td></tr>
            <tr><th>Aldersgrense</th><td>{g.pegi ? "PEGI " + g.pegi : "Ikke registrert ennå"}</td></tr>
            {g.release && <tr><th>Utgivelsesdato</th><td>{fmtRelease(g.release)}</td></tr>}
            {g.f2p ? <tr><th>Pris</th><td>Gratis</td></tr> : g.price != null ? <tr><th>Pris</th><td>{kr(g.price)} {!c.live.games && <Demo />}</td></tr> : null}
          </tbody></table>
        </div>
      </section>
      <section className="pdgrid">
        <div className="panel"><div className="ph"><h2>Skjermbilder</h2></div>
          {g.screenshots.length ? <div className="shots">{g.screenshots.slice(0, 6).map((s) =>   <img key={s} src={s} alt={`Skjermbilde fra ${g.name}`} loading="lazy" />)}</div> : <div className="empty">Skjermbilder hentes fra IGDB når spilldatabasen er koblet til.</div>}
        </div>
        <div className="panel"><div className="ph"><h2>Din vurdering</h2></div><RateStars id={g.id} /><p className="sm mute">Lagres i nettleseren din. Fellesvurderinger kommer med brukerkontoer.</p></div>
      </section>
      {rel.length > 0 && <section className="panel" style={{ marginTop: 16 }}><div className="ph"><h2>Lignende spill</h2></div><div className="grid ggrid">{rel.map((x) => <GameCard key={x.id} g={x} />)}</div></section>}
    </div>
  );
}
