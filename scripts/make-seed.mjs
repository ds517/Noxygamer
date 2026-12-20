// Lager supabase/seed.sql fra demodataene: kategorier, quizer og avstemninger (uten demostemmer).
// Produkt- og spillhenvisninger i quizene lagres som navn, så de virker med ekte database-id-er.
import { readFileSync, writeFileSync } from "node:fs";
globalThis.window = {};
eval(readFileSync(new URL("../legacy/data.js", import.meta.url), "utf8"));
const N = window.NG;
const q = (v) => (v === null || v === undefined ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const j = (v) => `${q(JSON.stringify(v))}::jsonb`;
const name = (id) => N.products.find((p) => p.id === id)?.name ?? N.games.find((g) => g.id === id)?.name ?? id;
let out = "-- Generert av scripts/make-seed.mjs. Kjør etter migreringene.\n\n";
N.CATS.forEach((c, i) => {
  out += `insert into public.categories (id,name,grp,icon,description,specs,sort) values (${q(c.id)},${q(c.name)},${q(c.group)},${q(c.icon)},${q(c.desc)},${j(c.specs)},${i}) on conflict (id) do update set name=excluded.name, grp=excluded.grp, icon=excluded.icon, description=excluded.description, specs=excluded.specs, sort=excluded.sort;\n`;
});
out += "\n";
for (const z of N.quizzes) {
  const def = z.kind === "match" ? { q: z.q, res: Object.fromEntries(Object.entries(z.res).map(([k, [t, d, l]]) => [k, [t, d, l.map(name)]])) } : { q: z.q };
  out += `insert into public.quizzes (id,title,description,kind,definition) values (${q(z.id)},${q(z.title)},${q(z.desc)},${q(z.kind)},${j(def)}) on conflict (id) do update set title=excluded.title, description=excluded.description, kind=excluded.kind, definition=excluded.definition;\n`;
}
out += "\n";
for (const p of N.polls) {
  out += `insert into public.polls (id,category,question,options,ends_at) values (${q(p.id)},${q(p.cat)},${q(p.q)},array[${p.o.map(q).join(",")}],${q(p.ends)}) on conflict (id) do nothing;\n`;
}
writeFileSync(new URL("../supabase/seed.sql", import.meta.url), out);
console.log("supabase/seed.sql skrevet");
