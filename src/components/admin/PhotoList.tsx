"use client";
import { useMemo, useOptimistic, useState, useTransition } from "react";
import { Loader2, Search, Sparkles } from "lucide-react";
import { saveImages } from "@/app/admin/actions";
import { GradeBadge } from "@/components/GradeBadge";
import { fitImages, uploadImages } from "@/lib/upload";
import type { Category, Grade } from "@/lib/types";
import { ImageStrip } from "./ImageStrip";

/** Sama malli eri laatuluokissa = yksi ryhmä, jolla on yhteiset kuvat. */
export type PhotoGroup = { key: string; name: string; brand: string; grades: Grade[]; ids: string[]; images: string[]; categories: string[]; inStock: boolean };

export function PhotoList({ groups, categories, initialQuery }: { groups: PhotoGroup[]; categories: Category[]; initialQuery: string }) {
  const [q, setQ] = useState(initialQuery);
  const [cat, setCat] = useState("");
  const [missing, setMissing] = useState(!initialQuery);
  // Juuri kuvatut pysyvät näkyvissä, vaikka suodatin on "Kuva puuttuu"
  const [touched, setTouched] = useState<string[]>([]);
  const done = groups.filter((g) => g.images.length).length;

  const shown = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return groups.filter((g) => {
      const text = `${g.brand} ${g.name}`.toLowerCase();
      return words.every((w) => text.includes(w)) && (!cat || g.categories.includes(cat)) && (!missing || !g.images.length || g.ids.some((id) => touched.includes(id)));
    });
  }, [groups, q, cat, missing, touched]);

  return (
    <div className="space-y-4">
      <div>
        <div className="flex justify-between text-sm font-medium"><span>Kuvattu {done} / {groups.length} mallia</span><span className="tabular-nums text-muted">{groups.length ? Math.round((done / groups.length) * 100) : 0} %</span></div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-green-500 transition-all" style={{ width: `${groups.length ? (done / groups.length) * 100 : 0}%` }} /></div>
      </div>
      <FitAll groups={groups.filter((g) => g.images.length)} />
      <label className="relative block">
        <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Hae mallia, esim. prov1 2023" aria-label="Hae mallia" className="h-12 w-full rounded-2xl border border-line bg-white pl-11 pr-4 text-base outline-none focus:border-ink" />
      </label>
      <div className="flex gap-2">
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Kategoria" className="h-11 min-w-0 flex-1 rounded-full border border-line bg-white px-3 text-base font-medium sm:flex-none sm:text-sm">
          <option value="">Kaikki kategoriat</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button type="button" aria-pressed={missing} onClick={() => { setMissing(!missing); setTouched([]); }} className={`h-11 shrink-0 rounded-full px-4 text-sm font-medium ${missing ? "bg-ink text-white" : "border border-line bg-white"}`}>Kuva puuttuu</button>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {shown.map((g) => <Group key={g.ids.join()} group={g} onTouch={() => setTouched((t) => [...t, ...g.ids])} />)}
      </div>
      {!shown.length && <p className="py-12 text-center text-muted">{missing && !q && !cat ? "Kaikilla malleilla on kuva." : "Ei malleja näillä rajauksilla."}</p>}
    </div>
  );
}

/** Sovittaa kaikki jo lisätyt kuvat samaan kokoon ja sävyyn. */
function FitAll({ groups }: { groups: PhotoGroup[] }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  if (!groups.length) return null;

  const run = async () => {
    setBusy(true);
    let models = 0;
    const failed: string[] = [];
    for (const [i, g] of groups.entries()) {
      setMsg(`Sovitetaan ${i + 1} / ${groups.length}…`);
      try {
        const { urls, changed } = await fitImages(g.images, `${g.brand} ${g.name}`);
        if (!changed) continue;
        const r = await saveImages(g.ids, urls);
        if (r.ok) models++;
        else failed.push(g.name);
      } catch {
        failed.push(g.name);
      }
    }
    setMsg([models ? `Sovitettu ${models} ${models === 1 ? "malli" : "mallia"}.` : failed.length ? "" : "Kaikki kuvat olivat jo kunnossa.", failed.length ? `Ei onnistunut: ${failed.join(", ")}.` : ""].filter(Boolean).join(" "));
    setBusy(false);
  };

  return (
    <div className="rounded-2xl bg-white p-4">
      <p className="text-sm text-muted">Uudet kuvat sovitetaan automaattisesti: pallo keskelle, samaan kokoon ja ilman varjoa. Kuvassa pitää olla yksi pallo valkoisella taustalla.</p>
      <button type="button" disabled={busy} onClick={run} className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold disabled:opacity-50 sm:w-auto sm:px-6">
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />} Sovita jo lisätyt kuvat
      </button>
      {msg && <p role="status" className="mt-2 text-sm font-medium">{msg}</p>}
    </div>
  );
}

function Group({ group, onTouch }: { group: PhotoGroup; onTouch: () => void }) {
  const [images, setImages] = useOptimistic(group.images);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const name = `${group.brand} ${group.name}`;

  const save = async (next: string[], ok: string) => {
    const r = await saveImages(group.ids, next).catch(() => ({ ok: false as const, error: "Tallennus epäonnistui. Tarkista yhteys." }));
    setMsg(r.ok ? ok : r.error);
  };
  const change = (next: string[]) => { onTouch(); start(async () => { setImages(next); await save(next, "Tallennettu"); }); };
  const add = (files: File[]) => {
    onTouch();
    start(async () => {
      const { urls, error } = await uploadImages(files, name).catch(() => ({ urls: [] as string[], error: "Lataus epäonnistui. Tarkista yhteys." }));
      if (urls.length) await save([...images, ...urls], urls.length === 1 ? "Kuva lisätty" : `${urls.length} kuvaa lisätty`);
      if (error) setMsg(error);
    });
  };

  return (
    <section className="rounded-2xl bg-white p-4">
      <div className="mb-3 flex items-center gap-2">
        <h2 className="mr-auto min-w-0 font-semibold leading-snug">{group.name}<span className="block text-xs font-normal text-muted">{group.brand}{group.inStock && " · varastossa"}</span></h2>
        {group.grades.map((g) => <GradeBadge key={g} grade={g} plain />)}
      </div>
      <ImageStrip images={images} busy={pending} name={name} onChange={change} onFiles={add} />
      {msg && <p role="status" className="mt-2 text-sm font-medium">{msg}</p>}
    </section>
  );
}
