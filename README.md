# Noxygamer

Gamingplattform for å finne, sammenligne og velge gamingprodukter og spill.

**Status:** Fase 1, frontend-forhåndsvisning. Alle sider og funksjoner virker i nettleseren, med tydelig merket demonstrasjonsdata.

## Innhold

- Forside med karusell, kategorier, populære produkter, avstemning, nyheter, utgivelseskalender, tester og tilbud
- Produktkategorier med filtre, produktsider med spesifikasjoner, prisutvikling, fordeler/ulemper og prisvarsel
- Sammenligning av opptil 4 produkter med uthevede forskjeller, lagring og delbar lenke
- Spilldatabase med filtre, spillsider og utgivelseskalender med nedtelling
- Nyheter og guider, anmeldelsessystem (redaksjon og brukere holdes adskilt)
- Quizmotor med 7 tester, PC-bygger med kompatibilitetssjekk
- Avstemninger, oppsett-inspirasjon, favoritter, globalt søk, personvern med eksport og sletting

## Filer

| Fil | Innhold |
| --- | --- |
| `index.html` | Oppsett og stiler |
| `data.js` | Data (demo). Byttes ut med dataleverandører i fase 2 |
| `app.js` | Ruting, visninger og logikk |

## Hosting

Statisk side. På Vercel: importer repoet, velg «Other» som rammeverk og trykk Deploy.

## Demodata

Priser, prisutvikling, tilbud, indekser og stemmetall er eksempler. Utgivelsesdatoer i kalenderen er hentet fra offentlige lister 20.12.2026.

## Neste fase

Next.js + Supabase (samme stack som Noxywave): brukerkontoer, admin/CMS, affiliate-feeder (Adtraction/Awin) for ekte priser, spill-API (IGDB), prisvarsler på e-post, SEO-sider.
