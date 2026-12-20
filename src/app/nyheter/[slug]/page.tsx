import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fdate } from "@/lib/calc";
import { getCatalog } from "@/lib/data";
import { ArticleArt, articleImage, articleProductImage, Crumbs } from "@/components/blocks";
import { ArticleCard, FavButton, ProductCard, ShareButton } from "@/components/cards";
import { Demo, Ico } from "@/components/svg";

export const revalidate = 600;

export async function generateStaticParams() {
  return (await getCatalog()).articles.map((a) => ({ slug: a.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = (await getCatalog()).articles.find((x) => x.slug === slug);
  if (!a) return {};
  return { title: a.title, description: a.lead, alternates: { canonical: `/nyheter/${a.slug}` }, openGraph: { type: "article", title: a.title, description: a.lead, publishedTime: a.date } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await getCatalog();
  const a = c.articles.find((x) => x.slug === slug);
  if (!a) notFound();
  const rel = a.rel.map((id) => c.products.find((p) => p.id === id)).filter(Boolean) as typeof c.products;
  const more = c.articles.filter((x) => x.id !== a.id).slice(0, 3);
  const tag = a.cat === "Hardware" ? " blue" : a.cat === "Spillutgivelser" ? " or" : "";
  const catName = (id: string) => c.categories.find((k) => k.id === id)?.name ?? "";
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: a.title, description: a.lead, datePublished: a.date, author: { "@type": "Organization", name: "Noxygamer" } };
  return (
    <div className="wrap page art-page">
      <Crumbs items={[["Nyheter", "/nyheter"], [a.cat]]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <article className="panel article">
        <span className={"tag" + tag}>{a.cat.toUpperCase()}</span>
        <h1 className="ptitle">{a.title}</h1>
        <p className="lead">{a.lead}</p>
        <div className="sm mute meta">Redaksjonen {!c.live.articles && <Demo />} · <Ico n="cal" />{fdate(a.date)} · <Ico n="clock" />{a.min} min lesetid
          <span style={{ marginLeft: "auto", display: "flex", gap: 8 }}><FavButton t="a" id={a.id} name={a.title} big /><ShareButton /></span></div>
        <div className={`aimg h-${a.hue} ahero`}><ArticleArt a={a} c={c} /></div>
        {articleImage(a, c) && !a.image ? <p className="sm mute" style={{ marginTop: 4 }}>Bilde: IGDB.com</p> : !a.image && articleProductImage(a, c) ? <p className="sm mute" style={{ marginTop: 4 }}>Produktbilder: Open Icecat</p> : null}
        {a.body.map(([h, t]) => <section key={h}><h2>{h}</h2><p>{t}</p></section>)}
        {a.sources && <><h2>Kilder</h2><ul>{c.upcomingSources.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noopener">{t}</a></li>)}</ul></>}
      </article>
      {rel.length > 0 && <section className="panel" style={{ marginTop: 16 }}><div className="ph"><h2>Produkter i saken</h2><Link className="more" href={`/sammenlign?p=${rel.map((p) => p.slug).join(",")}`}>Sammenlign <Ico n="arrow" /></Link></div><div className="grid g4">{rel.map((p) => <ProductCard key={p.id} p={p} catName={catName(p.cat)} />)}</div></section>}
      <section className="panel news-box" style={{ marginTop: 16 }}><h3>Nyhetsbrev</h3><p className="mute sm" style={{ margin: "6px 0 0" }}>Ukentlig oppsummering av tilbud, guider og utgivelser kommer når e-posttjenesten er koblet til.</p></section>
      <section className="panel" style={{ marginTop: 16 }}><div className="ph"><h2>Les også</h2></div><div className="grid g3">{more.map((x) => <ArticleCard key={x.id} a={x} art={<ArticleArt a={x} c={c} />} />)}</div></section>
    </div>
  );
}
