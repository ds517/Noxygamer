import { revalidatePath } from "next/cache";
import { syncIgdb } from "@/lib/sync/run";

export const maxDuration = 300;

/** Kjøres hver natt av Vercel Cron. Henter nye og populære spill og utgivelsesdatoer fra IGDB. */
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return new Response("Ikke tilgang", { status: 401 });
  try {
    const r = await syncIgdb();
    revalidatePath("/", "layout");
    return Response.json({ ok: true, ...r });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
