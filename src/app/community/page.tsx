import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/data";
import { Crumbs } from "@/components/blocks";
import { Demo, Ico } from "@/components/svg";
import { PollBox, SetupCard } from "@/components/widgets";
import { FINDERS } from "@/lib/finders";

export const revalidate = 600;
export const metadata: Metadata = { title: "Community – ukens avstemning og mer", description: "Stem i ukens gamingavstemning, se hva andre gamere mener, og test deg selv.", alternates: { canonical: "/community" } };

export default async function Page() {
  const c = await getCatalog();
  const demo = !c.live.polls;
  const weekly = c.polls.find((p) => p.id.startsWith("uke-"));
  const rest = c.polls.filter((p) => p !== weekly);
  const fun = FINDERS.filter((f) => f.tag !== "Produktfinner");
  return (
    <div className="wrap page">
      <Crumbs items={[["Community"]]} />
      <section className="thero chero">
        <div>
          <span className="fbadge">Community</span>
          <h1>Hva mener norske gamere?</h1>
          <p className="lead">En ny avstemning hver mandag. Stem, se resultatene live, og sammenlign deg med andre.</p>
        </div>
        <ul className="thl"><li><Ico n="chart" />Ny avstemning hver uke</li><li><Ico n="users" />Anonyme stemmer, én per person</li><li><Ico n="trophy" />Tester og quizer å utfordre vennene med</li></ul>
      </section>
      <div className="cgrid">
        {weekly && <div className="panel cweek"><PollBox p={weekly} demo={demo} featured /></div>}
        {rest.map((p) => <div className="panel" key={p.id}><PollBox p={p} demo={demo} /></div>)}
      </div>
      {demo && <p className="sm mute"><Demo /> Stemmetallene inkluderer demostemmer.</p>}
      <section className="panel" style={{ marginTop: 16 }}>
        <div className="ph"><h2><Ico n="trophy" />Utfordre vennene dine</h2><Link className="more" href="/tester">Alle tester <Ico n="arrow" /></Link></div>
        <div className="cfun">{fun.map((f) => <Link key={f.id} className="cfc" href={`/tester/${f.id}`}><span className="qi"><Ico n={f.icon} /></span><span><b>{f.title}</b><span className="sm mute">{f.desc}</span></span><Ico n="arrow" /></Link>)}</div>
      </section>
      {!c.live.products && <section className="panel" style={{ marginTop: 16 }}><div className="ph"><h2><Ico n="users" />Oppsett-inspirasjon</h2></div><div className="setups">{c.setups.map((s) => <SetupCard key={s.id} s={s} products={c.products} />)}</div></section>}
      <section className="panel csoon" style={{ marginTop: 16 }}>
        <div><span className="tag navy">Under arbeid</span><h2>Forum og profiler</h2><p className="mute">Vi bygger et forum der du kan diskutere spill og utstyr, vise frem oppsettet ditt og følge andre gamere. Det åpner når innlogging og moderering er på plass, så det blir et trygt sted å være.</p></div>
        <ul className="thl dark"><li><Ico n="news" />Diskusjoner om spill og hardware</li><li><Ico n="users" />Profiler med oppsett og favoritter</li><li><Ico n="check" />Moderering og tydelige regler</li></ul>
      </section>
    </div>
  );
}
