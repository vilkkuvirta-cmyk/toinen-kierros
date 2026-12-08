import { NextResponse } from "next/server";
import { z } from "zod";
import { serverClient } from "@/lib/supabase/server";

const Body = z.object({ email: z.email().max(200), variant_id: z.uuid() });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Tarkista sähköpostiosoite." }, { status: 400 });
  const db = serverClient();
  const { data: v } = await db.from("variants").select("id, product_id, stock").eq("id", parsed.data.variant_id).maybeSingle();
  if (!v) return NextResponse.json({ error: "Tuotetta ei löytynyt." }, { status: 404 });

  const { error } = await db
    .from("restock_subscriptions")
    .insert({ email: parsed.data.email.toLowerCase(), variant_id: v.id, product_id: v.product_id });
  if (error && error.code !== "23505") {
    console.error("[restock]", error);
    return NextResponse.json({ error: "Tilaus epäonnistui. Yritä uudelleen." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
