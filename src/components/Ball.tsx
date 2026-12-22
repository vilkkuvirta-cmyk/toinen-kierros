/* eslint-disable @next/next/no-img-element -- staattinen SVG, jota kuvaoptimointi ei käsittele */
import type { Grade } from "@/lib/types";

type Tint = "valkoinen" | "keltainen" | "oranssi" | "pinkki";
const src = (tint: Tint, grade: Grade) => `/pallo/${tint}-${grade === "good" || grade === "practice" ? grade : "mint"}.svg`;

/** Golfpallo-kuvitus. Käytetään, kun tuotteella ei ole valokuvia. */
export function Ball({ grade = "mint", size = 160, tint = "valkoinen", className = "" }: { grade?: Grade; size?: number; tint?: Tint; className?: string }) {
  return <img src={src(tint, grade)} width={size} height={size} alt="" className={className} />;
}

/** Jakaa pitkän mallinimen kahdelle mahdollisimman tasaiselle riville. */
function lines(model: string): string[] {
  const words = model.replace(/[“”"]/g, "").split(" ");
  if (model.length <= 12 || words.length === 1) return [words.join(" ")];
  const options = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  return options.sort((a, b) => Math.max(a[0].length, a[1].length) - Math.max(b[0].length, b[1].length))[0];
}

/** Tuotekuva ilman valokuvaa: yksi pallo ja mallinimi omalla tyylillä. Mixeissä kolme palloa. */
export function ProductBall({ grade, model, color }: { grade: Grade; model: string; color: string }) {
  if (/mix|harjoitus/i.test(model)) {
    const [a, b, c]: Tint[] = color === "värillinen" ? ["oranssi", "pinkki", "keltainen"] : ["valkoinen", "valkoinen", "valkoinen"];
    return (
      <>
        <Ball grade={grade} tint={a} className="absolute left-[15%] top-[38%] h-auto w-[33%] -rotate-12" />
        <Ball grade={grade} tint={b} className="absolute right-[15%] top-[37%] h-auto w-[32%] rotate-12" />
        <Ball grade={grade} tint={c} className="absolute left-1/2 top-[27%] h-auto w-[40%] -translate-x-1/2" />
      </>
    );
  }
  const text = lines(model);
  const size = Math.min(24, 210 / Math.max(...text.map((t) => t.length)));
  return (
    <div className="absolute inset-[19%]">
      <Ball grade={grade} tint={color === "keltainen" ? "keltainen" : color === "värillinen" ? "oranssi" : "valkoinen"} className="size-full" />
      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden="true">
        {text.map((t, i) => (
          <text key={i} x="100" y={100 + (i - (text.length - 1) / 2) * size * 1.12} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight="700" letterSpacing="0.3" fill="#0a0a0a">{t}</text>
        ))}
      </svg>
    </div>
  );
}
