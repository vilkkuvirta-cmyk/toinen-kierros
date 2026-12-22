"use client";
import { useState, useTransition } from "react";
import { FileText, Loader2 } from "lucide-react";
import { addReadyTexts } from "@/app/admin/actions";

export function ReadyTexts({ count }: { count: number }) {
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  if (!count && !msg) return null;
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4">
      <FileText className="size-5 shrink-0" />
      <p role="status" className="min-w-48 flex-1 text-sm">{msg || <><strong>Valmiit tuotekuvaukset odottavat.</strong> {count} tuotteelta puuttuu kuvaus. Itse kirjoittamiasi tekstejä ei korvata.</>}</p>
      {count > 0 && (
        <button type="button" disabled={pending} onClick={() => start(async () => {
          const r = await addReadyTexts().catch(() => ({ added: 0, error: "Yhteys katkesi. Yritä uudelleen." }));
          setMsg(`${r.added} kuvausta lisätty.${r.error ? ` Osa jäi lisäämättä: ${r.error}` : ""}`);
        })} className="flex h-11 items-center gap-2 rounded-xl bg-ink px-5 text-sm font-semibold text-white disabled:opacity-60">
          {pending && <Loader2 className="size-4 animate-spin" />} {pending ? "Lisätään…" : "Lisää kuvaukset"}
        </button>
      )}
    </div>
  );
}
