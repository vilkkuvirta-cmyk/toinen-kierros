import Image from "next/image";
import type { Product } from "@/lib/types";
import { BallCluster } from "./Ball";

export function ProductMedia({ product, index = 0, priority = false, sizes = "(max-width: 768px) 50vw, 25vw", dark = false }: {
  product: Pick<Product, "id" | "name" | "grade" | "images">; index?: number; priority?: boolean; sizes?: string; dark?: boolean;
}) {
  const src = product.images[index];
  return (
    <div className={`relative aspect-square overflow-hidden ${dark ? "bg-ink" : "bg-soft"}`}>
      {src ? (
        <Image src={src} alt={product.name} fill sizes={sizes} priority={priority} className="object-cover grayscale-[15%]" />
      ) : (
        <BallCluster grade={product.grade} id={product.id.slice(0, 8)} className="absolute inset-0" />
      )}
    </div>
  );
}
