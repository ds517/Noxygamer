import type { Metadata } from "next";
import { getCatalog } from "@/lib/data";
import { Crumbs } from "@/components/blocks";
import { Favorites } from "@/components/tools";

export const metadata: Metadata = { title: "Mine favoritter", robots: { index: false } };

export default async function Page() {
  const c = await getCatalog();
  return (
    <div className="wrap page">
      <Crumbs items={[["Favoritter"]]} />
      <h1 className="ptitle">Mine favoritter</h1>
      <p className="mute">Lagret i denne nettleseren. Med konto (kommer) synkroniseres alt mellom enhetene dine.</p>
      <Favorites products={c.products} games={c.games} articles={c.articles.map(({ id, slug, title }) => ({ id, slug, title }))} upcoming={c.upcoming} catNames={Object.fromEntries(c.categories.map((k) => [k.id, k.name]))} />
    </div>
  );
}
