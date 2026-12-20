import { createHash } from "node:crypto";
import { categoryNames, icecatAuth } from "@/lib/sync/icecat-files";
import { fetchSheet, importList } from "@/lib/sync/icecat";
import { serviceClient } from "@/lib/sync/run";
import { processQueue, scanIndex } from "@/lib/sync/icecat-queue";
import { revalidatePath } from "next/cache";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

// Midlertidig vedlikeholdsadresse for oppsett av Icecat-importen. Beskyttet med engangsnøkkel (bare hashen ligger i koden).
const HASH = "212ca73dc36fe5c4d541a5a6cfa86d92eb5768fedb09c843c6f17b9cbd64c93a";

export async function GET(req: Request) {
  const u = new URL(req.url);
  if (createHash("sha256").update(u.searchParams.get("t") ?? "").digest("hex") !== HASH) return new Response("Ikke tilgang", { status: 401 });
  const what = u.searchParams.get("do");
  try {
    if (what === "probe") {
      const files = ["EN/on_market.index.csv.gz", "EN/files.index.csv.gz", "NO/on_market.index.csv.gz", "refs/CategoriesList.xml.gz"];
      const sizes: Record<string, unknown> = {};
      for (const f of files) {
        const r = await fetch(`https://data.icecat.biz/export/freexml/${f}`, { method: "HEAD", headers: icecatAuth() });
        sizes[f] = { status: r.status, bytes: r.headers.get("content-length") };
      }
      const g = await fetch("https://data.icecat.biz/export/freexml/refs/CategoriesList.xml.gz", { headers: icecatAuth() });
      const body = g.ok ? "(ok)" : (await g.text()).slice(0, 600);
      return Response.json({ sizes, env: { shop: !!process.env.ICECAT_SHOPNAME, password: !!process.env.ICECAT_PASSWORD, passwordLen: process.env.ICECAT_PASSWORD?.length ?? 0, token: !!process.env.ICECAT_API_TOKEN }, body, ip: await fetch("https://api.ipify.org").then((r) => r.text()).catch(() => "?") });
    }
    if (what === "cats") {
      const names = await categoryNames();
      const re = new RegExp(u.searchParams.get("q") ?? "graphics|processor|solid|monitor|headphone|headset|keyboard|mice|mouse|notebook|workstation|console|controller|gamepad|joystick|chair|desk|steering", "i");
      return Response.json({ total: names.size, hits: [...names].filter(([, n]) => re.test(n)).sort((a, b) => a[0] - b[0]) });
    }
    if (what === "sample") {
      const out = [];
      for (const ean of (u.searchParams.get("e") ?? "").split(",").filter(Boolean)) {
        const sh = await fetchSheet(process.env.ICECAT_SHOPNAME!, { ean }, u.searchParams.get("lang") ?? "EN");
        if (!sh) { out.push({ ean, found: false }); continue; }
        const names: Record<string, string> = {};
        // Feature-ID -> navn (fra EN-databladet) for å bygge spesifikasjonskart.
        out.push({ ean, cat: sh.catId, brand: sh.brand, name: sh.name, sub: sh.sub, gaming: sh.gaming, img: sh.image, gallery: sh.gallery.length, hl: sh.highlights.slice(0, 3), ids: sh.featureIds, groups: sh.features.map(([g, r]) => [g, r.map(([n, v]) => `${n}=${v}`).join(" | ")]), names });
      }
      return Response.json(out);
    }
    if (what === "scan") {
      return Response.json(await scanIndex(serviceClient(), { file: u.searchParams.get("file") ?? undefined, country: u.searchParams.get("c") ?? undefined, since: u.searchParams.get("since") ?? undefined }));
    }
    if (what === "queue") {
      const r = await processQueue(serviceClient(), Number(u.searchParams.get("ms") ?? 200000));
      revalidatePath("/", "layout");
      return Response.json(r);
    }
    if (what === "import") {
      const items = (u.searchParams.get("e") ?? "").split(",").filter(Boolean).map((x) => { const [ean, cat] = x.split(":"); return { ean, cat: cat || undefined }; });
      const r = await importList(serviceClient(), items);
      revalidatePath("/", "layout");
      return Response.json(r);
    }
    return Response.json({ error: "ukjent handling" }, { status: 400 });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
