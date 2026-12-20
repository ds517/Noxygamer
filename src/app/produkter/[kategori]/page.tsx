import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATICON } from "@/lib/art";
import { getCatalog } from "@/lib/data";
import { Crumbs } from "@/components/blocks";
import { Art, Demo } from "@/components/svg";
import { CategoryBrowser } from "@/components/tools";

export const revalidate = 3600;

export async function generateStaticParams() {
  const c = await getCatalog();
  return c.categories.map((k) => ({ kategori: k.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ kategori: string }> }): Promise<Metadata> {
  const { kategori } = await params;
  const k = (await getCatalog()).categories.find((x) => x.id === kategori);
  if (!k) return {};
  return { title: `${k.name} – sammenlign priser og spesifikasjoner`, description: `${k.desc} Sammenlign ${k.name.toLowerCase()} side om side, følg prisutviklingen og finn mest for pengene.`, alternates: { canonical: `/produkter/${k.id}` } };
}

export default async function Page({ params }: { params: Promise<{ kategori: string }> }) {
  const { kategori } = await params;
  const c = await getCatalog();
  const k = c.categories.find((x) => x.id === kategori);
  if (!k) notFound();
  const items = c.products.filter((p) => p.cat === k.id);
  return (
    <div className="wrap page">
      <Crumbs items={[["Produkter", "/produkter"], [k.name]]} />
      <div className="khead"><div><h1 className="ptitle">{k.name}</h1><p className="mute">{k.desc}</p></div><span className="kicon"><Art type={CATICON[k.id]} seed={1} /></span></div>
      {items.length ? <CategoryBrowser cat={k} items={items} /> : <div className="empty">Ingen produkter i denne kategorien ennå.</div>}
      <p className="sm mute" style={{ marginTop: 14 }}>{c.source === "demo" && <><Demo /> Priser er eksempler. </>}«Indeks» er beregnet fra spesifikasjoner og pris innen kategorien, ikke en anmeldelse.</p>
    </div>
  );
}
