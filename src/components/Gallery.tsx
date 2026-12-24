"use client";
import { useState } from "react";
import Image from "next/image";
import { GRADES } from "@/lib/grades";
import type { Product } from "@/lib/types";
import { ProductMedia } from "./ProductMedia";

export function Gallery({ product }: { product: Product }) {
  const [i, setI] = useState(0);
  const imgs = product.images;
  return (
    <div className="md:sticky md:top-24">
      <div className="overflow-hidden rounded-[2rem]">
        <ProductMedia product={product} index={i} priority sizes="(max-width: 768px) 100vw, 50vw" />
      </div>
      {imgs.length > 0 && <p className="mt-3 px-1 text-sm text-muted">Mallikuva. Pallojen kunto on Laatu - {GRADES[product.grade].short}.</p>}
      {imgs.length > 1 && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {imgs.map((src, n) => (
            <button key={src} onClick={() => setI(n)} className={`relative size-20 shrink-0 overflow-hidden rounded-xl bg-soft ring-2 transition ${n === i ? "ring-ink" : "ring-transparent opacity-70 hover:opacity-100"}`} aria-label={`Kuva ${n + 1}`}>
              <Image src={src} alt="" fill sizes="80px" className="object-contain p-1.5 mix-blend-multiply" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
