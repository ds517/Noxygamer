import { serviceClient } from "@/lib/sync/run";
import { savePoll, togglePoll } from "../actions";

/* eslint-disable @typescript-eslint/no-explicit-any */
const inDays = (d: number) => new Date(Date.now() + d * 86400e3).toISOString().slice(0, 10);
export default async function Page({ searchParams }: { searchParams: Promise<{ feil?: string; lagret?: string }> }) {
  const { feil, lagret } = await searchParams;
  const { data } = await serviceClient().from("poll_results").select("*").order("ends_at", { ascending: false });
  const inTwoWeeks = inDays(14);
  return (
    <>
      <h1 className="ptitle">Avstemninger</h1>
      {feil && <div className="notice">{feil}</div>}
      {lagret && <div className="notice ok">Lagret.</div>}
      <section className="panel scroll" style={{ marginTop: 12 }}>
        {data?.length ? (
          <table className="spec atable">
            <thead><tr><th>Spørsmål</th><th>Stemmer</th><th>Slutter</th><th>Status</th></tr></thead>
            <tbody>{data.map((p: any) => {
              const total = (p.votes ?? []).reduce((a: number, b: number) => a + b, 0);
              return (
                <tr key={p.id}>
                  <td><b>{p.question}</b><br /><span className="sm mute">{(p.options ?? []).map((o: string, i: number) => `${o} (${p.votes?.[i] ?? 0})`).join(" · ")}</span></td>
                  <td>{total}</td>
                  <td className="sm">{p.ends_at}</td>
                  <td><form action={togglePoll}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="active" value={String(p.active)} /><button className="linkb" type="submit">{p.active ? "Vises – skjul" : "Skjult – vis"}</button></form></td>
                </tr>
              );
            })}</tbody>
          </table>
        ) : <div className="empty">Ingen avstemninger ennå.</div>}
      </section>
      <section className="panel" style={{ marginTop: 16 }}>
        <div className="ph"><h2>Ny avstemning</h2></div>
        <form action={savePoll} className="revf">
          <label className="field">Spørsmål<input type="text" name="question" required maxLength={140} placeholder="Hvilket spill gleder du deg mest til?" /></label>
          <label className="field">Svaralternativer <span className="mute">– ett per linje, minst to</span><textarea name="options" rows={4} required /></label>
          <div className="arow">
            <label className="field">Kategori<select name="category" defaultValue="Spill"><option>Spill</option><option>Hardware</option><option>Konsoll</option><option>Esport</option></select></label>
            <label className="field">Slutter<input type="date" name="ends_at" required defaultValue={inTwoWeeks} className="adate" /></label>
          </div>
          <div className="pdact"><button className="btn" type="submit">Publiser avstemning</button></div>
        </form>
      </section>
    </>
  );
}
