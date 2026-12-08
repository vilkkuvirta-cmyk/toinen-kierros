// Paytrailin Apple Pay -verkkotunnuksen vahvistustiedosto (ks. Paytrailin ohje).
export async function GET() {
  const res = await fetch("https://pay.paytrail.com/.well-known/apple-developer-merchantid-domain-association", {
    next: { revalidate: 86400 },
  });
  return new Response(await res.text(), {
    status: res.status,
    headers: { "content-type": "text/plain", "cache-control": "public, max-age=86400" },
  });
}
