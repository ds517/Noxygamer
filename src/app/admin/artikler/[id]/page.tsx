import Link from "next/link";
import { notFound } from "next/navigation";
import { serviceClient } from "@/lib/sync/run";
import { deleteArticle, saveArticle } from "../../actions";

const CATS = ["Nyhet", "Guide", "Hardware", "Spillutgivelser", "Test", "PC-gaming", "Konsoll", "Esport", "Oppdateringer"];

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ feil?: string; lagret?: string }> }) {
  const { id } = await params;
  const { feil, lagret } = await searchParams;
  const db = serviceClient();
  /* eslint-disable @typescript-eslint/no-explicit-any */
  let a: any = { title: "", slug: "", category: "Nyhet", lead: "", body: [], hue: "navy", status: "draft", publish_at: null, sources: [], image_url: null, related_games: [], author: "Redaksjonen" };
  let gameNames = "";
  if (id !== "ny") {
    const { data } = await db.from("articles").select("*").eq("id", id).single();
    if (!data) notFound();
    a = data;
    if (a.related_games?.length) gameNames = ((await db.from("games").select("name").in("id", a.related_games)).data ?? []).map((g) => g.name).join(", ");
  }
  const body = (a.body as [string, string][]).map(([h, t]) => (h ? `## ${h}\n${t}` : t)).join("\n\n");
  const local = a.publish_at ? new Date(new Date(a.publish_at).getTime() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : "";
  return (
    <>
      <div className="khead"><h1 className="ptitle">{id === "ny" ? "Ny artikkel" : "Rediger artikkel"}</h1>{a.slug && a.status === "published" && <Link className="btn ghost" href={`/nyheter/${a.slug}`} target="_blank">Se på siden</Link>}</div>
      {feil && <div className="notice">{feil}</div>}
      {lagret && <div className="notice" style={{ background: "var(--grn)", borderColor: "var(--grn)" }}>Lagret.</div>}
      <form action={saveArticle} className="panel revf aform">
        <input type="hidden" name="id" value={id === "ny" ? "" : id} />
        <label className="field">Tittel<input type="text" name="title" defaultValue={a.title} required maxLength={160} /></label>
        <label className="field">Ingress (kort sammendrag)<textarea name="lead" defaultValue={a.lead} required rows={2} maxLength={300} /></label>
        <label className="field">Brødtekst <span className="mute">– start et avsnitt med «## Mellomtittel»</span><textarea name="body" defaultValue={body} required rows={14} /></label>
        <div className="arow">
          <label className="field">Kategori<select name="category" defaultValue={a.category}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="field">Fargetema (uten bilde)<select name="hue" defaultValue={a.hue}><option value="navy">Mørkeblå</option><option value="red">Rød</option><option value="blue">Blå</option></select></label>
          <label className="field">Forfatter<input type="text" name="author" defaultValue={a.author ?? ""} /></label>
        </div>
        <label className="field">Kilder <span className="mute">– én per linje: «Tittel | https://…». Påkrevd for nyheter.</span><textarea name="sources" rows={3} defaultValue={(a.sources ?? []).map((x: any) => `${x.title} | ${x.url}`).join("\n")} /></label>
        <label className="field">Spill i saken <span className="mute">– kommaseparert, gir bilder fra IGDB hvis du ikke laster opp eget</span><input type="text" name="games" defaultValue={gameNames} placeholder="Fable, God of War Laufey" /></label>
        <div className="arow">
          <label className="field">Hovedbilde (JPG/PNG/WebP, maks 5 MB)<input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/gif" /></label>
          <label className="field">Bildekreditering<input type="text" name="image_credit" defaultValue={a.image_credit ?? ""} placeholder="Foto: Sony Interactive Entertainment" /></label>
        </div>
        {a.image_url && <div><img src={a.image_url} alt="" style={{ maxWidth: 320, borderRadius: 10 }} /><input type="hidden" name="image_url" value={a.image_url} /></div>}
        <div className="arow">
          <label className="field">Status<select name="status" defaultValue={a.status}><option value="draft">Utkast</option><option value="review">Til gjennomgang</option><option value="published">Publiser (nå eller på tidspunkt)</option></select></label>
          <label className="field">Publiseringstidspunkt <span className="mute">– tomt = nå</span><input type="datetime-local" name="publish_at" defaultValue={local} style={{ height: 44, borderRadius: 10, border: "2px solid var(--line)", padding: "0 10px" }} /></label>
          <label className="field">Adresse (slug)<input type="text" name="slug" defaultValue={a.slug} placeholder="lages fra tittelen" /></label>
        </div>
        <details><summary className="more sm">SEO (valgfritt)</summary>
          <label className="field">SEO-tittel<input type="text" name="seo_title" defaultValue={a.seo_title ?? ""} maxLength={70} /></label>
          <label className="field">SEO-beskrivelse<textarea name="seo_description" rows={2} defaultValue={a.seo_description ?? ""} maxLength={160} /></label>
        </details>
        <div className="pdact"><button className="btn" type="submit">Lagre</button><Link className="btn ghost" href="/admin/artikler">Tilbake</Link></div>
      </form>
      {id !== "ny" && (
        <form action={deleteArticle} style={{ marginTop: 12 }}>
          <input type="hidden" name="id" value={id} />
          <button className="linkb" type="submit">Slett artikkelen</button>
        </form>
      )}
    </>
  );
}
