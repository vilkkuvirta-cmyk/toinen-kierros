"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { browserClient } from "@/lib/supabase/browser";

function Login() {
  const router = useRouter();
  const sp = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(sp.get("virhe") === "oikeudet" ? "Tällä tunnuksella ei ole ylläpito-oikeuksia." : "");

  return (
    <div className="grid min-h-dvh place-items-center bg-ink px-4">
      <form
        className="w-full max-w-sm rounded-3xl bg-white p-8"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setErr("");
          const { error } = await browserClient().auth.signInWithPassword({ email, password });
          setBusy(false);
          if (error) return setErr("Väärä sähköposti tai salasana.");
          router.replace("/admin");
          router.refresh();
        }}
      >
        <p className="text-xs font-bold tracking-[0.18em]">TOINEN KIERROS</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Ylläpito</h1>
        <label className="mt-6 block text-sm font-medium">Sähköposti
          <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-line px-4 outline-none focus:border-ink" />
        </label>
        <label className="mt-4 block text-sm font-medium">Salasana
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-line px-4 outline-none focus:border-ink" />
        </label>
        {err && <p className="mt-4 text-sm font-medium" role="alert">{err}</p>}
        <button disabled={busy} className="mt-6 h-12 w-full rounded-xl bg-ink font-semibold text-white disabled:opacity-60">{busy ? "Kirjaudutaan…" : "Kirjaudu"}</button>
      </form>
    </div>
  );
}

export default function Page() {
  return <Suspense><Login /></Suspense>;
}
