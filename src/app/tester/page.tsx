import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/data";
import { FINDERS, finderMeta } from "@/lib/finders";
import { ArticleArt, Crumbs, PcbCard, QuizCard } from "@/components/blocks";
import { ArticleCard } from "@/components/cards";
import { Ico } from "@/components/svg";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Tester, quizer og produktfinnere", description: "Finn riktig konsoll, skjermkort, skjerm, headset, mus eller gaming-laptop med grundige produktfinnere. Test gamingkunnskapen din og finn gamer-typen din.", alternates: { canonical: "/tester" } };

export default async function Page() {
  const c = await getCatalog();
  const metas = FINDERS.map(finderMeta);
  const prod = metas.filter((m) => m.tag === "Produktfinner"), fun = metas.filter((m) => m.tag !== "Produktfinner");
  return (
    <div className="wrap page">
      <Crumbs items={[["Tester og guider"]]} />
      <section className="thero">
        <div>
          <span className="fbadge">Tester og produktfinnere</span>
          <h1>Finn utstyret som passer akkurat deg</h1>
          <p className="lead">Svar på 8–14 spørsmål om hvordan du spiller. Vi anbefaler ekte produkter fra katalogen og forklarer hvorfor de passer deg.</p>
        </div>
        <ul className="thl"><li><Ico n="check" />Grundig kartlegging, ikke bare 2–3 spørsmål</li><li><Ico n="check" />Begrunnelse for hver anbefaling</li><li><Ico n="check" />Sammenlign anbefalingene side om side</li></ul>
      </section>
      <h2 className="fh2">Produktfinnere</h2>
      <div className="quizgrid big">{prod.map((q) => <QuizCard key={q.id} q={q} />)}<PcbCard /></div>
      <h2 className="fh2">Quiz og personlighet</h2>
      <div className="quizgrid big">{fun.map((q) => <QuizCard key={q.id} q={q} />)}</div>
      <section className="panel" style={{ marginTop: 24 }}>
        <div className="ph"><h2><Ico n="news" />Guider</h2><Link className="more" href="/nyheter">Alle <Ico n="arrow" /></Link></div>
        <div className="grid g3">{c.articles.filter((a) => a.cat === "Guide").map((a) => <ArticleCard key={a.id} a={a} art={<ArticleArt a={a} c={c} />} />)}</div>
      </section>
    </div>
  );
}
