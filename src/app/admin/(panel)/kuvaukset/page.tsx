import { requireAdmin } from "@/lib/supabase/auth";
import { ReadyTexts } from "@/components/admin/ReadyTexts";
import { TextList } from "@/components/admin/TextList";
import { missingText } from "@/lib/texts";
import type { Category, Product } from "@/lib/types";

export default async function Texts({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { supabase } = await requireAdmin();
  const { q } = await searchParams;
  const [{ data }, { data: categories }, { data: links }] = await Promise.all([
    supabase.from("products").select("*").eq("is_published", true).order("sort_order").order("name"),
    supabase.from("categories").select("*").eq("is_all", false).order("sort_order"),
    supabase.from("product_categories").select("product_id, category_id"),
  ]);
  const products = (data ?? []) as Product[];
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight">Tuotekuvaukset</h1>
      <p className="mb-5 mt-1 text-sm text-muted">Avaa tuote, muokkaa tekstiä ja tallenna. Muutos näkyy kaupassa heti.</p>
      <div className="mb-4 empty:hidden"><ReadyTexts count={products.filter(missingText).length} /></div>
      <TextList
        products={products.map((p) => ({
          id: p.id, slug: p.slug, name: p.name, model: p.model, brand: p.brand, grade: p.grade, short_description: p.short_description, description: p.description,
          categories: (links ?? []).filter((l) => l.product_id === p.id).map((l) => l.category_id),
        }))}
        categories={(categories ?? []) as Category[]}
        initialQuery={q ?? ""}
      />
    </div>
  );
}
