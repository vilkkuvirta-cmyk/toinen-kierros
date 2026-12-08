import "server-only";
import { SHOP_NAME, SITE_URL } from "./env";
import { euro } from "./format";
import type { Order, OrderItem } from "./types";

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY);

export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn(`[email] RESEND_API_KEY puuttuu – ei lähetetty: ${subject} → ${to}`);
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || `${SHOP_NAME} <onboarding@resend.dev>`,
      to,
      subject,
      html,
      reply_to: process.env.EMAIL_REPLY_TO || undefined,
    }),
  });
  if (!res.ok) console.error("[email] virhe", res.status, await res.text());
  return res.ok;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(title: string, inner: string) {
  return `<!doctype html><html><body style="margin:0;background:#f5f5f4;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#0a0a0a">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:20px;overflow:hidden">
    <tr><td style="background:#0a0a0a;padding:24px 32px;color:#f5f5f4;font-size:20px;font-weight:700;letter-spacing:-0.02em">${SHOP_NAME.toUpperCase()}</td></tr>
    <tr><td style="padding:32px"><h1 style="margin:0 0 16px;font-size:24px;letter-spacing:-0.02em">${title}</h1>${inner}</td></tr>
    <tr><td style="padding:20px 32px;background:#fafafa;font-size:12px;color:#6b6b6b">${SHOP_NAME} · <a href="${SITE_URL}" style="color:#0a0a0a">${SITE_URL.replace(/^https?:\/\//, "")}</a></td></tr>
  </table></td></tr></table></body></html>`;
}

const button = (href: string, label: string) =>
  `<a href="${href}" style="display:inline-block;background:#0a0a0a;color:#fff;text-decoration:none;padding:14px 24px;border-radius:999px;font-weight:600">${label}</a>`;

export function restockEmail(productName: string, variantLabel: string, url: string, priceCents: number) {
  return layout(
    "Hyviä uutisia – pallot ovat taas saatavilla!",
    `<p style="font-size:16px;line-height:1.6">Pyysit ilmoitusta, kun <strong>${esc(productName)}</strong> (${esc(variantLabel)}) on jälleen varastossa. Nyt on!</p>
     <p style="font-size:16px;line-height:1.6">Hinta <strong>${euro(priceCents)}</strong>. Suosituimmat pallot menevät nopeasti, joten kannattaa toimia pian.</p>
     <p style="margin:28px 0">${button(url, "Katso tuote ja osta")}</p>
     <p style="font-size:13px;color:#6b6b6b">Saat tämän viestin vain kerran. Voit tilata uuden ilmoituksen tuotesivulta.</p>`,
  );
}

export function orderConfirmationEmail(order: Order, items: OrderItem[]) {
  const rows = items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${esc(i.name)}<br><span style="color:#6b6b6b;font-size:13px">${esc(i.variant_label)} × ${i.quantity}</span></td><td align="right" style="padding:8px 0;border-bottom:1px solid #eee">${euro(i.unit_price_cents * i.quantity)}</td></tr>`,
    )
    .join("");
  return layout(
    `Kiitos tilauksesta #${order.order_number}!`,
    `<p style="font-size:16px;line-height:1.6">Hei ${esc(order.first_name)}, maksusi on vastaanotettu. Pakkaamme pallot ja lähetämme ne 1–2 arkipäivän kuluessa.</p>
     <table width="100%" style="font-size:15px;margin:20px 0">${rows}
       <tr><td style="padding:8px 0">Toimitus</td><td align="right">${order.shipping_cents ? euro(order.shipping_cents) : "Ilmainen"}</td></tr>
       <tr><td style="padding:8px 0;font-weight:700">Yhteensä</td><td align="right" style="font-weight:700">${euro(order.total_cents)}</td></tr>
     </table>
     <p style="font-size:14px;line-height:1.6;color:#3a3a3a"><strong>Toimitusosoite</strong><br>${esc(order.first_name)} ${esc(order.last_name)}<br>${esc(order.address)}<br>${esc(order.postal_code)} ${esc(order.city)}</p>
     <p style="font-size:13px;color:#6b6b6b">Hinnat sisältävät ALV:n. Tämä viesti toimii kuittina.</p>`,
  );
}

export function shippedEmail(order: Order) {
  return layout(
    `Tilauksesi #${order.order_number} on matkalla`,
    `<p style="font-size:16px;line-height:1.6">Hei ${esc(order.first_name)}, pallot on lähetetty! ${
      order.tracking_code ? `Seurantatunnus: <strong>${esc(order.tracking_code)}</strong>` : ""
    }</p><p style="font-size:16px">Hyviä kierroksia! ⛳</p>`,
  );
}
