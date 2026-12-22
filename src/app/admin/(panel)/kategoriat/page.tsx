import { requireAdmin } from "@/lib/supabase/auth";
import { CategoryList } from "@/components/admin/CategoryList";
import type { Category } from "@/lib/types";

export default async function Categories() {
  const { supabase } = await requireAdmin();
  const [{ data: categories }, { data: links }, { count }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("product_categories").select("category_id"),
    supabase.from("products").select("id", { count: "exact", head: true }),
  ]);
  const items = ((categories ?? []) as Category[]).map((c) => ({
    ...c,
    count: c.is_all ? count ?? 0 : (links ?? []).filter((l) => l.category_id === c.id).length,
  }));
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight">Kategoriat</h1>
      <p className="mb-5 mt-1 text-sm text-muted">Raahaa kategoriat siihen järjestykseen, jossa ne näkyvät kaupan valikossa. Avaa kategoria, kun haluat järjestää sen tuotteita.</p>
      <CategoryList all={items.find((c) => c.is_all)} items={items.filter((c) => !c.is_all)} />
    </div>
  );
}
