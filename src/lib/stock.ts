/** Tästä määrästä alkaen saldo näytetään vihreänä. Alle rajan keltainen, nolla punainen. */
export const LOW_STOCK_LIMIT = 10;

export type StockState = "in" | "low" | "out";
export const stockState = (n: number): StockState => (n <= 0 ? "out" : n < LOW_STOCK_LIMIT ? "low" : "in");
export const STOCK_TEXT: Record<StockState, string> = { in: "Varastossa", low: "Vähän jäljellä", out: "Loppu" };
