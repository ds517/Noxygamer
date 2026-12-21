"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, supabaseServer } from "@/lib/auth";
import { slugify } from "@/lib/slug";
import { enrichFromIcecat } from "@/lib/sync/icecat";
import { processQueue, scanIndex } from "@/lib/sync/icecat-queue";
import { serviceClient, syncFeeds, syncIgdb } from "@/lib/sync/run";

const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const refresh = () => revalidatePath("/", "layout");

/** Laster opp et bilde til Supabase Storage (bøtta «bilder») og returnerer den offentlige adressen. */
async function upload(file: File | null, folder: string): Promise<string | null> {
  if (!file || !file.size) return null;
  if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) throw new Error("Bildet må være JPG, PNG, WebP eller GIF");
  if (file.size > 5 * 1024 * 1024) throw new Error("Bildet kan være maks 5 MB");
  const db = serviceClient();
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await db.storage.from("bilder").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error("Opplasting feilet: " + error.message);
  return db.storage.from("bilder").getPublicUrl(path).data.publicUrl;
}

export async function logout() {
  await (await supabaseServer()).auth.signOut();
  redirect("/logg-inn");
}

/* ---------------- Artikler ---------------- */
export async function saveArticle(form: FormData) {
  await requireAdmin();
  const db = serviceClient();
  const id = s(form, "id");
  const title = s(form, "title");
  const status = s(form, "status") as "draft" | "review" | "scheduled" | "published";
  // Brødtekst: «## Mellomtittel» starter et nytt avsnitt.
  const body: [string, string][] = [];
  for (const block of s(form, "body").split(/^##\s+/m).map((x) => x.trim()).filter(Boolean)) {
    const [h, ...rest] = block.split("\n");
    body.push(rest.length ? [h.trim(), rest.join("\n").trim()] : ["", h.trim()]);
  }
  const sources = s(form, "sources").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const [t, u] = l.includes("|") ? l.split("|").map((x) => x.trim()) : [l, l];
    return { title: t, url: u };
  });
  const category = s(form, "category");
  if ((status === "published" || status === "scheduled") && category !== "Guide" && !sources.length)
    redirect(`/admin/artikler/${id || "ny"}?feil=${encodeURIComponent("Nyheter må ha minst én kilde før publisering.")}`);
  let image: string | null = s(form, "image_url") || null;
  try {
    image = (await upload(form.get("image") as File | null, "artikler")) ?? image;
  } catch (e) {
    redirect(`/admin/artikler/${id || "ny"}?feil=${encodeURIComponent((e as Error).message)}`);
  }
  const publishAt = s(form, "publish_at");
  const row = {
    slug: s(form, "slug") || slugify(title),
    category,
    title,
    lead: s(form, "lead"),
    body,
    hue: s(form, "hue") || "navy",
    reading_min: Math.max(1, Math.round(s(form, "body").split(/\s+/).length / 200)),
    status,
    publish_at: status === "published" && !publishAt ? new Date().toISOString() : publishAt ? new Date(publishAt).toISOString() : null,
    related_games: [],
    sources,
    image_url: image,
    image_credit: s(form, "image_credit") || null,
    seo_title: s(form, "seo_title") || null,
    seo_description: s(form, "seo_description") || null,
    author: s(form, "author") || "Redaksjonen",
    updated_at: new Date().toISOString(),
  };
  const games = s(form, "games").split(",").map((x) => x.trim()).filter(Boolean);
  if (games.length) {
    const { data } = await db.from("games").select("id,name").in("name", games);
    row.related_games = (data ?? []).map((g) => g.id) as never[];
  }
  const res = id ? await db.from("articles").update(row).eq("id", id).select("id").single() : await db.from("articles").insert(row).select("id").single();
  if (res.error) redirect(`/admin/artikler/${id || "ny"}?feil=${encodeURIComponent(res.error.message)}`);
  refresh();
  redirect(`/admin/artikler/${res.data.id}?lagret=1`);
}

export async function deleteArticle(form: FormData) {
  await requireAdmin();
  await serviceClient().from("articles").delete().eq("id", s(form, "id"));
  refresh();
  redirect("/admin/artikler");
}

/* ---------------- Butikker og feeder ---------------- */
export async function saveMerchant(form: FormData) {
  await requireAdmin();
  const id = slugify(s(form, "id") || s(form, "name"));
  // Feed-adressen kan inneholde en API-nøkkel: et tomt felt ved redigering betyr «behold den lagrede».
  const feed = s(form, "feed_url");
  const kind = s(form, "kind") === "games" ? "games" : "hardware";
  const currency = (s(form, "currency") || "NOK").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 3) || "NOK";
  const { error } = await serviceClient().from("merchants").upsert({ id, name: s(form, "name"), network: s(form, "network"), kind, currency, ...(feed || !s(form, "id") ? { feed_url: feed || null } : {}), active: true });
  redirect(`/admin/butikker?${error ? "feil=" + encodeURIComponent(error.message) : "lagret=1"}`);
}
export async function toggleMerchant(form: FormData) {
  await requireAdmin();
  await serviceClient().from("merchants").update({ active: s(form, "active") !== "true" }).eq("id", s(form, "id"));
  redirect("/admin/butikker");
}
export async function runFeeds() {
  await requireAdmin();
  let msg: string;
  try {
    const r = await syncFeeds();
    msg = Object.entries(r.merchants).map(([k, v]) => `${k}: ${v.error ? "feil – " + v.error : `${v.rows} varer, ${v.matched} med pris, ${v.created} nye`}`).join(" · ") || "Ingen aktive butikker med feed-adresse.";
  } catch (e) {
    msg = "Feil: " + (e as Error).message;
  }
  refresh();
  redirect(`/admin/butikker?melding=${encodeURIComponent(msg)}`);
}
export async function runIgdb() {
  await requireAdmin();
  let msg: string;
  try {
    msg = `Hentet ${(await syncIgdb()).games} spill fra IGDB.`;
  } catch (e) {
    msg = "Feil: " + (e as Error).message;
  }
  refresh();
  redirect(`/admin?melding=${encodeURIComponent(msg)}`);
}

/* ---------------- Produkter ---------------- */
export async function saveProduct(form: FormData) {
  await requireAdmin();
  const id = s(form, "id");
  let image: string | null = s(form, "image_url") || null;
  try {
    image = (await upload(form.get("image") as File | null, "produkter")) ?? image;
  } catch (e) {
    redirect(`/admin/produkter?feil=${encodeURIComponent((e as Error).message)}`);
  }
  const lines = (k: string) => s(form, k).split("\n").map((x) => x.trim()).filter(Boolean);
  const prev = s(form, "image_url") || null;
  const { error } = await serviceClient().from("products").update({ image_url: image, ...(image !== prev ? { image_source: "manual" } : {}), pros: lines("pros"), cons: lines("cons"), active: form.get("active") === "on", updated_at: new Date().toISOString() }).eq("id", id);
  refresh();
  redirect(`/admin/produkter?${error ? "feil=" + encodeURIComponent(error.message) : "lagret=1"}#p-${id}`);
}
export async function createFromFeed(form: FormData) {
  await requireAdmin();
  const db = serviceClient();
  const { data: it } = await db.from("feed_items").select("*").eq("merchant_id", s(form, "merchant")).eq("external_id", s(form, "external")).single();
  if (!it) redirect("/admin/produkter?feil=Fant+ikke+varen");
  const { data, error } = await db.from("products").insert({
    slug: `${slugify(`${it.brand ?? ""} ${it.name}`).slice(0, 90)}-${String(it.external_id).slice(-4)}`,
    name: it.name, brand: it.brand ?? "Ukjent", category_id: s(form, "category"), ean: it.ean, mpn: it.mpn, image_url: it.image_url, image_source: it.image_url ? "feed" : null,
  }).select("id").single();
  if (error) redirect(`/admin/produkter?feil=${encodeURIComponent(error.message)}`);
  await db.from("feed_items").update({ product_id: data.id }).eq("merchant_id", it.merchant_id).eq("external_id", it.external_id);
  await db.from("offers").upsert({ product_id: data.id, merchant_id: it.merchant_id, price_ore: it.price_ore, url: it.url, stock: it.stock });
  refresh();
  redirect("/admin/produkter?lagret=1");
}

export async function runIcecat() {
  await requireAdmin();
  let msg: string;
  try {
    const r = await enrichFromIcecat(serviceClient(), 60);
    msg = "skipped" in r && r.skipped ? `Icecat: ${r.skipped}` : `Icecat: sjekket ${r.checked} produkter, fant bilder/data for ${r.found}.`;
  } catch (e) {
    msg = "Feil: " + (e as Error).message;
  }
  refresh();
  redirect(`/admin/produkter?melding=${encodeURIComponent(msg)}`);
}

export async function runIcecatScan() {
  await requireAdmin();
  let msg: string;
  try {
    const r = await scanIndex(serviceClient());
    msg = `Icecat-katalogen er skannet: ${"queued" in r ? r.queued : 0} nye gamingprodukter i kø (${Object.entries(("perCat" in r && r.perCat) || {}).map(([k, v]) => `${k} ${v}`).join(", ")}). Trykk «Importer neste» for å hente dem.`;
  } catch (e) {
    msg = "Feil: " + (e as Error).message;
  }
  redirect(`/admin/produkter?melding=${encodeURIComponent(msg)}`);
}
export async function runIcecatQueue() {
  await requireAdmin();
  let msg: string;
  try {
    const r = await processQueue(serviceClient(), 220_000);
    msg = `Importert: ${r.created} nye, ${r.updated} oppdatert, ${r.skipped + r.notFound} hoppet over. ${r.left} igjen i køen.`;
  } catch (e) {
    msg = "Feil: " + (e as Error).message;
  }
  refresh();
  redirect(`/admin/produkter?melding=${encodeURIComponent(msg)}`);
}

/* ---------------- Avstemninger ---------------- */
export async function savePoll(form: FormData) {
  await requireAdmin();
  const q = s(form, "question");
  const options = s(form, "options").split("\n").map((x) => x.trim()).filter(Boolean);
  if (options.length < 2) redirect("/admin/avstemninger?feil=Minst+to+svaralternativer");
  const { error } = await serviceClient().from("polls").insert({ id: slugify(q).slice(0, 60), category: s(form, "category") || "Spill", question: q, options, ends_at: s(form, "ends_at") });
  refresh();
  redirect(`/admin/avstemninger?${error ? "feil=" + encodeURIComponent(error.message) : "lagret=1"}`);
}
export async function togglePoll(form: FormData) {
  await requireAdmin();
  await serviceClient().from("polls").update({ active: s(form, "active") !== "true" }).eq("id", s(form, "id"));
  refresh();
  redirect("/admin/avstemninger");
}
