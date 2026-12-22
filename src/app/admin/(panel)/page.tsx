import Link from "next/link";
import { Plus, AlertTriangle } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/auth";
import { euro } from "@/lib/format";
import { ReadyTexts } from "@/components/admin/ReadyTexts";
import { missingText } from "@/lib/texts";
import { ProductList, type ListProduct } from "@/components/admin/ProductList";
import { emailConfigured } from "@/lib/email";
import { isPaytrailTestMode } from "@/lib/paytrail";
import type { Category, Product, ProductCategory } from "@/lib/types";

const daysAgo = (n: number) => new Date(Date.now() - n * 864e5).toISOString();

export default async function AdminHome() {
  const { supabase } = await requireAdmin();
  const since = daysAgo(30);
  const [{ data: products }, { data: subs }, { data: orders }, { data: categories }, { data: links }] = await Promise.all([
    supabase.from("products").select("*, variants(*)").order("sort_order").order("name"),
    supabase.from("restock_subscriptions").select("product_id, variant_id").is("notified_at", null),
    supabase.from("orders").select("total_cents, status, created_at").in("status", ["paid", "shipped"]).gte("created_at", since),
    supabase.from("categories").select("*").eq("is_all", false).order("sort_order"),
    supabase.from("product_categories").select("product_id, category_id"),
  ]);
  const { count: toShip } = await supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "paid");

  const waiting = new Map<string, number>();
  (subs ?? []).forEach((s) => {
    const key = s.variant_id ?? s.product_id;
    waiting.set(key, (waiting.get(key) ?? 0) + 1);
  });
  const catsOf = new Map<string, string[]>();
  ((links ?? []) as ProductCategory[]).forEach((l) => catsOf.set(l.product_id, [...(catsOf.get(l.product_id) ?? []), l.category_id]));

  const list: ListProduct[] = ((products ?? []) as Product[]).sort((a, b) => Number(b.is_published) - Number(a.is_published)).map((p) => ({
    id: p.id, slug: p.slug, name: p.name, brand: p.brand, model: p.model, grade: p.grade, is_published: p.is_published,
    categories: catsOf.get(p.id) ?? [],
    waiting: waiting.get(p.id) ?? 0,
    variants: [...p.variants]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((v) => ({ id: v.id, label: v.label, price_cents: v.price_cents, stock: v.stock, waiting: waiting.get(v.id) ?? 0 })),
  }));
  const outCount = list.filter((p) => p.is_published).flatMap((p) => p.variants).filter((v) => v.stock === 0).length;
  const revenue = (orders ?? []).reduce((s, o) => s + o.total_cents, 0);

  return (
    <div className="space-y-6">
      {(!emailConfigured() || isPaytrailTestMode) && (
        <div className="space-y-2 rounded-2xl border-[1.5px] border-ink bg-white p-4 text-sm">
          {isPaytrailTestMode && <p className="flex gap-2"><AlertTriangle className="size-4 shrink-0" /><span><strong>Paytrail on testitilassa.</strong> Aseta PAYTRAIL_ACCOUNT_ID ja PAYTRAIL_SECRET Vercelin ympäristömuuttujiin, kun sopimus on valmis.</span></p>}
          {!emailConfigured() && <p className="flex gap-2"><AlertTriangle className="size-4 shrink-0" /><span><strong>Sähköpostit eivät lähde.</strong> Aseta RESEND_API_KEY ja EMAIL_FROM. Saatavuusilmoitukset jäävät jonoon ja lähtevät, kun avain on asetettu.</span></p>}
        </div>
      )}

      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0">
        {[
          ["Myynti 30 pv", euro(revenue)],
          ["Tilauksia 30 pv", String(orders?.length ?? 0)],
          ["Lähetettävänä", String(toShip ?? 0), "/admin/tilaukset?tila=paid"],
          ["Loppuneita pakkauksia", String(outCount)],
        ].map(([k, v, href]) => {
          const inner = <><p className="text-xs text-muted">{k}</p><p className="mt-1 text-2xl font-semibold tabular-nums">{v}</p></>;
          return href ? <Link key={k} href={href} className="shrink-0 rounded-2xl bg-white p-4 transition sm:p-5 hover:ring-1 hover:ring-ink">{inner}</Link> : <div key={k} className="shrink-0 rounded-2xl bg-white p-4 sm:p-5">{inner}</div>;
        })}
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">Tuotteet</h1>
          <Link href="/admin/tuotteet/uusi" className="flex h-11 items-center gap-1.5 rounded-xl bg-ink px-4 text-sm font-semibold text-white"><Plus className="size-4" /> Uusi tuote</Link>
        </div>
        <div className="mb-4 empty:hidden"><ReadyTexts count={((products ?? []) as Product[]).filter((p) => p.is_published && missingText(p)).length} /></div>
        <ProductList products={list} categories={(categories ?? []) as Category[]} />
      </div>
    </div>
  );
}
