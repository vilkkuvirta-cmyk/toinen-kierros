import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/auth";
import { ProductForm } from "@/components/admin/ProductForm";
import type { Product } from "@/lib/types";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const { data } = await supabase.from("products").select("*, variants(*)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const p = data as Product;
  p.variants.sort((a, b) => a.sort_order - b.sort_order);
  return <ProductForm key={p.updated_at} product={p} />;
}
