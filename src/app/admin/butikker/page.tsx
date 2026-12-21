import { serviceClient } from "@/lib/sync/run";
import { runFeeds, saveMerchant, toggleMerchant } from "../actions";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default async function Page({ searchParams }: { searchParams: Promise<{ feil?: string; lagret?: string; melding?: string; rediger?: string }> }) {
  const { feil, lagret, melding, rediger } = await searchParams;
  const db = serviceClient();
  const { data: ms } = await db.from("merchants").select("*").order("name");
  const counts = new Map<string, { items: number; offers: number }>();
  await Promise.all((ms ?? []).map(async (m: any) => {
    const [a, b] = await Promise.all([
      db.from("feed_items").select("*", { count: "exact", head: true }).eq("merchant_id", m.id),
      db.from("offers").select("*", { count: "exact", head: true }).eq("merchant_id", m.id),
    ]);
    counts.set(m.id, { items: a.count ?? 0, offers: b.count ?? 0 });
  }));
  const edit: any = (ms ?? []).find((m: any) => m.id === rediger) ?? { id: "", name: "", network: "awin", feed_url: "", kind: "hardware", currency: "NOK" };
  return (
    <>
      <div className="khead">
        <h1 className="ptitle">Butikker og feeder</h1>
        <form action={runFeeds}><button className="btn navy" type="submit">Hent alle feeder nå</button></form>
      </div>
      {melding && <div className="notice">{melding}</div>}
      {feil && <div className="notice">{feil}</div>}
      {lagret && <div className="notice ok">Lagret.</div>}
      <p className="sm mute">Feedene hentes automatisk hver natt kl. 03:17. Henting nå kan ta et par minutter for store butikker.</p>

      <section className="panel scroll" style={{ marginTop: 12 }}>
        {ms?.length ? (
          <table className="spec atable">
            <thead><tr><th>Butikk</th><th>Nettverk</th><th>Varer i feed</th><th>Med pris på siden</th><th>Status</th><th /></tr></thead>
            <tbody>{ms.map((m: any) => (
              <tr key={m.id}>
                <td><b>{m.name}</b><br /><span className="sm mute">{m.kind === "games" ? "Spillbutikk" : "Utstyr"} · {m.currency ?? "NOK"} · {m.feed_url ? "feed lagt inn" : "mangler feed-adresse"}</span></td>
                <td className="sm">{m.network}</td>
                <td>{counts.get(m.id)?.items ?? 0}</td>
                <td>{counts.get(m.id)?.offers ?? 0}</td>
                <td>
                  <form action={toggleMerchant}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="active" value={String(m.active)} /><button className="linkb" type="submit">{m.active ? "Aktiv – sett på pause" : "På pause – aktiver"}</button></form>
                </td>
                <td><a className="linkb" href={`/admin/butikker?rediger=${encodeURIComponent(m.id)}#skjema`}>Endre</a></td>
              </tr>
            ))}</tbody>
          </table>
        ) : <div className="empty">Ingen butikker ennå. Legg til den første når den har godkjent deg i Adtraction eller Awin.</div>}
      </section>

      <section className="panel" style={{ marginTop: 16 }} id="skjema">
        <div className="ph"><h2>{edit.id ? `Endre ${edit.name}` : "Legg til butikk"}</h2></div>
        <form action={saveMerchant} className="revf">
          <input type="hidden" name="id" value={edit.id} />
          <div className="arow">
            <label className="field">Navn på siden<input type="text" name="name" defaultValue={edit.name} required placeholder="Komplett" /></label>
            <label className="field">Nettverk<select name="network" defaultValue={edit.network}><option value="adtraction">Adtraction</option><option value="awin">Awin</option><option value="direct">Direkte avtale</option></select></label>
          </div>
          <div className="arow">
            <label className="field">Type butikk<select name="kind" defaultValue={edit.kind ?? "hardware"}><option value="hardware">Utstyr og komponenter (vises på produktene)</option><option value="games">Spill og spillkoder (vises på spillsidene)</option></select></label>
            <label className="field">Valuta i feeden<select name="currency" defaultValue={edit.currency ?? "NOK"}><option>NOK</option><option>SEK</option><option>DKK</option><option>EUR</option></select></label>
          </div>
          <label className="field">Feed-adresse <span className="mute">– kopieres fra Adtraction/Awin (CSV eller XML). Lenkene i feeden er allerede affiliate-lenker.</span><input type="text" name="feed_url" autoComplete="off" placeholder={edit.feed_url ? "Lagret (skjult). La stå tomt for å beholde." : "https://…"} /></label>
          <div className="pdact"><button className="btn" type="submit">Lagre</button>{edit.id && <a className="btn ghost" href="/admin/butikker">Avbryt</a>}</div>
        </form>
      </section>
    </>
  );
}
