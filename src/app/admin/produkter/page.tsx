import Link from "next/link";
import { serviceClient } from "@/lib/sync/run";
import { createFromFeed, runIcecat, runIcecatQueue, runIcecatScan, saveProduct } from "../actions";

export const maxDuration = 300;

/* eslint-disable @typescript-eslint/no-explicit-any */
type SP = Promise<{ q?: string; feil?: string; lagret?: string; melding?: string; uten?: string }>;
const SRC: Record<string, string> = { feed: "Butikkens bilde", icecat: "Icecat (offisielt)", manual: "Lastet opp" };

export default async function Page({ searchParams }: { searchParams: SP }) {
  const { q = "", feil, lagret, melding, uten } = await searchParams;
  const db = serviceClient();
  let pq = db.from("product_list").select("id,slug,name,brand,category_id,image_url,image_source,pros,cons,active,ean,min_price_ore,icecat_checked_at").order("created_at", { ascending: false }).limit(60);
  if (q) pq = pq.or(`name.ilike.%${q.replace(/[%,()]/g, "")}%,brand.ilike.%${q.replace(/[%,()]/g, "")}%,ean.eq.${q.replace(/\D/g, "") || "0"}`);
  if (uten) pq = pq.is("image_url", null);
  const [{ data: prods }, { data: items }, { data: cats }] = await Promise.all([
    pq,
    db.from("feed_items").select("merchant_id,external_id,name,brand,ean,category_text,price_ore,image_url").is("product_id", null).order("seen_at", { ascending: false }).limit(40),
    db.from("categories").select("id,name").order("sort"),
  ]);
  return (
    <>
      <div className="khead">
        <h1 className="ptitle">Produkter</h1>
        <div className="ainline">
          <form action={runIcecatScan}><button className="btn ghost sm2" type="submit">Skann Icecat-katalogen</button></form>
          <form action={runIcecatQueue}><button className="btn sm2" type="submit">Importer neste produkter</button></form>
          <form action={runIcecat}><button className="btn ghost sm2" type="submit">Hent bilder til feed-produkter</button></form>
        </div>
      </div>
      {melding && <div className="notice">{melding}</div>}
      {feil && <div className="notice">{feil}</div>}
      {lagret && <div className="notice ok">Lagret.</div>}
      <p className="sm mute">Produkter lages automatisk fra butikkfeedene når strekkode og kategori er tydelige. Hver natt slås nye produkter opp i Icecat for offisielle bilder. Egne opplastede bilder overskrives aldri.</p>

      <section className="panel" style={{ marginTop: 12 }}>
        <div className="ph"><h2>Varer som venter på kategori ({items?.length ?? 0}{(items?.length ?? 0) >= 40 ? "+" : ""})</h2></div>
        {items?.length ? (
          <div className="scroll"><table className="spec atable">
            <thead><tr><th>Vare</th><th>Butikk</th><th>Pris</th><th>Opprett som produkt i</th></tr></thead>
            <tbody>{items.map((it: any) => (
              <tr key={it.merchant_id + it.external_id}>
                <td><div className="acell">{it.image_url ? <img src={it.image_url} alt="" referrerPolicy="no-referrer" /> : <span className="aimg0" />}<span><b>{it.name}</b><br /><span className="sm mute">{[it.brand, it.ean, it.category_text].filter(Boolean).join(" · ")}</span></span></div></td>
                <td className="sm">{it.merchant_id}</td>
                <td className="sm">{Math.round(it.price_ore / 100).toLocaleString("nb-NO")} kr</td>
                <td>
                  <form action={createFromFeed} className="ainline">
                    <input type="hidden" name="merchant" value={it.merchant_id} /><input type="hidden" name="external" value={it.external_id} />
                    <select name="category" required defaultValue=""><option value="" disabled>Velg kategori</option>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                    <button className="btn sm2" type="submit">Opprett</button>
                  </form>
                </td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : <div className="empty">Ingen varer venter. Når butikkfeeder er koblet til, havner varer som ikke kan plasseres automatisk her.</div>}
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <div className="ph"><h2>Alle produkter</h2></div>
        <form className="ainline" style={{ marginBottom: 12 }}>
          <input type="search" name="q" defaultValue={q} placeholder="Søk navn, merke eller strekkode" />
          <label className="sm"><input type="checkbox" name="uten" value="1" defaultChecked={!!uten} /> Bare uten bilde</label>
          <button className="btn ghost sm2" type="submit">Søk</button>
        </form>
        {prods?.length ? prods.map((p: any) => (
          <details key={p.id} id={`p-${p.id}`} className="aprod">
            <summary>
              {p.image_url ? <img src={p.image_url} alt="" referrerPolicy="no-referrer" /> : <span className="aimg0" />}
              <span><b>{p.brand} {p.name}</b><br /><span className="sm mute">{p.category_id} · {p.min_price_ore ? `${Math.round(p.min_price_ore / 100).toLocaleString("nb-NO")} kr` : "ingen aktiv pris"} · {p.image_url ? SRC[p.image_source] ?? "Bilde" : "mangler bilde"}{p.active ? "" : " · skjult"}</span></span>
            </summary>
            <form action={saveProduct} className="revf" style={{ padding: "12px 0" }}>
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="image_url" value={p.image_url ?? ""} />
              <label className="field">Nytt produktbilde <span className="mute">– bruk produsentens pressebilder (JPG/PNG/WebP, maks 5 MB)</span><input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/gif" /></label>
              <div className="arow">
                <label className="field">Fordeler <span className="mute">– én per linje</span><textarea name="pros" rows={3} defaultValue={(p.pros ?? []).join("\n")} /></label>
                <label className="field">Ulemper <span className="mute">– én per linje</span><textarea name="cons" rows={3} defaultValue={(p.cons ?? []).join("\n")} /></label>
              </div>
              <label className="sm"><input type="checkbox" name="active" defaultChecked={p.active} /> Vis på siden</label>
              <div className="pdact"><button className="btn sm2" type="submit">Lagre</button>{p.active && p.min_price_ore && <Link className="btn ghost sm2" href={`/produkt/${p.slug}`} target="_blank">Se på siden</Link>}</div>
            </form>
          </details>
        )) : <div className="empty">{q || uten ? "Ingen treff." : "Ingen produkter i databasen ennå. Demoproduktene vises på siden til første butikkfeed er hentet."}</div>}
      </section>
    </>
  );
}
