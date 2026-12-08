import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { requireAdmin } from "@/lib/supabase/auth";
import { dateFi, euro } from "@/lib/format";
import { SHIPPING_METHODS } from "@/lib/shipping";
import { ShipForm } from "@/components/admin/ShipForm";
import type { Order } from "@/lib/types";

const STATUS: Record<Order["status"], string> = { pending: "Odottaa maksua", paid: "Maksettu – lähetä", shipped: "Lähetetty", cancelled: "Peruttu", refunded: "Hyvitetty" };
const TABS = [["paid", "Lähetettävät"], ["shipped", "Lähetetyt"], ["pending", "Odottaa maksua"], ["cancelled", "Perutut"], ["kaikki", "Kaikki"]] as const;

export default async function Orders({ searchParams }: { searchParams: Promise<{ tila?: string }> }) {
  const { supabase } = await requireAdmin();
  const tila = (await searchParams).tila ?? "paid";
  let q = supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }).limit(200);
  if (tila !== "kaikki") q = q.eq("status", tila);
  const { data } = await q;
  const orders = (data ?? []) as Order[];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Tilaukset</h1>
      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {TABS.map(([k, l]) => (
          <Link key={k} href={`/admin/tilaukset?tila=${k}`} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${tila === k ? "bg-ink text-white" : "bg-white"}`}>{l}</Link>
        ))}
      </div>
      <div className="space-y-3">
        {orders.map((o) => (
          <details key={o.id} className="group rounded-2xl bg-white" open={o.status === "paid"}>
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 p-4 sm:p-5">
              <span className="font-semibold tabular-nums">#{o.order_number}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${o.status === "paid" ? "bg-ink text-white" : "bg-soft"}`}>{STATUS[o.status]}</span>
              {o.needs_attention && <span className="flex items-center gap-1 text-xs font-semibold"><AlertTriangle className="size-3.5" /> Tarkista</span>}
              <span className="text-sm">{o.first_name} {o.last_name}</span>
              <span className="text-sm text-muted">{dateFi(o.created_at)}</span>
              <span className="ml-auto font-semibold tabular-nums">{euro(o.total_cents)}</span>
            </summary>
            <div className="grid gap-6 border-t border-line p-4 sm:p-5 md:grid-cols-2">
              <div>
                <ul className="divide-y divide-line text-sm">
                  {o.order_items?.map((i) => (
                    <li key={i.id} className="flex justify-between gap-3 py-2">
                      <span><strong>{i.quantity} ×</strong> {i.name} · {i.variant_label}</span>
                      <span className="tabular-nums">{euro(i.unit_price_cents * i.quantity)}</span>
                    </li>
                  ))}
                  <li className="flex justify-between py-2 text-muted"><span>{SHIPPING_METHODS.find((s) => s.id === o.shipping_method)?.label ?? o.shipping_method}</span><span>{euro(o.shipping_cents)}</span></li>
                </ul>
              </div>
              <div className="space-y-1 text-sm">
                <p className="font-medium">{o.first_name} {o.last_name}</p>
                <p>{o.address}, {o.postal_code} {o.city}</p>
                <p><a href={`mailto:${o.email}`} className="underline">{o.email}</a>{o.phone && <> · <a href={`tel:${o.phone}`} className="underline">{o.phone}</a></>}</p>
                {o.payment_provider && <p className="text-muted">Maksutapa: {o.payment_provider} · {o.paytrail_transaction_id}</p>}
                {o.tracking_code && <p>Seuranta: <strong>{o.tracking_code}</strong></p>}
                {o.admin_note && <p className="font-medium">Huom: {o.admin_note}</p>}
                {o.needs_attention && <p className="font-medium">Maksu saapui vanhentuneeseen varaukseen – tarkista, riittääkö varasto.</p>}
                {o.status === "paid" && <div className="pt-3"><ShipForm orderId={o.id} /></div>}
              </div>
            </div>
          </details>
        ))}
        {orders.length === 0 && <p className="rounded-2xl bg-white py-16 text-center text-muted">Ei tilauksia tässä näkymässä.</p>}
      </div>
    </div>
  );
}
