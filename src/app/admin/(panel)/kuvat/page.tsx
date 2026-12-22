import { requireAdmin } from "@/lib/supabase/auth";
import { PhotoList, type PhotoGroup } from "@/components/admin/PhotoList";
import { GRADE_ORDER } from "@/lib/grades";
import type { Category, Product } from "@/lib/types";

export default async function Photos({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { supabase } = await requireAdmin();
  const { q } = await searchParams;
  const [{ data: products }, { data: categories }, { data: links }] = await Promise.all([
    supabase.from("products").select("*, variants(*)").eq("is_published", true).order("sort_order").order("name"),
    supabase.from("categories").select("*").eq("is_all", false).order("sort_order"),
    supabase.from("product_categories").select("product_id, category_id"),
  ]);
  const groups = new Map<string, PhotoGroup>();
  for (const p of (products ?? []) as Product[]) {
    // Jos saman mallin laatuluokilla on eri kuvat, ne pidetään erillään, ettei mitään kirjoiteta yli.
    const key = JSON.stringify([p.brand, p.model, p.images]);
    const g = groups.get(key) ?? { key, name: p.model, brand: p.brand, grades: [], ids: [], images: p.images, categories: [], inStock: false };
    g.ids.push(p.id);
    if (!g.grades.includes(p.grade)) g.grades.push(p.grade);
    g.grades.sort((a, b) => GRADE_ORDER.indexOf(a) - GRADE_ORDER.indexOf(b));
    g.categories.push(...(links ?? []).filter((l) => l.product_id === p.id).map((l) => l.category_id));
    g.inStock ||= p.variants.some((v) => v.stock > 0);
    groups.set(key, g);
  }
  const list = [...groups.values()].sort((a, b) => Number(b.inStock) - Number(a.inStock));
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold tracking-tight">Kuvat</h1>
      <p className="mb-5 mt-1 text-sm text-muted">Sama kuva tulee mallin kaikille laatuluokille. Ensimmäinen on pääkuva, ja järjestystä voi vaihtaa raahaamalla.</p>
      <PhotoList groups={list} categories={(categories ?? []) as Category[]} initialQuery={q ?? ""} />
    </div>
  );
}
