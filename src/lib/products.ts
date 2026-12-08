import { publicClient } from "./supabase/public";
import type { Product } from "./types";

const SELECT = "*, variants(*)";

function sortVariants(p: Product): Product {
  p.variants = [...(p.variants || [])].sort((a, b) => a.sort_order - b.sort_order || a.pack_size - b.pack_size);
  return p;
}

export async function listProducts(): Promise<Product[]> {
  const { data, error } = await publicClient().from("products").select(SELECT).eq("is_published", true).order("sort_order").order("name");
  if (error) throw error;
  return (data as Product[]).map(sortVariants);
}

export async function getProduct(slug: string): Promise<Product | null> {
  const { data, error } = await publicClient().from("products").select(SELECT).eq("slug", slug).eq("is_published", true).maybeSingle();
  if (error) throw error;
  return data ? sortVariants(data as Product) : null;
}

export const totalStock = (p: Product) => p.variants.reduce((s, v) => s + v.stock, 0);
export const fromPrice = (p: Product) => {
  const avail = p.variants.filter((v) => v.stock > 0);
  const list = avail.length ? avail : p.variants;
  return list.length ? Math.min(...list.map((v) => Math.round(v.price_cents / v.pack_size))) : 0;
};
export const cheapestVariant = (p: Product) => [...p.variants].sort((a, b) => a.price_cents - b.price_cents)[0];
