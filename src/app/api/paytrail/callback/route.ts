import { handlePaymentResult } from "@/lib/orders";

export async function GET(req: Request) {
  const res = await handlePaymentResult(new URL(req.url).searchParams);
  return new Response(res.ok ? "OK" : res.reason, { status: res.ok ? 200 : 400 });
}
