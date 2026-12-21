import { DEMO } from "@/lib/demo/raw";
import { ARTICLE_BODIES } from "@/lib/demo/articles";
import { slugify } from "@/lib/slug";
import { demoHistory } from "@/lib/calc";
import type { Article, Catalog, Category, Game, Product } from "@/lib/types";

/* eslint-disable @typescript-eslint/no-explicit-any */
let cache: Catalog | null = null;

export function demoCatalog(): Catalog {
  if (cache) return cache;
  const categories: Category[] = DEMO.CATS.map((c: any) => ({ ...c }));
  const products: Product[] = DEMO.products.map((p: any) => ({
    ...p,
    slug: slugify(p.brand === "Noxygamer-bygg" ? p.name : `${p.brand} ${p.name}`.replace(/^(\w+) \1 /i, "$1 ")),
    image: null,
    demo: true,
    prev: null,
    idx: 0,
  }));
  for (const p of products) { const h = demoHistory(p); p.prev = h[h.length - 2].price; }
  const games: Game[] = DEMO.games.map((g: any) => ({ ...g, slug: slugify(g.name), cover: null, screenshots: [], igdbId: null }));
  const GAMES: Record<string, string[]> = {
    a5: ["Fable", "God of War Laufey", "Metro 2039", "Persona 4 Revival", "Tomb Raider: Legacy of Atlantis"],
  };
  const articles: Article[] = DEMO.articles.map((a: any) => ({ ...a, ...(ARTICLE_BODIES[a.id] ?? {}), slug: slugify(a.title), games: GAMES[a.id] ?? [], image: null }));
  cache = {
    categories,
    products,
    games,
    upcoming: DEMO.upcoming,
    upcomingSources: DEMO.upcomingSources,
    articles,
    polls: DEMO.polls,
    quizzes: DEMO.quizzes,
    builderExtra: DEMO.builderExtra,
    setups: DEMO.setups,
    source: "demo",
    live: { products: false, games: false, articles: false, polls: false },
  };
  return cache;
}
