import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "node:crypto";
import { serverClient } from "@/lib/supabase/server";
import { createPayment } from "@/lib/paytrail";
import { shippingCost, SHIPPING_METHODS } from "@/lib/shipping";
import { SITE_URL, VAT_PERCENT } from "@/lib/env";
import { sendRestockNotifications } from "@/lib/restock";
import type { Order, OrderItem } from "@/lib/types";

const Body = z.object({
  customer: z.object({
    email: z.email().max(200),
    phone: z.string().trim().max(30).optional().default(""),
    first_name: z.string().trim().min(1).max(80),
    last_name: z.string().trim().min(1).max(80),
    address: z.string().trim().min(3).max(200),
    postal_code: z.string().trim().regex(/^\d{5}$/, "Postinumero on 5 numeroa"),
    city: z.string().trim().min(2).max(80),
  }),
  shipping: z.enum(SHIPPING_METHODS.map((s) => s.id) as [string, ...string[]]),
  items: z.array(z.object({ variant_id: z.uuid(), quantity: z.number().int().min(1).max(50) })).min(1).max(30),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Tarkista lomakkeen tiedot.", issues: parsed.error.issues }, { status: 400 });
  }
  const { customer, shipping, items } = parsed.data;
  const db = serverClient();

  // Vapauta vanhentuneet varaukset ennen uutta tilausta
  const { data: released } = await db.rpc("release_stale_orders");
  if (released?.length) void sendRestockNotifications(released as string[]);

  // Yhdistä saman variantin rivit
  const merged = Object.values(
    items.reduce<Record<string, { variant_id: string; quantity: number }>>((acc, i) => {
      acc[i.variant_id] = { variant_id: i.variant_id, quantity: (acc[i.variant_id]?.quantity ?? 0) + i.quantity };
      return acc;
    }, {}),
  );

  const { data: variants } = await db.from("variants").select("id, price_cents").in("id", merged.map((i) => i.variant_id));
  const subtotal = merged.reduce((s, i) => s + (variants?.find((v) => v.id === i.variant_id)?.price_cents ?? 0) * i.quantity, 0);
  const ship = shippingCost(shipping, subtotal);
  if (ship === null) return NextResponse.json({ error: "Tuntematon toimitustapa" }, { status: 400 });

  const stamp = crypto.randomUUID();
  const { data: order, error } = await db
    .rpc("create_order", { p_customer: customer, p_items: merged, p_shipping_method: shipping, p_shipping_cents: ship, p_stamp: stamp })
    .single<Order>();

  if (error || !order) {
    const m = error?.message.match(/out_of_stock:([0-9a-f-]+)/);
    if (m) return NextResponse.json({ error: "Osa tuotteista ehti loppua varastosta.", outOfStock: m[1] }, { status: 409 });
    console.error("[checkout]", error);
    return NextResponse.json({ error: "Tilauksen luonti epäonnistui. Yritä uudelleen." }, { status: 500 });
  }

  const { data: orderItems } = await db.from("order_items").select("*").eq("order_id", order.id);
  const ptItems = ((orderItems ?? []) as OrderItem[]).map((i) => ({
    unitPrice: i.unit_price_cents,
    units: i.quantity,
    vatPercentage: VAT_PERCENT,
    productCode: (i.variant_id ?? i.id).slice(0, 100),
    description: `${i.name} (${i.variant_label})`.slice(0, 1000),
  }));
  if (order.shipping_cents > 0) {
    ptItems.push({
      unitPrice: order.shipping_cents,
      units: 1,
      vatPercentage: VAT_PERCENT,
      productCode: `toimitus-${shipping}`,
      description: SHIPPING_METHODS.find((s) => s.id === shipping)!.label,
    });
  }

  try {
    const payment = await createPayment({
      stamp,
      reference: String(order.order_number),
      amount: order.total_cents,
      currency: "EUR",
      language: "FI",
      items: ptItems,
      customer: { email: customer.email, firstName: customer.first_name, lastName: customer.last_name, phone: customer.phone || undefined },
      deliveryAddress: { streetAddress: customer.address, postalCode: customer.postal_code, city: customer.city, country: "FI" },
      invoicingAddress: { streetAddress: customer.address, postalCode: customer.postal_code, city: customer.city, country: "FI" },
      redirectUrls: { success: `${SITE_URL}/kassa/kiitos`, cancel: `${SITE_URL}/kassa/peruttu` },
      callbackUrls: { success: `${SITE_URL}/api/paytrail/callback`, cancel: `${SITE_URL}/api/paytrail/callback` },
    });

    return NextResponse.json({
      orderNumber: order.order_number,
      token: stamp,
      total: order.total_cents,
      href: payment.href,
      terms: payment.terms,
      groups: payment.groups,
      providers: payment.providers,
      applePay: payment.customProviders?.applepay?.parameters ?? null,
    });
  } catch (e) {
    console.error("[paytrail]", e);
    await db.rpc("release_order", { p_order_id: order.id });
    return NextResponse.json({ error: "Maksupalveluun ei saatu yhteyttä. Yritä hetken kuluttua uudelleen." }, { status: 502 });
  }
}
