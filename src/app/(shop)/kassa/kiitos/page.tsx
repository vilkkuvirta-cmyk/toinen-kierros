import Link from "next/link";
import type { Metadata } from "next";
import { Check } from "lucide-react";
import { handlePaymentResult, getOrderWithItems } from "@/lib/orders";
import { euro } from "@/lib/format";
import { ClearCart } from "@/components/ClearCart";
import { emailConfigured } from "@/lib/email";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kiitos tilauksesta", robots: { index: false } };

export default async function Kiitos({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const res = await handlePaymentResult(new URLSearchParams(await searchParams));
  if (!res.ok || res.status === "cancelled") {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="font-display text-5xl">Maksua ei vahvistettu</h1>
        <p className="mt-4 text-muted">Emme saaneet vahvistusta maksusta. Jos rahat ovat lähteneet tililtäsi, tilaus vahvistetaan automaattisesti hetken kuluttua.</p>
        <Link href="/kassa" className="mt-8 inline-block rounded-full bg-ink px-7 py-3.5 font-semibold text-white">Takaisin kassalle</Link>
      </div>
    );
  }
  const order = await getOrderWithItems(res.order.id);
  if (!order) return null;
  const pending = res.status === "pending";

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <ClearCart />
      <div className="grid size-16 place-items-center rounded-full bg-ink text-white"><Check className="size-8" /></div>
      <h1 className="mt-6 font-display text-5xl leading-tight tracking-tight">{pending ? "Maksu käsittelyssä" : `Kiitos, ${order.first_name}!`}</h1>
      <p className="mt-4 text-lg text-muted">
        {pending
          ? "Maksusi on vielä vahvistumassa. Saat sähköpostin, kun tilaus on vahvistettu."
          : <>Tilaus <strong className="text-ink">#{order.order_number}</strong> on vastaanotettu.{emailConfigured() ? ` Vahvistus on lähetetty osoitteeseen ${order.email}.` : ""} Pallot lähtevät 1–2 arkipäivän kuluessa.</>}
      </p>
      <div className="mt-10 rounded-3xl bg-soft p-6">
        <ul className="divide-y divide-line">
          {order.order_items?.map((i) => (
            <li key={i.id} className="flex justify-between gap-4 py-3">
              <span>{i.name}<span className="block text-sm text-muted">{i.variant_label} × {i.quantity}</span></span>
              <span className="tabular-nums">{euro(i.unit_price_cents * i.quantity)}</span>
            </li>
          ))}
          <li className="flex justify-between py-3 text-sm"><span className="text-muted">Toimitus</span><span>{order.shipping_cents ? euro(order.shipping_cents) : "Ilmainen"}</span></li>
          <li className="flex justify-between py-3 text-lg font-semibold"><span>Yhteensä</span><span className="tabular-nums">{euro(order.total_cents)}</span></li>
        </ul>
        <p className="mt-4 text-sm text-muted">Toimitusosoite: {order.first_name} {order.last_name}, {order.address}, {order.postal_code} {order.city}</p>
      </div>
      <Link href="/pallot" className="mt-8 inline-block rounded-full border-[1.5px] border-ink px-7 py-3.5 font-semibold">Jatka ostoksia</Link>
    </div>
  );
}
