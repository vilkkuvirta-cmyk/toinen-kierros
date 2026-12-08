export const FREE_SHIPPING_CENTS = 5900;

export const SHIPPING_METHODS = [
  { id: "pakettiautomaatti", label: "Posti pakettiautomaatti", eta: "1–3 arkipäivää", cents: 490 },
  { id: "noutopiste", label: "Matkahuolto lähellä -noutopiste", eta: "1–3 arkipäivää", cents: 490 },
  { id: "kotiinkuljetus", label: "Kotiinkuljetus", eta: "2–4 arkipäivää", cents: 890 },
] as const;

export type ShippingId = (typeof SHIPPING_METHODS)[number]["id"];

export function shippingCost(id: string, subtotalCents: number) {
  const m = SHIPPING_METHODS.find((s) => s.id === id);
  if (!m) return null;
  if (subtotalCents >= FREE_SHIPPING_CENTS && id !== "kotiinkuljetus") return 0;
  return m.cents;
}
