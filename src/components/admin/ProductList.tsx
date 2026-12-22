"use client";
import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { Bell, Camera, Copy, ExternalLink, Loader2, Minus, Pencil, Plus, Search } from "lucide-react";
import { saveVariants, type VariantChange } from "@/app/admin/actions";
import { GradeBadge } from "@/components/GradeBadge";
import { toCents, toEur } from "@/lib/format";
import { LOW_STOCK_LIMIT, stockState } from "@/lib/stock";
import type { Category, Grade } from "@/lib/types";

type ListVariant = { id: string; label: string; price_cents: number; stock: number; waiting: number };
export type ListProduct = {
  id: string; slug: string; name: string; brand: string; model: string; grade: Grade; is_published: boolean;
  categories: string[]; waiting: number; variants: ListVariant[];
};
type Draft = { price?: string; stock?: string };

const DOT = { in: "bg-green-500", low: "bg-yellow-500", out: "bg-red-500" };
const FILTERS = {
  kaikki: ["Kaikki", () => true],
  loppu: ["Loppu", (v: ListVariant) => v.stock === 0],
  vahissa: [`Alle ${LOW_STOCK_LIMIT}`, (v: ListVariant) => v.stock > 0 && v.stock < LOW_STOCK_LIMIT],
  hinta: ["Hinta puuttuu", (v: ListVariant) => v.price_cents === 0],
  odottaa: ["Ilmoitusta odotetaan", (v: ListVariant, p: ListProduct) => v.waiting + p.waiting > 0],
} as const satisfies Record<string, readonly [string, (v: ListVariant, p: ListProduct) => boolean]>;
type Filter = keyof typeof FILTERS;

export function ProductList({ products, categories }: { products: ListProduct[]; categories: Category[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [filter, setFilter] = useState<Filter>("kaikki");
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();

  const byId = useMemo(() => new Map(products.flatMap((p) => p.variants.map((v) => [v.id, v] as const))), [products]);
  const shown = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return products.filter((p) => {
      const text = `${p.name} ${p.brand} ${p.model}`.toLowerCase();
      return words.every((w) => text.includes(w)) && (!cat || p.categories.includes(cat)) && p.variants.some((v) => FILTERS[filter][1](v, p));
    });
  }, [products, q, cat, filter]);

  // Vain oikeasti muuttuneet kentät
  const changes: VariantChange[] = [];
  let invalid = false;
  for (const [id, d] of Object.entries(drafts)) {
    const v = byId.get(id);
    if (!v) continue;
    const c: VariantChange = { id };
    if (d.price !== undefined) {
      const cents = toCents(d.price) ?? 0;
      if (Number.isNaN(cents)) invalid = true;
      else if (cents !== v.price_cents) c.price_cents = cents;
    }
    if (d.stock !== undefined) {
      const n = d.stock === "" ? 0 : Number(d.stock);
      if (n !== v.stock) { c.stock = n; c.expected_stock = v.stock; }
    }
    if (c.price_cents !== undefined || c.stock !== undefined) changes.push(c);
  }
  const dirty = changes.length > 0 || invalid;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const edit = (id: string, d: Draft) => {
    setMsg("");
    setErrors((e) => (e[id] ? Object.fromEntries(Object.entries(e).filter(([k]) => k !== id)) : e));
    setDrafts((s) => ({ ...s, [id]: { ...s[id], ...d } }));
  };

  const save = () => {
    if (invalid || !changes.length) return;
    start(async () => {
      try {
        const r = await saveVariants(changes);
        setDrafts((s) => Object.fromEntries(Object.entries(s).filter(([id]) => !r.saved.includes(id))));
        setErrors(Object.fromEntries(r.errors.map((e) => [e.id, e.message])));
        setMsg(r.errors.length ? `${r.errors.length} muutosta jäi tallentamatta` : r.notified ? `Tallennettu · ${r.notified} ilmoitusta lähetetty` : "Tallennettu");
        if (!r.errors.length) setTimeout(() => setMsg(""), 3500);
      } catch {
        setMsg("Tallennus epäonnistui. Tarkista yhteys ja yritä uudelleen.");
      }
    });
  };

  const chip = (on: boolean) => `h-10 shrink-0 rounded-full px-4 text-sm font-medium ${on ? "bg-ink text-white" : "border border-line bg-white"}`;

  return (
    <div className="pb-24">
      <div className="space-y-3">
        <label className="relative block">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Hae, esim. prov1 2025 3a" aria-label="Hae tuotetta"
            className="h-12 w-full rounded-2xl border border-line bg-white pl-11 pr-4 text-base outline-none focus:border-ink" />
        </label>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Kategoria" className="h-10 shrink-0 rounded-full border border-line bg-white px-3 text-base font-medium sm:text-sm">
            <option value="">Kaikki kategoriat</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {(Object.keys(FILTERS) as Filter[]).map((f) => <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={chip(filter === f)}>{FILTERS[f][0]}</button>)}
        </div>
        <p className="text-sm text-muted">{shown.length} tuotetta</p>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        {shown.map((p) => (
          <section key={p.id} className={`rounded-2xl bg-white p-4 ${p.is_published ? "" : "opacity-70"}`}>
            <div className="flex items-center gap-2">
              <Link href={`/admin/tuotteet/${p.id}`} className="min-w-0 flex-1 font-semibold leading-snug">
                {p.model}<span className="block text-xs font-normal text-muted">{p.brand}{!p.is_published && " · Piilotettu"}</span>
              </Link>
              {p.waiting > 0 && <Waiting n={p.waiting} />}
              <GradeBadge grade={p.grade} plain />
              <Link href={`/admin/kuvat?q=${encodeURIComponent(`${p.brand} ${p.model}`)}`} className="grid size-10 place-items-center rounded-xl hover:bg-soft" aria-label={`Kuvat: ${p.name}`}><Camera className="size-4" /></Link>
              <Link href={`/admin/tuotteet/${p.id}`} className="grid size-10 place-items-center rounded-xl hover:bg-soft" aria-label={`Muokkaa: ${p.name}`}><Pencil className="size-4" /></Link>
              <Link href={`/admin/tuotteet/uusi?pohja=${p.id}`} className="hidden size-10 place-items-center rounded-xl hover:bg-soft sm:grid" aria-label={`Kopioi: ${p.name}`}><Copy className="size-4" /></Link>
              <Link href={`/pallot/${p.slug}`} target="_blank" className="hidden size-10 place-items-center rounded-xl hover:bg-soft sm:grid" aria-label={`Avaa kaupassa: ${p.name}`}><ExternalLink className="size-4" /></Link>
            </div>
            <div className="mt-3 divide-y divide-line border-t border-line">
              {p.variants.map((v) => <VariantRow key={v.id} v={v} name={p.name} draft={drafts[v.id]} error={errors[v.id]} onEdit={(d) => edit(v.id, d)} />)}
            </div>
          </section>
        ))}
      </div>
      {shown.length === 0 && <p className="py-12 text-center text-muted">Ei tuotteita näillä rajauksilla.</p>}

      {(dirty || msg || pending) && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
            <p role="status" className="mr-auto text-sm font-medium">{invalid ? "Tarkista hinta, esim. 29,90" : msg || `${changes.length} muutosta`}</p>
            {dirty && (
              <>
                <button type="button" disabled={pending} onClick={() => { setDrafts({}); setErrors({}); setMsg(""); }} className="h-12 rounded-xl px-3 text-sm font-medium">Peru</button>
                <button type="button" onClick={save} disabled={pending || invalid} className="flex h-12 items-center gap-2 rounded-xl bg-ink px-6 font-semibold text-white disabled:opacity-50">
                  {pending && <Loader2 className="size-4 animate-spin" />} Tallenna
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const Waiting = ({ n }: { n: number }) => (
  <span className="flex items-center gap-1 rounded-full bg-soft px-2 py-0.5 text-xs font-semibold" title="Odottaa saatavuusilmoitusta"><Bell className="size-3" />{n}</span>
);

function VariantRow({ v, name, draft, error, onEdit }: { v: ListVariant; name: string; draft?: Draft; error?: string; onEdit: (d: Draft) => void }) {
  const price = draft?.price ?? toEur(v.price_cents);
  const stock = draft?.stock ?? String(v.stock);
  const n = Number(stock) || 0;
  const cents = toCents(price);
  const field = "h-11 border bg-white text-base font-semibold tabular-nums outline-none focus:border-ink";
  return (
    <div className="py-2.5">
      <div className="flex items-center gap-2">
        <span className={`size-2.5 shrink-0 rounded-full ${DOT[stockState(n)]}`} />
        <span className="mr-auto whitespace-nowrap text-sm font-medium">{v.label}</span>
        {v.waiting > 0 && <Waiting n={v.waiting} />}
        <label className="relative">
          <input inputMode="decimal" value={price} onChange={(e) => onEdit({ price: e.target.value })} placeholder="Hinta" aria-label={`Hinta, ${name}, ${v.label}`}
            className={`${field} w-22 rounded-xl pl-2.5 pr-6 text-right ${Number.isNaN(cents) ? "border-red-500" : !cents ? "border-yellow-500 bg-yellow-50" : "border-line"}`} />
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-sm text-muted">€</span>
        </label>
        <div className="flex">
          <button type="button" onClick={() => onEdit({ stock: String(Math.max(0, n - 1)) })} disabled={n === 0} className="grid h-11 w-10 place-items-center rounded-l-xl border border-r-0 border-line disabled:opacity-30" aria-label="Vähennä yksi"><Minus className="size-4" /></button>
          <input inputMode="numeric" value={stock} onFocus={(e) => e.target.select()} onChange={(e) => onEdit({ stock: e.target.value.replace(/\D/g, "").slice(0, 5) })}
            aria-label={`Saldo, ${name}, ${v.label}`} className={`${field} w-12 border-line text-center`} />
          <button type="button" onClick={() => onEdit({ stock: String(n + 1) })} className="grid h-11 w-10 place-items-center rounded-r-xl border border-l-0 border-line" aria-label="Lisää yksi"><Plus className="size-4" /></button>
        </div>
      </div>
      {n > 0 && cents === null && <p className="mt-1.5 text-right text-xs text-yellow-800">Lisää hinta, niin pakkaus tulee myyntiin</p>}
      {error && <p role="alert" className="mt-1.5 text-right text-xs font-medium text-red-700">{error}</p>}
    </div>
  );
}
