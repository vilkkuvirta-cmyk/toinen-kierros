"use client";
import { useEffect, useRef, useState } from "react";
import { Bell, Check, X } from "lucide-react";
import type { Product } from "@/lib/types";

type P = Pick<Product, "id" | "name"> & { variants: { id: string; label: string }[] };

/**
 * Saatavuusilmoituksen tilaus.
 * black = koko tuote loppu, red = yksittäinen pakkauskoko loppu, compact = mobiilin ostopalkki.
 */
export function NotifyButton({ product, variantId, look = "black" }: { product: P; variantId?: string; look?: "black" | "red" | "compact" }) {
  const [open, setOpen] = useState(false);
  const cls = {
    black: "min-h-12 w-full rounded-2xl bg-ink px-4 py-3 text-sm leading-tight text-white hover:bg-neutral-800",
    red: "min-h-12 w-full animate-glow glow-out rounded-xl bg-red-600 px-4 py-2.5 text-sm leading-tight text-white hover:bg-red-700",
    compact: "h-12 rounded-xl bg-ink px-5 text-sm text-white",
  }[look];
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`flex items-center justify-center gap-2 font-semibold transition active:scale-[0.98] ${cls}`}>
        <Bell className={`size-4 shrink-0 ${look === "black" ? "hidden sm:block" : ""}`} />
        {look === "black" ? "Tilaa ilmoitus kun palloa varastossa" : look === "red" ? "Tilaa ilmoitus sähköpostiisi, kun palloa taas saatavilla" : "Tilaa ilmoitus"}
      </button>
      {open && <NotifyDialog product={product} variantId={variantId} onClose={() => setOpen(false)} />}
    </>
  );
}

function NotifyDialog({ product, variantId, onClose }: { product: P; variantId?: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [email, setEmail] = useState(savedEmail);
  const [size, setSize] = useState(variantId ?? "");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/restock", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, product_id: product.id, variant_id: size || null }),
      });
      if (res.ok) return setState("done");
      setError((await res.json().catch(() => ({}))).error ?? "Jokin meni vikaan. Yritä uudelleen.");
    } catch {
      setError("Yhteys katkesi. Yritä uudelleen.");
    }
    setState("idle");
  }

  const label = product.variants.find((v) => v.id === size)?.label;
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      aria-label="Tilaa saatavuusilmoitus"
      className="m-auto mb-0 w-full max-w-none animate-rise rounded-t-3xl bg-white p-0 text-ink sm:mb-auto sm:max-w-md sm:rounded-3xl"
    >
      <div className="p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-tight">{state === "done" ? "Ilmoitus tilattu" : "Ilmoitamme, kun palloa on taas"}</h2>
          <button type="button" onClick={() => ref.current?.close()} className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-soft" aria-label="Sulje"><X className="size-5" /></button>
        </div>
        {state === "done" ? (
          <p className="mt-2 flex gap-2 leading-relaxed text-muted">
            <Check className="mt-1 size-4 shrink-0 text-green-600" />
            <span>Lähetämme viestin osoitteeseen <strong className="text-ink">{email}</strong>, kun {product.name}{label && ` (${label})`} on taas varastossa.</span>
          </p>
        ) : (
          <form onSubmit={submit}>
            <p className="mt-1 text-muted">{product.name}</p>
            {product.variants.length > 1 && (
              <div className="mt-5 flex flex-wrap gap-2" role="radiogroup" aria-label="Pakkauskoko">
                {[{ id: "", label: "Mikä tahansa koko" }, ...product.variants].map((v) => (
                  <button key={v.id} type="button" role="radio" aria-checked={size === v.id} onClick={() => setSize(v.id)}
                    className={`h-11 rounded-full px-4 text-sm font-medium transition ${size === v.id ? "bg-ink text-white" : "border border-line hover:border-ink"}`}>{v.label}</button>
                ))}
              </div>
            )}
            <label className="mt-5 block">
              <span className="mb-1.5 block text-sm font-medium">Sähköposti</span>
              <input type="email" required autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="h-13 w-full rounded-xl border border-line bg-white px-4 text-base outline-none focus:border-ink" />
            </label>
            {error && <p role="alert" className="mt-2 text-sm font-medium text-red-700">{error}</p>}
            <button disabled={state === "sending"} className="mt-4 h-13 w-full rounded-xl bg-ink font-semibold text-white disabled:opacity-60">
              {state === "sending" ? "Tilataan…" : "Tilaa ilmoitus"}
            </button>
            <p className="mt-3 text-xs text-muted">Käytämme osoitetta vain tähän ilmoitukseen.</p>
          </form>
        )}
      </div>
    </dialog>
  );
}

function savedEmail(): string {
  try {
    const saved = JSON.parse(localStorage.getItem("tk-customer") || "{}");
    return saved.customer?.email ?? saved.email ?? "";
  } catch {
    return "";
  }
}
