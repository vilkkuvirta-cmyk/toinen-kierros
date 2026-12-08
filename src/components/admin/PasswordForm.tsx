"use client";
import { useState, useTransition } from "react";
import { changePassword } from "@/app/admin/actions";

export function PasswordForm() {
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <form onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await changePassword(pw); setMsg(r.ok ? "Salasana vaihdettu." : r.error ?? "Virhe"); if (r.ok) setPw(""); }); }} className="flex flex-wrap gap-2">
      <input type="password" autoComplete="new-password" minLength={10} required value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Uusi salasana (väh. 10 merkkiä)" className="h-11 flex-1 rounded-xl border border-line px-3.5 text-sm outline-none focus:border-ink" />
      <button disabled={pending} className="h-11 rounded-xl bg-ink px-5 text-sm font-semibold text-white disabled:opacity-60">Vaihda</button>
      {msg && <p className="w-full text-sm">{msg}</p>}
    </form>
  );
}
