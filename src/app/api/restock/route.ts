import { NextResponse } from "next/server";
import { z } from "zod";
import { serverClient } from "@/lib/supabase/server";

// variant_id puuttuu = ilmoitus mistä tahansa pakkauskoosta
const Body = z.object({ email: z.email().max(200), product_id: z.uuid(), variant_id: z.uuid().nullish() });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Tarkista sähköpostiosoite." }, { status: 400 });
  const { email, product_id, variant_id } = parsed.data;
  const db = serverClient();
  const { data: p } = await db.from("products").select("id, variants(id)").eq("id", product_id).eq("is_published", true).maybeSingle();
  if (!p || (variant_id && !p.variants.some((v) => v.id === variant_id))) {
    return NextResponse.json({ error: "Tuotetta ei löytynyt." }, { status: 404 });
  }

  const { error } = await db.from("restock_subscriptions").insert({ email: email.toLowerCase(), variant_id: variant_id ?? null, product_id });
  if (error && error.code !== "23505") {
    console.error("[restock]", error);
    return NextResponse.json({ error: "Tilaus epäonnistui. Yritä uudelleen." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
