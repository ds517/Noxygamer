import type { Metadata } from "next";
import Link from "next/link";
import { CATICON } from "@/lib/art";
import { kr } from "@/lib/calc";
import { getCatalog } from "@/lib/data";
import { Crumbs } from "@/components/blocks";
import { ProductCard } from "@/components/cards";
import { Art, Ico } from "@/components/svg";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Alle produktkategorier", description: "Utforsk gamingutstyr kategori for kategori: skjermkort, prosessorer, gaming-PC-er, laptoper, skjermer, headset, tastatur, mus, kontrollere og konsoller.", alternates: { canonical: "/produkter" } };

export default async function Page() {
  const c = await getCatalog();
  const tops = c.categories.map((k) => c.products.filter((p) => p.cat === k.id).sort((a, b) => b.idx - a.idx)[0]).filter(Boolean);
  return (
    <div className="wrap page">
      <Crumbs items={[["Produkter"]]} />
      <h1 className="ptitle">Alle produktkategorier</h1>
      <p className="mute" style={{ maxWidth: "70ch" }}>Utforsk gamingutstyr kategori for kategori, sammenlign spesifikasjoner og følg prisene.</p>
      <div className="catgrid">
        {c.categories.map((k) => {
          const n = c.products.filter((p) => p.cat === k.id);
          return (
            <Link className="catcard" key={k.id} href={`/produkter/${k.id}`}>
              <span className="cai"><Art type={CATICON[k.id]} seed={n[0]?.id ?? 0} /></span>
              <div><h2 style={{ fontSize: 18 }}>{k.name}</h2><p className="sm mute">{k.desc}</p><span className="sm"><b>{n.length}</b> produkter{n.some((p) => p.price > 0) ? ` · fra ${kr(Math.min(...n.filter((p) => p.price > 0).map((p) => p.price)))}` : ""}</span></div>
            </Link>
          );
        })}
      </div>
      <div className="panel" style={{ marginTop: 24 }}>
        <div className="ph"><h2><Ico n="flame" />Høyest indeks i hver kategori</h2></div>
        <div className="grid g4">{tops.map((p) => <ProductCard key={p.id} p={p} catName={c.categories.find((k) => k.id === p.cat)!.name} />)}</div>
      </div>
    </div>
  );
}
