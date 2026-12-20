import type { Metadata } from "next";
import { getCatalog } from "@/lib/data";
import { Crumbs } from "@/components/blocks";
import { PcBuilder } from "@/components/tools";

export const revalidate = 3600;
export const metadata: Metadata = { title: "PC-bygger – bygg din egen gaming-PC", description: "Velg prosessor, hovedkort, skjermkort og resten. Vi sjekker kompatibilitet og strømbehov og viser totalpris.", alternates: { canonical: "/pc-bygger" } };

export default async function Page() {
  const c = await getCatalog();
  return (
    <div className="wrap page">
      <Crumbs items={[["Tester og guider", "/tester"], ["PC-bygger"]]} />
      <h1 className="ptitle">PC-bygger</h1>
      <p className="mute" style={{ maxWidth: "70ch" }}>Velg deler, så sjekker vi at de passer sammen og at strømforsyningen er stor nok. Start fra et forslag eller bygg fra bunnen.</p>
      <PcBuilder products={c.products} extra={c.builderExtra} />
    </div>
  );
}
