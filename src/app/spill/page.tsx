import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { exactDate, daysUntil } from "@/lib/calc";
import { getCatalog } from "@/lib/data";
import { Crumbs } from "@/components/blocks";
import { Demo, Ico } from "@/components/svg";
import { GameBrowser } from "@/components/tools";
import { UpRow } from "@/components/widgets";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Spilldatabase – finn spill etter plattform og sjanger", description: "Utforsk spill for PC, PlayStation, Xbox, Nintendo Switch og mobil. Filtrer på sjanger, flerspiller og gratis å spille.", alternates: { canonical: "/spill" } };

export default async function Page() {
  const c = await getCatalog();
  return (
    <div className="wrap page">
      <Crumbs items={[["Spill"]]} />
      <div className="khead">
        <div><h1 className="ptitle">Spilldatabase</h1><p className="mute">Finn spill etter plattform, sjanger og spillestil. Følg kommende spill i kalenderen.</p></div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><Link className="btn navy" href="/kalender"><Ico n="cal" />Utgivelseskalender</Link><Link className="btn ghost" href="/tester/spill"><Ico n="quiz" />Finn ditt neste spill</Link></div>
      </div>
      <Suspense fallback={<div className="empty">Laster spill …</div>}><GameBrowser games={c.games} /></Suspense>
      <section className="panel" style={{ marginTop: 24 }}>
        <div className="ph"><h2><Ico n="cal" />Kommer snart</h2><Link className="more" href="/kalender">Hele kalenderen <Ico n="arrow" /></Link></div>
        <div className="uplist two">{c.upcoming.filter((u) => daysUntil(u.date) >= 0 && exactDate(u.date)).slice(0, 6).map((u) => <UpRow key={u.name + u.date} u={u} />)}</div>
      </section>
      <p className="sm mute">{c.live.games ? <>Spilldata og bilder fra <a href="https://www.igdb.com" target="_blank" rel="noopener">IGDB.com</a>.</> : <><Demo /> Spillpriser er eksempler.</>}</p>
    </div>
  );
}
