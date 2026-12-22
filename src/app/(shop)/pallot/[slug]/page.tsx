import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { ChevronRight, Truck, RotateCcw, CreditCard, Check } from "lucide-react";
import { getProduct, loadCatalog, fromPrice, totalStock } from "@/lib/products";
import { GRADES, GRADE_ORDER } from "@/lib/grades";
import { euro, savingsPct, capitalize, splitModelYear } from "@/lib/format";
import { GradeBadge } from "@/components/GradeBadge";
import { Gallery } from "@/components/Gallery";
import { BuyBox } from "@/components/BuyBox";
import { ProductCard } from "@/components/ProductCard";
import { Faq } from "@/components/Faq";
import { SITE_URL } from "@/lib/env";
import { productsInCategory } from "@/lib/sorting";
import type { Level, Feel } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  const short = GRADES[p.grade].short;
  const name = p.name.replace(` – ${short}`, "");
  return {
    title: `Käytetyt ${name}${/pallot$/i.test(name) ? "" : " golfpallot"} – Laatu ${short}`,
    description: `${p.short_description} Laatu ${short}.${fromPrice(p) ? ` Alk. ${euro(fromPrice(p))}/pallo.` : ""}`,
    openGraph: { title: p.name, description: p.short_description, images: p.images[0] ? [p.images[0]] : undefined },
  };
}

const LEVELS: Record<Level | Feel, number> = { matala: 1, pehmeä: 1, keskitaso: 2, korkea: 3, kova: 3 };

function Scale({ label, value, left, right }: { label: string; value: Level | Feel | null; left: string; right: string }) {
  if (!value) return null;
  const n = LEVELS[value];
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm"><span className="font-medium">{label}</span><span className="capitalize text-muted">{value}</span></div>
      <div className="grid grid-cols-3 gap-1">
        {[1, 2, 3].map((s) => <span key={s} className={`h-1.5 rounded-full ${s <= n ? "bg-ink" : "bg-line"}`} />)}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] uppercase tracking-wider text-muted"><span>{left}</span><span>{right}</span></div>
    </div>
  );
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const { products, links, categories, sales } = await loadCatalog();
  const mine = new Set(links.filter((l) => l.product_id === product.id).map((l) => l.category_id));
  const category = categories.find((c) => !c.is_all && mine.has(c.id));
  const related = (category ? productsInCategory(category, products, links, sales) : products)
    .filter((p) => p.id !== product.id)
    .sort((a, b) => Number(totalStock(b) > 0) - Number(totalStock(a) > 0))
    .slice(0, 4);
  const priced = product.variants.filter((v) => v.price_cents > 0);
  const hasInfo = Boolean(product.description || product.features.length || product.spin || product.launch || product.feel || product.compression != null);
  const g = GRADES[product.grade];
  const stock = totalStock(product);
  const pb = fromPrice(product);
  const save = savingsPct(pb, product.new_price_per_ball_cents);

  const parts = splitModelYear(product.model);
  const specs: [string, string | number | null][] = [
    ["Merkki", product.brand],
    ["Malli", parts.model],
    ["Laatuluokitus", `${g.short} – ${g.label}`],
    ["Rakenne", product.construction_pieces ? `${product.construction_pieces}-osainen` : null],
    ["Kuori", product.cover_material],
    ["Puristus (compression)", product.compression],
    ["Kuoppien määrä", product.dimples],
    ["Väri", product.color && capitalize(product.color)],
    ["Vuosimalli", parts.year ?? product.model_year],
    ["Svingin nopeus", product.swing_speed],
    ["Sopii", product.player_level],
    ["Uutena (arvio)", product.new_price_per_ball_cents ? `${euro(product.new_price_per_ball_cents)}/pallo` : null],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: { "@type": "Brand", name: product.brand },
    description: product.description || product.short_description,
    image: product.images,
    itemCondition: "https://schema.org/UsedCondition",
    offers: priced.length ? {
      "@type": "AggregateOffer",
      priceCurrency: "EUR",
      lowPrice: (Math.min(...priced.map((v) => v.price_cents)) / 100).toFixed(2),
      highPrice: (Math.max(...priced.map((v) => v.price_cents)) / 100).toFixed(2),
      offerCount: priced.length,
      availability: stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/pallot/${product.slug}`,
    } : undefined,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="flex items-center gap-1 text-sm text-muted" aria-label="Murupolku">
        <Link href="/" className="hover:text-ink">Etusivu</Link><ChevronRight className="size-3.5" />
        <Link href="/pallot" className="hover:text-ink">Golfpallot</Link>
        {category && <><ChevronRight className="size-3.5" /><Link href={`/kategoria/${category.slug}`} className="hover:text-ink">{category.name}</Link></>}
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2 lg:gap-16">
        <Gallery product={product} />

        <div className="">
          <div className="flex flex-wrap items-center gap-2">
            <GradeBadge grade={product.grade} size="md" />
            {save > 0 && <span className="rounded-full border border-ink px-3 py-1 text-sm font-semibold">−{save} % uuteen verrattuna</span>}
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-muted">{product.brand}</p>
          <h1 className="mt-1 font-display text-5xl leading-[1.02] tracking-tight sm:text-6xl">{product.model}</h1>
          <p className="mt-4 text-lg leading-relaxed text-neutral-700">{product.short_description}</p>

          <div className="mt-8">
            <Suspense>
              <BuyBox product={product} />
            </Suspense>
          </div>

          <ul className="mt-8 grid gap-3 border-t border-line pt-6 text-sm">
            <li className="flex gap-3"><Truck className="size-5 shrink-0" /><span><strong>Lähtee 1–2 arkipäivässä.</strong> Ilmainen toimitus noutopisteeseen yli 59 € tilauksiin.</span></li>
            <li className="flex gap-3"><RotateCcw className="size-5 shrink-0" /><span><strong>14 päivän palautusoikeus.</strong> Kuntotakuu – jos pallot eivät vastaa luokkaa, korvaamme ne.</span></li>
            <li className="flex gap-3"><CreditCard className="size-5 shrink-0" /><span><strong>Turvallinen maksu</strong> Paytrailin kautta: Apple Pay, MobilePay, pankit, kortit, lasku.</span></li>
          </ul>
        </div>
      </div>

      {/* Tiedot */}
      <section className={`mt-20 grid gap-12 border-t border-line pt-14 ${hasInfo ? "lg:grid-cols-[1.2fr_1fr]" : ""}`}>
        {hasInfo && <div>
          <h2 className="font-display text-4xl tracking-tight">Tietoa pallosta</h2>
          <p className="mt-5 whitespace-pre-line text-lg leading-relaxed text-neutral-700">{product.description}</p>
          {product.features.length > 0 && (
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {product.features.map((f) => (
                <li key={f} className="flex items-start gap-3 rounded-2xl bg-soft p-4 text-sm font-medium"><Check className="mt-0.5 size-4 shrink-0" />{f}</li>
              ))}
            </ul>
          )}

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            <Scale label="Spin" value={product.spin} left="Vähän" right="Paljon" />
            <Scale label="Lentorata" value={product.launch} left="Matala" right="Korkea" />
            <Scale label="Tunne" value={product.feel} left="Pehmeä" right="Kova" />
          </div>
          {product.compression != null && (
            <div className="mt-8">
              <div className="mb-2 flex justify-between text-sm"><span className="font-medium">Puristus</span><span className="tabular-nums text-muted">{product.compression}</span></div>
              <div className="relative h-1.5 rounded-full bg-line">
                <span className="absolute inset-y-0 left-0 rounded-full bg-ink" style={{ width: `${Math.min(100, (product.compression / 110) * 100)}%` }} />
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] uppercase tracking-wider text-muted"><span>Pehmeä · hidas svingi</span><span>Kova · nopea svingi</span></div>
            </div>
          )}
        </div>}

        <div className={hasInfo ? "" : "grid items-start gap-x-12 md:grid-cols-2"}>
          <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Tekniset tiedot</h3>
          <dl className="mt-4 divide-y divide-line border-y border-line">
            {specs.filter(([, v]) => v != null && v !== "").map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 py-3.5 text-sm">
                <dt className="text-muted">{k}</dt><dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          </div>

          <div className="mt-8 rounded-3xl bg-ink p-6 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/50">Tämän tuotteen laatuluokitus</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="text-2xl font-semibold">{g.short} · {g.label}</span>
              <span className="flex gap-1">
                {Array.from({ length: 5 }).map((_, s) => <span key={s} className={`size-2 rounded-full ${s < g.stars ? "bg-white" : "bg-white/20"}`} />)}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-white/70">{g.text}</p>
            {product.condition_notes && <p className="mt-3 border-t border-white/10 pt-3 text-sm leading-relaxed text-white/90">{product.condition_notes}</p>}
            <div className="mt-5 grid grid-cols-3 gap-1">
              {GRADE_ORDER.map((x) => (
                <span key={x} className={`rounded-lg py-1.5 text-center text-[11px] font-semibold ${x === product.grade ? "bg-white text-ink" : "bg-white/10 text-white/50"}`}>{GRADES[x].short}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-20 grid gap-10 md:grid-cols-[1fr_2fr]">
        <h2 className="font-display text-4xl tracking-tight">Kysyttävää?</h2>
        <Faq />
      </section>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-8 font-display text-4xl tracking-tight">Saatat pitää myös</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
