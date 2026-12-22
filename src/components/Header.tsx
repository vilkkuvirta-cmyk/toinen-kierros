"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, ShoppingBag } from "lucide-react";
import { useCart } from "./cart";
import { CART_BUTTON_ID } from "./cartRain";

type Item = { href: string; name: string };

export function Header({ categories }: { categories: Item[] }) {
  const { count, setOpen, ready } = useCart();
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  return (
    <>
      <div className="bg-ink text-white text-center text-xs tracking-wide py-2 px-4">
        Ilmainen toimitus yli 59 €<span className="hidden sm:inline"> tilauksiin</span> · Lähtee 1–2 arkipäivässä
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Mullikaani – etusivu">
            <span className="relative grid size-7 place-items-center rounded-full border-[1.5px] border-ink">
              <span className="size-2 rounded-full bg-ink" />
            </span>
            <span className="text-[15px] font-bold tracking-[0.18em]">MULLIKAANI</span>
          </Link>
          <nav className="ml-6 hidden items-center gap-7 text-sm md:flex">
            <Link href="/" className="hover:opacity-60">Etusivu</Link>
            <div
              className="relative"
              onMouseEnter={() => setMenu(true)}
              onMouseLeave={() => setMenu(false)}
              onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMenu(false)}
              onKeyDown={(e) => e.key === "Escape" && setMenu(false)}
            >
              <div className="flex h-16 items-center">
                <Link href="/pallot" onClick={() => setMenu(false)} className="hover:opacity-60">Golfpallot</Link>
                <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Näytä kategoriat" className="grid size-8 place-items-center">
                  <ChevronDown className={`size-4 transition ${menu ? "rotate-180" : ""}`} />
                </button>
              </div>
              {menu && (
                <ul className="absolute left-0 top-full grid w-[26rem] grid-cols-2 gap-0.5 rounded-b-3xl border border-t-0 border-line bg-white p-3 shadow-xl">
                  {categories.map((c) => (
                    <li key={c.href}><Link href={c.href} onClick={() => setMenu(false)} className={`block rounded-xl px-4 py-2.5 hover:bg-soft ${path === c.href ? "font-semibold" : ""}`}>{c.name}</Link></li>
                  ))}
                </ul>
              )}
            </div>
            <Link href="/#kuntoluokat" className="hover:opacity-60">Laatuluokat</Link>
          </nav>
          <button
            id={CART_BUTTON_ID}
            onClick={() => setOpen(true)}
            className="relative ml-auto flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white transition active:scale-95"
            aria-label={`Ostoskori, ${count} tuotetta`}
          >
            <ShoppingBag className="size-4" />
            <span className="tabular-nums">{ready ? count : 0}</span>
          </button>
        </div>
        <nav aria-label="Kategoriat" className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3 text-sm md:hidden">
          {categories.map((c) => (
            <Link key={c.href} href={c.href} aria-current={path === c.href ? "page" : undefined} className={`shrink-0 rounded-full border px-4 py-2 ${path === c.href ? "border-ink bg-ink text-white" : "border-line"}`}>{c.name}</Link>
          ))}
        </nav>
      </header>
    </>
  );
}
