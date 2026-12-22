import Link from "next/link";
import type { Product } from "@/lib/types";
import { euro, savingsPct } from "@/lib/format";
import { fromPrice, totalStock } from "@/lib/products";
import { GradeBadge } from "./GradeBadge";
import { NotifyButton } from "./NotifyButton";
import { ProductMedia } from "./ProductMedia";
import { QuickAdd } from "./QuickAdd";
import { StockDot } from "./StockDot";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const out = totalStock(product) === 0;
  const pb = fromPrice(product);
  const save = savingsPct(pb, product.new_price_per_ball_cents);
  const quick = [...product.variants].filter((v) => v.stock > 0).sort((a, b) => a.price_cents - b.price_cents)[0];
  const href = `/pallot/${product.slug}`;

  return (
    <article className="group flex flex-col">
      <div className="relative overflow-hidden rounded-3xl">
        <Link href={href} tabIndex={-1} aria-hidden="true" className={`block transition duration-500 group-hover:scale-[1.03] ${out ? "opacity-60" : ""}`}>
          <ProductMedia product={product} priority={priority} />
        </Link>
        <div className="pointer-events-none absolute left-3 top-3"><GradeBadge grade={product.grade} /></div>
        {save > 0 && <span className="pointer-events-none absolute right-3 top-3 hidden rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold tabular-nums sm:inline">−{save} %</span>}
        {quick && <QuickAdd product={product} variant={quick} />}
      </div>
      <Link href={href} className="mt-3 block px-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{product.brand}</p>
        <h3 className="mt-0.5 font-medium leading-snug">{product.model}</h3>
        {pb > 0 && (
          <p className="mt-1 flex items-center gap-1 text-sm">
            <span className="text-muted">alk.</span> <span className="font-semibold tabular-nums">{euro(pb)}</span><span className="-ml-1 text-muted">/pallo</span>
            {!out && <span className="ml-auto flex pr-1"><StockDot stock={Math.max(...product.variants.map((v) => v.stock))} /></span>}
          </p>
        )}
      </Link>
      <div className="mt-auto px-1 pt-2.5 empty:hidden">
        {out && <NotifyButton product={{ id: product.id, name: product.name, variants: product.variants.map(({ id, label }) => ({ id, label })) }} />}
      </div>
    </article>
  );
}
