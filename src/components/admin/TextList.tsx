"use client";
import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { ChevronDown, ExternalLink, Loader2, Search } from "lucide-react";
import { saveTexts } from "@/app/admin/actions";
import { GradeBadge } from "@/components/GradeBadge";
import type { Category, Grade } from "@/lib/types";

export type TextProduct = { id: string; slug: string; name: string; model: string; brand: string; grade: Grade; short_description: string; description: string; categories: string[] };

export function TextList({ products, categories, initialQuery }: { products: TextProduct[]; categories: Category[]; initialQuery: string }) {
  const [q, setQ] = useState(initialQuery);
  const [cat, setCat] = useState("");
  const [missing, setMissing] = useState(false);
  const [open, setOpen] = useState<string[]>([]);
  const shown = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return products.filter((p) => {
      const text = p.name.toLowerCase();
      return words.every((w) => text.includes(w)) && (!cat || p.categories.includes(cat)) && (!missing || !p.description.trim() || open.includes(p.id));
    });
  }, [products, q, cat, missing, open]);
  const toggle = (id: string) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));

  return (
    <div className="space-y-4">
      <label className="relative block">
        <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Hae tuotetta, esim. prov1 3a" aria-label="Hae tuotetta" className="h-12 w-full rounded-2xl border border-line bg-white pl-11 pr-4 text-base outline-none focus:border-ink" />
      </label>
      <div className="flex gap-2">
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Kategoria" className="h-11 min-w-0 flex-1 rounded-full border border-line bg-white px-3 text-base font-medium sm:flex-none sm:text-sm">
          <option value="">Kaikki kategoriat</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button type="button" aria-pressed={missing} onClick={() => setMissing(!missing)} className={`h-11 shrink-0 rounded-full px-4 text-sm font-medium ${missing ? "bg-ink text-white" : "border border-line bg-white"}`}>Pitkä kuvaus puuttuu</button>
      </div>
      <ul className="space-y-2">
        {shown.map((p) => <Item key={p.id} p={p} open={open.includes(p.id)} onToggle={() => toggle(p.id)} />)}
      </ul>
      {!shown.length && <p className="py-12 text-center text-muted">Ei tuotteita näillä rajauksilla.</p>}
    </div>
  );
}

function Item({ p, open, onToggle }: { p: TextProduct; open: boolean; onToggle: () => void }) {
  // null = ei muutettu, jolloin näytetään tallennettu teksti
  const [short, setShort] = useState<string | null>(null);
  const [long, setLong] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const s = short ?? p.short_description, l = long ?? p.description;
  const dirty = s !== p.short_description || l !== p.description;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = () => start(async () => {
    const r = await saveTexts(p.id, s, l).catch(() => ({ ok: false as const, error: "Tallennus epäonnistui. Tarkista yhteys." }));
    setMsg(r.ok ? "Tallennettu" : r.error);
    if (r.ok) { setShort(null); setLong(null); }
  });
  const area = "mt-1.5 block w-full rounded-xl border border-line bg-white px-3.5 py-3 text-base leading-relaxed outline-none [field-sizing:content] focus:border-ink";

  return (
    <li className="rounded-2xl bg-white">
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left">
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug">{p.model}{dirty && <span className="ml-2 text-xs font-medium text-yellow-800">Tallentamatta</span>}</span>
          <span className="block truncate text-xs text-muted">{s || "Ei kuvausta"}</span>
        </span>
        <GradeBadge grade={p.grade} plain />
        <ChevronDown className={`size-4 shrink-0 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="space-y-4 border-t border-line p-4">
          <label className="block">
            <span className="flex justify-between text-sm font-medium">Lyhyt kuvaus <span className={`font-normal tabular-nums ${s.length > 130 ? "text-yellow-800" : "text-muted"}`}>{s.length} / 130</span></span>
            <textarea value={s} onChange={(e) => { setShort(e.target.value); setMsg(""); }} className={`${area} min-h-20`} />
            <span className="mt-1 block text-xs text-muted">Näkyy otsikon alla ja Googlen hakutuloksissa.</span>
          </label>
          <label className="block">
            <span className="text-sm font-medium">Pitkä kuvaus</span>
            <textarea value={l} onChange={(e) => { setLong(e.target.value); setMsg(""); }} className={`${area} min-h-48`} />
            <span className="mt-1 block text-xs text-muted">Näkyy kohdassa Tietoa pallosta. Tyhjä rivi aloittaa uuden kappaleen.</span>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={save} disabled={!dirty || pending} className="flex h-12 items-center gap-2 rounded-xl bg-ink px-6 font-semibold text-white disabled:opacity-40">{pending && <Loader2 className="size-4 animate-spin" />} Tallenna</button>
            {dirty && !pending && <button type="button" onClick={() => { setShort(null); setLong(null); setMsg(""); }} className="h-12 px-2 text-sm font-medium">Peru</button>}
            <p role="status" className="text-sm font-medium">{msg}</p>
            <Link href={`/pallot/${p.slug}`} target="_blank" className="ml-auto flex h-12 items-center gap-1.5 text-sm font-medium">Katso kaupassa <ExternalLink className="size-4" /></Link>
          </div>
        </div>
      )}
    </li>
  );
}
