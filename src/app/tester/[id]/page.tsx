import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/data";
import { FINDERS, finder } from "@/lib/finders";
import { Crumbs } from "@/components/blocks";
import { FinderRunner } from "@/components/finder";

export const revalidate = 3600;

export function generateStaticParams() {
  return FINDERS.map((q) => ({ id: q.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const q = finder(id);
  return q ? { title: q.title, description: q.intro.slice(0, 155), alternates: { canonical: `/tester/${q.id}` } } : {};
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const q = finder(id);
  if (!q) notFound();
  const c = await getCatalog();
  const cats = new Set(Object.values(q.profiles).map((p) => p.cat).filter(Boolean));
  const usesGames = Object.values(q.profiles).some((p) => p.genres);
  return (
    <div className="wrap page">
      <Crumbs items={[["Tester og guider", "/tester"], [q.title]]} />
      <div className="quiz2 panel"><FinderRunner id={q.id} products={c.products.filter((p) => cats.has(p.cat))} games={usesGames ? c.games : []} catNames={Object.fromEntries(c.categories.map((k) => [k.id, k.name]))} /></div>
    </div>
  );
}
