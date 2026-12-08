"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export interface CartLine {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  label: string;
  grade: string;
  image: string | null;
  priceCents: number;
  packSize: number;
  maxStock: number;
  quantity: number;
}

interface CartCtx {
  lines: CartLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (line: Omit<CartLine, "quantity">, qty?: number, openDrawer?: boolean) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  ready: boolean;
}

const Ctx = createContext<CartCtx | null>(null);
const KEY = "tk-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setLines(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {}
  }, [lines, ready]);

  const add = useCallback<CartCtx["add"]>((line, qty = 1, openDrawer = true) => {
    setLines((cur) => {
      const ex = cur.find((l) => l.variantId === line.variantId);
      if (ex) return cur.map((l) => (l.variantId === line.variantId ? { ...l, ...line, quantity: Math.min(l.quantity + qty, line.maxStock) } : l));
      return [...cur, { ...line, quantity: Math.min(qty, line.maxStock) }];
    });
    if (openDrawer) setOpen(true);
  }, []);

  const setQty = useCallback((variantId: string, qty: number) => {
    setLines((cur) => cur.flatMap((l) => (l.variantId !== variantId ? [l] : qty <= 0 ? [] : [{ ...l, quantity: Math.min(qty, l.maxStock) }])));
  }, []);
  const remove = useCallback((variantId: string) => setLines((cur) => cur.filter((l) => l.variantId !== variantId)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartCtx>(() => ({
    lines, open, setOpen, add, setQty, remove, clear, ready,
    count: lines.reduce((s, l) => s + l.quantity, 0),
    subtotal: lines.reduce((s, l) => s + l.quantity * l.priceCents, 0),
  }), [lines, open, add, setQty, remove, clear, ready]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart CartProviderin ulkopuolella");
  return c;
}
