"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";

/** Pudotusvalikko, jonka jokainen valinta on oma osoitteensa. */
export function FilterSelect({ label, value, active, options }: { label: string; value: string; active?: boolean; options: { id: string; href: string; name: string }[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <label className={`relative min-w-0 transition ${pending ? "opacity-50" : ""}`}>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => { const o = options.find((x) => x.id === e.target.value); if (o) start(() => router.push(o.href, { scroll: false })); }}
        className={`h-11 w-full cursor-pointer appearance-none truncate rounded-full border pl-4 pr-8 text-base font-medium outline-none focus-visible:ring-2 focus-visible:ring-ink/40 sm:text-sm ${active ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink"}`}
      >
        {options.map((o) => <option key={o.id} value={o.id} className="bg-white text-ink">{o.name}</option>)}
      </select>
      <ChevronDown className={`pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 ${active ? "text-white" : ""}`} />
    </label>
  );
}
