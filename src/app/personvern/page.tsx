import type { Metadata } from "next";
import { Crumbs } from "@/components/blocks";
import { PrivacyActions } from "@/components/tools";

export const metadata: Metadata = { title: "Personvern og cookies", description: "Hvilke data Noxygamer lagrer, og hvordan du eksporterer eller sletter dem.", alternates: { canonical: "/personvern" } };

export default function Page() {
  return (
    <div className="wrap page">
      <Crumbs items={[["Personvern"]]} />
      <article className="panel article">
        <h1 className="ptitle">Personvern og cookies</h1>
        <p className="lead">Denne versjonen lagrer bare data lokalt i nettleseren din.</p>
        <h2>Hva lagres</h2>
        <p>Favoritter, sammenligninger, stemmer, prisvarsler, vurderinger og PC-bygg lagres i nettleserens lokale lagring. Ingenting av dette sendes til oss. Hvis du samtykker til statistikk, bruker vi Google Analytics 4 med anonymisert IP-adresse for å forstå hvordan siden brukes. Uten samtykke lastes ingen analyseverktøy, og vi bruker ingen annonsecookies.</p>
        <h2>Dine rettigheter</h2>
        <p>Du kan når som helst eksportere eller slette alle lokale data.</p>
        <PrivacyActions />
        <h2>Når kontoer kommer</h2>
        <p>Innlogging, nyhetsbrev og varsler på e-post vil kreve samtykke og håndteres i tråd med GDPR, med mulighet for innsyn, eksport og sletting.</p>
      </article>
    </div>
  );
}
