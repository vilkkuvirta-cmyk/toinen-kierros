"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin, authClient } from "@/lib/supabase/auth";
import { sendRestockNotifications } from "@/lib/restock";
import { sendEmail, shippedEmail } from "@/lib/email";
import { slugify } from "@/lib/format";
import { SUPABASE_URL } from "@/lib/env";
import { readyText } from "@/data/descriptions";
import { missingText } from "@/lib/texts";
import type { Order, Product } from "@/lib/types";

function refresh() {
  revalidatePath("/", "layout");
}

const ChangesSchema = z.array(z.object({
  id: z.uuid(),
  price_cents: z.number().int().min(0).max(10_000_00).optional(),
  stock: z.number().int().min(0).max(100_000).optional(),
  /** Saldo, joka oli näkyvissä muokattaessa. Estää samaan aikaan tulleen tilauksen ylikirjoittamisen. */
  expected_stock: z.number().int().optional(),
})).max(500);
export type VariantChange = z.input<typeof ChangesSchema>[number];

/** Hinnat ja saldot tuotelistalta, useita kerralla. */
export async function saveVariants(input: VariantChange[]) {
  const { supabase } = await requireAdmin();
  const parsed = ChangesSchema.safeParse(input);
  if (!parsed.success) return { saved: [], errors: input.map((c) => ({ id: c.id, message: "Tarkista luvut" })), notified: 0 };

  const saved: string[] = [];
  const errors: { id: string; message: string }[] = [];
  for (const { id, price_cents, stock, expected_stock } of parsed.data) {
    let q = supabase.from("variants").update({ ...(price_cents !== undefined && { price_cents }), ...(stock !== undefined && { stock }) }).eq("id", id);
    if (stock !== undefined && expected_stock !== undefined) q = q.eq("stock", expected_stock);
    const { data, error } = await q.select("id");
    if (error) errors.push({ id, message: error.message });
    else if (!data.length) errors.push({ id, message: "Saldo muuttui juuri (esim. uusi tilaus). Tarkista ja tallenna uudelleen." });
    else saved.push(id);
  }
  const notified = saved.length ? (await sendRestockNotifications(saved)).sent : 0;
  refresh();
  return { saved, errors, notified };
}

/** Samat kuvat kaikille annetuille tuotteille (mallin eri laatuluokat). */
export async function saveImages(productIds: string[], images: string[]): Promise<Result> {
  const { supabase } = await requireAdmin();
  const own = `${SUPABASE_URL}/storage/v1/object/public/product-images/`;
  const ids = z.array(z.uuid()).min(1).max(20).safeParse(productIds);
  if (!ids.success || images.length > 20 || !images.every((u) => u.startsWith(own))) return { ok: false, error: "Tarkista kuvat (enintään 20)" };
  const { data, error } = await supabase.from("products").update({ images }).in("id", ids.data).select("id");
  if (!error && !data.length) return { ok: false, error: "Tuotetta ei löytynyt" };
  return done(error);
}

export async function saveTexts(id: string, short: string, long: string): Promise<Result> {
  const { supabase } = await requireAdmin();
  const parsed = z.object({ id: z.uuid(), short_description: z.string().trim().max(500), description: z.string().trim().max(10_000) }).safeParse({ id, short_description: short, description: long });
  if (!parsed.success) return { ok: false, error: "Teksti on liian pitkä" };
  const { id: pid, ...texts } = parsed.data;
  const { data, error } = await supabase.from("products").update(texts).eq("id", pid).select("id");
  if (!error && !data.length) return { ok: false, error: "Tuotetta ei löytynyt" };
  return done(error);
}

/** Lisää valmiit tuotekuvaukset niihin tuotteisiin, joilta kuvaus puuttuu. Omia tekstejä ei korvata. */
export async function addReadyTexts(): Promise<{ added: number; error?: string }> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("products").select("*").eq("is_published", true);
  if (error) return { added: 0, error: error.message };
  const todo = (data as Product[]).filter(missingText);
  let added = 0;
  let failed = "";
  for (let i = 0; i < todo.length; i += 10) {
    const results = await Promise.all(todo.slice(i, i + 10).map((p) => {
      const t = readyText(p)!;
      return supabase.from("products").update({
        short_description: t.short,
        description: t.description ?? "",
        construction_pieces: p.construction_pieces ?? t.construction_pieces ?? null,
        cover_material: p.cover_material ?? t.cover_material ?? null,
        spin: p.spin ?? t.spin ?? null,
        launch: p.launch ?? t.launch ?? null,
        feel: p.feel ?? t.feel ?? null,
      }).eq("id", p.id).select("id");
    }));
    for (const x of results) {
      if (x.error) failed = x.error.message;
      else added += x.data.length;
    }
  }
  refresh();
  return { added, error: failed || undefined };
}

// ───────────── Kategoriat ─────────────
type Result = { ok: true } | { ok: false; error: string };
const done = (error: { message: string; code?: string } | null): Result => {
  refresh();
  return error ? { ok: false, error: error.code === "23505" ? "Samanniminen kategoria on jo olemassa" : error.message } : { ok: true };
};

export async function createCategory(name: string): Promise<Result> {
  const { supabase } = await requireAdmin();
  const n = name.trim();
  if (!slugify(n)) return { ok: false, error: "Anna kategorialle nimi" };
  const { data: last } = await supabase.from("categories").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
  return done((await supabase.from("categories").insert({ name: n, slug: slugify(n), sort_order: (last?.sort_order ?? 0) + 1 })).error);
}

export async function updateCategory(id: string, patch: { name?: string; is_visible?: boolean; sort_mode?: "auto" }): Promise<Result> {
  const { supabase } = await requireAdmin();
  const parsed = z.object({ name: z.string().trim().min(1).optional(), is_visible: z.boolean().optional(), sort_mode: z.literal("auto").optional() }).safeParse(patch);
  if (!parsed.success) return { ok: false, error: "Tarkista nimi" };
  return done((await supabase.from("categories").update(parsed.data).eq("id", id)).error);
}

export async function deleteCategory(id: string) {
  const { supabase } = await requireAdmin();
  await supabase.from("categories").delete().eq("id", id).eq("is_all", false);
  refresh();
  redirect("/admin/kategoriat");
}

export async function saveCategoriesOrder(ids: string[]): Promise<Result> {
  const { supabase } = await requireAdmin();
  return done((await supabase.rpc("set_categories_order", { p_categories: ids })).error);
}

export async function saveCategoryOrder(categoryId: string, productIds: string[]): Promise<Result> {
  const { supabase } = await requireAdmin();
  return done((await supabase.rpc("set_category_order", { p_category: categoryId, p_products: productIds })).error);
}

export async function addToCategory(categoryId: string, productId: string): Promise<Result> {
  const { supabase } = await requireAdmin();
  return done((await supabase.from("product_categories").upsert({ category_id: categoryId, product_id: productId }, { onConflict: "category_id,product_id", ignoreDuplicates: true })).error);
}

export async function removeFromCategory(categoryId: string, productId: string): Promise<Result> {
  const { supabase } = await requireAdmin();
  return done((await supabase.from("product_categories").delete().eq("category_id", categoryId).eq("product_id", productId)).error);
}

const VariantSchema = z.object({
  id: z.string().optional(),
  label: z.string().trim().min(1),
  pack_size: z.coerce.number().int().min(1),
  price_cents: z.coerce.number().int().min(0),
  compare_at_cents: z.coerce.number().int().min(0).nullable(),
  stock: z.coerce.number().int().min(0),
  /** Saldo lomaketta avattaessa. Jos sitä ei muutettu, saldoa ei kirjoiteta. */
  stock_was: z.number().int().optional(),
  sku: z.string().trim().nullable(),
});

const ProductSchema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().optional(),
  name: z.string().trim().min(2),
  brand: z.string().trim().min(1),
  model: z.string().trim().min(1),
  grade: z.enum(["mint", "good", "practice"]),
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
  categories: z.array(z.uuid()),
  variants: z.array(VariantSchema).min(1, "Lisää vähintään yksi pakkauskoko"),
});
export type ProductInput = z.input<typeof ProductSchema>;

export async function saveProduct(input: ProductInput) {
  const { supabase } = await requireAdmin();
  const parsed = ProductSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ") };
  const { variants, categories, id, ...p } = parsed.data;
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

  for (const [i, { stock, stock_was, ...v }] of variants.entries()) {
    const row = { ...v, ...(stock !== stock_was && { stock }), product_id: productId, sort_order: i };
    const { error } = v.id
      ? await supabase.from("variants").update(row).eq("id", v.id)
      : await supabase.from("variants").insert({ ...row, id: undefined });
    if (error) return { ok: false as const, error: error.message };
  }

  // Kategoriat. "Kaikki golfpallot" sisältää tuotteen aina, joten sen riveihin ei kosketa.
  const { data: links } = await supabase.from("product_categories").select("category_id, categories!inner(is_all)").eq("product_id", productId).eq("categories.is_all", false);
  const current = (links ?? []).map((l) => l.category_id as string);
  const removed = current.filter((c) => !categories.includes(c));
  const added = categories.filter((c) => !current.includes(c));
  if (removed.length) {
    const { error } = await supabase.from("product_categories").delete().eq("product_id", productId).in("category_id", removed);
    if (error) return { ok: false as const, error: error.message };
  }
  if (added.length) {
    const { error } = await supabase.from("product_categories").insert(added.map((category_id) => ({ category_id, product_id: productId })));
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
