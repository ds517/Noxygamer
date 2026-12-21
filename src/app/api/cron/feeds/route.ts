import { revalidatePath } from "next/cache";
import { serviceClient, syncFeeds } from "@/lib/sync/run";
import { processQueue, scanIndex } from "@/lib/sync/icecat-queue";
import { ensureWeeklyPoll } from "@/lib/polls";

export const maxDuration = 300;

const icecatReady = () => !!process.env.ICECAT_SHOPNAME && !!(process.env.ICECAT_API_TOKEN || process.env.ICECAT_PASSWORD);

/** Kjøres hver natt av Vercel Cron. Henter butikkfeeder og priser, og fyller katalogen fra Icecat (ny skanning hver søndag). */
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return new Response("Ikke tilgang", { status: 401 });
  const t0 = Date.now();
  const out: Record<string, unknown> = {};
  try {
    out.feeds = await syncFeeds();
  } catch (e) {
    out.feeds = { error: e instanceof Error ? e.message : String(e) };
  }
  try {
    out.poll = await ensureWeeklyPoll(serviceClient());
  } catch (e) {
    out.poll = { error: e instanceof Error ? e.message : String(e) };
  }
  if (icecatReady()) {
    const db = serviceClient();
    try {
      if (new Date().getUTCDay() === 0) out.icecatScan = await scanIndex(db);
      const left = 280_000 - (Date.now() - t0);
      if (left > 30_000) out.icecat = await processQueue(db, left - 20_000);
    } catch (e) {
      out.icecat = { error: e instanceof Error ? e.message : String(e) };
    }
  }
  revalidatePath("/", "layout");
  return Response.json({ ok: true, ...out });
}
