"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Bell, Check, Minus, Plus, Zap } from "lucide-react";
import { useCart } from "./cart";
import { euro, perBall, savingsPct } from "@/lib/format";
import type { Product } from "@/lib/types";

export function BuyBox({ product }: { product: Product }) {
  const sp = useSearchParams();
  const router = useRouter();
  const { add } = useCart();
  const initial = useMemo(() => {
    const fromUrl = product.variants.find((v) => v.id === sp.get("v"));
    return fromUrl ?? product.variants.find((v) => v.stock > 0) ?? product.variants[0];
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
  const pb = perBall(v.price_cents, v.pack_size);
  const save = savingsPct(pb, product.new_price_per_ball_cents);

  const line = {
    variantId: v.id, productId: product.id, slug: product.slug, name: product.name, label: v.label, grade: product.grade,
    image: product.images[0] ?? null, priceCents: v.price_cents, packSize: v.pack_size, maxStock: v.stock,
  };
  const addToCart = () => {
    add(line, qty, true);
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
        <legend className="mb-3 text-sm font-semibold">Pakkauskoko</legend>
        <div className="grid gap-2.5">
          {product.variants.map((x) => {
            const sel = x.id === v.id;
            const xpb = perBall(x.price_cents, x.pack_size);
            return (
              <label key={x.id} className={`relative flex cursor-pointer items-center gap-4 rounded-2xl border-[1.5px] px-4 py-3.5 transition ${sel ? "border-ink bg-soft" : "border-line hover:border-neutral-400"}`}>
                <input type="radio" name="variant" value={x.id} checked={sel} onChange={() => { setVid(x.id); setQty(1); }} className="sr-only" />
                <span className={`grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] ${sel ? "border-ink" : "border-neutral-300"}`}>
                  {sel && <span className="size-2.5 rounded-full bg-ink" />}
                </span>
                <span className="flex-1">
                  <span className="block font-semibold">{x.label}</span>
                  <span className="text-sm text-muted">
                    {x.stock === 0 ? "Loppu varastosta" : x.stock <= 3 ? `Vain ${x.stock} jäljellä` : "Varastossa"} · {euro(xpb)}/pallo
                  </span>
                </span>
                <span className={`text-right font-semibold tabular-nums ${x.stock === 0 ? "text-muted line-through decoration-1" : ""}`}>{euro(x.price_cents)}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 flex items-baseline gap-3">
        <span className="text-4xl font-semibold tracking-tight tabular-nums">{euro(v.price_cents * qty)}</span>
        {v.compare_at_cents && <span className="text-lg text-muted line-through tabular-nums">{euro(v.compare_at_cents * qty)}</span>}
      </div>
      <p className="mt-1 text-sm text-muted">
        {euro(pb)}/pallo{save > 0 && <> · <strong className="text-ink">säästät {save} %</strong> uuteen verrattuna</>} · sis. ALV
      </p>

      <div ref={mainRef} className="mt-6">
        {out ? (
          <NotifyForm variantId={v.id} label={v.label} />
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
            <p className="text-sm tabular-nums text-muted">{euro(v.price_cents)}</p>
          </div>
          {out ? (
            <button onClick={() => mainRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })} className="flex h-12 items-center gap-2 rounded-xl bg-ink px-5 text-sm font-semibold text-white"><Bell className="size-4" /> Ilmoita</button>
          ) : (
            <button onClick={buyNow} className="flex h-12 items-center gap-2 rounded-xl bg-ink px-6 text-sm font-semibold text-white"><Zap className="size-4" /> Osta nyt</button>
          )}
        </div>
      </div>
    </div>
  );
}

function NotifyForm({ variantId, label }: { variantId: string; label: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("tk-customer") || "{}");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved.email) setEmail(saved.email);
    } catch {}
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setState("idle"), [variantId]);

  if (state === "done") {
    return (
      <div className="rounded-2xl bg-ink p-5 text-white">
        <p className="flex items-center gap-2 font-semibold"><Check className="size-5" /> Ilmoitus tilattu</p>
        <p className="mt-1 text-sm text-white/70">Lähetämme viestin osoitteeseen {email} heti, kun {label} on taas saatavilla.</p>
      </div>
    );
  }
  return (
    <form
      className="rounded-2xl border-[1.5px] border-ink p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setState("sending");
        const res = await fetch("/api/restock", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, variant_id: variantId }) });
        if (res.ok) setState("done");
        else { setState("error"); setMsg((await res.json().catch(() => ({}))).error ?? "Jokin meni vikaan."); }
      }}
    >
      <p className="flex items-center gap-2 font-semibold"><Bell className="size-4" /> Tilaa ilmoitus, kun taas saatavilla</p>
      <p className="mt-1 text-sm text-muted">{label} on loppunut. Saat sähköpostin heti, kun sitä tulee lisää.</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input type="email" required autoComplete="email" inputMode="email" placeholder="sähköposti@esimerkki.fi" value={email} onChange={(e) => setEmail(e.target.value)}
          className="h-13 flex-1 rounded-xl border border-line bg-white px-4 text-base outline-none focus:border-ink" />
        <button disabled={state === "sending"} className="h-13 rounded-xl bg-ink px-6 font-semibold text-white disabled:opacity-60">
          {state === "sending" ? "Tilataan…" : "Ilmoita minulle"}
        </button>
      </div>
      {state === "error" && <p className="mt-2 text-sm font-medium">{msg}</p>}
    </form>
  );
}
