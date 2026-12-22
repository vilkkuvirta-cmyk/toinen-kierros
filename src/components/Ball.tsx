/* eslint-disable @next/next/no-img-element -- staattinen SVG, jota kuvaoptimointi ei käsittele */
import type { Grade } from "@/lib/types";

type Tint = "valkoinen" | "keltainen" | "oranssi" | "pinkki";
const src = (tint: Tint, grade: Grade) => `/pallo/${tint}-${grade === "good" || grade === "practice" ? grade : "mint"}.svg`;

/** Golfpallo-kuvitus. Käytetään, kun tuotteella ei ole valokuvia. */
export function Ball({ grade = "mint", size = 160, tint = "valkoinen", className = "" }: { grade?: Grade; size?: number; tint?: Tint; className?: string }) {
  return <img src={src(tint, grade)} width={size} height={size} alt="" className={className} />;
}

export function BallCluster({ grade, color = "valkoinen", className = "" }: { grade: Grade; color?: string; className?: string }) {
  const [a, b, c]: Tint[] =
    color === "keltainen" ? ["keltainen", "keltainen", "keltainen"] : color === "värillinen" ? ["oranssi", "pinkki", "keltainen"] : ["valkoinen", "valkoinen", "valkoinen"];
  return (
    <div className={className || "relative"}>
      <Ball grade={grade} tint={a} size={120} className="absolute left-[10%] top-[36%] h-auto w-[38%] -rotate-12" />
      <Ball grade={grade} tint={b} size={120} className="absolute right-[10%] top-[34%] h-auto w-[36%] rotate-12" />
      <Ball grade={grade} tint={c} size={160} className="absolute left-1/2 top-[22%] h-auto w-[46%] -translate-x-1/2" />
    </div>
  );
}
