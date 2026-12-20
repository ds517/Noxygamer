"use client";
import { useState } from "react";
import { ProductImage } from "@/components/svg";

/** Produktbilde med miniatyrer når produsenten har flere bilder (Icecat). */
export function Gallery({ image, gallery, type, seed, alt }: { image: string | null; gallery: string[]; type: string; seed: string; alt: string }) {
  const all = [...new Set([image, ...gallery].filter(Boolean))] as string[];
  const [cur, setCur] = useState(0);
  return (
    <>
      <ProductImage image={all[cur] ?? null} type={type} seed={seed} alt={alt} />
      {all.length > 1 && (
        <div className="thumbs">
          {all.map((src, i) => (
            <button key={src} type="button" className={i === cur ? "on" : ""} onClick={() => setCur(i)} aria-label={`Bilde ${i + 1} av ${all.length}`}>
              <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
