import "server-only";
import { serverClient } from "./supabase/server";
import { verifyParams } from "./paytrail";
import { orderConfirmationEmail, sendEmail } from "./email";
import { sendRestockNotifications } from "./restock";
import type { Order, OrderItem } from "./types";

/** Käsittelee Paytrailin redirect- tai callback-kutsun. Turvallinen kutsua useasti. */
export async function handlePaymentResult(params: URLSearchParams) {
  const result = verifyParams(params);
  if (!result) return { ok: false as const, reason: "signature" };
  const db = serverClient();

  const { data: before } = await db.from("orders").select("*").eq("stamp", result.stamp).maybeSingle<Order>();
  if (!before) return { ok: false as const, reason: "not_found" };

  if (result.status === "ok") {
    if (result.amount !== before.total_cents) {
      await db.from("orders").update({ needs_attention: true, admin_note: `Maksettu summa ${result.amount} ≠ ${before.total_cents}` }).eq("id", before.id);
    }
    const { data: order, error } = await db
      .rpc("mark_order_paid", { p_stamp: result.stamp, p_transaction_id: result.transactionId, p_provider: result.provider })
      .single<Order>();
    if (error || !order) return { ok: false as const, reason: "db" };

    // Vahvistus vain ensimmäisellä kerralla
    if (before.status === "pending" || before.status === "cancelled") {
      const { data: items } = await db.from("order_items").select("*").eq("order_id", order.id);
      await sendEmail(order.email, `Tilausvahvistus #${order.order_number}`, orderConfirmationEmail(order, (items ?? []) as OrderItem[]));
      const admin = process.env.ADMIN_NOTIFY_EMAIL;
      if (admin) await sendEmail(admin, `Uusi tilaus #${order.order_number}`, orderConfirmationEmail(order, (items ?? []) as OrderItem[]));
    }
    return { ok: true as const, status: "paid" as const, order };
  }

  if (result.status === "fail") {
    const { data: released } = await db.rpc("release_order", { p_order_id: before.id });
    if (released?.length) await sendRestockNotifications(released as string[]);
    return { ok: true as const, status: "cancelled" as const, order: before };
  }

  return { ok: true as const, status: "pending" as const, order: before };
}

export async function getOrderWithItems(id: string) {
  const { data } = await serverClient().from("orders").select("*, order_items(*)").eq("id", id).maybeSingle<Order>();
  return data;
}
