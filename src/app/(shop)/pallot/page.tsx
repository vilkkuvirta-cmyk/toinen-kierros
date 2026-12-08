import Link from "next/link";
import type { Metadata } from "next";
import { listProducts, fromPrice, totalStock } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import { GRADES, GRADE_ORDER } from "@/lib/grades";
import type { Grade } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kaikki pallot" };

const SORTS = { suosituin: "Suosituin", halvin: "Halvin ensin", kallein: "Kallein ensin" } as const;

export default async function Catalog({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const all = await listProducts();
  const brands = [...new Set(all.map((p) => p.brand))].sort();
  const grade = GRADE_ORDER.includes(sp.kunto as Grade) ? (sp.kunto as Grade) : undefined;
  const brand = sp.merkki;
  const sort = (sp.jarjestys as keyof typeof SORTS) in SORTS ? (sp.jarjestys as keyof typeof SORTS) : "suosituin";
  const inStock = sp.varastossa === "1";

  let list = all.filter((p) => (!grade || p.grade === grade) && (!brand || p.brand === brand) && (!inStock || totalStock(p) > 0));
  if (sort === "halvin") list = [...list].sort((a, b) => fromPrice(a) - fromPrice(b));
  if (sort === "kallein") list = [...list].sort((a, b) => fromPrice(b) - fromPrice(a));

  const href = (patch: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    const next = { kunto: grade, merkki: brand, jarjestys: sort === "suosituin" ? undefined : sort, varastossa: inStock ? "1" : undefined, ...patch };
    Object.entries(next).forEach(([k, v]) => v && q.set(k, v));
    const s = q.toString();
    return s ? `/pallot?${s}` : "/pallot";
  };
  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${active ? "bg-ink text-white" : "border border-line hover:border-ink"}`;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <h1 className="font-display text-5xl tracking-tight sm:text-6xl">{grade ? `${GRADES[grade].label}-pallot` : brand ? brand : "Kaikki pallot"}</h1>
      <p className="mt-3 text-muted">{list.length} tuotetta</p>

      <div className="sticky top-16 z-30 -mx-4 mt-8 space-y-3 border-b border-line bg-white/90 px-4 py-4 backdrop-blur-xl sm:-mx-6 sm:px-6">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          <Link href={href({ kunto: undefined })} className={chip(!grade)}>Kaikki kunnot</Link>
          {GRADE_ORDER.map((g) => <Link key={g} href={href({ kunto: g })} className={chip(grade === g)}>{GRADES[g].label}</Link>)}
        </div>
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
          <Link href={href({ merkki: undefined })} className={chip(!brand)}>Kaikki merkit</Link>
          {brands.map((b) => <Link key={b} href={href({ merkki: b })} className={chip(brand === b)}>{b}</Link>)}
          <span className="mx-1 h-6 w-px shrink-0 bg-line" />
          <Link href={href({ varastossa: inStock ? undefined : "1" })} className={chip(inStock)}>Vain varastossa</Link>
          {(Object.keys(SORTS) as (keyof typeof SORTS)[]).map((s) => (
            <Link key={s} href={href({ jarjestys: s === "suosituin" ? undefined : s })} className={chip(sort === s)}>{SORTS[s]}</Link>
          ))}
        </div>
      </div>

      {list.length ? (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}
        </div>
      ) : (
        <div className="py-24 text-center">
          <p className="text-lg">Ei tuotteita näillä valinnoilla.</p>
          <Link href="/pallot" className="mt-4 inline-block underline">Näytä kaikki</Link>
        </div>
      )}
    </div>
  );
}
