import { stockState, STOCK_TEXT } from "@/lib/stock";

const TONE = {
  in: "glow-in bg-green-50 text-green-800 ring-green-500/50",
  low: "glow-low bg-yellow-50 text-yellow-800 ring-yellow-500/60",
  out: "glow-out bg-red-50 text-red-800 ring-red-500/50",
};
const DOT = { in: "bg-green-500", low: "bg-yellow-500", out: "bg-red-500" };

export function StockBadge({ stock }: { stock: number }) {
  const s = stockState(stock);
  return (
    <span className={`inline-flex shrink-0 animate-glow items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${TONE[s]}`}>
      <span className={`size-1.5 rounded-full ${DOT[s]}`} />
      {STOCK_TEXT[s]}
    </span>
  );
}
