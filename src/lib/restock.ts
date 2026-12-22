import "server-only";
import { serverClient } from "./supabase/server";
import { restockEmail, sendEmail } from "./email";
import { SITE_URL } from "./env";

/**
 * Lähettää saatavuusilmoitukset, kun pakkauksella on saldoa ja hinta ja tuote on julkaistu.
 * Tilaus ilman pakkauskokoa (variant_id null) täyttyy mistä tahansa koosta.
 * Jokainen tilaus merkitään lähetetyksi vasta onnistuneen lähetyksen jälkeen.
 */
export async function sendRestockNotifications(variantIds?: string[]) {
  const db = serverClient();
  let vq = db
    .from("variants")
    .select("id, product_id, label, price_cents, sort_order, products!inner(name, slug, is_published)")
    .gt("stock", 0)
    .gt("price_cents", 0)
    .eq("products.is_published", true)
    .order("sort_order");
  if (variantIds?.length) vq = vq.in("id", variantIds);
  const { data: vdata, error: verr } = await vq;
  if (verr) {
    console.error("[restock]", verr);
    return { sent: 0, pending: 0 };
  }
  type V = { id: string; product_id: string; label: string; price_cents: number; products: { name: string; slug: string } };
  const variants = (vdata ?? []) as unknown as V[];
  if (!variants.length) return { sent: 0, pending: 0 };

  type Sub = { id: string; email: string; variant_id: string | null; product_id: string };
  const products = [...new Set(variants.map((v) => v.product_id))];
  const { data, error } = await db
    .from("restock_subscriptions")
    .select("id, email, variant_id, product_id")
    .is("notified_at", null)
    .in("product_id", products)
    .order("created_at")
    .limit(1000);
  if (error) {
    console.error("[restock]", error);
    return { sent: 0, pending: 0 };
  }

  // Yksi viesti asiakasta ja tuotetta kohden, vaikka useampi koko palautuisi kerralla.
  const jobs = new Map<string, { email: string; variant: V; ids: string[] }>();
  for (const s of (data ?? []) as Sub[]) {
    const variant = variants.find((v) => (s.variant_id ? v.id === s.variant_id : v.product_id === s.product_id));
    if (!variant) continue;
    const key = `${s.product_id}|${s.email.toLowerCase()}`;
    const job = jobs.get(key);
    if (job) job.ids.push(s.id);
    else jobs.set(key, { email: s.email, variant, ids: [s.id] });
  }

  let sent = 0;
  for (const { email, variant: v, ids } of jobs.values()) {
    const ok = await sendEmail(
      email,
      `${v.products.name} on taas saatavilla`,
      restockEmail(v.products.name, v.label, `${SITE_URL}/pallot/${v.products.slug}?v=${v.id}`, v.price_cents),
    );
    if (ok) {
      await db.from("restock_subscriptions").update({ notified_at: new Date().toISOString() }).in("id", ids);
      sent++;
    }
  }
  return { sent, pending: jobs.size - sent };
}
