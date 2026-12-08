"use client";
import { useState, useTransition } from "react";
import { Minus, Plus, Check, Loader2, Bell } from "lucide-react";
import { setStock } from "@/app/admin/actions";

export function StockEditor({ variantId, initial, waiting }: { variantId: string; initial: number; waiting: number }) {
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const dirty = value !== saved;

  const save = (v: number) =>
    start(async () => {
      const r = await setStock(variantId, v);
      if (r.ok) {
        setSaved(r.stock!);
        setValue(r.stock!);
        setMsg(r.notified ? `${r.notified} ilmoitusta lähetetty` : "");
        if (r.notified) setTimeout(() => setMsg(""), 4000);
      } else setMsg(r.error ?? "Virhe");
    });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className={`flex h-9 items-center rounded-lg border bg-white ${saved === 0 ? "border-ink" : "border-line"}`}>
        <button type="button" onClick={() => save(Math.max(0, saved - 1))} disabled={pending || saved === 0} className="grid h-full w-8 place-items-center disabled:opacity-30" aria-label="Vähennä yksi"><Minus className="size-3.5" /></button>
        <input
          type="number" min={0} inputMode="numeric" value={value}
          onChange={(e) => setValue(Math.max(0, parseInt(e.target.value || "0", 10)))}
          onKeyDown={(e) => e.key === "Enter" && save(value)}
          className="h-full w-14 border-x border-line text-center text-sm font-semibold tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
          aria-label="Varastosaldo"
        />
        <button type="button" onClick={() => save(saved + 1)} disabled={pending} className="grid h-full w-8 place-items-center" aria-label="Lisää yksi"><Plus className="size-3.5" /></button>
      </div>
      {dirty && (
        <button type="button" onClick={() => save(value)} disabled={pending} className="flex h-9 items-center gap-1.5 rounded-lg bg-ink px-3 text-xs font-semibold text-white">
          {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />} Tallenna
        </button>
      )}
      {pending && !dirty && <Loader2 className="size-4 animate-spin text-muted" />}
      {waiting > 0 && !msg && (
        <span className="flex items-center gap-1 text-xs text-muted" title="Odottavat saatavuusilmoitukset"><Bell className="size-3" />{waiting}</span>
      )}
      {msg && <span className="text-xs font-semibold">{msg}</span>}
    </div>
  );
}
