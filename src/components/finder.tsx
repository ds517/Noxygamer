"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { evaluate, finder, pickGames, pickProducts } from "@/lib/finders";
import type { Game, Product } from "@/lib/types";
import { GameCard, ProductCard, ShareButton } from "@/components/cards";
import { Ico } from "@/components/svg";

export function FinderRunner({ id, products, games, catNames }: { id: string; products: Product[]; games: Game[]; catNames: Record<string, string> }) {
  const f = finder(id)!;
  const n = f.steps.length;
  const [i, setI] = useState(-1);
  const [ans, setAns] = useState<number[][]>([]);
  const [multi, setMulti] = useState<number[]>([]);
  const [shown, setShown] = useState(false); // quiz: svaret vises
  const quiz = f.kind === "score";

  const go = (to: number) => { setI(to); setMulti(ans[to] ?? []); setShown(false); if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" }); };
  const choose = useCallback((k: number) => {
    const st = f.steps[i];
    if (!st) return;
    if (quiz) { if (shown) return; const a = [...ans]; a[i] = [k]; setAns(a); setShown(true); return; }
    if (st.multi) { setMulti((m) => (m.includes(k) ? m.filter((x) => x !== k) : [...m, k])); return; }
    const a = [...ans]; a[i] = [k]; setAns(a);
    setTimeout(() => go(i + 1), 180);
  }, [f, i, ans, quiz, shown]); // eslint-disable-line react-hooks/exhaustive-deps
  const next = () => {
    if (f.steps[i]?.multi) { const a = [...ans]; a[i] = multi; setAns(a); }
    go(i + 1);
  };

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (i < 0 || i >= n || (e.target as HTMLElement)?.tagName === "INPUT") return;
      const d = Number(e.key);
      if (d >= 1 && d <= f.steps[i].opts.length) choose(d - 1);
      if (e.key === "Enter" && (shown || (f.steps[i].multi && multi.length))) next();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });

  if (i < 0)
    return (
      <div className="fstart">
        <div className="fhero">
          <span className="fbadge">{f.tag}</span>
          <h1>{f.title}</h1>
          <p className="lead">{f.intro}</p>
          <div className="fmeta"><span><Ico n="quiz" />{n} spørsmål</span><span><Ico n="clock" />Ca. {Math.max(1, Math.round(n * 0.25))} min</span></div>
          <button className="btn big" onClick={() => go(0)}>Start <Ico n="arrow" /></button>
        </div>
        <div className="fget">
          <h2>Dette får du</h2>
          <ul>{f.get.map((g) => <li key={g}><Ico n="check" />{g}</li>)}</ul>
          <p className="sm mute">Svarene lagres ikke. Du kan gå tilbake og endre underveis.</p>
        </div>
      </div>
    );

  if (i < n) {
    const st = f.steps[i];
    const sel = st.multi ? multi : ans[i] ?? [];
    const right = quiz ? f.answers![i][0] : -1;
    return (
      <div className="fstep" key={i}>
        <div className="fprog">
          <div className="fbar">{f.steps.map((_, k) => <i key={k} className={k < i ? "done" : k === i ? "now" : ""} />)}</div>
          <div className="fpl"><span>{quiz ? "Spørsmål" : "Steg"} {i + 1} av {n}</span>{i > 0 && <button className="linkb" onClick={() => go(i - 1)}><Ico n="back" />Tilbake</button>}</div>
        </div>
        <h2 className="fq">{st.q}</h2>
        {st.sub && <p className="mute fsub">{st.sub}</p>}
        <div className={`fopts${st.opts.length > 4 || st.opts.some((o) => o.label.length > 38) ? " one" : ""}`}>
          {st.opts.map((o, k) => {
            const on = sel.includes(k);
            const cls = quiz && shown ? (k === right ? " right" : on ? " wrong" : " dim") : on ? " on" : "";
            return (
              <button key={k} className={`fo${cls}`} onClick={() => choose(k)} aria-pressed={on}>
                <span className="fk">{st.multi ? (on ? <Ico n="check" /> : "") : String.fromCharCode(65 + k)}</span>
                <span className="ft"><b>{o.label}</b>{o.hint && <span className="sm mute">{o.hint}</span>}</span>
              </button>
            );
          })}
        </div>
        {quiz && shown && (
          <div className={`ffb ${ans[i]?.[0] === right ? "ok" : "bad"}`}>
            <Ico n={ans[i]?.[0] === right ? "check" : "warn"} />
            <div><b>{ans[i]?.[0] === right ? "Riktig!" : "Ikke helt."}</b> {f.answers![i][1]}</div>
          </div>
        )}
        <div className="fnav">
          {st.multi && <button className="btn" onClick={next} disabled={!multi.length}>Neste <Ico n="arrow" /></button>}
          {st.multi && <button className="linkb" onClick={() => { setMulti([]); const a = [...ans]; a[i] = []; setAns(a); go(i + 1); }}>Hopp over</button>}
          {quiz && shown && <button className="btn" onClick={next}>{i + 1 < n ? "Neste spørsmål" : "Se resultatet"} <Ico n="arrow" /></button>}
          {!st.multi && !quiz && <span className="sm mute">Tips: du kan svare med tastene {st.opts.length > 1 ? `1–${st.opts.length}` : "1"}.</span>}
        </div>
      </div>
    );
  }
  return <Result f={f} ans={ans} products={products} games={games} catNames={catNames} redo={() => { setAns([]); go(0); }} />;
}

function Result({ f, ans, products, games, catNames, redo }: { f: NonNullable<ReturnType<typeof finder>>; ans: number[][]; products: Product[]; games: Game[]; catNames: Record<string, string>; redo: () => void }) {
  const r = useMemo(() => evaluate(f, ans), [f, ans]);
  if (f.kind === "score") {
    const right = ans.filter((a, k) => a?.[0] === f.answers![k][0]).length;
    const n = f.steps.length;
    const pct = Math.round((right / n) * 100);
    const lvl = pct >= 85 ? ["Gaming-ekspert", "Imponerende! Du kan både historien og hardwaren."] : pct >= 60 ? ["Erfaren gamer", "Solid kunnskap. Noen få detaljer skilte deg fra toppen."] : pct >= 35 ? ["På god vei", "Du kan en del, og har lært noe nytt i dag."] : ["Nybegynner", "Alle starter et sted. Ta testen igjen og se hvor mye du husker."];
    return (
      <div className="fres">
        <div className="frhead">
          <div className="fscore" style={{ ["--p" as string]: pct }}><b>{right}</b><span>av {n}</span></div>
          <div><span className="fbadge">Resultat</span><h1>{lvl[0]}</h1><p className="lead">{lvl[1]}</p><div className="pdact"><button className="btn" onClick={redo}>Ta quizen igjen</button><ShareButton label="Utfordre en venn" /><Link className="btn ghost" href="/tester">Flere tester</Link></div></div>
        </div>
        <h2 className="fh2">Gjennomgang</h2>
        <div className="frev">{f.steps.map((st, k) => {
          const ok = ans[k]?.[0] === f.answers![k][0];
          return <div key={k} className={ok ? "ok" : "bad"}><Ico n={ok ? "check" : "warn"} /><div><b>{st.q}</b><span className="sm">Riktig svar: {st.opts[f.answers![k][0]].label}{!ok && ans[k] ? ` · Du svarte: ${st.opts[ans[k][0]].label}` : ""}</span></div></div>;
        })}</div>
      </div>
    );
  }
  const top = r.order[0], second = r.order[1];
  const pr = f.profiles[top];
  const why = r.why(top);
  const ps = pickProducts(f, top, r.tags, products);
  const alt = second && r.sc[second] > 0 ? pickProducts(f, second, r.tags, products, 6).filter((p) => !ps.some((x) => x.id === p.id)).slice(0, 2) : [];
  const gs = pr.genres ? pickGames(pr.genres, r.tags, games) : [];
  const fit = (k: string) => Math.round((r.sc[k] / r.max) * 100);
  const sameCat = ps.length > 1 && ps.every((p) => p.cat === ps[0].cat);
  const answered = f.steps.map((st, k) => (ans[k] ?? []).map((x) => st.opts[x]?.label).filter(Boolean)).flat().slice(0, 10);
  return (
    <div className="fres">
      <div className="frhead">
        <div className="fscore win" style={{ ["--p" as string]: 100 }}><Ico n="trophy" /><span>Beste match</span></div>
        <div>
          <span className="fbadge">Ditt resultat</span>
          <h1>{pr.title}</h1>
          <p className="lead">{pr.text}</p>
          {why.length > 0 && <div className="fwhy"><b>Derfor passer det deg</b><ul>{why.map((w) => <li key={w}><Ico n="check" />Du svarte «{w}»</li>)}</ul></div>}
        </div>
      </div>

      <div className="fbars">
        {r.order.filter((k) => r.sc[k] > 0).slice(0, 4).map((k) => (
          <div key={k} className={k === top ? "on" : ""}><span>{f.profiles[k].title}</span><i><em style={{ width: fit(k) + "%" }} /></i><b>{k === top ? "Best" : ""}</b></div>
        ))}
      </div>

      {ps.length > 0 && (
        <>
          <h2 className="fh2">Anbefalt for deg</h2>
          <div className="grid g4">{ps.map((p) => <ProductCard key={p.id} p={p} catName={catNames[p.cat] ?? ""} />)}</div>
        </>
      )}
      {pr.cat && !ps.length && <div className="empty">Vi har ingen modeller i denne klassen i katalogen akkurat nå. <Link href={`/produkter/${pr.cat}`}>Se alle {catNames[pr.cat]?.toLowerCase()}</Link>.</div>}
      {gs.length > 0 && (
        <>
          <h2 className="fh2">Spill som passer deg</h2>
          <div className="grid g4">{gs.map((g) => <GameCard key={g.id} g={g} />)}</div>
        </>
      )}
      {alt.length > 0 && (
        <>
          <h2 className="fh2">Også verdt å vurdere: {f.profiles[second].title}</h2>
          <div className="grid g4">{alt.map((p) => <ProductCard key={p.id} p={p} catName={catNames[p.cat] ?? ""} />)}</div>
        </>
      )}
      {pr.tips.length > 0 && (
        <div className="ftips"><h2 className="fh2" style={{ marginTop: 0 }}>Dette bør du se etter</h2><ul>{pr.tips.map((t) => <li key={t}><Ico n="check" />{t}</li>)}</ul></div>
      )}
      <div className="fans"><span className="sm mute">Svarene dine:</span>{answered.map((a) => <span key={a} className="tag gray">{a}</span>)}</div>
      <div className="pdact" style={{ marginTop: 18 }}>
        {sameCat && <Link className="btn navy" href={`/sammenlign?p=${ps.slice(0, 4).map((p) => p.slug).join(",")}`}>Sammenlign anbefalingene</Link>}
        <button className="btn ghost" onClick={redo}>Ta testen igjen</button>
        <ShareButton label="Del testen" />
        <Link className="btn ghost" href="/tester">Flere tester</Link>
      </div>
    </div>
  );
}
