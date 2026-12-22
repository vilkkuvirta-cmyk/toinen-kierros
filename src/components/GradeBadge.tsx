import { GRADES } from "@/lib/grades";
import type { Grade } from "@/lib/types";

export function GradeBadge({ grade, size = "sm" }: { grade: Grade; size?: "sm" | "md" }) {
  const g = GRADES[grade];
  return (
    <span title={g.label} className={`inline-flex shrink-0 items-center gap-1.5 rounded-full font-semibold tabular-nums ring-1 ring-inset ${g.tone} ${size === "md" ? "px-3 py-1 text-sm" : "px-2.5 py-0.5 text-xs"}`}>
      {g.short}
      {size === "md" && <span className="font-medium opacity-70">{g.label}</span>}
    </span>
  );
}
