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
      const ids: { ean?: string; icecatId?: number }[] = (u.searchParams.get("e") ?? "").split(",").filter(Boolean).map((ean) => ({ ean }));
      if (u.searchParams.get("cat")) {
        const { data } = await serviceClient().from("products").select("icecat_id").eq("category_id", u.searchParams.get("cat")!).not("icecat_id", "is", null).limit(Number(u.searchParams.get("n") ?? 2));
        for (const r of data ?? []) ids.push({ icecatId: r.icecat_id });
      }
      for (const q of ids) {
        const ean = q.ean ?? String(q.icecatId);
        const sh = await fetchSheet(process.env.ICECAT_SHOPNAME!, q, u.searchParams.get("lang") ?? "EN");
        if (!sh) { out.push({ ean, found: false }); continue; }
        // Feature-ID -> navn=verdi, for å bygge spesifikasjonskart.
        out.push({ ean, cat: sh.catId, lang: sh.lang, brand: sh.brand, name: sh.name, sub: sh.sub, gaming: sh.gaming, gallery: sh.gallery.length, f: Object.fromEntries(Object.entries(sh.featureIds).map(([id, v]) => [id, `${sh.featureNames[id]}=${v}`.slice(0, 60)])) });
      }
      return Response.json(out);
    }
    if (what === "raw") {
      // Bildeinfo rett fra Icecat for gitte produkter (slug-liste), for å skille logoer fra produktbilder.
      const slugs = (u.searchParams.get("s") ?? "").split(",").filter(Boolean);
      const { data } = await serviceClient().from("products").select("slug,icecat_id,image_url").in("slug", slugs);
      const out = [];
      for (const r of data ?? []) {
        const res = await fetch(`https://live.icecat.biz/api?lang=EN&shopname=${encodeURIComponent(process.env.ICECAT_SHOPNAME!)}&icecat_id=${r.icecat_id}&content=Image,Gallery`, { headers: { Accept: "application/json" }, cache: "no-store" });
        const d = res.ok ? (await res.json())?.data : null;
        const slim = (x: any) => x && Object.fromEntries(Object.entries(x).filter(([k]) => !/^(Pic|HighPic|LowPic|ThumbPic|Pic500x500|Pic\d+)$/.test(k) || k === "Pic500x500"));
        out.push({ slug: r.slug, image: r.image_url, status: res.status, Image: slim(d?.Image), Gallery: (d?.Gallery ?? []).slice(0, 4).map(slim) });
      }
      return Response.json(out);
    }
    if (what === "feedpeek") {
      // Statistikk over en butikkfeed (uten å vise adressen): hvor mange har førpris, rabatt osv.
      const db = serviceClient();
      const { data: m } = await db.from("merchants").select("feed_url").eq("kind", "games").limit(1).maybeSingle();
      if (!m?.feed_url) return Response.json({ error: "fant ikke butikken" });
      const { gunzipSync } = await import("node:zlib");
      const { parseFeed, parseCsv } = await import("@/lib/sync/parse");
      const buf = Buffer.from(await (await fetch(m.feed_url)).arrayBuffer());
      const text = buf[0] === 0x1f && buf[1] === 0x8b ? gunzipSync(buf).toString("utf8") : buf.toString("utf8");
      const raw = parseCsv(text);
      const rows = parseFeed(text);
      const filled = (k: string) => raw.filter((r) => r[k] && r[k] !== "0" && r[k] !== "0.00").length;
      const withOld = rows.filter((r) => r.oldPriceOre > r.priceOre);
      return Response.json({ rows: rows.length, cols: Object.keys(raw[0] ?? {}).filter((k) => filled(k) > 0).map((k) => `${k}:${filled(k)}`), withOld: withOld.length, sample: withOld.slice(0, 5).map((r) => [r.name, r.priceOre, r.oldPriceOre, r.currency]), sampleRow: Object.fromEntries(Object.entries(raw[0] ?? {}).filter(([k, v]) => v && !/deep_link|url|link/i.test(k)).map(([k, v]) => [k, String(v).slice(0, 80)])) });
    }
    if (what === "weekly") {
      const r = await (await import("@/lib/polls")).ensureWeeklyPoll(serviceClient());
      revalidatePath("/", "layout");
      return Response.json(r);
    }
    if (what === "logos") {
      // Produkter med merkelogo som hovedbilde: hent databladet på nytt; uten ekte produktbilde skjules produktet.
      const db = serviceClient();
      const t0 = Date.now(), budget = Number(u.searchParams.get("ms") ?? 40000);
      const { data } = await db.from("products").select("id,icecat_id,ean,brand,mpn,category_id,image_source").like("image_url", "%/img/brand/%").neq("image_source", "manual").limit(400);
      let fixed = 0, hidden = 0, left = (data ?? []).length;
      for (const r of data ?? []) {
        if (Date.now() - t0 > budget) break;
        const sh = await fetchSheet(process.env.ICECAT_SHOPNAME!, { icecatId: r.icecat_id, ean: r.ean, brand: r.brand, mpn: r.mpn }).catch(() => null);
        if (sh?.image) { await db.from("products").update({ image_url: sh.image, gallery: sh.gallery, active: true }).eq("id", r.id); fixed++; }
        else { await db.from("products").update({ active: false }).eq("id", r.id); hidden++; }
        await new Promise((ok) => setTimeout(ok, 0));
        left--;
      }
      revalidatePath("/", "layout");
      return Response.json({ fixed, hidden, left });
    }
    if (what === "scan") {
      return Response.json(await scanIndex(serviceClient(), { file: u.searchParams.get("file") ?? undefined, country: u.searchParams.get("c") ?? undefined, since: u.searchParams.get("since") ?? undefined, peek: Number(u.searchParams.get("peek") ?? 0) || undefined, all: u.searchParams.get("all") === "1", prune: u.searchParams.get("prune") === "1" }));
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
