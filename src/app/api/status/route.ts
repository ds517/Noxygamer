import { demoCatalog } from "@/lib/data/demo";

export const dynamic = "force-dynamic";

/** Viser om datakildene er koblet til. Inneholder aldri nøkler eller passord. */
export async function GET() {
  const env = {
    supabaseUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    supabaseServiceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    cronSecret: !!process.env.CRON_SECRET,
    twitchClientId: !!process.env.TWITCH_CLIENT_ID,
    twitchClientSecret: !!process.env.TWITCH_CLIENT_SECRET,
    gaId: !!process.env.NEXT_PUBLIC_GA_ID,
    dataSource: process.env.DATA_SOURCE ?? "(ikke satt)",
  };
  let database: Record<string, unknown> = { ok: false, error: "Supabase er ikke satt opp" };
  if (env.supabaseUrl && env.supabaseAnonKey) {
    try {
      const { supabaseCatalog } = await import("@/lib/data/supabase");
      const c = await supabaseCatalog();
      const d = demoCatalog();
      database = {
        ok: true,
        live: c.live,
        antall: {
          kategorier: c.categories.length,
          produkter: c.live.products ? c.products.length : 0,
          spill: c.live.games ? c.games.length : 0,
          kommendeSpill: c.upcoming === d.upcoming ? 0 : c.upcoming.length,
          spillMedCover: c.live.games ? c.games.filter((g) => g.cover).length : 0,
          artikler: c.live.articles ? c.articles.length : 0,
          avstemninger: c.live.polls ? c.polls.length : 0,
        },
      };
      // Migrering 0005: spilltilbud finnes, og feed-adresser (med API-nøkler) er skjult for offentligheten.
      const { createClient } = await import("@supabase/supabase-js");
      const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
      const [go, feed] = await Promise.all([anon.from("game_offers").select("*", { count: "exact", head: true }), anon.from("merchants").select("feed_url").limit(1)]);
      const [gp, gd] = await Promise.all([anon.from("game_offer_prices").select("*", { count: "exact", head: true }), anon.from("game_deals").select("*", { count: "exact", head: true })]);
      database.spillpriser = { tabellFinnes: !gp.error, maalinger: gp.count ?? 0, tilbudsvisning: !gd.error, tilbud: gd.count ?? 0 };
      database.spillbutikker = { tabellFinnes: !go.error, spilltilbud: go.count ?? 0, feedAdresserSkjult: !!feed.error, kurserTilNok: await (await import("@/lib/fx")).nokRates() };
    } catch (e) {
      database = { ok: false, error: e instanceof Error ? e.message : String(e) };
    }
  }
  return Response.json({ env, database }, { headers: { "Cache-Control": "no-store" } });
}
