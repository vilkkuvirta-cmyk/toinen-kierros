import Link from "next/link";
import { loadCatalog, fromPrice, totalStock } from "@/lib/products";
import { autoSort, byName, productsInCategory } from "@/lib/sorting";
import { GRADES, GRADE_ORDER } from "@/lib/grades";
import type { Category, Grade } from "@/lib/types";
import { FilterSelect } from "./FilterSelect";
import { ProductCard } from "./ProductCard";

const SORTS = {
  suositellut: "Suositellut",
  myydyimmat: "Myydyimmät",
  kalleimmat: "Kalleimmat (€/pallo)",
  halvimmat: "Halvimmat (€/pallo)",
  aakkoset: "Aakkosjärjestys",
} as const;
type Sort = keyof typeof SORTS;

/** Kategorian tuotelista suodattimineen. Hinnattomat tuotteet jäävät hintajärjestyksessä viimeisiksi. */
export async function Catalog({ category, basePath, sp }: { category: Category; basePath: string; sp: Record<string, string | undefined> }) {
  const { products, links, sales, categories } = await loadCatalog();
  // Kaikki golfpallot -sivulla voi rajata kategorialla; muualla kategoria on jo valittu.
  const choices = category.is_all ? categories.filter((c) => !c.is_all) : [];
  const picked = choices.find((c) => c.slug === sp.kategoria);
  const source = picked ?? category;
  const all = productsInCategory(source, products, links, sales);
  const grades = GRADE_ORDER.filter((g) => all.some((p) => p.grade === g));
  const grade = grades.find((g) => g === (sp.kunto as Grade));
  // Käsin järjestetyssä kategoriassa oletuksena on kauppiaan oma järjestys.
  const sorts = (Object.keys(SORTS) as Sort[]).filter((s) => s !== "suositellut" || source.sort_mode === "manual");
  const sort = sorts.find((s) => s === sp.jarjestys) ?? sorts[0];
  const inStock = sp.varastossa === "1";

  let list = all.filter((p) => (!grade || p.grade === grade) && (!inStock || totalStock(p) > 0));
  if (sort === "myydyimmat") list = autoSort(list, sales);
  if (sort === "aakkoset") list = [...list].sort(byName);
  if (sort === "kalleimmat" || sort === "halvimmat") {
    const dir = sort === "halvimmat" ? 1 : -1;
    list = [...list].sort((a, b) => {
      const x = fromPrice(a), y = fromPrice(b);
      return Number(!x) - Number(!y) || dir * (x - y) || byName(a, b);
    });
  }

  const href = (patch: Record<string, string | undefined>) => {
    const next = { kategoria: picked?.slug, kunto: grade, jarjestys: sort === sorts[0] ? undefined : sort, varastossa: inStock ? "1" : undefined, ...patch };
    const q = new URLSearchParams(Object.entries(next).filter((e): e is [string, string] => Boolean(e[1]))).toString();
    return q ? `${basePath}?${q}` : basePath;
  };
  const chip = (active: boolean) =>
    `flex h-11 shrink-0 items-center rounded-full border px-4 text-sm font-medium transition ${active ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <h1 className="font-display text-5xl tracking-tight sm:text-6xl">{category.name}</h1>
      <p className="mt-3 text-muted">{list.length} tuotetta</p>

      <div className="mt-6 space-y-3 border-b border-line pb-5 lg:flex lg:items-center lg:justify-between lg:gap-4 lg:space-y-0">
        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <Link href={href({ varastossa: inStock ? undefined : "1" })} scroll={false} aria-current={inStock || undefined} className={chip(inStock)}>Vain varastossa</Link>
          {grades.length > 1 && grades.map((g) => (
            <Link key={g} href={href({ kunto: grade === g ? undefined : g })} scroll={false} aria-current={grade === g || undefined} className={chip(grade === g)}>{GRADES[g].short}</Link>
          ))}
        </div>
        <div className={`grid gap-2 sm:flex ${choices.length ? "grid-cols-[1fr_1.25fr]" : ""}`}>
          {choices.length > 0 && (
            <FilterSelect
              label="Kategoria"
              active={Boolean(picked)}
              value={picked?.slug ?? ""}
              options={[
                { id: "", href: href({ kategoria: undefined, jarjestys: sp.jarjestys }), name: "Kaikki kategoriat" },
                ...choices.map((c) => ({ id: c.slug, href: href({ kategoria: c.slug, jarjestys: sp.jarjestys }), name: c.name })),
              ]}
            />
          )}
          <FilterSelect label="Järjestys" value={sort} options={sorts.map((s) => ({ id: s, href: href({ jarjestys: s === sorts[0] ? undefined : s }), name: SORTS[s] }))} />
        </div>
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
