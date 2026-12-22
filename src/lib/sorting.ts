import type { Category, Product, ProductCategory } from "./types";

type Sortable = Pick<Product, "id" | "name" | "sort_order"> & { variants: { stock: number; pack_size: number; price_cents: number }[] };

export const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, "fi", { numeric: true, sensitivity: "base" });

const balls = (p: Sortable) => p.variants.reduce((s, v) => s + (v.price_cents > 0 ? v.stock * v.pack_size : 0), 0);

/** Automaattinen järjestys: 1) myydyin 2) varastossa 3) suurin varasto 4) tuotelistan järjestys. */
export function autoSort<T extends Sortable>(list: T[], sales: Map<string, number>): T[] {
  return [...list].sort((a, b) => {
    const sa = balls(a), sb = balls(b);
    return (
      (sales.get(b.id) ?? 0) - (sales.get(a.id) ?? 0) ||
      Number(sb > 0) - Number(sa > 0) ||
      sb - sa ||
      a.sort_order - b.sort_order ||
      byName(a, b)
    );
  });
}

/** Kategorian tuotteet oikeassa järjestyksessä. Käsin järjestetyssä uudet tuotteet tulevat viimeiseksi. */
export function productsInCategory<T extends Sortable>(category: Category, products: T[], links: ProductCategory[], sales: Map<string, number>): T[] {
  const pos = new Map(links.filter((l) => l.category_id === category.id).map((l) => [l.product_id, l.position]));
  const sorted = autoSort(category.is_all ? products : products.filter((p) => pos.has(p.id)), sales);
  if (category.sort_mode === "auto") return sorted;
  const at = (p: T) => pos.get(p.id) ?? Number.MAX_SAFE_INTEGER;
  return sorted.sort((a, b) => at(a) - at(b));
}
