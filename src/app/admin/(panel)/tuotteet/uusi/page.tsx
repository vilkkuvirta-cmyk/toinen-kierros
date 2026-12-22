import { requireAdmin } from "@/lib/supabase/auth";
import { ProductForm } from "@/components/admin/ProductForm";
import type { Category, Product } from "@/lib/types";

export default async function NewProduct({ searchParams }: { searchParams: Promise<{ pohja?: string }> }) {
  const { supabase } = await requireAdmin();
  const { pohja } = await searchParams;
  let base: Product | undefined;
  if (pohja) {
    const { data } = await supabase.from("products").select("*, variants(*)").eq("id", pohja).maybeSingle();
    if (data) { base = data as Product; base.variants.sort((a, b) => a.sort_order - b.sort_order); }
  }
  const [{ data: categories }, { data: links }] = await Promise.all([
    supabase.from("categories").select("*").eq("is_all", false).order("sort_order"),
    supabase.from("product_categories").select("category_id").eq("product_id", pohja && base ? pohja : "00000000-0000-0000-0000-000000000000"),
  ]);
  return <ProductForm product={base} copy={Boolean(base)} categories={(categories ?? []) as Category[]} selected={(links ?? []).map((l) => l.category_id)} />;
}
