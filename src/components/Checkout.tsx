"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Lock, Pencil, ChevronDown, Loader2 } from "lucide-react";
import { useCart } from "./cart";
import { euro } from "@/lib/format";
import { SHIPPING_METHODS, shippingCost, FREE_SHIPPING_CENTS } from "@/lib/shipping";
import { Ball } from "./Ball";
import { PaymentMethods, type PaymentData } from "./PaymentMethods";
import type { Grade } from "@/lib/types";

type Customer = { email: string; phone: string; first_name: string; last_name: string; address: string; postal_code: string; city: string };
const EMPTY: Customer = { email: "", phone: "", first_name: "", last_name: "", address: "", postal_code: "", city: "" };

export function Checkout({ testMode }: { testMode: boolean }) {
  const { lines, subtotal, ready, setQty, remove } = useCart();
  const [c, setC] = useState<Customer>(EMPTY);
  const [shipping, setShipping] = useState<string>("pakettiautomaatti");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [payment, setPayment] = useState<PaymentData | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const payRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("tk-customer") || "null");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) { setC({ ...EMPTY, ...saved.customer }); if (saved.shipping) setShipping(saved.shipping); }
    } catch {}
  }, []);

  const ship = shippingCost(shipping, subtotal) ?? 0;
  const total = subtotal + ship;

  if (ready && lines.length === 0 && !payment) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
        <Ball id="emptyk" grade="mint" size={110} />
        <h1 className="mt-6 font-display text-4xl">Ostoskori on tyhjä</h1>
        <Link href="/pallot" className="mt-6 rounded-full bg-ink px-7 py-3.5 font-semibold text-white">Selaa palloja</Link>
      </div>
    );
  }

  const field = (k: keyof Customer, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className={`block ${props.className ?? ""}`}>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input
        {...props}
        className="h-13 w-full rounded-xl border border-line bg-white px-4 text-base outline-none transition focus:border-ink disabled:bg-soft disabled:text-muted"
        value={c[k]}
        disabled={!!payment}
        onChange={(e) => setC((s) => ({ ...s, [k]: e.target.value }))}
      />
    </label>
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ customer: c, shipping, items: lines.map((l) => ({ variant_id: l.variantId, quantity: l.quantity })) }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.outOfStock) {
          const l = lines.find((x) => x.variantId === json.outOfStock);
          setError(`${l ? `${l.name} (${l.label})` : "Osa tuotteista"} ehti loppua tai saldo ei riitä. Pienennä määrää tai poista tuote.`);
        } else setError(json.error ?? "Jokin meni vikaan.");
        return;
      }
      try { localStorage.setItem("tk-customer", JSON.stringify({ customer: c, shipping })); } catch {}
      setPayment(json);
      setTimeout(() => payRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch {
      setError("Yhteysvirhe. Tarkista verkkoyhteys ja yritä uudelleen.");
    } finally {
      setBusy(false);
    }
  }

  const summary = (
    <div>
      <ul className="divide-y divide-line">
        {lines.map((l) => (
          <li key={l.variantId} className="flex items-center gap-4 py-4">
            <div className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-soft">
              {l.image ? <Image src={l.image} alt="" fill sizes="64px" className="object-cover" /> : <Ball id={`k${l.variantId.slice(0, 5)}`} grade={l.grade as Grade} size={48} />}
              <span className="absolute -right-0 -top-0 grid size-5 place-items-center rounded-bl-lg bg-ink text-[11px] font-semibold text-white">{l.quantity}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{l.name}</p>
              <p className="text-sm text-muted">{l.label}</p>
              {!payment && (
                <div className="mt-1 flex gap-3 text-xs">
                  <button type="button" onClick={() => setQty(l.variantId, l.quantity - 1)} className="underline">−1</button>
                  <button type="button" onClick={() => setQty(l.variantId, l.quantity + 1)} disabled={l.quantity >= l.maxStock} className="underline disabled:opacity-30">+1</button>
                  <button type="button" onClick={() => remove(l.variantId)} className="text-muted underline">Poista</button>
                </div>
              )}
            </div>
            <span className="font-medium tabular-nums">{euro(l.priceCents * l.quantity)}</span>
          </li>
        ))}
      </ul>
      <dl className="space-y-2 border-t border-line pt-4 text-sm">
        <div className="flex justify-between"><dt className="text-muted">Välisumma</dt><dd className="tabular-nums">{euro(subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted">Toimitus</dt><dd className="tabular-nums">{ship ? euro(ship) : "Ilmainen"}</dd></div>
        <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><dt>Yhteensä</dt><dd className="tabular-nums">{euro(total)}</dd></div>
        <p className="text-xs text-muted">Sisältää ALV:n</p>
      </dl>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6">
      <Link href="/pallot" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowLeft className="size-4" /> Jatka ostoksia</Link>
      <h1 className="mt-4 font-display text-5xl tracking-tight">Kassa</h1>
      {testMode && <p className="mt-3 inline-block rounded-full border border-dashed border-ink px-3 py-1 text-xs font-semibold">TESTITILA – maksuja ei veloiteta</p>}

      {/* Mobiilin yhteenveto */}
      <div className="mt-6 rounded-2xl border border-line md:hidden">
        <button type="button" onClick={() => setSummaryOpen((o) => !o)} className="flex w-full items-center justify-between px-4 py-4">
          <span className="flex items-center gap-2 text-sm font-medium">Tilauksen yhteenveto <ChevronDown className={`size-4 transition ${summaryOpen ? "rotate-180" : ""}`} /></span>
          <span className="font-semibold tabular-nums">{euro(total)}</span>
        </button>
        {summaryOpen && <div className="border-t border-line px-4 pb-4">{summary}</div>}
      </div>

      <div className="mt-8 grid gap-12 md:grid-cols-[1.25fr_1fr]">
        <div>
          <form onSubmit={submit} className="space-y-10">
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold tracking-tight">1. Yhteystiedot</h2>
                {payment && <button type="button" onClick={() => { void fetch("/api/checkout/cancel", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token: payment.token }) }); setPayment(null); }} className="flex items-center gap-1 text-sm underline"><Pencil className="size-3.5" /> Muuta</button>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {field("email", "Sähköposti", { type: "email", required: true, autoComplete: "email", inputMode: "email", className: "sm:col-span-2" })}
                {field("first_name", "Etunimi", { required: true, autoComplete: "given-name" })}
                {field("last_name", "Sukunimi", { required: true, autoComplete: "family-name" })}
                {field("phone", "Puhelin (seurantaa varten)", { type: "tel", autoComplete: "tel", inputMode: "tel", className: "sm:col-span-2" })}
              </div>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold tracking-tight">2. Toimitusosoite</h2>
              <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
                {field("address", "Katuosoite", { required: true, autoComplete: "street-address", className: "sm:col-span-2" })}
                {field("postal_code", "Postinumero", { required: true, autoComplete: "postal-code", inputMode: "numeric", pattern: "\\d{5}", maxLength: 5 })}
                {field("city", "Postitoimipaikka", { required: true, autoComplete: "address-level2" })}
              </div>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold tracking-tight">3. Toimitustapa</h2>
              <div className="grid gap-2.5">
                {SHIPPING_METHODS.map((m) => {
                  const cost = shippingCost(m.id, subtotal) ?? 0;
                  const sel = shipping === m.id;
                  return (
                    <label key={m.id} className={`flex cursor-pointer items-center gap-4 rounded-2xl border-[1.5px] px-4 py-4 transition ${sel ? "border-ink bg-soft" : "border-line"} ${payment ? "pointer-events-none opacity-70" : ""}`}>
                      <input type="radio" name="shipping" className="sr-only" checked={sel} onChange={() => setShipping(m.id)} />
                      <span className={`grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] ${sel ? "border-ink" : "border-neutral-300"}`}>{sel && <span className="size-2.5 rounded-full bg-ink" />}</span>
                      <span className="flex-1"><span className="block font-medium">{m.label}</span><span className="text-sm text-muted">{m.eta}</span></span>
                      <span className="font-semibold tabular-nums">{cost ? euro(cost) : "Ilmainen"}</span>
                    </label>
                  );
                })}
              </div>
              {subtotal < FREE_SHIPPING_CENTS && <p className="mt-3 text-sm text-muted">Lisää {euro(FREE_SHIPPING_CENTS - subtotal)}, niin toimitus noutopisteeseen on ilmainen.</p>}
            </section>

            {!payment && (
              <div>
                {error && <p className="mb-4 rounded-xl border-[1.5px] border-ink p-4 text-sm font-medium" role="alert">{error}</p>}
                <button disabled={busy || !ready} className="flex h-16 w-full items-center justify-center gap-2 rounded-2xl bg-ink text-lg font-semibold text-white transition active:scale-[0.99] disabled:opacity-70">
                  {busy ? <Loader2 className="size-5 animate-spin" /> : <Lock className="size-4" />}
                  {busy ? "Valmistellaan maksua…" : `Siirry maksamaan · ${euro(total)}`}
                </button>
                <p className="mt-3 text-center text-xs text-muted">Valitset maksutavan seuraavaksi: Apple Pay, MobilePay, pankit, kortit tai lasku.</p>
              </div>
            )}
          </form>

          {payment && (
            <section ref={payRef} className="mt-10 scroll-mt-24 animate-rise">
              <h2 className="mb-1 text-xl font-semibold tracking-tight">4. Maksu</h2>
              <p className="mb-5 text-sm text-muted">Tilaus #{payment.orderNumber} · {euro(payment.total)} · Valitse maksutapa</p>
              <PaymentMethods data={payment} />
            </section>
          )}
        </div>

        <aside className="hidden md:block">
          <div className="sticky top-24 rounded-3xl bg-soft p-6">
            <h2 className="text-lg font-semibold">Tilauksesi</h2>
            {summary}
          </div>
        </aside>
      </div>
    </div>
  );
}
