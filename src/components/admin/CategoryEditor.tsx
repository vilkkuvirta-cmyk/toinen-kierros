"use client";
import { useMemo, useOptimistic, useState, useTransition } from "react";
import { ArrowUpToLine, Plus, Search, Trash2, X } from "lucide-react";
import { addToCategory, deleteCategory, removeFromCategory, saveCategoryOrder, updateCategory } from "@/app/admin/actions";
import { GradeBadge } from "@/components/GradeBadge";
import { stockState } from "@/lib/stock";
import type { Category, Grade } from "@/lib/types";
import { SortableList } from "./SortableList";

export type EditorProduct = { id: string; name: string; model: string; brand: string; grade: Grade; is_published: boolean; stock: number; best: number; sold: number };
type State = { items: EditorProduct[]; mode: Category["sort_mode"] };
const DOT = { in: "bg-green-500", low: "bg-yellow-500", out: "bg-red-500" };

export function CategoryEditor({ category, items, others }: { category: Category; items: EditorProduct[]; others: EditorProduct[] }) {
  const [view, setView] = useOptimistic<State>({ items, mode: category.sort_mode });
  const [name, setName] = useState(category.name);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();

  const run = (action: () => Promise<{ ok: boolean; error?: string }>, optimistic?: State, ok = "Tallennettu") =>
    start(async () => {
      if (optimistic) setView(optimistic);
      const r = await action().catch(() => ({ ok: false, error: "Tallennus epäonnistui" }));
      setMsg(r.ok ? ok : r.error ?? "Virhe");
    });
  const reorder = (ids: string[]) => {
    const by = new Map(view.items.map((p) => [p.id, p]));
    run(() => saveCategoryOrder(category.id, ids), { items: ids.map((id) => by.get(id)!), mode: "manual" }, "Järjestys tallennettu");
  };

  const found = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return words.length ? others.filter((p) => words.every((w) => p.name.toLowerCase().includes(w))).slice(0, 12) : [];
  }, [others, q]);

  const manual = view.mode === "manual";
  const seg = (on: boolean) => `min-h-11 flex-1 rounded-xl px-3 py-2 text-sm font-semibold ${on ? "bg-ink text-white" : "text-muted"}`;

  return (
    <div className="space-y-6 pb-12">
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run(() => updateCategory(category.id, { name })); }}>
        <input value={name} onChange={(e) => setName(e.target.value)} required aria-label="Kategorian nimi" className="h-12 min-w-0 flex-1 rounded-2xl border border-line bg-white px-4 text-lg font-semibold outline-none focus:border-ink" />
        {name.trim() !== category.name && <button disabled={pending} className="h-12 rounded-2xl bg-ink px-5 font-semibold text-white">Tallenna</button>}
      </form>

      {!category.is_all && (
        <section>
          <label className="relative block">
            <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Lisää tuote tähän kategoriaan…" aria-label="Hae lisättävää tuotetta" className="h-12 w-full rounded-2xl border border-line bg-white pl-11 pr-4 text-base outline-none focus:border-ink" />
          </label>
          {q.trim() && (
            <ul className="mt-2 divide-y divide-line overflow-hidden rounded-2xl bg-white">
              {found.map((p) => (
                <li key={p.id}>
                  <button type="button" disabled={pending} onClick={() => run(() => addToCategory(category.id, p.id), undefined, `${p.name} lisätty`)} className="flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left hover:bg-soft disabled:opacity-60">
                    <span className="flex-1 text-sm font-medium">{p.name}</span><Plus className="size-5 shrink-0" />
                  </button>
                </li>
              ))}
              {!found.length && <li className="px-4 py-4 text-sm text-muted">Ei lisättäviä tuotteita tällä haulla.</li>}
            </ul>
          )}
        </section>
      )}

      <section>
        <div className="flex gap-1 rounded-2xl bg-white p-1" role="group" aria-label="Järjestystapa">
          <button type="button" aria-pressed={!manual} disabled={pending} onClick={() => manual && run(() => updateCategory(category.id, { sort_mode: "auto" }), undefined, "Automaattinen järjestys käytössä")} className={seg(!manual)}>Automaattinen</button>
          <button type="button" aria-pressed={manual} disabled={pending} onClick={() => !manual && reorder(view.items.map((p) => p.id))} className={seg(manual)}>Oma järjestys</button>
        </div>
        <p className="mt-2 text-sm text-muted">
          {manual ? "Raahaa kahvasta. Uudet tuotteet tulevat listan loppuun." : "Myydyimmät ensin, sitten varastossa olevat. Kun raahaat tuotetta, kategoria vaihtuu omaan järjestykseen."}
        </p>
        <p role="status" className="min-h-5 py-2 text-sm font-medium">{pending ? "Tallennetaan…" : msg}</p>

        <SortableList items={view.items} label={(p) => p.name} onReorder={reorder}>
          {(p, i) => (
            <>
              <span className="w-6 shrink-0 text-right text-xs tabular-nums text-muted">{i + 1}</span>
              <span className={`ml-2 size-2.5 shrink-0 rounded-full ${DOT[stockState(p.best)]}`} />
              <span className="ml-1.5 min-w-0 flex-1 py-2">
                <span className="block text-sm font-semibold leading-snug">{category.is_all ? p.name.replace(/ – [^–]*$/, "") : p.model}</span>
                <span className="text-xs text-muted">Varasto {p.stock} · Myyty {p.sold}{!p.is_published && " · piilotettu"}</span>
              </span>
              <GradeBadge grade={p.grade} plain />
              <button type="button" disabled={i === 0} onClick={() => reorder([p.id, ...view.items.filter((x) => x.id !== p.id).map((x) => x.id)])} className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-soft disabled:opacity-20" aria-label={`Siirrä ylimmäksi: ${p.name}`}><ArrowUpToLine className="size-4" /></button>
              {!category.is_all && (
                <button type="button" onClick={() => run(() => removeFromCategory(category.id, p.id), { ...view, items: view.items.filter((x) => x.id !== p.id) }, `${p.name} poistettu kategoriasta`)} className="-ml-1 grid size-11 shrink-0 place-items-center rounded-xl hover:bg-soft" aria-label={`Poista kategoriasta: ${p.name}`}><X className="size-4" /></button>
              )}
            </>
          )}
        </SortableList>
        {view.items.length === 0 && <p className="py-10 text-center text-muted">Kategoria on tyhjä. Lisää tuotteita yllä olevasta hausta.</p>}
      </section>

      {!category.is_all && (
        <button type="button" onClick={() => { if (confirm(`Poistetaanko kategoria ${category.name}? Tuotteet säilyvät.`)) start(() => deleteCategory(category.id)); }} className="flex h-11 items-center gap-2 text-sm font-medium text-muted hover:text-ink">
          <Trash2 className="size-4" /> Poista kategoria
        </button>
      )}
    </div>
  );
}
