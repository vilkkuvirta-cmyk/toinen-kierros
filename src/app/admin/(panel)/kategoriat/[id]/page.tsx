import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/auth";
import { CategoryEditor, type EditorProduct } from "@/components/admin/CategoryEditor";
import { productsInCategory } from "@/lib/sorting";
import type { Category, Product, ProductCategory } from "@/lib/types";

export default async function EditCategory({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const [{ data: category }, { data: products }, { data: links }, { data: sold }] = await Promise.all([
    supabase.from("categories").select("*").eq("id", id).maybeSingle<Category>(),
    supabase.from("products").select("*, variants(*)"),
    supabase.from("product_categories").select("product_id, category_id, position").eq("category_id", id),
    supabase.rpc("product_sales"),
  ]);
  if (!category) notFound();

  const all = (products ?? []) as Product[];
  const sales = new Map(((sold ?? []) as { product_id: string; balls: number }[]).map((r) => [r.product_id, Number(r.balls)]));
  const inside = productsInCategory(category, all, (links ?? []) as ProductCategory[], sales);
  const ids = new Set(inside.map((p) => p.id));
  const slim = (p: Product): EditorProduct => ({
    id: p.id, name: p.name, model: p.model, brand: p.brand, grade: p.grade, is_published: p.is_published,
    stock: p.variants.reduce((s, v) => s + v.stock, 0),
    best: Math.max(0, ...p.variants.filter((v) => v.price_cents > 0).map((v) => v.stock)),
    sold: sales.get(p.id) ?? 0,
  });

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between text-sm font-medium">
        <Link href="/admin/kategoriat" className="flex h-11 items-center gap-1"><ChevronLeft className="size-4" /> Kategoriat</Link>
        <Link href={category.is_all ? "/pallot" : `/kategoria/${category.slug}`} target="_blank" className="flex h-11 items-center gap-1.5">Avaa kaupassa <ExternalLink className="size-4" /></Link>
      </div>
      <CategoryEditor
        key={category.id}
        category={category}
        items={inside.map(slim)}
        others={all.filter((p) => !ids.has(p.id)).sort((a, b) => a.sort_order - b.sort_order).map(slim)}
      />
    </div>
  );
}
