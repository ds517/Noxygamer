import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { getCatalog } from "@/lib/data";
import { Header, type SearchIndex } from "@/components/header";
import { StoreProvider } from "@/components/store";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://noxygamer.no";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Noxygamer – sammenlign gamingutstyr og finn spill", template: "%s · Noxygamer" },
  description: "Sammenlign skjermkort, prosessorer, gaming-PC-er, skjermer, headset og konsoller. Finn spill, følg utgivelser, ta tester og se prisutvikling.",
  openGraph: { siteName: "Noxygamer", locale: "nb_NO", type: "website" },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
  },
  // Ikke indekser før lansering. Sett NEXT_PUBLIC_ALLOW_INDEXING=true når siden er klar.
  robots: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true" ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0b1533", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const c = await getCatalog();
  const catName = Object.fromEntries(c.categories.map((x) => [x.id, x.name]));
  const idx: SearchIndex = {
    cats: c.categories.map(({ id, name }) => ({ id, name })),
    products: c.products.map(({ id, slug, name, brand, cat, price }) => ({ id, slug, name, brand, cat, catName: catName[cat] ?? "", price })),
    games: c.games.map(({ slug, name, year, genres, dev }) => ({ slug, name, year, genres, dev })),
    articles: c.articles.map(({ slug, title, cat }) => ({ slug, title, cat })),
    quizzes: c.quizzes.map(({ id, title }) => ({ id, title })),
    upcoming: c.upcoming.map(({ name, date }) => ({ name, date })),
  };
  return (
    <html lang="nb">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap" />
      </head>
      <body>
        <StoreProvider>
          <Header idx={idx} ga={process.env.NEXT_PUBLIC_GA_ID ?? ""} />
          <main id="app" tabIndex={-1}>{children}</main>
          <Footer live={c.live} />
        </StoreProvider>
      </body>
    </html>
  );
}

function Footer({ live }: { live: { products: boolean; games: boolean } }) {
  return (
    <footer>
      <div className="wrap">
        <div>
          <Link className="logo" href="/" style={{ display: "flex" }}><span>Noxy<b style={{ color: "#ff3b52" }}>gamer</b></span></Link>
          <p className="sm" style={{ maxWidth: "48ch" }}>Finn ditt neste spill, sammenlign utstyr og ta smartere kjøp. Noxygamer kan tjene provisjon når du kjøper via lenker til butikker. Det påvirker aldri rangeringer, og sponsede plasseringer merkes alltid tydelig.</p>
        </div>
        <div><h4>Utforsk</h4><Link href="/produkter">Produkter</Link><Link href="/spill">Spill</Link><Link href="/kalender">Utgivelseskalender</Link><Link href="/tilbud">Tilbud</Link></div>
        <div><h4>Verktøy</h4><Link href="/sammenlign">Sammenlign</Link><Link href="/pc-bygger">PC-bygger</Link><Link href="/tester">Tester og guider</Link><Link href="/community">Avstemninger</Link></div>
        <div><h4>Om</h4><Link href="/om">Om Noxygamer</Link><Link href="/personvern">Personvern og cookies</Link><Link href="/om#affiliate">Annonsering og affiliate</Link></div>
      </div>
      <div className="wrap legal">
        <span>© {new Date().getFullYear()} Noxygamer</span>
        <span>{live.games ? "Spilldata og bilder fra IGDB.com. " : ""}{live.products ? "Priser fra butikkenes produktfeeder." : "Forhåndsvisning: priser, prisutvikling og tilbud er eksempler."}</span>
      </div>
    </footer>
  );
}
