"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin, authClient } from "@/lib/supabase/auth";
import { sendRestockNotifications } from "@/lib/restock";
import { sendEmail, shippedEmail } from "@/lib/email";
import { slugify } from "@/lib/format";
import type { Order } from "@/lib/types";

function refresh() {
  revalidatePath("/", "layout");
}

export async function setStock(variantId: string, stock: number) {
  const { supabase } = await requireAdmin();
  const value = Math.max(0, Math.floor(Number(stock) || 0));
  const { error } = await supabase.from("variants").update({ stock: value }).eq("id", variantId);
  if (error) return { ok: false, error: error.message };
  let notified = 0;
  if (value > 0) notified = (await sendRestockNotifications([variantId])).sent;
  refresh();
  return { ok: true, stock: value, notified };
}

const VariantSchema = z.object({
  id: z.string().optional(),
  label: z.string().trim().min(1),
  pack_size: z.coerce.number().int().min(1),
  price_cents: z.coerce.number().int().min(0),
  compare_at_cents: z.coerce.number().int().min(0).nullable(),
  stock: z.coerce.number().int().min(0),
  sku: z.string().trim().nullable(),
});

const ProductSchema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().optional(),
  name: z.string().trim().min(2),
  brand: z.string().trim().min(1),
  model: z.string().trim().min(1),
  grade: z.enum(["mint", "near_mint", "good", "practice"]),
  short_description: z.string().trim(),
  description: z.string().trim(),
  condition_notes: z.string().trim(),
  cover_material: z.string().trim().nullable(),
  construction_pieces: z.coerce.number().int().nullable(),
  compression: z.coerce.number().int().nullable(),
  spin: z.enum(["matala", "keskitaso", "korkea"]).nullable(),
  launch: z.enum(["matala", "keskitaso", "korkea"]).nullable(),
  feel: z.enum(["pehmeä", "keskitaso", "kova"]).nullable(),
  color: z.string().trim().min(1),
  model_year: z.coerce.number().int().nullable(),
  dimples: z.coerce.number().int().nullable(),
  swing_speed: z.string().trim().nullable(),
  player_level: z.string().trim().nullable(),
  new_price_per_ball_cents: z.coerce.number().int().nullable(),
  features: z.array(z.string().trim().min(1)),
  images: z.array(z.url()),
  is_published: z.boolean(),
  featured: z.boolean(),
  sort_order: z.coerce.number().int(),
  variants: z.array(VariantSchema).min(1, "Lisää vähintään yksi pakkauskoko"),
});
export type ProductInput = z.input<typeof ProductSchema>;

export async function saveProduct(input: ProductInput) {
  const { supabase } = await requireAdmin();
  const parsed = ProductSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ") };
  const { variants, id, ...p } = parsed.data;
  const slug = slugify(p.slug || p.name);

  let productId = id;
  if (productId) {
    const { error } = await supabase.from("products").update({ ...p, slug }).eq("id", productId);
    if (error) return { ok: false as const, error: error.code === "23505" ? "Osoite (slug) on jo käytössä" : error.message };
  } else {
    const { data, error } = await supabase.from("products").insert({ ...p, slug }).select("id").single();
    if (error) return { ok: false as const, error: error.code === "23505" ? "Osoite (slug) on jo käytössä" : error.message };
    productId = data.id;
  }

  const { data: existing } = await supabase.from("variants").select("id").eq("product_id", productId);
  const keep = variants.filter((v) => v.id).map((v) => v.id!);
  const toDelete = (existing ?? []).map((v) => v.id).filter((x) => !keep.includes(x));
  if (toDelete.length) await supabase.from("variants").delete().in("id", toDelete);

  for (const [i, v] of variants.entries()) {
    const row = { ...v, product_id: productId, sort_order: i };
    const { error } = v.id
      ? await supabase.from("variants").update(row).eq("id", v.id)
      : await supabase.from("variants").insert({ ...row, id: undefined });
    if (error) return { ok: false as const, error: error.message };
  }

  const { data: all } = await supabase.from("variants").select("id, stock").eq("product_id", productId);
  const inStock = (all ?? []).filter((v) => v.stock > 0).map((v) => v.id);
  const notified = inStock.length ? (await sendRestockNotifications(inStock)).sent : 0;

  refresh();
  return { ok: true as const, id: productId, slug, notified };
}

export async function deleteProduct(id: string) {
  const { supabase } = await requireAdmin();
  await supabase.from("products").delete().eq("id", id);
  refresh();
  redirect("/admin");
}

export async function markShipped(orderId: string, tracking: string) {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("orders")
    .update({ status: "shipped", shipped_at: new Date().toISOString(), tracking_code: tracking.trim() || null })
    .eq("id", orderId)
    .eq("status", "paid")
    .select("*")
    .single<Order>();
  if (error || !data) return { ok: false, error: "Vain maksetun tilauksen voi merkitä lähetetyksi." };
  await sendEmail(data.email, `Tilauksesi #${data.order_number} on matkalla`, shippedEmail(data));
  refresh();
  return { ok: true };
}

export async function setOrderNote(orderId: string, note: string) {
  const { supabase } = await requireAdmin();
  await supabase.from("orders").update({ admin_note: note.trim() || null, needs_attention: false }).eq("id", orderId);
  refresh();
}

export async function retryNotifications() {
  await requireAdmin();
  const r = await sendRestockNotifications();
  refresh();
  return r;
}

export async function changePassword(password: string) {
  await requireAdmin();
  if (password.length < 10) return { ok: false, error: "Vähintään 10 merkkiä" };
  const { error } = await (await authClient()).auth.updateUser({ password });
  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function signOut() {
  await (await authClient()).auth.signOut();
  redirect("/admin/kirjaudu");
}
