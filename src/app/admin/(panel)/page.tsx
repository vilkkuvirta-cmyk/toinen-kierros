import Link from "next/link";
import { Plus, Copy, ExternalLink, AlertTriangle } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/auth";
import { euro } from "@/lib/format";
import { GradeBadge } from "@/components/GradeBadge";
import { StockEditor } from "@/components/admin/StockEditor";
import { emailConfigured } from "@/lib/email";
import { isPaytrailTestMode } from "@/lib/paytrail";
import type { Product } from "@/lib/types";

const daysAgo = (n: number) => new Date(Date.now() - n * 864e5).toISOString();

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ q?: string; nayta?: string }> }) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const since = daysAgo(30);
  const [{ data: products }, { data: subs }, { data: orders }] = await Promise.all([
    supabase.from("products").select("*, variants(*)").order("sort_order").order("name"),
    supabase.from("restock_subscriptions").select("variant_id").is("notified_at", null),
    supabase.from("orders").select("total_cents, status, created_at").in("status", ["paid", "shipped"]).gte("created_at", since),
  ]);
  const { count: toShip } = await supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "paid");

  const waiting = new Map<string, number>();
  (subs ?? []).forEach((s) => waiting.set(s.variant_id, (waiting.get(s.variant_id) ?? 0) + 1));

  let list = (products ?? []) as Product[];
  list.forEach((p) => p.variants.sort((a, b) => a.sort_order - b.sort_order));
  const q = sp.q?.toLowerCase().trim();
  if (q) list = list.filter((p) => `${p.name} ${p.brand} ${p.model}`.toLowerCase().includes(q));
  if (sp.nayta === "loppu") list = list.filter((p) => p.variants.some((v) => v.stock === 0));

  const outCount = (products as Product[] ?? []).flatMap((p) => p.variants).filter((v) => v.stock === 0).length;
  const revenue = (orders ?? []).reduce((s, o) => s + o.total_cents, 0);

  return (
    <div className="space-y-8">
      {(!emailConfigured() || isPaytrailTestMode) && (
        <div className="space-y-2 rounded-2xl border-[1.5px] border-ink bg-white p-4 text-sm">
          {isPaytrailTestMode && <p className="flex gap-2"><AlertTriangle className="size-4 shrink-0" /><span><strong>Paytrail on testitilassa.</strong> Aseta PAYTRAIL_ACCOUNT_ID ja PAYTRAIL_SECRET Vercelin ympäristömuuttujiin, kun sopimus on valmis.</span></p>}
          {!emailConfigured() && <p className="flex gap-2"><AlertTriangle className="size-4 shrink-0" /><span><strong>Sähköpostit eivät lähde.</strong> Aseta RESEND_API_KEY ja EMAIL_FROM. Saatavuusilmoitukset jäävät jonoon ja lähtevät, kun avain on asetettu.</span></p>}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Myynti 30 pv", euro(revenue)],
          ["Tilauksia 30 pv", String(orders?.length ?? 0)],
          ["Lähetettävänä", String(toShip ?? 0), "/admin/tilaukset?tila=paid"],
          ["Loppuneita pakkauksia", String(outCount), "/admin?nayta=loppu"],
        ].map(([k, v, href]) => {
          const inner = <><p className="text-xs text-muted">{k}</p><p className="mt-1 text-2xl font-semibold tabular-nums">{v}</p></>;
          return href ? <Link key={k} href={href} className="rounded-2xl bg-white p-5 transition hover:ring-1 hover:ring-ink">{inner}</Link> : <div key={k} className="rounded-2xl bg-white p-5">{inner}</div>;
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-semibold tracking-tight">Tuotteet</h1>
        <form className="flex gap-2">
          <input name="q" defaultValue={sp.q} placeholder="Hae tuotetta…" className="h-10 w-48 rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-ink sm:w-64" />
        </form>
        <Link href="/admin/tuotteet/uusi" className="flex h-10 items-center gap-1.5 rounded-xl bg-ink px-4 text-sm font-semibold text-white"><Plus className="size-4" /> Uusi tuote</Link>
      </div>

      <div className="space-y-3">
        {list.map((p) => (
          <div key={p.id} className="rounded-2xl bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-3">
              <GradeBadge grade={p.grade} />
              <Link href={`/admin/tuotteet/${p.id}`} className="font-semibold hover:underline">{p.name}</Link>
              {!p.is_published && <span className="rounded-full bg-soft px-2 py-0.5 text-xs font-medium text-muted">Piilotettu</span>}
              {p.featured && <span className="rounded-full border border-line px-2 py-0.5 text-xs">Suosittu</span>}
              <div className="ml-auto flex items-center gap-1 text-sm">
                <Link href={`/admin/tuotteet/${p.id}`} className="rounded-lg px-2.5 py-1.5 font-medium hover:bg-soft">Muokkaa</Link>
                <Link href={`/admin/tuotteet/uusi?pohja=${p.id}`} className="grid size-8 place-items-center rounded-lg hover:bg-soft" title="Kopioi uuden tuotteen pohjaksi"><Copy className="size-4" /></Link>
                <Link href={`/pallot/${p.slug}`} target="_blank" className="grid size-8 place-items-center rounded-lg hover:bg-soft" title="Avaa kaupassa"><ExternalLink className="size-4" /></Link>
              </div>
            </div>
            <div className="mt-3 divide-y divide-line border-t border-line">
              {p.variants.map((v) => (
                <div key={v.id} className="grid grid-cols-[1fr_auto] items-center gap-3 py-2.5 sm:grid-cols-[1fr_120px_auto]">
                  <div>
                    <span className="font-medium">{v.label}</span>
                    <span className="ml-2 text-xs text-muted">{v.sku}</span>
                  </div>
                  <span className="hidden text-sm tabular-nums sm:block">{euro(v.price_cents)}</span>
                  <StockEditor variantId={v.id} initial={v.stock} waiting={waiting.get(v.id) ?? 0} />
                </div>
              ))}
            </div>
          </div>
        ))}
        {list.length === 0 && <p className="py-12 text-center text-muted">Ei tuotteita.</p>}
      </div>
    </div>
  );
}
