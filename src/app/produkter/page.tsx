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
  const anyIdx = c.products.some((p) => p.idx > 0);
  const rank = (a: (typeof c.products)[number], b: (typeof c.products)[number]) => (anyIdx ? b.idx - a.idx : (b.hot ?? 0) - (a.hot ?? 0) || Number(!!b.image) - Number(!!a.image));
  const tops = c.categories.map((k) => c.products.filter((p) => p.cat === k.id).sort(rank)[0]).filter(Boolean);
  const cats = c.categories.filter((k) => c.products.some((p) => p.cat === k.id));
  return (
    <div className="wrap page">
      <Crumbs items={[["Produkter"]]} />
      <h1 className="ptitle">Alle produktkategorier</h1>
      <p className="mute" style={{ maxWidth: "70ch" }}>Utforsk gamingutstyr kategori for kategori, sammenlign spesifikasjoner og følg prisene.</p>
      <div className="catgrid">
        {cats.map((k) => {
          const n = c.products.filter((p) => p.cat === k.id);
          const pic = [...n].sort(rank).find((p) => p.image);
          return (
            <Link className="catcard" key={k.id} href={`/produkter/${k.id}`}>
              <span className={"cai" + (pic ? " photo" : "")}>{pic ? <img src={pic.image!} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <Art type={CATICON[k.id]} seed={n[0]?.id ?? 0} />}</span>
              <div><h2 style={{ fontSize: 18 }}>{k.name}</h2><p className="sm mute">{k.desc}</p><span className="sm"><b>{n.length}</b> produkter{n.some((p) => p.price > 0) ? ` · fra ${kr(Math.min(...n.filter((p) => p.price > 0).map((p) => p.price)))}` : ""}</span></div>
            </Link>
          );
        })}
      </div>
      <div className="panel" style={{ marginTop: 24 }}>
        <div className="ph"><h2><Ico n="flame" />{anyIdx ? "Høyest indeks i hver kategori" : "Populært nå i hver kategori"}</h2></div>
        <div className="grid g4">{tops.map((p) => <ProductCard key={p.id} p={p} catName={c.categories.find((k) => k.id === p.cat)!.name} />)}</div>
      </div>
    </div>
  );
}
