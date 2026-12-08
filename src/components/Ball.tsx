import type { Grade } from "@/lib/types";

const TINT: Record<Grade, { base: string; shade: string; wear: number }> = {
  mint: { base: "#ffffff", shade: "#d4d4d4", wear: 0 },
  near_mint: { base: "#fdfdfd", shade: "#d0d0d0", wear: 0.08 },
  good: { base: "#f7f7f7", shade: "#c8c8c8", wear: 0.18 },
  practice: { base: "#efefef", shade: "#bdbdbd", wear: 0.32 },
};

/** Golfpallo-kuvitus (SVG). Käytetään, kun tuotteella ei ole valokuvia. */
export function Ball({ grade = "mint", size = 160, id, className = "" }: { grade?: Grade; size?: number; id: string; className?: string }) {
  const t = TINT[grade];
  const uid = id.replace(/[^a-z0-9]/gi, "").slice(0, 12);
  const dimples: [number, number, number][] = [];
  // Heksagonaalinen kuoppaverkko, pienenee reunoja kohti (pallomainen vaikutelma)
  for (let row = -7; row <= 7; row++) {
    for (let col = -8; col <= 8; col++) {
      const x = col * 12 + (row % 2 ? 6 : 0);
      const y = row * 10.4;
      const d = Math.hypot(x, y);
      if (d > 86) continue;
      const k = Math.cos((d / 92) * (Math.PI / 2));
      dimples.push([100 + x * (0.55 + 0.45 * k), 100 + y * (0.55 + 0.45 * k), 4.6 * (0.45 + 0.55 * k)]);
    }
  }
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`b${uid}`} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor={t.base} />
          <stop offset="62%" stopColor={t.base} />
          <stop offset="100%" stopColor={t.shade} />
        </radialGradient>
        <radialGradient id={`d${uid}`} cx="60%" cy="65%" r="70%">
          <stop offset="0%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.16" />
        </radialGradient>
        <radialGradient id={`s${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`c${uid}`}><circle cx="100" cy="100" r="88" /></clipPath>
      </defs>
      <ellipse cx="104" cy="190" rx="70" ry="9" fill={`url(#s${uid})`} />
      <circle cx="100" cy="100" r="88" fill={`url(#b${uid})`} />
      <g clipPath={`url(#c${uid})`}>
        {dimples.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={`url(#d${uid})`} />
        ))}
        {t.wear > 0 && (
          <>
            <path d="M58 128 q18 -6 34 4" stroke="#4a4a4a" strokeOpacity={t.wear} strokeWidth="1.4" fill="none" />
            <path d="M120 62 q10 8 22 6" stroke="#4a4a4a" strokeOpacity={t.wear * 0.8} strokeWidth="1.1" fill="none" />
            <circle cx="132" cy="138" r="10" fill="#4a4a4a" opacity={t.wear * 0.25} />
          </>
        )}
        <circle cx="100" cy="100" r="88" fill="none" stroke="#000" strokeOpacity="0.06" strokeWidth="2" />
      </g>
      <ellipse cx="72" cy="62" rx="26" ry="16" fill="#fff" opacity="0.7" transform="rotate(-28 72 62)" />
    </svg>
  );
}

export function BallCluster({ grade, id, className = "" }: { grade: Grade; id: string; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <Ball grade={grade} id={`${id}a`} size={120} className="absolute left-[8%] top-[30%] w-[46%] h-auto -rotate-12" />
      <Ball grade={grade} id={`${id}b`} size={120} className="absolute right-[6%] top-[26%] w-[44%] h-auto rotate-6" />
      <Ball grade={grade} id={`${id}c`} size={160} className="absolute left-1/2 top-[12%] w-[56%] h-auto -translate-x-1/2" />
    </div>
  );
}
