import { art, cover, I } from "@/lib/art";

/* SVG-strengene er vårt eget, faste innhold (ingen brukerdata), så de settes inn direkte. */
const box = { display: "contents" } as const;

export function Ico({ n }: { n: string }) {
  return <span style={box} dangerouslySetInnerHTML={{ __html: I[n] ?? "" }} />;
}

export function Art({ type, seed }: { type: string; seed: number | string }) {
  return <span style={box} dangerouslySetInnerHTML={{ __html: art(type, seed) }} />;
}

/** Produktbilde fra feed når det finnes, ellers illustrasjon. */
export function ProductImage({ image, type, seed, alt }: { image: string | null; type: string; seed: number | string; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (image) return <img className="pimg" src={image} alt={alt} loading="lazy" referrerPolicy="no-referrer" />;
  return <Art type={type} seed={seed} />;
}

export function Cover({ g, w, h }: { g: { id: string; name: string; dev: string; cover: string | null }; w?: number; h?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (g.cover) return <img src={g.cover} alt={g.name} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />;
  return <span style={box} dangerouslySetInnerHTML={{ __html: cover(g, w, h) }} />;
}

export const Demo = () => <span className="demo" title="Demonstrasjonsdata – ikke verifisert">Demo</span>;
