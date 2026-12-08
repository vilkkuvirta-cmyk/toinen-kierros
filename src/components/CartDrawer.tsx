"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect } from "react";
import { Minus, Plus, X, ArrowRight, Truck } from "lucide-react";
import { useCart } from "./cart";
import { euro } from "@/lib/format";
import { FREE_SHIPPING_CENTS } from "@/lib/shipping";
import { Ball } from "./Ball";
import type { Grade } from "@/lib/types";

export function CartDrawer() {
  const { lines, open, setOpen, setQty, remove, subtotal, count } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);

  if (!open) return null;
  const left = Math.max(0, FREE_SHIPPING_CENTS - subtotal);
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_CENTS) * 100);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Ostoskori">
      <button aria-label="Sulje" className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-fade" onClick={() => setOpen(false)} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-drawer">
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-lg font-semibold tracking-tight">Ostoskori <span className="text-muted font-normal">({count})</span></h2>
          <button onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-soft" aria-label="Sulje ostoskori"><X className="size-5" /></button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <Ball id="empty" grade="mint" size={96} />
            <p className="text-lg font-medium">Ostoskorisi on tyhjä</p>
            <Link href="/pallot" onClick={() => setOpen(false)} className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white">Selaa palloja</Link>
          </div>
        ) : (
          <>
            <div className="border-b border-line px-5 py-3">
              <div className="flex items-center gap-2 text-sm">
                <Truck className="size-4" />
                {left > 0 ? <span>Lisää <strong>{euro(left)}</strong>, niin saat ilmaisen toimituksen</span> : <span><strong>Ilmainen toimitus</strong> noutopisteeseen ✓</span>}
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-line"><div className="h-full bg-ink transition-all duration-500" style={{ width: `${pct}%` }} /></div>
            </div>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {lines.map((l) => (
                <li key={l.variantId} className="flex gap-4 py-4">
                  <Link href={`/pallot/${l.slug}`} onClick={() => setOpen(false)} className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-soft grid place-items-center">
                    {l.image ? <Image src={l.image} alt="" fill sizes="80px" className="object-cover" /> : <Ball id={l.variantId.slice(0, 6)} grade={l.grade as Grade} size={60} />}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <Link href={`/pallot/${l.slug}`} onClick={() => setOpen(false)} className="truncate font-medium leading-snug">{l.name}</Link>
                      <button onClick={() => remove(l.variantId)} className="text-muted hover:text-ink" aria-label={`Poista ${l.name}`}><X className="size-4" /></button>
                    </div>
                    <p className="text-sm text-muted">{l.label} · {euro(Math.round(l.priceCents / l.packSize))}/pallo</p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-full border border-line">
                        <button onClick={() => setQty(l.variantId, l.quantity - 1)} className="grid size-8 place-items-center" aria-label="Vähennä"><Minus className="size-3.5" /></button>
                        <span className="w-6 text-center text-sm tabular-nums">{l.quantity}</span>
                        <button onClick={() => setQty(l.variantId, l.quantity + 1)} disabled={l.quantity >= l.maxStock} className="grid size-8 place-items-center disabled:opacity-30" aria-label="Lisää"><Plus className="size-3.5" /></button>
                      </div>
                      <span className="font-semibold tabular-nums">{euro(l.priceCents * l.quantity)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="border-t border-line p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <div className="mb-4 flex items-baseline justify-between">
                <span className="text-muted">Välisumma</span>
                <span className="text-xl font-semibold tabular-nums">{euro(subtotal)}</span>
              </div>
              <Link href="/kassa" onClick={() => setOpen(false)} className="group flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-ink text-base font-semibold text-white transition active:scale-[0.99]">
                Kassalle <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
              <p className="mt-3 text-center text-xs text-muted">Apple Pay · MobilePay · Pankit · Kortit · Klarna</p>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
