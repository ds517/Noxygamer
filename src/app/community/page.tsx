import type { Metadata } from "next";
import { getCatalog } from "@/lib/data";
import { Crumbs } from "@/components/blocks";
import { Demo, Ico } from "@/components/svg";
import { PollBox, SetupCard } from "@/components/widgets";

export const revalidate = 600;
export const metadata: Metadata = { title: "Community – avstemninger og oppsett", description: "Stem i gamingavstemninger og finn inspirasjon til gaming-oppsettet ditt.", alternates: { canonical: "/community" } };

export default async function Page() {
  const c = await getCatalog();
  const demo = !c.live.polls;
  return (
    <div className="wrap page">
      <Crumbs items={[["Community"]]} />
      <h1 className="ptitle">Community</h1>
      <p className="mute" style={{ maxWidth: "70ch" }}>Stem i avstemninger og finn inspirasjon til oppsettet ditt. Diskusjoner og opplasting av egne oppsett kommer med brukerkontoer.</p>
      <div className="grid g3" style={{ marginTop: 16 }}>{c.polls.map((p) => <div className="panel" key={p.id}><PollBox p={p} demo={demo} /></div>)}</div>
      {demo && <p className="sm mute"><Demo /> Stemmetallene inkluderer demostemmer. Din stemme lagres i nettleseren.</p>}
      {!c.live.products && <section className="panel" style={{ marginTop: 16 }}><div className="ph"><h2><Ico n="users" />Oppsett-inspirasjon</h2></div><div className="setups">{c.setups.map((s) => <SetupCard key={s.id} s={s} products={c.products} />)}</div></section>}
      <section className="panel" style={{ marginTop: 16 }}><div className="ph"><h2>Diskusjoner</h2></div><div className="empty">Diskusjonsforumet åpner når brukerkontoer og moderering er på plass.</div></section>
    </div>
  );
}
