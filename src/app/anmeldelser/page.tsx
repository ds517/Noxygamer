import type { Metadata } from "next";
import { getCatalog } from "@/lib/data";
import { Crumbs } from "@/components/blocks";
import { Ico } from "@/components/svg";
import { ReviewsTool } from "@/components/tools";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Anmeldelser og vurderinger", description: "Redaksjonelle anmeldelser og brukervurderinger av gamingutstyr og spill, holdt tydelig adskilt.", alternates: { canonical: "/anmeldelser" } };

const CRIT = [["Ytelse", "Målt i våre egne tester"], ["Byggekvalitet", "Materialer og holdbarhet"], ["Prisverdi", "Hva du får for pengene"], ["Funksjoner", "Utstyr og programvare"], ["Brukeropplevelse", "Komfort og daglig bruk"]];

export default async function Page() {
  const c = await getCatalog();
  return (
    <div className="wrap page">
      <Crumbs items={[["Anmeldelser"]]} />
      <h1 className="ptitle">Anmeldelser og vurderinger</h1>
      <p className="mute" style={{ maxWidth: "72ch" }}>Noxygamer skiller tydelig mellom redaksjonelle anmeldelser og brukernes vurderinger. Vi publiserer aldri oppdiktede anmeldelser eller karakterer.</p>
      <section className="row2" style={{ marginTop: 16 }}>
        <div className="panel">
          <div className="ph"><h2><Ico n="trophy" />Redaksjonelle anmeldelser</h2></div>
          <div className="empty">Ingen redaksjonelle anmeldelser er publisert ennå. Når redaksjonen har testet et produkt, vises anmeldelsen her med karakterer for hvert kriterium.</div>
          <h3 style={{ margin: "18px 0 8px", fontSize: 17 }}>Slik vurderer vi</h3>
          <div className="crit">{CRIT.map(([t, d]) => <div key={t}><b>{t}</b><span className="sm mute">{d}</span></div>)}</div>
        </div>
        <ReviewsTool cats={c.categories} products={c.products} games={c.games} />
      </section>
    </div>
  );
}
