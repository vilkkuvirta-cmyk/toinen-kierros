import { GRADES } from "@/lib/grades";
import type { Grade } from "@/lib/types";

export function GradeBadge({ grade, size = "sm" }: { grade: Grade; size?: "sm" | "md" }) {
  const g = GRADES[grade];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full ring-1 ring-inset font-semibold ${g.tone} ${size === "md" ? "px-3 py-1 text-sm" : "px-2.5 py-0.5 text-xs"}`}>
      <span className="tabular-nums opacity-70">{g.short}</span>
      {g.label}
    </span>
  );
}
