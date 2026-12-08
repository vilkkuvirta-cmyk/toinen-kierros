const eur = new Intl.NumberFormat("fi-FI", { style: "currency", currency: "EUR" });
export const euro = (cents: number) => eur.format(cents / 100);
export const perBall = (priceCents: number, pack: number) => Math.round(priceCents / pack);
export const savingsPct = (perBallCents: number, newCents: number | null) =>
  newCents && newCents > perBallCents ? Math.round((1 - perBallCents / newCents) * 100) : 0;
export const dateFi = (iso: string) =>
  new Date(iso).toLocaleString("fi-FI", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Helsinki" });
export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
