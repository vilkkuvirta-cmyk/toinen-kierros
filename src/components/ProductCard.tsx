import Link from "next/link";
import type { Product } from "@/lib/types";
import { euro, savingsPct } from "@/lib/format";
import { fromPrice, totalStock } from "@/lib/products";
import { GradeBadge } from "./GradeBadge";
import { ProductMedia } from "./ProductMedia";
import { QuickAdd } from "./QuickAdd";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const stock = totalStock(product);
  const pb = fromPrice(product);
  const save = savingsPct(pb, product.new_price_per_ball_cents);
  const quick = [...product.variants].filter((v) => v.stock > 0).sort((a, b) => a.price_cents - b.price_cents)[0];

  return (
    <Link href={`/pallot/${product.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-3xl">
        <div className="transition duration-500 group-hover:scale-[1.03]">
          <ProductMedia product={product} priority={priority} />
        </div>
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          <GradeBadge grade={product.grade} />
        </div>
        {save > 0 && <span className="absolute right-3 top-3 hidden sm:inline rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold tabular-nums">−{save} %</span>}
        {stock === 0 ? (
          <span className="absolute inset-x-3 bottom-3 rounded-full bg-white/90 py-2 text-center text-xs font-semibold backdrop-blur">Loppu · Tilaa ilmoitus</span>
        ) : (
          quick && <QuickAdd product={product} variant={quick} />
        )}
      </div>
      <div className="mt-3 px-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{product.brand}</p>
        <h3 className="mt-0.5 font-medium leading-snug">{product.model}</h3>
        <p className="mt-1 text-sm">
          <span className="text-muted">alk.</span> <span className="font-semibold tabular-nums">{euro(pb)}</span><span className="text-muted">/pallo</span>
        </p>
        {stock > 0 && stock <= 5 && <p className="mt-1 text-xs font-medium">Vain {stock} pakkausta jäljellä</p>}
      </div>
    </Link>
  );
}
