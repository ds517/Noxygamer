import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/data";
import { Crumbs } from "@/components/blocks";
import { QuizRunner } from "@/components/tools";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getCatalog()).quizzes.map((q) => ({ id: q.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const q = (await getCatalog()).quizzes.find((x) => x.id === id);
  return q ? { title: q.title, description: q.desc, alternates: { canonical: `/tester/${q.id}` } } : {};
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await getCatalog();
  const q = c.quizzes.find((x) => x.id === id);
  if (!q) notFound();
  return (
    <div className="wrap page">
      <Crumbs items={[["Tester og guider", "/tester"], [q.title]]} />
      <div className="quiz panel"><QuizRunner q={q} products={c.products} games={c.games} catNames={Object.fromEntries(c.categories.map((k) => [k.id, k.name]))} /></div>
    </div>
  );
}
