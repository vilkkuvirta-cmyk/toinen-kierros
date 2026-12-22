"use client";
import { Plus, Check } from "lucide-react";
import { useState } from "react";
import { useCart } from "./cart";
import { rainIntoCart } from "./cartRain";
import type { Product, Variant } from "@/lib/types";

export function QuickAdd({ product, variant }: { product: Pick<Product, "id" | "slug" | "name" | "grade" | "images" | "color">; variant: Variant }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={() => {
        add({
          variantId: variant.id, productId: product.id, slug: product.slug, name: product.name, label: variant.label,
          grade: product.grade, image: product.images[0] ?? null, priceCents: variant.price_cents, packSize: variant.pack_size, maxStock: variant.stock,
        }, 1, false);
        rainIntoCart(product.color);
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
      className="absolute bottom-3 right-3 grid size-11 place-items-center rounded-full bg-ink text-white shadow-lg transition hover:scale-105 active:scale-95"
      aria-label={`Lisää ${product.name} (${variant.label}) ostoskoriin`}
    >
      {done ? <Check className="size-5" /> : <Plus className="size-5" />}
    </button>
  );
}
