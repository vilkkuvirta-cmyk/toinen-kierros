import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/auth";
import { ProductForm } from "@/components/admin/ProductForm";
import type { Category, Product } from "@/lib/types";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const { data } = await supabase.from("products").select("*, variants(*)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const p = data as Product;
  p.variants.sort((a, b) => a.sort_order - b.sort_order);
  const [{ data: categories }, { data: links }] = await Promise.all([
    supabase.from("categories").select("*").eq("is_all", false).order("sort_order"),
    supabase.from("product_categories").select("category_id").eq("product_id", id),
  ]);
  return <ProductForm key={p.updated_at} product={p} categories={(categories ?? []) as Category[]} selected={(links ?? []).map((l) => l.category_id)} />;
}
