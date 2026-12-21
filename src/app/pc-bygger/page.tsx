import type { Metadata } from "next";
import { getCatalog } from "@/lib/data";
import { Crumbs } from "@/components/blocks";
import { PcBuilder2 } from "@/components/builder";

export const revalidate = 3600;
export const metadata: Metadata = { title: "PC-bygger – bygg din egen gaming-PC", description: "Velg prosessor, kjøler, hovedkort, minne, skjermkort, lagring, strømforsyning og kabinett. Vi sjekker sokkel, minnetype, størrelser og strømbehov.", alternates: { canonical: "/pc-bygger" } };

export default async function Page() {
  const c = await getCatalog();
  const products = c.products.filter((p) => ["prosessorer", "skjermkort", "lagring"].includes(p.cat));
  return (
    <div className="wrap page">
      <Crumbs items={[["Tester og guider", "/tester"], ["PC-bygger"]]} />
      <section className="thero bhero">
        <div>
          <span className="fbadge">PC-bygger</span>
          <h1>Bygg din gaming-PC</h1>
          <p className="lead">Velg deler fra bunnen eller start fra et forslag. Vi sjekker sokkel, minnetype, formfaktor, lengden på skjermkortet, kjølerhøyde og strømbehov mens du bygger.</p>
        </div>
        <ul className="thl"><li>Over 15 kompatibilitetssjekker</li><li>Strømberegning med anbefalt PSU</li><li>Del bygget med en lenke</li></ul>
      </section>
      <PcBuilder2 products={products} />
    </div>
  );
}
