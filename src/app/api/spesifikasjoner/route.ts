import { createClient } from "@supabase/supabase-js";

export const revalidate = 86400;

/** Fulle spesifikasjoner (Icecat-datablad) for opptil 4 produkter, til sammenligningssiden. */
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("ids") ?? "").split(",").filter(Boolean).slice(0, 4);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!ids.length || !url || !key) return Response.json({});
  const db = createClient(url, key, { auth: { persistSession: false } });
  const { data } = await db.from("products").select("id,icecat_id").in("id", ids);
  const out: Record<string, [string, [string, string][]][]> = {};
  await Promise.all(
    (data ?? []).map(async (r: { id: string; icecat_id: number | null }) => {
      if (!r.icecat_id) return;
      try {
        const res = await fetch(`${url}/storage/v1/object/public/data/icecat/${r.icecat_id}.json`, { next: { revalidate: 86400 } });
        if (res.ok) out[r.id] = (await res.json()).features ?? [];
      } catch {}
    }),
  );
  return Response.json(out, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
}
