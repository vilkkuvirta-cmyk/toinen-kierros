import { GRADES } from "@/lib/grades";
import type { Grade } from "@/lib/types";

/** Kaupassa "Laatu - 3A", hallinnan tiiviissä listoissa pelkkä luokka (plain). */
export function GradeBadge({ grade, size = "sm", plain = false }: { grade: Grade; size?: "sm" | "md"; plain?: boolean }) {
  const g = GRADES[grade];
  return (
    <span title={g.label} className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full font-semibold tabular-nums ring-1 ring-inset ${g.tone} ${size === "md" ? "px-3.5 py-1 text-sm" : "px-2.5 py-0.5 text-xs"}`}>
      {plain ? g.short : `Laatu - ${g.short}`}
    </span>
  );
}
