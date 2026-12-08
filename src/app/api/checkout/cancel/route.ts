import { NextResponse } from "next/server";
import { z } from "zod";
import { serverClient } from "@/lib/supabase/server";
import { sendRestockNotifications } from "@/lib/restock";

export async function POST(req: Request) {
  const parsed = z.object({ token: z.uuid() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });
  const db = serverClient();
  const { data: order } = await db.from("orders").select("id, status").eq("stamp", parsed.data.token).maybeSingle();
  if (order?.status === "pending") {
    const { data } = await db.rpc("release_order", { p_order_id: order.id });
    if (data?.length) await sendRestockNotifications(data as string[]);
  }
  return NextResponse.json({ ok: true });
}
