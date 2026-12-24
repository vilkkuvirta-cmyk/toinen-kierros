import Image from "next/image";
import type { Product } from "@/lib/types";
import { ProductBall } from "./Ball";

export function ProductMedia({ product, index = 0, priority = false, sizes = "(max-width: 768px) 50vw, 25vw", dark = false }: {
  product: Pick<Product, "name" | "grade" | "images" | "color" | "model">; index?: number; priority?: boolean; sizes?: string; dark?: boolean;
}) {
  const src = product.images[index];
  // Kokeilu yhdellä pallolla: kuvan valkoinen tausta sulautuu harmaaseen korttiin ja pallon ympärille jää tilaa.
  const framed = !dark && src?.includes("/callaway-chromesoft-2022/");
  return (
    <div className={`relative aspect-square overflow-hidden ${dark ? "bg-ink" : "bg-soft"}`}>
      {src ? (
        <Image src={src} alt={product.name} fill sizes={sizes} preload={priority} className={framed ? "object-contain p-[12%] mix-blend-multiply" : "object-cover"} />
      ) : (
        <ProductBall grade={product.grade} model={product.model} color={product.color} />
      )}
    </div>
  );
}
