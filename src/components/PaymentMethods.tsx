"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Script from "next/script";
import type { PaytrailProvider } from "@/lib/paytrail";

declare global {
  interface Window {
    ApplePaySession?: { canMakePayments(): boolean };
    paytrail?: { applePayButton: { canMakePayment(): boolean; mount(sel: string, cb: (url: string) => void): void } };
  }
}

export interface PaymentData {
  orderNumber: number;
  token: string;
  total: number;
  href: string;
  terms: string;
  groups: { id: string; name: string; svg: string }[];
  providers: PaytrailProvider[];
  applePay: { name: string; value: string }[] | null;
}

function ProviderForm({ p, className, children }: { p: PaytrailProvider; className: string; children: React.ReactNode }) {
  return (
    <form method="POST" action={p.url}>
      {p.parameters.map((f) => <input key={f.name} type="hidden" name={f.name} value={f.value} />)}
      <button type="submit" className={className} aria-label={`Maksa: ${p.name}`}>{children}</button>
    </form>
  );
}

const isWallet = (p: PaytrailProvider, id: string) => p.id === id || p.name.toLowerCase().replace(/\s/g, "-") === id;

export function PaymentMethods({ data }: { data: PaymentData }) {
  const [apple, setApple] = useState(false);
  const [nativeReady, setNativeReady] = useState(false);
  const mounted = useRef(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    try { setApple(Boolean(window.ApplePaySession?.canMakePayments())); } catch {}
  }, []);

  const mountNative = () => {
    if (mounted.current || !data.applePay || !window.paytrail) return;
    const btn = window.paytrail.applePayButton;
    if (btn.canMakePayment()) {
      mounted.current = true;
      btn.mount("#apple-pay-button", (url) => setTimeout(() => window.location.replace(url), 1500));
      setNativeReady(true);
    }
  };

  const { wallets, groups } = useMemo(() => {
    const unique = data.providers.filter((p, i, arr) => arr.findIndex((x) => x.id === p.id) === i);
    const applePay = unique.find((p) => isWallet(p, "apple-pay"));
    const googlePay = unique.find((p) => isWallet(p, "google-pay"));
    const mobilepay = unique.find((p) => p.id === "mobilepay");
    const w = [apple ? applePay : undefined, apple ? undefined : googlePay, mobilepay].filter(Boolean) as PaytrailProvider[];
    const rest = unique.filter((p) => !w.includes(p) && !(p === applePay && !apple));
    const order = ["mobile", "bank", "creditcard", "credit"];
    const gs = data.groups
      .slice()
      .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
      .map((g) => ({ ...g, providers: rest.filter((p) => p.group === g.id) }))
      .filter((g) => g.providers.length);
    return { wallets: w, groups: gs };
  }, [data, apple]);

  return (
    <div className="space-y-6">
      {data.applePay && (
        <>
          <Script src="https://resources.paytrail.com/libraries/paytrail.js" strategy="afterInteractive" onReady={mountNative} />
          <div id="apple-pay-button">
            {data.applePay.map((f) => <input key={f.name} type="hidden" name={f.name} value={f.value} />)}
          </div>
        </>
      )}

      {!nativeReady && wallets.length > 0 && (
        <div className="grid gap-2.5">
          {wallets.map((p) => {
            const isApple = isWallet(p, "apple-pay");
            return (
              <ProviderForm key={p.id} p={p} className={`flex h-14 w-full items-center justify-center gap-3 rounded-2xl text-base font-semibold transition active:scale-[0.99] ${isApple ? "bg-black text-white" : "border-[1.5px] border-ink bg-white"}`}>
                {isApple ? (
                  <span className="flex items-center gap-1.5 text-lg"><AppleLogo /> Pay</span>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.svg} alt={p.name} className="h-7 w-auto" />
                )}
              </ProviderForm>
            );
          })}
        </div>
      )}

      {groups.map((g) => (
        <div key={g.id}>
          <p className="mb-2.5 text-sm font-semibold">{g.name}</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {g.providers.map((p) => (
              <ProviderForm key={`${g.id}-${p.id}`} p={p} className="grid h-16 w-full place-items-center rounded-xl border border-line bg-white px-2 transition hover:border-ink active:scale-[0.98]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.svg} alt={p.name} className="max-h-8 max-w-[85%] object-contain" />
              </ProviderForm>
            ))}
          </div>
        </div>
      ))}

      <p className="text-xs leading-relaxed text-muted" dangerouslySetInnerHTML={{ __html: data.terms }} />
    </div>
  );
}

function AppleLogo() {
  return (
    <svg viewBox="0 0 17 20" className="h-5 w-auto fill-current" aria-hidden="true">
      <path d="M14.1 10.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9C3.6 4.8 2 5.8 1.1 7.3c-1.9 3.2-.5 8 1.3 10.6.9 1.3 2 2.7 3.3 2.6 1.3-.1 1.8-.8 3.4-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.2-2.6 1-1.5 1.4-2.9 1.4-3-.1 0-2.9-1.1-3-4.3zM11.5 3c.7-.9 1.2-2.1 1.1-3.3-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.2 1.1.1 2.3-.6 3-1.5z" />
    </svg>
  );
}
