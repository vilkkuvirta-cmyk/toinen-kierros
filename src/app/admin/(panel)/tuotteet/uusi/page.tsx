import { requireAdmin } from "@/lib/supabase/auth";
import { ProductForm } from "@/components/admin/ProductForm";
import type { Product } from "@/lib/types";

export default async function NewProduct({ searchParams }: { searchParams: Promise<{ pohja?: string }> }) {
  const { supabase } = await requireAdmin();
  const { pohja } = await searchParams;
  let base: Product | undefined;
  if (pohja) {
    const { data } = await supabase.from("products").select("*, variants(*)").eq("id", pohja).maybeSingle();
    if (data) { base = data as Product; base.variants.sort((a, b) => a.sort_order - b.sort_order); }
  }
  return <ProductForm product={base} copy={Boolean(base)} />;
}
