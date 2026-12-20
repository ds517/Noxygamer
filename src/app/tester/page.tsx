import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/data";
import { ArticleArt, Crumbs, PcbCard, QuizCard } from "@/components/blocks";
import { ArticleCard } from "@/components/cards";
import { Ico } from "@/components/svg";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Tester, quizer og produktfinnere", description: "Finn riktig konsoll, headset, gaming-laptop eller ditt neste spill med korte tester. Test gamingkunnskapen din og bygg en PC.", alternates: { canonical: "/tester" } };

export default async function Page() {
  const c = await getCatalog();
  return (
    <div className="wrap page">
      <Crumbs items={[["Tester og guider"]]} />
      <h1 className="ptitle">Tester, quizer og produktfinnere</h1>
      <p className="mute" style={{ maxWidth: "70ch" }}>Svar på noen spørsmål og få personlige anbefalinger med begrunnelse.</p>
      <div className="quizgrid big" style={{ marginTop: 16 }}>{c.quizzes.map((q) => <QuizCard key={q.id} q={q} />)}<PcbCard /></div>
      <section className="panel" style={{ marginTop: 20 }}>
        <div className="ph"><h2><Ico n="news" />Guider</h2><Link className="more" href="/nyheter">Alle <Ico n="arrow" /></Link></div>
        <div className="grid g3">{c.articles.filter((a) => a.cat === "Guide").map((a) => <ArticleCard key={a.id} a={a} art={<ArticleArt a={a} products={c.products} />} />)}</div>
      </section>
    </div>
  );
}
