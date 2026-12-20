import Link from "next/link";
import { serviceClient } from "@/lib/sync/run";
import { runIgdb } from "./actions";

export default async function Page({ searchParams }: { searchParams: Promise<{ melding?: string }> }) {
  const { melding } = await searchParams;
  const db = serviceClient();
  const head = { count: "exact" as const, head: true };
  const n = (r: { count: number | null }) => r.count ?? 0;
  const [prod, offers, feed, unmatched, games, arts, drafts, merchants] = (
    await Promise.all([
      db.from("products").select("*", head),
      db.from("offers").select("*", head),
      db.from("feed_items").select("*", head),
      db.from("feed_items").select("*", head).is("product_id", null),
      db.from("games").select("*", head),
      db.from("articles").select("*", head),
      db.from("articles").select("*", head).neq("status", "published"),
      db.from("merchants").select("*", head),
    ])
  ).map(n);
  const tiles: [string, number, string][] = [
    ["Produkter", prod, "/admin/produkter"], ["Priser fra butikker", offers, "/admin/butikker"], ["Varer i feedene", feed, "/admin/butikker"],
    ["Varer uten produkt", unmatched, "/admin/produkter"], ["Spill", games, "/spill"], ["Artikler", arts, "/admin/artikler"], ["Utkast og planlagte", drafts, "/admin/artikler"], ["Butikker", merchants, "/admin/butikker"],
  ];
  return (
    <>
      <h1 className="ptitle">Oversikt</h1>
      {melding && <div className="notice">{melding}</div>}
      <div className="atiles">{tiles.map(([t, n, h]) => <Link key={t} href={h} className="panel"><span className="sm mute">{t}</span><b>{n}</b></Link>)}</div>
      <section className="panel" style={{ marginTop: 16 }}>
        <div className="ph"><h2>Automatikk</h2></div>
        <p className="sm mute">Butikkfeeder hentes hver natt kl. 03:17 og spill fra IGDB kl. 04:43 (norsk tid). Du kan også kjøre dem nå.</p>
        <div className="pdact">
          <form action={runIgdb}><button className="btn navy" type="submit">Hent spill fra IGDB nå</button></form>
          <Link className="btn ghost" href="/admin/butikker">Hent butikkfeeder</Link>
          <Link className="btn ghost" href="/api/status" target="_blank">Systemstatus</Link>
        </div>
      </section>
      <section className="panel" style={{ marginTop: 16 }}>
        <div className="ph"><h2>Snarveier</h2></div>
        <div className="pdact"><Link className="btn" href="/admin/artikler/ny">Skriv ny artikkel</Link><Link className="btn ghost" href="/admin/avstemninger">Ny avstemning</Link></div>
      </section>
    </>
  );
}
