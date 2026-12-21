import { createHash, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { serviceClient } from "@/lib/sync/run";

export const dynamic = "force-dynamic";

/** Ferske stemmetall: GET /api/vote?ids=a,b */
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("ids") ?? "").split(",").filter(Boolean).slice(0, 20);
  if (!ids.length) return Response.json({});
  const { data } = await serviceClient().from("poll_results").select("id,votes").in("id", ids);
  return Response.json(Object.fromEntries((data ?? []).map((r: { id: string; votes: number[] }) => [r.id, r.votes])), { headers: { "Cache-Control": "no-store" } });
}

/** Stem: POST {poll, option}. Én stemme per nettleser per avstemning (kan endres). option = null fjerner stemmen. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const poll = typeof body?.poll === "string" ? body.poll.slice(0, 60) : "";
  const option = body?.option === null ? null : Number(body?.option);
  if (!poll || (option !== null && (!Number.isInteger(option) || option < 0 || option > 9))) return Response.json({ error: "Ugyldig stemme" }, { status: 400 });
  const db = serviceClient();
  const { data: p } = await db.from("polls").select("options,ends_at,active").eq("id", poll).maybeSingle();
  if (!p || !p.active) return Response.json({ error: "Avstemningen finnes ikke" }, { status: 404 });
  if (p.ends_at < new Date().toISOString().slice(0, 10)) return Response.json({ error: "Avstemningen er avsluttet" }, { status: 409 });
  if (option !== null && option >= p.options.length) return Response.json({ error: "Ugyldig valg" }, { status: 400 });

  // Anonym nøkkel i en informasjonskapsel; i databasen lagres bare en hash av den.
  const jar = await cookies();
  let key = jar.get("nxv")?.value;
  if (!key || key.length < 20) { key = randomUUID(); jar.set("nxv", key, { httpOnly: true, sameSite: "lax", secure: true, maxAge: 60 * 60 * 24 * 365 * 2, path: "/" }); }
  const voter = createHash("sha256").update(`${process.env.CRON_SECRET ?? "noxygamer"}:${key}`).digest("hex").slice(0, 40);

  const r = option === null
    ? await db.from("poll_votes").delete().eq("poll_id", poll).eq("voter", voter)
    : await db.from("poll_votes").upsert({ poll_id: poll, voter, option }, { onConflict: "poll_id,voter" });
  if (r.error) return Response.json({ error: "Kunne ikke lagre stemmen" }, { status: 500 });
  const { data } = await db.from("poll_results").select("votes").eq("id", poll).maybeSingle();
  return Response.json({ votes: data?.votes ?? [] });
}
