# Noxygamer

Gamingplattform for å finne, sammenligne og velge gamingprodukter og spill.

**Status:** Fase 2 – Next.js + Supabase. Kjører med demonstrasjonsdata til databasen og datakildene er koblet til.

## Teknologi

| Del | Valg |
| --- | --- |
| App | Next.js 16 (App Router), TypeScript, React 19 |
| Database | Supabase (PostgreSQL med RLS), EU-region |
| Hosting | Vercel (`fra1`), nattlige cron-jobber |
| Priser og produktbilder | Affiliate-feeder (Adtraction, Awin) – CSV/XML |
| Spilldata | IGDB.com (via Twitch-utviklerkonto) |
| Analyse | Google Analytics 4, bare etter samtykke |

## Sider

`/` · `/produkter` · `/produkter/[kategori]` · `/produkt/[slug]` · `/spill` · `/spill/[slug]` · `/kalender` · `/sammenlign?p=slug1,slug2` · `/nyheter` · `/nyheter/[slug]` · `/anmeldelser` · `/tester` · `/tester/[id]` · `/pc-bygger` · `/community` · `/tilbud` · `/favoritter` · `/om` · `/personvern` · `/sitemap.xml` · `/robots.txt`

## Datakilde

`src/lib/data/index.ts` er eneste inngang. Med `DATA_SOURCE=demo` (standard) brukes `src/lib/demo/raw.ts`. Med `DATA_SOURCE=supabase` leses katalogen fra databasen. Sidene endres ikke.

## Automatikk

| Jobb | Når (UTC) | Hva |
| --- | --- | --- |
| `/api/cron/feeds` | 02:17 | Henter butikkfeeder, matcher varer på EAN, oppretter nye varer med tydelig kategori, oppdaterer tilbud og prishistorikk |
| `/api/cron/igdb` | 03:43 | Henter kommende og populære spill, covere, skjermbilder og utgivelsesdatoer |

Varer uten sikker kategori lagres i `feed_items` og venter på plassering i admin (fase 4). Tilbud vises bare ved faktisk målt prisfall (minst 8 % mot ~30 dager siden).

## Oppsett

1. `npm install`
2. Kopier `.env.example` til `.env.local` (lokalt) eller legg variablene inn i Vercel.
3. Supabase: kjør `supabase/migrations/*.sql` og deretter `supabase/seed.sql` (SQL Editor eller `supabase db push`).
4. Legg butikkene inn i `merchants` med `feed_url` fra Adtraction/Awin.
5. `npm run dev`

## Søkemotorer

Siden er stengt for indeksering til `NEXT_PUBLIC_ALLOW_INDEXING=true`. Verifisering for Google Search Console og Bing settes med `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` og `NEXT_PUBLIC_BING_SITE_VERIFICATION`. Sitemap: `/sitemap.xml`.

## Kvalitet

`npm run typecheck` · `npm run lint` · `npm test` (feed-tolking) · `npm run build`

## Fase 1

Den første statiske forhåndsvisningen ligger i `legacy/` for referanse.

## Neste fase

Fase 3: koble til Supabase, feeder og IGDB med ekte nøkler. Fase 4: innlogging, admin/CMS (artikler med planlegging og kildekrav, produkter, quizer, avstemninger), prisvarsler på e-post, avstemninger med spam-vern.
