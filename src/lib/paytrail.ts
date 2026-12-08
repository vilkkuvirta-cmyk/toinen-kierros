import "server-only";
import crypto from "node:crypto";

// Testitunnukset ovat Paytrailin julkiset testitunnukset. Tuotannossa asetetaan ympäristömuuttujat.
const ACCOUNT = process.env.PAYTRAIL_ACCOUNT_ID || "375917";
const SECRET = process.env.PAYTRAIL_SECRET || "SAIPPUAKAUPPIAS";
const API = "https://services.paytrail.com";

export const isPaytrailTestMode = ACCOUNT === "375917";

function hmac(params: Record<string, string>, body = "") {
  const payload = Object.keys(params)
    .filter((k) => k.startsWith("checkout-"))
    .sort()
    .map((k) => `${k}:${params[k]}`)
    .concat(body)
    .join("\n");
  return crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
}

export interface PaytrailItem {
  unitPrice: number;
  units: number;
  vatPercentage: number;
  productCode: string;
  description: string;
}

export interface PaytrailProvider {
  url: string;
  icon: string;
  svg: string;
  name: string;
  group: "mobile" | "bank" | "creditcard" | "credit" | string;
  id: string;
  parameters: { name: string; value: string }[];
}

export interface PaytrailPaymentResponse {
  transactionId: string;
  href: string;
  reference: string;
  terms: string;
  groups: { id: string; name: string; icon: string; svg: string }[];
  providers: PaytrailProvider[];
  customProviders?: { applepay?: { parameters: { name: string; value: string }[] } };
}

export async function createPayment(body: Record<string, unknown>): Promise<PaytrailPaymentResponse> {
  const json = JSON.stringify(body);
  const headers: Record<string, string> = {
    "checkout-account": ACCOUNT,
    "checkout-algorithm": "sha256",
    "checkout-method": "POST",
    "checkout-nonce": crypto.randomUUID(),
    "checkout-timestamp": new Date().toISOString(),
  };
  const res = await fetch(`${API}/payments`, {
    method: "POST",
    headers: {
      ...headers,
      signature: hmac(headers, json),
      "content-type": "application/json; charset=utf-8",
      "platform-name": "toinenkierros",
    },
    body: json,
    cache: "no-store",
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Paytrail ${res.status}: ${text}`);

  const resHeaders: Record<string, string> = {};
  res.headers.forEach((v, k) => (resHeaders[k.toLowerCase()] = v));
  if (resHeaders.signature && resHeaders.signature !== hmac(resHeaders, text)) {
    throw new Error("Paytrail-vastauksen allekirjoitus ei täsmää");
  }
  return JSON.parse(text);
}

/** Tarkistaa redirect-/callback-parametrien allekirjoituksen. */
export function verifyParams(params: URLSearchParams | Record<string, string>) {
  const obj: Record<string, string> =
    params instanceof URLSearchParams ? Object.fromEntries(params.entries()) : params;
  const sig = obj.signature;
  if (!sig || obj["checkout-account"] !== ACCOUNT) return null;
  const expected = hmac(obj);
  const ok = expected.length === sig.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
  if (!ok) return null;
  return {
    stamp: obj["checkout-stamp"],
    status: obj["checkout-status"] as "ok" | "pending" | "delayed" | "fail",
    transactionId: obj["checkout-transaction-id"],
    provider: obj["checkout-provider"] || "",
    amount: Number(obj["checkout-amount"]),
  };
}
