import type { Metadata } from "next";
import { exactDate, MONTHS, pd } from "@/lib/calc";
import { getCatalog } from "@/lib/data";
import { Crumbs } from "@/components/blocks";
import { UpRow } from "@/components/widgets";
import type { Upcoming } from "@/lib/types";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Utgivelseskalender for spill", description: "Kommende spill med bekreftet utgivelsesdato for PC, PlayStation, Xbox og Nintendo. Følg spillene og se nedtelling til lansering.", alternates: { canonical: "/kalender" } };

export default async function Page() {
  const c = await getCatalog();
  const byM = new Map<string, Upcoming[]>();
  const sorted = [...c.upcoming].sort((a, b) => a.date.localeCompare(b.date));
  const later = sorted.filter((u) => !exactDate(u.date));
  for (const u of sorted.filter((x) => exactDate(x.date))) {
    const d = pd(u.date), k = `${d.getFullYear()}-${d.getMonth()}`;
    byM.set(k, [...(byM.get(k) ?? []), u]);
  }
  return (
    <div className="wrap page">
      <Crumbs items={[["Spill", "/spill"], ["Utgivelseskalender"]]} />
      <h1 className="ptitle">Utgivelseskalender</h1>
      <p className="mute" style={{ maxWidth: "70ch" }}>Spill med bekreftet utgivelsesdato. Trykk på bjella for å følge et spill, så ser du nedtellingen under varsler.</p>
      {[...byM].map(([k, list]) => {
        const [y, m] = k.split("-").map(Number);
        return <section className="panel" style={{ marginTop: 16 }} key={k}><div className="ph"><h2>{MONTHS[m]} {y}</h2></div><div className="uplist two">{list.map((u) => <UpRow key={u.name + u.date} u={u} />)}</div></section>;
      })}
      {later.length > 0 && (
        <section className="panel" style={{ marginTop: 16 }}>
          <div className="ph"><h2>Kommer senere – dato ikke satt</h2><span className="sm mute">{later.length} spill</span></div>
          <div className="uplist two">{later.slice(0, 60).map((u) => <UpRow key={u.name + u.date} u={u} />)}</div>
        </section>
      )}
      <p className="sm mute" style={{ marginTop: 14 }}>Kilder{c.live.games ? "" : ", sjekket 20. des 2026"}: {c.upcomingSources.map(([t, u], i) => <span key={u}>{i > 0 && " · "}<a href={u} target="_blank" rel="noopener">{t}</a></span>)}. Datoer kan bli endret av utgiverne.</p>
    </div>
  );
}
