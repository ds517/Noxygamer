import { getCatalog } from "@/lib/data";

export const revalidate = 3600;

/** Søkeindeks for produkter og spill. Lastes av toppmenyen først når den trengs, så sidene holdes lette. */
export async function GET() {
  const c = await getCatalog();
  const catName = Object.fromEntries(c.categories.map((x) => [x.id, x.name]));
  return Response.json(
    {
      products: c.products.map(({ id, slug, name, brand, cat, price, image }) => ({ id, slug, name, brand, cat, catName: catName[cat] ?? "", price, image })),
      games: c.games.map(({ slug, name, year, genres, dev }) => ({ slug, name, year, genres, dev })),
    },
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
  );
}
