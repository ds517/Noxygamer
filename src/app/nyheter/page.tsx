import type { Metadata } from "next";
import { getCatalog } from "@/lib/data";
import { ArticleArt, Crumbs } from "@/components/blocks";
import { ArticleCard } from "@/components/cards";
import { Demo } from "@/components/svg";

export const revalidate = 600;
export const metadata: Metadata = { title: "Nyheter og guider", description: "Hardware, spillutgivelser og kjøpsråd for gamere.", alternates: { canonical: "/nyheter" } };

export default async function Page() {
  const c = await getCatalog();
  const [a, b, ...rest] = c.articles;
  return (
    <div className="wrap page">
      <Crumbs items={[["Nyheter"]]} />
      <h1 className="ptitle">Nyheter og guider</h1>
      <p className="mute" style={{ maxWidth: "70ch" }}>Hardware, spillutgivelser og kjøpsråd. Alle saker skal kunne spores til kilder og gjennomgås av redaksjonen før publisering.</p>
      {a ? (
        <>
          <div className="newsgrid big" style={{ marginTop: 16 }}>{[a, b].filter(Boolean).map((x) => <ArticleCard key={x.id} a={x} big art={<ArticleArt a={x} products={c.products} />} />)}</div>
          <div className="grid g3" style={{ marginTop: 16 }}>{rest.map((x) => <ArticleCard key={x.id} a={x} art={<ArticleArt a={x} products={c.products} />} />)}</div>
        </>
      ) : <div className="empty">Ingen artikler publisert ennå.</div>}
      {c.source === "demo" && <p className="sm mute" style={{ marginTop: 14 }}><Demo /> Artiklene er eksempelinnhold.</p>}
    </div>
  );
}
