import { cache } from "react";
import { publicClient } from "./supabase/public";
import { serverClient } from "./supabase/server";
import type { Category, Product, ProductCategory } from "./types";

const SELECT = "*, variants(*)";

function prepare(p: Product): Product {
  p.variants = [...(p.variants || [])]
    // Ilman hintaa pakkausta ei voi ostaa, joten se näkyy loppuneena.
    .map((v) => (v.price_cents > 0 ? v : { ...v, stock: 0 }))
    .sort((a, b) => a.sort_order - b.sort_order || a.pack_size - b.pack_size);
  return p;
}

export const listCategories = cache(async (): Promise<Category[]> => {
  const { data, error } = await publicClient().from("categories").select("*").eq("is_visible", true).order("sort_order");
  if (error) throw error;
  return data as Category[];
});

/** Myydyt pallot tuotteittain. Luvut jäävät palvelimelle, niitä ei lähetetä selaimeen. */
async function loadSales(): Promise<Map<string, number>> {
  const { data, error } = await serverClient().rpc("product_sales");
  if (error) console.error("[sales]", error);
  return new Map(((data ?? []) as { product_id: string; balls: number }[]).map((r) => [r.product_id, Number(r.balls)]));
}

export const loadCatalog = cache(async () => {
  const db = publicClient();
  const [products, links, categories, sales] = await Promise.all([
    db.from("products").select(SELECT).eq("is_published", true),
    db.from("product_categories").select("product_id, category_id, position"),
    listCategories(),
    loadSales(),
  ]);
  if (products.error) throw products.error;
  if (links.error) throw links.error;
  return { products: (products.data as Product[]).map(prepare), links: links.data as ProductCategory[], categories, sales };
});

export async function getProduct(slug: string): Promise<Product | null> {
  const { data, error } = await publicClient().from("products").select(SELECT).eq("slug", slug).eq("is_published", true).maybeSingle();
  if (error) throw error;
  return data ? prepare(data as Product) : null;
}

export const totalStock = (p: Product) => p.variants.reduce((s, v) => s + v.stock, 0);
/** Halvin kappalehinta. 0 = hintaa ei ole vielä asetettu. */
export const fromPrice = (p: Product) => {
  const priced = p.variants.filter((v) => v.price_cents > 0);
  const avail = priced.filter((v) => v.stock > 0);
  const list = avail.length ? avail : priced;
  return list.length ? Math.min(...list.map((v) => Math.round(v.price_cents / v.pack_size))) : 0;
};
