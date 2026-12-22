import { stockState, STOCK_TEXT } from "@/lib/stock";

const TONE = { in: "glow-in bg-green-500", low: "glow-low bg-yellow-400", out: "glow-out bg-red-500" };

/** Varastotilan pallo: vihreä = varastossa, keltainen = vähän jäljellä, punainen = loppu. */
export function StockDot({ stock }: { stock: number }) {
  const s = stockState(stock);
  return <span role="img" aria-label={STOCK_TEXT[s]} title={STOCK_TEXT[s]} className={`inline-block size-3 shrink-0 animate-glow rounded-full ${TONE[s]}`} />;
}
