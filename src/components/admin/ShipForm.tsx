"use client";
import { useState, useTransition } from "react";
import { Loader2, Send } from "lucide-react";
import { markShipped } from "@/app/admin/actions";

export function ShipForm({ orderId }: { orderId: string }) {
  const [tracking, setTracking] = useState("");
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await markShipped(orderId, tracking); if (!r.ok) setErr(r.error ?? ""); }); }}
      className="flex flex-wrap items-center gap-2"
    >
      <input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="Seurantatunnus (valinn.)" className="h-10 w-56 rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-ink" />
      <button disabled={pending} className="flex h-10 items-center gap-1.5 rounded-xl bg-ink px-4 text-sm font-semibold text-white">
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Merkitse lähetetyksi
      </button>
      {err && <span className="text-sm">{err}</span>}
    </form>
  );
}
