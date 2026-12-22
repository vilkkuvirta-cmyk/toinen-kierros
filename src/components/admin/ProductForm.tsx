"use client";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowDown, ArrowUp, Check, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { saveProduct, deleteProduct, type ProductInput } from "@/app/admin/actions";
import { browserClient } from "@/lib/supabase/browser";
import { GRADES, GRADE_ORDER } from "@/lib/grades";
import { slugify, toCents, toEur } from "@/lib/format";
import type { Category, Product } from "@/lib/types";

type V = { id?: string; label: string; pack_size: string; price: string; compare: string; stock: string; stockWas?: number; sku: string };

const num = (s: string) => (s.trim() === "" ? null : parseInt(s, 10));
const str = (s: string) => (s.trim() === "" ? null : s.trim());

const input = "h-11 w-full rounded-xl border border-line bg-white px-3.5 text-base outline-none sm:text-sm focus:border-ink";
const Label = ({ t, children, hint, className = "" }: { t: string; children: React.ReactNode; hint?: string; className?: string }) => (
  <label className={`block ${className}`}>
    <span className="mb-1.5 block text-sm font-medium">{t}</span>
    {children}
    {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
  </label>
);

export function ProductForm({ product, copy = false, categories, selected }: { product?: Product; copy?: boolean; categories: Category[]; selected: string[] }) {
  const router = useRouter();
  const isNew = !product || copy;
  const [f, setF] = useState(() => ({
    name: product ? (copy ? `${product.name} (kopio)` : product.name) : "",
    slug: product && !copy ? product.slug : "",
    brand: product?.brand ?? "",
    model: product?.model ?? "",
    grade: product?.grade ?? "mint",
    short_description: product?.short_description ?? "",
    description: product?.description ?? "",
    condition_notes: product?.condition_notes ?? "",
    cover_material: product?.cover_material ?? "",
    construction_pieces: product?.construction_pieces?.toString() ?? "",
    compression: product?.compression?.toString() ?? "",
    spin: product?.spin ?? "",
    launch: product?.launch ?? "",
    feel: product?.feel ?? "",
    color: product?.color ?? "valkoinen",
    model_year: product?.model_year?.toString() ?? "",
    dimples: product?.dimples?.toString() ?? "",
    swing_speed: product?.swing_speed ?? "",
    player_level: product?.player_level ?? "",
    new_price: toEur(product?.new_price_per_ball_cents),
    is_published: product?.is_published ?? true,
    featured: copy ? false : product?.featured ?? false,
    sort_order: product?.sort_order?.toString() ?? "9999",
  }));
  const [cats, setCats] = useState<string[]>(selected);
  const [features, setFeatures] = useState<string[]>(product?.features?.length ? product.features : [""]);
  const [images, setImages] = useState<string[]>(copy ? [] : product?.images ?? []);
  const [variants, setVariants] = useState<V[]>(
    product?.variants?.length
      ? product.variants.map((v) => ({ id: copy ? undefined : v.id, label: v.label, pack_size: String(v.pack_size), price: toEur(v.price_cents), compare: toEur(v.compare_at_cents), stock: copy ? "0" : String(v.stock), stockWas: copy ? undefined : v.stock, sku: copy ? "" : v.sku ?? "" }))
      : ["25", "50"].map((n) => ({ label: `${n} kpl`, pack_size: n, price: "", compare: "", stock: "0", sku: "" })),
  );
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }));
  const setV = (i: number, patch: Partial<V>) => setVariants((vs) => vs.map((v, n) => (n === i ? { ...v, ...patch } : v)));

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError("");
    const sb = browserClient();
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${slugify(f.name || "tuote")}/${crypto.randomUUID()}.${ext}`;
      const { error } = await sb.storage.from("product-images").upload(path, file, { cacheControl: "31536000", contentType: file.type });
      if (error) { setError(`Kuvan lataus epäonnistui: ${error.message}`); continue; }
      urls.push(sb.storage.from("product-images").getPublicUrl(path).data.publicUrl);
    }
    setImages((im) => [...im, ...urls]);
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setOk("");
    const cents = [f.new_price, ...variants.flatMap((v) => [v.price, v.compare])].map(toCents);
    if (cents.some((c) => Number.isNaN(c))) return setError("Tarkista hinnat, esim. 29,90");
    const payload: ProductInput = {
      id: isNew ? undefined : product!.id,
      slug: f.slug || undefined,
      name: f.name, brand: f.brand, model: f.model, grade: f.grade,
      short_description: f.short_description, description: f.description, condition_notes: f.condition_notes,
      cover_material: str(f.cover_material), construction_pieces: num(f.construction_pieces), compression: num(f.compression),
      spin: (f.spin || null) as ProductInput["spin"], launch: (f.launch || null) as ProductInput["launch"], feel: (f.feel || null) as ProductInput["feel"],
      color: f.color, model_year: num(f.model_year), dimples: num(f.dimples), swing_speed: str(f.swing_speed), player_level: str(f.player_level),
      new_price_per_ball_cents: toCents(f.new_price),
      features: features.map((x) => x.trim()).filter(Boolean),
      images, is_published: f.is_published, featured: f.featured, sort_order: num(f.sort_order) ?? 0, categories: cats,
      variants: variants.map((v) => ({
        id: v.id, label: v.label, pack_size: num(v.pack_size) ?? 1, price_cents: toCents(v.price) ?? 0,
        compare_at_cents: toCents(v.compare), stock: num(v.stock) ?? 0, stock_was: v.stockWas, sku: str(v.sku),
      })),
    };
    start(async () => {
      const r = await saveProduct(payload);
      if (!r.ok) return setError(r.error);
      setOk(r.notified ? `Tallennettu · ${r.notified} saatavuusilmoitusta lähetetty` : "Tallennettu");
      if (isNew) router.replace(`/admin/tuotteet/${r.id}`);
      else router.refresh();
      setTimeout(() => setOk(""), 3500);
    });
  }

  const card = "rounded-2xl bg-white p-5 sm:p-6";
  const h2 = "mb-4 text-lg font-semibold tracking-tight";

  return (
    <form onSubmit={submit} className="space-y-5 pb-28">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-semibold tracking-tight">{isNew ? "Uusi tuote" : f.name}</h1>
        {!isNew && <a href={`/pallot/${product!.slug}`} target="_blank" className="text-sm underline">Näytä kaupassa ↗</a>}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <section className={card}>
            <h2 className={h2}>Perustiedot</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Label t="Merkki"><input className={input} required value={f.brand} onChange={(e) => { set("brand", e.target.value); if (isNew) set("name", `${e.target.value} ${f.model} – ${GRADES[f.grade].short}`.trim()); }} placeholder="Titleist" list="brands" /></Label>
              <Label t="Malli"><input className={input} required value={f.model} onChange={(e) => { set("model", e.target.value); if (isNew) set("name", `${f.brand} ${e.target.value} – ${GRADES[f.grade].short}`.trim()); }} placeholder="Pro V1" /></Label>
              <Label t="Tuotteen nimi" className="sm:col-span-2"><input className={input} required value={f.name} onChange={(e) => set("name", e.target.value)} /></Label>
              <div className="sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium">Laatuluokitus</span>
                <div className="grid grid-cols-3 gap-2">
                  {GRADE_ORDER.map((g) => (
                    <button type="button" key={g} onClick={() => { set("grade", g); if (isNew && f.brand) set("name", `${f.brand} ${f.model} – ${GRADES[g].short}`.trim()); }}
                      className={`rounded-xl border-[1.5px] px-3 py-2.5 text-left text-sm ${f.grade === g ? "border-ink bg-soft" : "border-line"}`}>
                      <span className="block font-semibold">{GRADES[g].short}</span> <span className="text-xs text-muted">{GRADES[g].label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <Label t="URL-osoite (slug)" hint={`/pallot/${f.slug || slugify(f.name) || "…"}`} className="sm:col-span-2"><input className={input} value={f.slug} onChange={(e) => set("slug", e.target.value)} placeholder="Luodaan nimestä automaattisesti" /></Label>
            </div>
            <datalist id="brands">{["Titleist", "Callaway", "TaylorMade", "Srixon", "Bridgestone", "Mizuno", "Wilson", "Vice", "Kirkland", "Sekalaiset"].map((b) => <option key={b} value={b} />)}</datalist>
          </section>

          <section className={card}>
            <h2 className={h2}>Kuvaukset</h2>
            <div className="space-y-4">
              <Label t="Lyhyt kuvaus" hint="Näkyy otsikon alla ja hakukoneissa. 1–2 lausetta."><textarea className={`${input} h-20 py-2.5`} value={f.short_description} onChange={(e) => set("short_description", e.target.value)} /></Label>
              <Label t="Pitkä kuvaus"><textarea className={`${input} h-40 py-2.5`} value={f.description} onChange={(e) => set("description", e.target.value)} /></Label>
              <Label t="Kuntohuomiot" hint="Mitä asiakas voi odottaa pallojen pinnasta (merkinnät, logot, kuluma)."><textarea className={`${input} h-20 py-2.5`} value={f.condition_notes} onChange={(e) => set("condition_notes", e.target.value)} /></Label>
              <div>
                <span className="mb-1.5 block text-sm font-medium">Ominaisuudet (bullet-lista)</span>
                <div className="space-y-2">
                  {features.map((x, i) => (
                    <div key={i} className="flex gap-2">
                      <input className={input} value={x} onChange={(e) => setFeatures((fs) => fs.map((y, n) => (n === i ? e.target.value : y)))} placeholder="esim. Uretaanikuori – paljon spinniä" />
                      <button type="button" onClick={() => setFeatures((fs) => fs.filter((_, n) => n !== i))} className="grid size-11 shrink-0 place-items-center rounded-xl border border-line" aria-label="Poista"><X className="size-4" /></button>
                    </div>
                  ))}
                  <button type="button" onClick={() => setFeatures((fs) => [...fs, ""])} className="flex items-center gap-1.5 text-sm font-medium"><Plus className="size-4" /> Lisää ominaisuus</button>
                </div>
              </div>
            </div>
          </section>

          <section className={card}>
            <h2 className={h2}>Pakkauskoot, hinnat ja varasto</h2>
            <div className="space-y-3">
              {variants.map((v, i) => (
                <div key={i} className="grid grid-cols-2 gap-2.5 rounded-xl border border-line p-3 sm:grid-cols-[1.3fr_0.7fr_1fr_1fr_0.8fr_auto]">
                  <Label t="Nimi"><input className={input} required value={v.label} onChange={(e) => setV(i, { label: e.target.value })} placeholder="25 kpl" /></Label>
                  <Label t="Kpl"><input className={input} required inputMode="numeric" value={v.pack_size} onChange={(e) => setV(i, { pack_size: e.target.value, label: v.label.match(/^\d* ?(kpl|palloa)$/) || !v.label ? `${e.target.value} kpl` : v.label })} /></Label>
                  <Label t="Hinta €"><input className={input} inputMode="decimal" value={v.price} onChange={(e) => setV(i, { price: e.target.value })} placeholder="29,90" /></Label>
                  <Label t="Ovh. € (valinn.)"><input className={input} inputMode="decimal" value={v.compare} onChange={(e) => setV(i, { compare: e.target.value })} /></Label>
                  <Label t="Saldo"><input className={input} required inputMode="numeric" value={v.stock} onChange={(e) => setV(i, { stock: e.target.value })} /></Label>
                  <div className="flex items-end">
                    <button type="button" disabled={variants.length === 1} onClick={() => setVariants((vs) => vs.filter((_, n) => n !== i))} className="grid size-11 place-items-center rounded-xl border border-line disabled:opacity-30" aria-label="Poista pakkaus"><Trash2 className="size-4" /></button>
                  </div>
                  <Label t="SKU" className="col-span-2 sm:col-span-6"><input className={input} value={v.sku} onChange={(e) => setV(i, { sku: e.target.value })} placeholder="Valinnainen tuotekoodi" /></Label>
                </div>
              ))}
              <button type="button" onClick={() => setVariants((vs) => [...vs, { label: "100 kpl", pack_size: "100", price: "", compare: "", stock: "0", sku: "" }])} className="flex items-center gap-1.5 text-sm font-medium"><Plus className="size-4" /> Lisää pakkauskoko</button>
              <p className="text-xs text-muted">Ilman hintaa pakkaus näkyy kaupassa loppuneena. Kun hinta ja saldo ovat kunnossa, saatavuusilmoitukset lähtevät tallennettaessa.</p>
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className={card}>
            <h2 className={h2}>Kategoriat</h2>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => {
                const on = cats.includes(c.id);
                return (
                  <button type="button" key={c.id} aria-pressed={on} onClick={() => setCats((x) => (on ? x.filter((y) => y !== c.id) : [...x, c.id]))}
                    className={`flex h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium ${on ? "border-ink bg-ink text-white" : "border-line"}`}>
                    {on && <Check className="size-4" />}{c.name}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-muted">Tuote voi olla monessa kategoriassa. Se näkyy aina myös kohdassa Kaikki golfpallot.</p>
          </section>

          <section className={card}>
            <h2 className={h2}>Kuvat</h2>
            <div className="grid grid-cols-3 gap-2">
              {images.map((src, i) => (
                <div key={src} className="group relative aspect-square overflow-hidden rounded-xl bg-soft">
                  <Image src={src} alt="" fill sizes="120px" className="object-cover" />
                  {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold text-white">Pääkuva</span>}
                  <div className="absolute inset-x-1 bottom-1 flex justify-center gap-1 transition sm:opacity-0 sm:group-hover:opacity-100">
                    <button type="button" disabled={i === 0} onClick={() => setImages((im) => { const a = [...im]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; return a; })} className="grid size-7 place-items-center rounded-lg bg-white disabled:opacity-30"><ArrowUp className="size-3.5 -rotate-90" /></button>
                    <button type="button" disabled={i === images.length - 1} onClick={() => setImages((im) => { const a = [...im]; [a[i + 1], a[i]] = [a[i], a[i + 1]]; return a; })} className="grid size-7 place-items-center rounded-lg bg-white disabled:opacity-30"><ArrowDown className="size-3.5 -rotate-90" /></button>
                    <button type="button" onClick={() => setImages((im) => im.filter((x) => x !== src))} className="grid size-7 place-items-center rounded-lg bg-white"><X className="size-3.5" /></button>
                  </div>
                </div>
              ))}
              <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="grid aspect-square place-items-center rounded-xl border-[1.5px] border-dashed border-neutral-300 text-muted hover:border-ink hover:text-ink">
                {uploading ? <Loader2 className="size-6 animate-spin" /> : <span className="flex flex-col items-center gap-1 text-xs"><ImagePlus className="size-6" />Lisää</span>}
              </button>
            </div>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple hidden onChange={(e) => upload(e.target.files)} />
            <p className="mt-3 text-xs text-muted">Neliönmuotoiset kuvat näyttävät parhaimmilta. Ilman kuvia näytetään tyylitelty pallokuvitus.</p>
          </section>

          <section className={card}>
            <h2 className={h2}>Tekniset tiedot</h2>
            <div className="grid grid-cols-2 gap-3">
              <Label t="Kuori"><input className={input} value={f.cover_material} onChange={(e) => set("cover_material", e.target.value)} placeholder="Uretaani" list="covers" /></Label>
              <Label t="Rakenne (osia)"><input className={input} inputMode="numeric" value={f.construction_pieces} onChange={(e) => set("construction_pieces", e.target.value)} placeholder="3" /></Label>
              <Label t="Puristus"><input className={input} inputMode="numeric" value={f.compression} onChange={(e) => set("compression", e.target.value)} placeholder="90" /></Label>
              <Label t="Kuopat"><input className={input} inputMode="numeric" value={f.dimples} onChange={(e) => set("dimples", e.target.value)} placeholder="388" /></Label>
              {([["spin", "Spin", ["matala", "keskitaso", "korkea"]], ["launch", "Lentorata", ["matala", "keskitaso", "korkea"]], ["feel", "Tunne", ["pehmeä", "keskitaso", "kova"]]] as const).map(([k, t, opts]) => (
                <Label key={k} t={t}>
                  <select className={input} value={f[k]} onChange={(e) => set(k, e.target.value as never)}>
                    <option value="">—</option>
                    {opts.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </Label>
              ))}
              <Label t="Väri"><input className={input} value={f.color} onChange={(e) => set("color", e.target.value)} /></Label>
              <Label t="Mallivuosi"><input className={input} inputMode="numeric" value={f.model_year} onChange={(e) => set("model_year", e.target.value)} placeholder="2023" /></Label>
              <Label t="Uutena €/pallo" hint="Säästöprosentin laskentaan"><input className={input} inputMode="decimal" value={f.new_price} onChange={(e) => set("new_price", e.target.value)} placeholder="5,50" /></Label>
              <Label t="Svingin nopeus" className="col-span-2"><input className={input} value={f.swing_speed} onChange={(e) => set("swing_speed", e.target.value)} placeholder="Yli 150 km/h" /></Label>
              <Label t="Sopii pelaajalle" className="col-span-2"><input className={input} value={f.player_level} onChange={(e) => set("player_level", e.target.value)} placeholder="Matala tasoitus" /></Label>
            </div>
            <datalist id="covers"><option value="Uretaani" /><option value="Ionomeeri" /><option value="Surlyn" /></datalist>
          </section>

          <section className={card}>
            <h2 className={h2}>Näkyvyys</h2>
            <div className="space-y-3 text-sm">
              <label className="flex items-center gap-3"><input type="checkbox" className="size-5 accent-black" checked={f.is_published} onChange={(e) => set("is_published", e.target.checked)} /> Näkyy kaupassa</label>
              <label className="flex items-center gap-3"><input type="checkbox" className="size-5 accent-black" checked={f.featured} onChange={(e) => set("featured", e.target.checked)} /> Nosta etusivun suosituimpiin</label>
            </div>
          </section>

          {!isNew && (
            <button type="button" onClick={() => { if (confirm("Poistetaanko tuote pysyvästi? Tilaushistoria säilyy.")) start(() => deleteProduct(product!.id)); }} className="flex items-center gap-2 text-sm font-medium text-muted hover:text-ink">
              <Trash2 className="size-4" /> Poista tuote
            </button>
          )}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
          <p className="mr-auto text-sm font-medium" role="status">{error || ok}</p>
          <button type="button" onClick={() => router.push("/admin")} className="h-11 rounded-xl px-4 text-sm font-medium">Takaisin</button>
          <button disabled={pending || uploading} className="flex h-11 items-center gap-2 rounded-xl bg-ink px-6 text-sm font-semibold text-white disabled:opacity-60">
            {pending && <Loader2 className="size-4 animate-spin" />} {isNew ? "Luo tuote" : "Tallenna"}
          </button>
        </div>
      </div>
    </form>
  );
}
