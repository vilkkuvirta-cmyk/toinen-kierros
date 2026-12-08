import "server-only";
import { serverClient } from "./supabase/server";
import { restockEmail, sendEmail } from "./email";
import { SITE_URL } from "./env";

/**
 * Lähettää saatavuusilmoitukset niille tilaajille, joiden variantilla on nyt saldoa.
 * Idempotentti: jokainen tilaus merkitään lähetetyksi vasta onnistuneen lähetyksen jälkeen.
 */
export async function sendRestockNotifications(variantIds?: string[]) {
  const db = serverClient();
  let q = db
    .from("restock_subscriptions")
    .select("id, email, variant_id, variants!inner(label, stock, price_cents), products!inner(name, slug)")
    .is("notified_at", null)
    .gt("variants.stock", 0)
    .limit(500);
  if (variantIds?.length) q = q.in("variant_id", variantIds);
  const { data, error } = await q;
  if (error) {
    console.error("[restock]", error);
    return { sent: 0, pending: 0 };
  }

  type Row = {
    id: string; email: string; variant_id: string;
    variants: { label: string; stock: number; price_cents: number };
    products: { name: string; slug: string };
  };
  let sent = 0;
  for (const row of (data ?? []) as unknown as Row[]) {
    const url = `${SITE_URL}/pallot/${row.products.slug}?v=${row.variant_id}`;
    const ok = await sendEmail(
      row.email,
      `${row.products.name} on taas saatavilla`,
      restockEmail(row.products.name, row.variants.label, url, row.variants.price_cents),
    );
    if (ok) {
      await db.from("restock_subscriptions").update({ notified_at: new Date().toISOString() }).eq("id", row.id);
      sent++;
    }
  }
  return { sent, pending: (data?.length ?? 0) - sent };
}
