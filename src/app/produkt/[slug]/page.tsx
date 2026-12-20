import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATICON } from "@/lib/art";
import { chg, fmtSpec, kr } from "@/lib/calc";
import { getCatalog, getOffers, getPriceHistory, getProductBySlug, getProductExtra } from "@/lib/data";
import { ArticleArt, Chart, Crumbs } from "@/components/blocks";
import { ArticleCard, CompareButton, FavButton, ProductCard, RateStars, ShareButton } from "@/components/cards";
import { Demo, Ico } from "@/components/svg";
import { Gallery } from "@/components/gallery";
import { AlertButton, MerchantButton } from "@/components/tools";

export const revalidate = 3600;

// Bygg de første produktsidene på forhånd; resten lages ved første besøk og caches.
export async function generateStaticParams() {
  return (await getCatalog()).products.slice(0, 200).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return {};
  const cat = (await getCatalog()).categories.find((k) => k.id === p.cat);
  return { title: `${p.brand === "Noxygamer-bygg" ? p.name : p.brand + " " + p.name} – pris og spesifikasjoner`, description: `${p.price > 0 ? "Se pris, prisutvikling," : "Se bilder,"} spesifikasjoner og nøkkeltall for ${p.brand} ${p.name}. Sammenlign med andre ${cat?.name.toLowerCase() ?? "produkter"}.`, alternates: { canonical: `/produkt/${p.slug}` } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  const c = await getCatalog();
  const cat = c.categories.find((k) => k.id === p.cat)!;
  const [hist, offers, extra] = await Promise.all([getPriceHistory(p), getOffers(p), getProductExtra(p)]);
  const priced = p.price > 0;
  const sim = c.products
    .filter((x) => x.cat === p.cat && x.id !== p.id && x.demo === p.demo)
    .sort((a, b) => (priced ? Math.abs(a.price - p.price) - Math.abs(b.price - p.price) : (a.brand === p.brand ? 0 : 1) - (b.brand === p.brand ? 0 : 1)))
    .slice(0, 4);
  const rel = c.articles.filter((a) => a.rel.includes(p.id));
  const ch = chg(p);
  const vals = hist.map((h) => h.price);
  const updated = offers.map((o) => o.updatedAt).filter(Boolean).sort().pop();
  const specRows = cat.specs.filter(([k]) => p.s[k] !== undefined && p.s[k] !== null && p.s[k] !== "");
  const features = extra?.features ?? [];
  const highlights = extra?.highlights ?? [];
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: `${p.brand} ${p.name}`, brand: { "@type": "Brand", name: p.brand }, category: cat.name,
    ...(p.image ? { image: [p.image, ...(extra?.gallery ?? []).slice(0, 4)] } : {}),
    ...(extra?.summary ? { description: extra.summary } : {}),
    ...(extra?.ean ? { gtin13: extra.ean } : {}),
    ...(extra?.mpn ? { mpn: extra.mpn } : {}),
    ...(!p.demo && offers.length ? { offers: { "@type": "AggregateOffer", priceCurrency: "NOK", lowPrice: Math.min(...offers.map((o) => o.price)), highPrice: Math.max(...offers.map((o) => o.price)), offerCount: offers.length } } : {}),
  };
  return (
    <div className="wrap page">
      <Crumbs items={[["Produkter", "/produkter"], [cat.name, `/produkter/${cat.id}`], [p.name]]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <section className="pdtop">
        <div className="panel pdart">
          <FavButton t="p" id={p.id} name={p.name} />
          <Gallery image={p.image} gallery={extra?.gallery ?? []} type={CATICON[p.cat]} seed={p.id} alt={`${p.brand} ${p.name}`} />
          {(extra?.source ?? p.imageSource) === "icecat" && <div className="credit">Bilder og produktdata: <a href="https://icecat.biz" target="_blank" rel="noopener">Open Icecat</a></div>}
        </div>
        <div className="panel pdinfo">
          <div className="sm mute">{p.brand} · {cat.name}</div>
          <h1 className="ptitle" style={{ fontSize: "clamp(26px,3.2vw,38px)" }}>{p.name}</h1>
          {p.idx > 0 && <div className="stars"><Ico n="star" />{p.idx.toFixed(1)} <span className="mute sm" style={{ fontWeight: 500 }}>Noxygamer-indeks (beregnet)</span></div>}
          {highlights.length > 0 && <ul className="hl">{highlights.slice(0, 6).map((h) => <li key={h}><Ico n="check" />{h}</li>)}</ul>}
          {priced ? (
            <>
              <div className="bigprice"><span className="sm mute">Laveste pris {p.demo && <Demo />}</span><b>{kr(p.price)}</b>{ch !== 0 && <span className={"pchg" + (ch > 0 ? " rise" : "")}>{ch > 0 ? "+" : ""}{ch} % siste måned</span>}</div>
              <div className="pdact"><CompareButton p={p} catName={cat.name} /><AlertButton p={p} /><ShareButton /></div>
              <div className="scroll">
                <table className="spec merch">
                  <thead><tr><th>Butikk {p.demo && <Demo />}</th><th>Pris</th><th>Levering</th><th /></tr></thead>
                  <tbody>{offers.map((o, i) => <tr key={o.merchant}><td><b>{o.merchant}</b></td><td><b>{kr(o.price)}</b></td><td className="sm">{o.stock}</td><td><MerchantButton url={o.url} primary={i === 0} /></td></tr>)}</tbody>
                </table>
              </div>
              <p className="sm mute" style={{ margin: "8px 0 0" }}>{p.demo ? "Butikklenker blir affiliate-lenker når butikkfeedene er koblet til." : `Annonselenker: Noxygamer kan få provisjon ved kjøp. Sist oppdatert: ${updated ? new Date(updated).toLocaleString("nb-NO") : "ukjent"}.`}</p>
            </>
          ) : (
            <>
              <div className="soonbox"><b>Pris kommer snart</b><span className="sm">Vi kobler på norske nettbutikker fortløpende. Lagre produktet som favoritt, så finner du det raskt igjen når prisene er på plass.</span></div>
              <div className="pdact"><CompareButton p={p} catName={cat.name} /><ShareButton /></div>
            </>
          )}
        </div>
      </section>
      {extra?.summary && (
        <section className="panel" style={{ marginTop: 16 }}>
          <div className="ph"><h2>Om produktet</h2></div>
          <p className="lead2">{extra.summary}</p>
          {extra.description && <div className="pdesc" dangerouslySetInnerHTML={{ __html: extra.description }} />}
        </section>
      )}
      <section className="pdgrid">
        <div className="panel">
          <div className="ph"><h2>Nøkkeltall</h2></div>
          <table className="spec"><tbody>
            {specRows.map(([k, l, u, d]) => <tr key={k}><th>{l}</th><td>{fmtSpec(p.s[k], u, d)}</td></tr>)}
            <tr><th>Merke</th><td>{p.brand}</td></tr>
            {extra?.mpn && <tr><th>Produktkode</th><td>{extra.mpn}</td></tr>}
            {extra?.ean && <tr><th>EAN</th><td>{extra.ean}</td></tr>}
          </tbody></table>
        </div>
        {priced ? (
          <div className="panel">
            <div className="ph"><h2>Prisutvikling {p.demo && <Demo />}</h2><span className="sm mute">{hist.length > 1 ? `${hist.length} målinger` : ""}</span></div>
            <Chart pts={hist} />
            {vals.length > 1 && <div className="pstat"><div><span className="sm mute">Laveste</span><b>{kr(Math.min(...vals))}</b></div><div><span className="sm mute">Høyeste</span><b>{kr(Math.max(...vals))}</b></div><div><span className="sm mute">Nå</span><b>{kr(p.price)}</b></div></div>}
          </div>
        ) : (
          <div className="panel"><div className="ph"><h2>Din vurdering</h2></div><p className="sm mute" style={{ marginTop: 0 }}>Har du brukt {p.name}? Gi din egen vurdering (lagres i nettleseren din).</p><RateStars id={p.id} /><p className="sm"><Link className="more" href="/anmeldelser">Skriv en fullstendig vurdering <Ico n="arrow" /></Link></p></div>
        )}
        {(p.pros.length > 0 || p.cons.length > 0) && <div className="panel"><div className="ph"><h2>Fordeler og ulemper</h2></div><div className="pros"><ul className="pl">{p.pros.map((x) => <li key={x}><Ico n="check" />{x}</li>)}</ul><ul className="cl">{p.cons.map((x) => <li key={x}><Ico n="warn" />{x}</li>)}</ul></div></div>}
        {priced && <div className="panel"><div className="ph"><h2>Din vurdering</h2></div><p className="sm mute" style={{ marginTop: 0 }}>Ingen redaksjonell anmeldelse er publisert ennå. Gi din egen vurdering (lagres i nettleseren din).</p><RateStars id={p.id} /><p className="sm"><Link className="more" href="/anmeldelser">Skriv en fullstendig vurdering <Ico n="arrow" /></Link></p></div>}
      </section>
      {features.length > 0 && (
        <section className="panel" style={{ marginTop: 16 }}>
          <div className="ph"><h2>Alle spesifikasjoner</h2><span className="sm mute">Fra produsenten via Open Icecat</span></div>
          <div className="fgroups">
            {features.map(([g, rows]) => (
              <div key={g} className="fgroup">
                <h3>{g}</h3>
                <table className="spec"><tbody>{rows.map(([n, v], i) => <tr key={n + i}><th>{n}</th><td>{v}</td></tr>)}</tbody></table>
              </div>
            ))}
          </div>
        </section>
      )}
      {sim.length > 0 && (
        <section className="panel" style={{ marginTop: 16 }}>
          <div className="ph"><h2>Lignende {cat.name.toLowerCase()}</h2><Link className="more" href={`/sammenlign?p=${[p, ...sim.slice(0, 2)].map((x) => x.slug).join(",")}`}>Sammenlign med disse <Ico n="arrow" /></Link></div>
          <div className="grid g4">{sim.map((x) => <ProductCard key={x.id} p={x} catName={cat.name} />)}</div>
        </section>
      )}
      {rel.length > 0 && <section className="panel" style={{ marginTop: 16 }}><div className="ph"><h2>Relaterte artikler</h2></div><div className="grid g3">{rel.map((a) => <ArticleCard key={a.id} a={a} art={<ArticleArt a={a} c={c} />} />)}</div></section>}
    </div>
  );
}
