import type { Metadata } from "next";
import { Suspense } from "react";
import { getCatalog } from "@/lib/data";
import { Crumbs } from "@/components/blocks";
import { CompareTool } from "@/components/tools";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Sammenlign gamingprodukter side om side", description: "Sammenlign opptil fire skjermkort, prosessorer, skjermer, headset, konsoller og mer. Se forskjeller, beste verdi og pris side om side.", alternates: { canonical: "/sammenlign" } };

export default async function Page() {
  const c = await getCatalog();
  return (
    <div className="wrap page">
      <Crumbs items={[["Sammenlign"]]} />
      <div className="khead"><div><h1 className="ptitle">Sammenlign produkter</h1><p className="mute">Velg kategori og opptil 4 produkter. Forskjeller og beste verdi markeres automatisk.</p></div></div>
      <Suspense fallback={<div className="empty">Laster …</div>}><CompareTool cats={c.categories} products={c.products} demo={c.source === "demo"} /></Suspense>
    </div>
  );
}
