import { stockState, STOCK_TEXT } from "@/lib/stock";

const TONE = { in: "glow-in bg-green-500", low: "glow-low bg-yellow-400", out: "glow-out bg-red-500" };

/** Varastotilan pallo: vihreä = varastossa, keltainen = vähän jäljellä, punainen = loppu. */
export function StockDot({ stock }: { stock: number }) {
  const s = stockState(stock);
  return <span role="img" aria-label={STOCK_TEXT[s]} title={STOCK_TEXT[s]} className={`inline-block size-3 shrink-0 animate-glow rounded-full ${TONE[s]}`} />;
}

const LABEL = { in: "text-green-800", low: "text-yellow-800", out: "text-red-700" };

/** Varastotilan pallo ja teksti pakkauskoon vieressä. */
export function StockLabel({ stock }: { stock: number }) {
  const s = stockState(stock);
  return (
    <span className="flex items-center gap-1.5 whitespace-nowrap">
      <span className={`size-2.5 shrink-0 animate-glow rounded-full ${TONE[s]}`} />
      <span className={`text-[11px] font-medium leading-tight sm:text-xs ${LABEL[s]}`}>
        {s === "in" ? "Varastossa" : s === "low" ? `Vain ${stock} jäljellä` : "Ei tällä hetkellä varastossa"}
      </span>
    </span>
  );
}
