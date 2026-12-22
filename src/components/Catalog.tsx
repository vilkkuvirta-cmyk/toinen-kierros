import Link from "next/link";
import { loadCatalog, fromPrice, totalStock } from "@/lib/products";
import { productsInCategory } from "@/lib/sorting";
import { GRADES, GRADE_ORDER } from "@/lib/grades";
import type { Category, Grade } from "@/lib/types";
import { ProductCard } from "./ProductCard";

const SORTS = { suosituin: "Suosituimmat", halvin: "Halvin ensin", kallein: "Kallein ensin" } as const;
type Sort = keyof typeof SORTS;

/** Kategorian tuotelista suodattimineen. Hinnattomat tuotteet jäävät hintajärjestyksessä viimeisiksi. */
export async function Catalog({ category, basePath, sp }: { category: Category; basePath: string; sp: Record<string, string | undefined> }) {
  const { products, links, sales } = await loadCatalog();
  const all = productsInCategory(category, products, links, sales);
  const grades = GRADE_ORDER.filter((g) => all.some((p) => p.grade === g));
  const grade = grades.find((g) => g === (sp.kunto as Grade));
  const sort: Sort = sp.jarjestys && sp.jarjestys in SORTS ? (sp.jarjestys as Sort) : "suosituin";
  const inStock = sp.varastossa === "1";

  let list = all.filter((p) => (!grade || p.grade === grade) && (!inStock || totalStock(p) > 0));
  if (sort !== "suosituin") {
    const dir = sort === "halvin" ? 1 : -1;
    list = [...list].sort((a, b) => {
      const x = fromPrice(a), y = fromPrice(b);
      return Number(!x) - Number(!y) || dir * (x - y);
    });
  }

  const href = (patch: Record<string, string | undefined>) => {
    const next = { kunto: grade, jarjestys: sort === "suosituin" ? undefined : sort, varastossa: inStock ? "1" : undefined, ...patch };
    const q = new URLSearchParams(Object.entries(next).filter((e): e is [string, string] => Boolean(e[1]))).toString();
    return q ? `${basePath}?${q}` : basePath;
  };
  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${active ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <h1 className="font-display text-5xl tracking-tight sm:text-6xl">{category.name}</h1>
      <p className="mt-3 text-muted">{list.length} tuotetta</p>

      <div className="no-scrollbar -mx-4 mt-6 flex items-center gap-2 overflow-x-auto border-b border-line px-4 pb-5 sm:mx-0 sm:px-0">
        <Link href={href({ varastossa: inStock ? undefined : "1" })} className={chip(inStock)}>Vain varastossa</Link>
        {grades.length > 1 && (
          <>
            <span className="mx-1 h-6 w-px shrink-0 bg-line" />
            {grades.map((g) => <Link key={g} href={href({ kunto: grade === g ? undefined : g })} className={chip(grade === g)}>{GRADES[g].short}</Link>)}
          </>
        )}
        <span className="mx-1 h-6 w-px shrink-0 bg-line" />
        {(Object.keys(SORTS) as Sort[]).map((s) => (
          <Link key={s} href={href({ jarjestys: s === "suosituin" ? undefined : s })} className={chip(sort === s)}>{SORTS[s]}</Link>
        ))}
      </div>

      {list.length ? (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}
        </div>
      ) : (
        <div className="py-24 text-center">
          <p className="text-lg">Ei tuotteita näillä valinnoilla.</p>
          <Link href={basePath} className="mt-4 inline-block underline">Näytä kaikki</Link>
        </div>
      )}
    </div>
  );
}
