"use client";
import { useState, useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { retryNotifications } from "@/app/admin/actions";

export function RetryButton({ disabled }: { disabled: boolean }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  return (
    <div className="flex items-center gap-3">
      {msg && <span className="text-sm">{msg}</span>}
      <button disabled={disabled || pending} title={disabled ? "Sähköpostipalvelua ei ole määritetty" : ""}
        onClick={() => start(async () => { const r = await retryNotifications(); setMsg(`${r.sent} lähetetty`); })}
        className="flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-sm font-semibold text-white disabled:opacity-40">
        <RefreshCw className={`size-4 ${pending ? "animate-spin" : ""}`} /> Lähetä jonossa olevat
      </button>
    </div>
  );
}
