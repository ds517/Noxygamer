import type { Metadata } from "next";
import { getCatalog } from "@/lib/data";
import { Crumbs } from "@/components/blocks";
import { Ico } from "@/components/svg";
import { DealsList } from "@/components/tools";

export const revalidate = 1800;
export const metadata: Metadata = { title: "Tilbud og prisfall på gamingutstyr", description: "Gamingprodukter med faktisk prisfall siste måned, basert på prishistorikk.", alternates: { canonical: "/tilbud" } };

export default async function Page() {
  const c = await getCatalog();
  return (
    <div className="wrap page">
      <Crumbs items={[["Tilbud"]]} />
      <h1 className="ptitle">Tilbud og prisfall</h1>
      <p className="mute" style={{ maxWidth: "72ch" }}>Produkter der prisen faktisk har falt minst 8 % siste måned. Vi viser bare prisfall vi har målt selv.</p>
      {c.source === "demo" && <div className="notice"><Ico n="warn" /><span><b>Forhåndsvisning:</b> Tilbudene og prishistorikken under er demonstrasjonsdata, ikke ekte rabatter.</span></div>}
      <DealsList products={c.products} groups={Object.fromEntries(c.categories.map((k) => [k.id, k.group]))} catNames={Object.fromEntries(c.categories.map((k) => [k.id, k.name]))} />
    </div>
  );
}
