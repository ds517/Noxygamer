import Link from "next/link";
import { serviceClient } from "@/lib/sync/run";

const STATUS: Record<string, string> = { draft: "Utkast", review: "Til gjennomgang", scheduled: "Planlagt", published: "Publisert" };

export default async function Page() {
  const { data } = await serviceClient().from("articles").select("id,title,category,status,publish_at,updated_at").order("updated_at", { ascending: false }).limit(200);
  const now = new Date().toISOString();
  return (
    <>
      <div className="khead"><h1 className="ptitle">Artikler</h1><Link className="btn" href="/admin/artikler/ny">Skriv ny artikkel</Link></div>
      <div className="panel scroll">
        {data?.length ? (
          <table className="spec">
            <thead><tr><th>Tittel</th><th>Kategori</th><th>Status</th><th>Publiseres</th></tr></thead>
            <tbody>{data.map((a) => (
              <tr key={a.id}>
                <td><Link href={`/admin/artikler/${a.id}`}><b>{a.title}</b></Link></td>
                <td>{a.category}</td>
                <td>{a.status === "published" && a.publish_at > now ? "Planlagt" : STATUS[a.status]}</td>
                <td className="sm">{a.publish_at ? new Date(a.publish_at).toLocaleString("nb-NO", { timeZone: "Europe/Oslo" }) : "–"}</td>
              </tr>
            ))}</tbody>
          </table>
        ) : <div className="empty">Ingen egne artikler ennå. Demoartiklene vises på siden til du publiserer den første.</div>}
      </div>
    </>
  );
}
