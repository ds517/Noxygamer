import type { Metadata } from "next";
import { Crumbs } from "@/components/blocks";

export const metadata: Metadata = { title: "Om Noxygamer", description: "Hvordan Noxygamer jobber, tjener penger og holder redaksjonelt innhold adskilt fra annonser.", alternates: { canonical: "/om" } };

export default function Page() {
  return (
    <div className="wrap page">
      <Crumbs items={[["Om Noxygamer"]]} />
      <article className="panel article">
        <h1 className="ptitle">Om Noxygamer</h1>
        <p className="lead">Noxygamer samler produktsammenligning, spilldatabase, guider, tester og avstemninger på ett sted.</p>
        <h2 id="affiliate">Hvordan vi tjener penger</h2>
        <p>Når du kjøper via lenker til butikker kan vi få provisjon (affiliate). Det koster deg ingenting og påvirker aldri rangeringer eller indekser. Lenkene er merket som annonselenker. Sponsede plasseringer merkes alltid «Sponset».</p>
        <h2>Redaksjonelle prinsipper</h2>
        <p>Vi publiserer ikke uverifiserte nyheter, oppdiktede anmeldelser eller rabatter som ikke finnes. Alle saker skal kunne spores til kilder. Redaksjonelt innhold, brukervurderinger og kommersielle plasseringer holdes tydelig adskilt.</p>
        <h2>Datakilder</h2>
        <p>Priser, produktbilder og lagerstatus hentes fra butikkenes produktfeeder. Spilldata, covere og utgivelsesdatoer hentes fra IGDB.com. Noxygamer-indeksen beregnes fra spesifikasjoner og pris innen hver kategori.</p>
      </article>
    </div>
  );
}
