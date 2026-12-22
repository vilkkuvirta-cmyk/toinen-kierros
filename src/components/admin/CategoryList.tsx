"use client";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { ChevronRight, Eye, EyeOff, Plus } from "lucide-react";
import { createCategory, saveCategoriesOrder, updateCategory } from "@/app/admin/actions";
import type { Category } from "@/lib/types";
import { SortableList } from "./SortableList";

type Item = Category & { count: number };

export function CategoryList({ all, items }: { all?: Item; items: Item[] }) {
  const [list, setList] = useOptimistic(items);
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();

  const run = (action: () => Promise<{ ok: boolean; error?: string }>, optimistic?: () => void, ok = "Tallennettu") =>
    start(async () => {
      optimistic?.();
      const r = await action().catch(() => ({ ok: false, error: "Tallennus epäonnistui" }));
      setMsg(r.ok ? ok : r.error ?? "Virhe");
      if (r.ok) setName("");
    });

  const body = (c: Item) => (
    <Link href={`/admin/kategoriat/${c.id}`} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 py-2">
      <span className="min-w-0 flex-1">
        <span className={`block truncate font-semibold ${c.is_visible ? "" : "text-muted"}`}>{c.name}</span>
        <span className="text-xs text-muted">{c.count} tuotetta · {c.sort_mode === "auto" ? "automaattinen järjestys" : "oma järjestys"}{!c.is_visible && " · piilotettu"}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted" />
    </Link>
  );

  return (
    <div className="space-y-5">
      <form onSubmit={(e) => { e.preventDefault(); run(() => createCategory(name), undefined, "Kategoria lisätty"); }} className="flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Uuden kategorian nimi" aria-label="Uuden kategorian nimi" className="h-12 min-w-0 flex-1 rounded-2xl border border-line bg-white px-4 text-base outline-none focus:border-ink" />
        <button disabled={pending} className="flex h-12 items-center gap-1.5 rounded-2xl bg-ink px-5 font-semibold text-white disabled:opacity-60"><Plus className="size-4" /> Lisää</button>
      </form>
      <p role="status" className="min-h-5 text-sm font-medium">{pending ? "Tallennetaan…" : msg}</p>
      {all && <div className="flex rounded-2xl bg-white pl-4 pr-4">{body(all)}</div>}
      <SortableList
        items={list}
        label={(c) => c.name}
        onReorder={(ids) => run(() => saveCategoriesOrder(ids), () => setList(ids.map((id) => list.find((c) => c.id === id)!)))}
      >
        {(c) => (
          <>
            {body(c)}
            <button type="button" onClick={() => run(() => updateCategory(c.id, { is_visible: !c.is_visible }), () => setList(list.map((x) => (x.id === c.id ? { ...x, is_visible: !c.is_visible } : x))))}
              className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-soft" aria-label={c.is_visible ? `Piilota ${c.name}` : `Näytä ${c.name}`}>
              {c.is_visible ? <Eye className="size-4" /> : <EyeOff className="size-4 text-muted" />}
            </button>
          </>
        )}
      </SortableList>
    </div>
  );
}
