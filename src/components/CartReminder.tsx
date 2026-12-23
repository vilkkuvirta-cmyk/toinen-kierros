"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { useCart } from "./cart";

const SEEN = "tk-seen";
const REMINDED = "tk-cart-reminded";
/** Palkki näytetään vasta, kun edellisestä käynnistä on kulunut tämän verran. */
const AWAY_MS = 2 * 60 * 60 * 1000;
const DELAY_MS = 1500;

const read = (key: string) => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const write = (key: string, value: string) => {
  try { localStorage.setItem(key, value); } catch {}
};

/** Muistuttaa kerran koria kohden, kun asiakas palaa kauppaan ja korissa on vielä palloja. */
export function CartReminder() {
  const { lines, ready, open } = useCart();
  const path = usePathname();
  const cartKey = lines.map((l) => `${l.variantId}:${l.quantity}`).sort().join(",");
  const [returned, setReturned] = useState(false);
  const [shownFor, setShownFor] = useState<string | null>(null);
  const checked = useRef(false);

  const check = useCallback(() => {
    const seen = Number(read(SEEN) || 0);
    const now = Date.now();
    write(SEEN, String(now));
    if (seen && now - seen >= AWAY_MS) setReturned(true);
  }, []);

  useEffect(() => {
    if (!checked.current) {
      checked.current = true;
      check();
    }
    const onChange = () => (document.visibilityState === "visible" ? check() : write(SEEN, String(Date.now())));
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, [check]);

  // Kassalla palkki olisi turha, ja tuotesivulla alareunassa on jo ostopalkki.
  const allowed = !path.startsWith("/kassa") && !path.startsWith("/pallot/");

  useEffect(() => {
    if (!returned || !ready || !cartKey || !allowed || open) return;
    if (read(REMINDED) === cartKey) return;
    const t = setTimeout(() => {
      write(REMINDED, cartKey);
      setShownFor(cartKey);
    }, DELAY_MS);
    return () => clearTimeout(t);
  }, [returned, ready, cartKey, allowed, open]);

  if (!cartKey || shownFor !== cartKey || !allowed || open) return null;

  return (
    <div role="status" className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-md items-center gap-2 rounded-2xl border border-line bg-white py-2 pl-4 pr-2 text-ink shadow-xl animate-fade sm:left-auto sm:right-5 sm:mx-0">
      <p className="min-w-0 flex-1 text-sm">
        Pallosi odottavat vielä korissa.{" "}
        <Link href="/kassa" className="inline-flex min-h-9 items-center gap-1 whitespace-nowrap font-semibold underline underline-offset-4">
          Jatka tilausta <ArrowRight className="size-4" />
        </Link>
      </p>
      <button onClick={() => setShownFor(null)} aria-label="Sulje muistutus" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-soft"><X className="size-5" /></button>
    </div>
  );
}
