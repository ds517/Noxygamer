import type { Metadata } from "next";
import { getCatalog } from "@/lib/data";
import { demoCatalog } from "@/lib/data/demo";
import { Crumbs } from "@/components/blocks";
import { PcBuilder } from "@/components/tools";

export const revalidate = 3600;
export const metadata: Metadata = { title: "PC-bygger – bygg din egen gaming-PC", description: "Velg prosessor, hovedkort, skjermkort og resten. Vi sjekker kompatibilitet og strømbehov og viser totalpris.", alternates: { canonical: "/pc-bygger" } };

export default async function Page() {
  const c = await getCatalog();
  // Byggeren trenger priser og sokkel/effekt per del. Til butikkprisene er på plass brukes eksempeldeler (merket «Eksempel»).
  const ready = ["prosessorer", "skjermkort", "lagring"].every((k) => c.products.some((p) => p.cat === k && p.price > 0 && (k !== "prosessorer" || p.s.sock)));
  const parts = ready ? c.products : demoCatalog().products;
  return (
    <div className="wrap page">
      <Crumbs items={[["Tester og guider", "/tester"], ["PC-bygger"]]} />
      <h1 className="ptitle">PC-bygger</h1>
      <p className="mute" style={{ maxWidth: "70ch" }}>Velg deler, så sjekker vi at de passer sammen og at strømforsyningen er stor nok. Start fra et forslag eller bygg fra bunnen.</p>
      {!ready && <p className="notice sm" style={{ maxWidth: "70ch" }}>Delene og prisene i byggeren er foreløpig eksempler. Ekte priser kommer når butikkene er koblet på.</p>}
      <PcBuilder products={parts} extra={c.builderExtra} />
    </div>
  );
}
