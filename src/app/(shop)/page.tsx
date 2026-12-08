import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Truck, RotateCcw } from "lucide-react";
import { listProducts } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import { Ball } from "@/components/Ball";
import { Faq } from "@/components/Faq";
import { GRADES, GRADE_ORDER } from "@/lib/grades";

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await listProducts();
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const brands = [...new Set(products.map((p) => p.brand))].filter((b) => b !== "Sekalaiset");

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1.15fr_1fr] md:py-24">
          <div className="animate-rise">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">Käytetyt golfpallot</p>
            <h1 className="mt-5 font-display text-6xl leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
              Tour-pallot.<br /><em className="text-white/70">Toinen kierros.</em>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-white/70">
              Pro V1, TP5, Chrome Soft ja muut. Pestyt, lajitellut ja käsin tarkastetut – jopa 60 % edullisemmin kuin uutena.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/pallot" className="group inline-flex h-14 items-center gap-2 rounded-full bg-white px-7 font-semibold text-ink transition active:scale-[0.98]">
                Osta palloja <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
              <Link href="#kuntoluokat" className="inline-flex h-14 items-center rounded-full border border-white/25 px-7 font-semibold transition hover:bg-white/10">
                Kuntoluokat
              </Link>
            </div>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-md">
            <div className="absolute inset-[8%] rounded-full border border-white/10" />
            <div className="absolute inset-[22%] rounded-full border border-white/10" />
            <Ball id="hero" grade="mint" size={420} className="relative h-auto w-full drop-shadow-[0_40px_60px_rgba(255,255,255,0.08)]" />
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-4 text-sm sm:px-6 md:grid-cols-4">
            {[
              [Sparkles, "Pesty & lajiteltu"],
              [ShieldCheck, "Tarkastettu käsin"],
              [Truck, "Lähtee 1–2 arkipäivässä"],
              [RotateCcw, "14 pv palautusoikeus"],
            ].map(([Icon, t]) => {
              const I = Icon as typeof Sparkles;
              return (
                <div key={t as string} className="flex items-center gap-3 py-5 text-white/80"><I className="size-4" />{t as string}</div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Suositut */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="font-display text-4xl tracking-tight sm:text-5xl">Suosituimmat</h2>
          <Link href="/pallot" className="group inline-flex items-center gap-1.5 text-sm font-semibold">Kaikki pallot <ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
          {featured.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 2} />)}
        </div>
      </section>

      {/* Kuntoluokat */}
      <section id="kuntoluokat" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-24 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-4xl tracking-tight sm:text-5xl">Tiedät aina mitä saat</h2>
          <p className="mt-4 text-lg text-muted">Jokainen pallo luokitellaan käsin neljään kuntoluokkaan. Ei yllätyksiä, ei uudelleenmaalattuja palloja.</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GRADE_ORDER.map((g, i) => (
            <Link key={g} href={`/pallot?kunto=${g}`} className={`group rounded-3xl p-6 transition ${i === 0 ? "bg-ink text-white" : "bg-soft hover:bg-neutral-200/70"}`}>
              <div className="flex items-center justify-between">
                <Ball id={`g${g}`} grade={g} size={56} />
                <span className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <span key={s} className={`size-2 rounded-full ${s < GRADES[g].stars ? (i === 0 ? "bg-white" : "bg-ink") : i === 0 ? "bg-white/20" : "bg-neutral-300"}`} />
                  ))}
                </span>
              </div>
              <p className="mt-6 text-xs font-semibold tracking-[0.14em] opacity-60">{GRADES[g].short}</p>
              <h3 className="text-2xl font-semibold tracking-tight">{GRADES[g].label}</h3>
              <p className={`mt-2 text-sm leading-relaxed ${i === 0 ? "text-white/70" : "text-muted"}`}>{GRADES[g].text}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Prosessi */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <div className="grid gap-10 rounded-[2rem] border border-line p-8 md:grid-cols-[1fr_2fr] md:p-12">
          <h2 className="font-display text-4xl leading-tight tracking-tight">Jokainen pallo kulkee neljän vaiheen kautta</h2>
          <ol className="grid gap-8 sm:grid-cols-2">
            {[
              ["Kerätty", "Vesiesteistä ja roughista yhteistyössä golfkenttien kanssa."],
              ["Pesty", "Pallot pestään huolellisesti ilman kuorta vahingoittavia kemikaaleja."],
              ["Lajiteltu", "Merkin, mallin ja sukupolven mukaan – ei sekoituksia malleissa."],
              ["Tarkastettu", "Jokainen pallo katsotaan käsin ja luokitellaan kuntoluokkaan."],
            ].map(([t, d], i) => (
              <li key={t}>
                <span className="font-display text-5xl text-neutral-300">0{i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold">{t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Merkit */}
      <section className="mt-24 overflow-hidden border-y border-line py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-12 gap-y-4 px-4 text-2xl font-semibold tracking-tight text-neutral-400 sm:text-3xl">
          {brands.map((b) => <Link key={b} href={`/pallot?merkki=${encodeURIComponent(b)}`} className="transition hover:text-ink">{b}</Link>)}
        </div>
      </section>

      {/* Kaikki */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <h2 className="mb-8 font-display text-4xl tracking-tight sm:text-5xl">Kaikki pallot</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* UKK */}
      <section className="mx-auto grid max-w-7xl gap-10 px-4 pt-24 sm:px-6 md:grid-cols-[1fr_2fr]">
        <h2 className="font-display text-4xl tracking-tight sm:text-5xl">Usein kysyttyä</h2>
        <Faq />
      </section>
    </>
  );
}
