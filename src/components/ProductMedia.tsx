import Image from "next/image";
import type { Product } from "@/lib/types";
import { ProductBall } from "./Ball";

export function ProductMedia({ product, index = 0, priority = false, sizes = "(max-width: 768px) 50vw, 25vw", dark = false }: {
  product: Pick<Product, "name" | "grade" | "images" | "color" | "model">; index?: number; priority?: boolean; sizes?: string; dark?: boolean;
}) {
  const src = product.images[index];
  // Kuvan valkoinen tausta sulautuu harmaaseen korttiin ja pallon ympärille jää tilaa.
  return (
    <div className={`relative aspect-square overflow-hidden ${dark ? "bg-ink" : "bg-soft"}`}>
      {src ? (
        <Image src={src} alt={product.name} fill sizes={sizes} preload={priority} className={dark ? "object-cover" : "object-contain p-[12%] mix-blend-multiply"} />
      ) : (
        <ProductBall grade={product.grade} model={product.model} color={product.color} />
      )}
    </div>
  );
}
