"use client";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "./cart";

export function Header() {
  const { count, setOpen, ready } = useCart();
  return (
    <>
      <div className="bg-ink text-white text-center text-xs tracking-wide py-2 px-4">
        Ilmainen toimitus yli 59 €<span className="hidden sm:inline"> tilauksiin</span> · Lähtee 1–2 arkipäivässä
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Toinen Kierros – etusivu">
            <span className="relative grid size-7 place-items-center rounded-full border-[1.5px] border-ink">
              <span className="size-2 rounded-full bg-ink" />
            </span>
            <span className="text-[15px] font-bold tracking-[0.18em]">TOINEN KIERROS</span>
          </Link>
          <nav className="ml-6 hidden items-center gap-7 text-sm md:flex">
            <Link href="/pallot" className="hover:opacity-60">Kaikki pallot</Link>
            <Link href="/pallot?kunto=mint" className="hover:opacity-60">Mint</Link>
            <Link href="/pallot?kunto=practice" className="hover:opacity-60">Harjoituspallot</Link>
            <Link href="/#kuntoluokat" className="hover:opacity-60">Kuntoluokat</Link>
          </nav>
          <button
            onClick={() => setOpen(true)}
            className="relative ml-auto flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white transition active:scale-95"
            aria-label={`Ostoskori, ${count} tuotetta`}
          >
            <ShoppingBag className="size-4" />
            <span className="tabular-nums">{ready ? count : 0}</span>
          </button>
        </div>
        <nav className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3 text-sm md:hidden">
          {[["/pallot", "Kaikki"], ["/pallot?kunto=mint", "Mint"], ["/pallot?kunto=near_mint", "Near Mint"], ["/pallot?kunto=good", "Hyvä"], ["/pallot?kunto=practice", "Harjoitus"]].map(([h, l]) => (
            <Link key={h} href={h} className="shrink-0 rounded-full border border-line px-3.5 py-1.5">{l}</Link>
          ))}
        </nav>
      </header>
    </>
  );
}
