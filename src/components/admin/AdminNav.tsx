"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["/admin", "Tuotteet & varasto"],
  ["/admin/kuvat", "Kuvat"],
  ["/admin/kuvaukset", "Kuvaukset"],
  ["/admin/kategoriat", "Kategoriat"],
  ["/admin/tilaukset", "Tilaukset"],
  ["/admin/ilmoitukset", "Ilmoitukset"],
  ["/admin/asetukset", "Asetukset"],
] as const;

export function AdminNav() {
  const path = usePathname();
  return (
    <nav className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6">
      {LINKS.map(([href, label]) => {
        const active = href === "/admin" ? path === "/admin" || path.startsWith("/admin/tuotteet") : path.startsWith(href);
        return (
          <Link key={href} href={href} className={`shrink-0 border-b-2 px-3 py-3 text-sm font-medium ${active ? "border-ink" : "border-transparent text-muted hover:text-ink"}`}>{label}</Link>
        );
      })}
    </nav>
  );
}
