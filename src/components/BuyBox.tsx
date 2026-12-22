"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Minus, Plus, Zap } from "lucide-react";
import { useCart } from "./cart";
import { NotifyButton } from "./NotifyButton";
import { StockLabel } from "./StockDot";
import { rainIntoCart } from "./cartRain";
import { euro, perBall, savingsPct } from "@/lib/format";
import type { Product } from "@/lib/types";

export function BuyBox({ product }: { product: Product }) {
  const sp = useSearchParams();
  const router = useRouter();
  const { add } = useCart();
  const initial = useMemo(() => {
    const fromUrl = product.variants.find((v) => v.id === sp.get("v"));
    return (fromUrl?.stock ? fromUrl : undefined) ?? product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  }, [product.variants, sp]);
  const [vid, setVid] = useState(initial?.id);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const v = product.variants.find((x) => x.id === vid) ?? initial;
  const mainRef = useRef<HTMLDivElement>(null);
  const [showSticky, setShowSticky] = useState(false);

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!v) return null;
  const out = v.stock === 0;
  // Jos koko tuote on loppu, ilmoitus tilataan oletuksena mistä tahansa koosta.
  const notifyFor = product.variants.some((x) => x.stock > 0) ? v.id : undefined;
  const pb = perBall(v.price_cents, v.pack_size);
  const save = savingsPct(pb, product.new_price_per_ball_cents);

  const line = {
    variantId: v.id, productId: product.id, slug: product.slug, name: product.name, label: v.label, grade: product.grade,
    image: product.images[0] ?? null, priceCents: v.price_cents, packSize: v.pack_size, maxStock: v.stock,
  };
  const addToCart = () => {
    add(line, qty, false);
    rainIntoCart(product.color);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };
  const buyNow = () => {
    add(line, qty, false);
    router.push("/kassa");
  };

  return (
    <div>
      <fieldset>
        <legend className="mb-3 text-sm font-semibold">Valitse määrä</legend>
        <div className="grid gap-2.5">
          {product.variants.map((x) => {
            const sel = x.id === v.id;
            return (
              <label key={x.id} className={`relative flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] px-4 py-3 transition focus-within:ring-2 focus-within:ring-ink/30 ${sel ? "border-ink bg-soft" : "border-line hover:border-neutral-400"}`}>
                <input type="radio" name="variant" value={x.id} checked={sel} onChange={() => { setVid(x.id); setQty(1); }} className="sr-only" />
                <span className={`grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] ${sel ? "border-ink" : "border-neutral-300"}`}>
                  {sel && <span className="size-2.5 rounded-full bg-ink" />}
                </span>
                {/* Puhelimessa varastotila on koon alla, jotta teksti mahtuu yhdelle riville */}
                <span className="mr-auto flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                  <span className={`font-semibold ${x.stock === 0 ? "text-muted" : ""}`}>{x.label}</span>
                  <StockLabel stock={x.stock} />
                </span>
                {x.price_cents > 0 && (
                  <span className="shrink-0 text-right">
                    <span className={`block font-semibold tabular-nums ${x.stock === 0 ? "text-muted" : ""}`}>{euro(x.price_cents)}</span>
                    <span className="block text-xs tabular-nums text-muted">{euro(perBall(x.price_cents, x.pack_size))}/pallo</span>
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>

      {!out && (
        <>
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-4xl font-semibold tracking-tight tabular-nums">{euro(v.price_cents * qty)}</span>
            {v.compare_at_cents && <span className="text-lg text-muted line-through tabular-nums">{euro(v.compare_at_cents * qty)}</span>}
          </div>
          <p className="mt-1 text-sm text-muted">
            {euro(pb)}/pallo{save > 0 && <> · <strong className="text-ink">säästät {save} %</strong> uuteen verrattuna</>} · sis. ALV
          </p>
        </>
      )}

      <div ref={mainRef} className="mt-6">
        {out ? (
          <NotifyButton key={v.id} product={product} variantId={notifyFor} />
        ) : (
          <div className="space-y-3">
            <div className="flex gap-3">
              <div className="flex h-14 items-center rounded-2xl border border-line">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-full w-12 place-items-center" aria-label="Vähennä määrää"><Minus className="size-4" /></button>
                <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(v.stock, q + 1))} disabled={qty >= v.stock} className="grid h-full w-12 place-items-center disabled:opacity-30" aria-label="Lisää määrää"><Plus className="size-4" /></button>
              </div>
              <button onClick={addToCart} className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl border-[1.5px] border-ink font-semibold transition hover:bg-soft active:scale-[0.99]">
                {added ? <><Check className="size-5" /> Lisätty</> : "Lisää koriin"}
              </button>
            </div>
            <button onClick={buyNow} className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-ink font-semibold text-white transition active:scale-[0.99]">
              <Zap className="size-4" /> Osta nyt
            </button>
            <p className="text-center text-xs text-muted">Apple Pay · MobilePay · Verkkopankit · Kortit · Klarna</p>
          </div>
        )}
      </div>

      {/* Mobiilin kiinteä ostopalkki */}
      <div className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl transition-transform duration-300 md:hidden ${showSticky ? "translate-y-0" : "translate-y-full"}`}>
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{product.model} · {v.label}</p>
            <p className="text-sm tabular-nums text-muted">{out ? "Loppu varastosta" : euro(v.price_cents)}</p>
          </div>
          {out ? (
            <NotifyButton key={v.id} look="compact" product={product} variantId={notifyFor} />
          ) : (
            <button onClick={buyNow} className="flex h-12 items-center gap-2 rounded-xl bg-ink px-6 text-sm font-semibold text-white"><Zap className="size-4" /> Osta nyt</button>
          )}
        </div>
      </div>
    </div>
  );
}
