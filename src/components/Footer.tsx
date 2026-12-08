import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="text-sm font-bold tracking-[0.18em]">TOINEN KIERROS</p>
          <p className="mt-4 max-w-sm font-display text-3xl leading-tight">Tour-pallot toiselle kierrokselle. Puoleen hintaan.</p>
        </div>
        <div className="text-sm">
          <p className="mb-3 text-white/50">Kauppa</p>
          <ul className="space-y-2">
            <li><Link href="/pallot">Kaikki pallot</Link></li>
            <li><Link href="/#kuntoluokat">Kuntoluokat</Link></li>
            <li><Link href="/ehdot#toimitus">Toimitus ja palautus</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-3 text-white/50">Tietoa</p>
          <ul className="space-y-2">
            <li><Link href="/ehdot">Tilausehdot</Link></li>
            <li><Link href="/ehdot#tietosuoja">Tietosuoja</Link></li>
            <li><Link href="/admin">Ylläpito</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-white/50 sm:px-6">
          <span>© {new Date().getFullYear()} Virran Virma Oy · Toinen Kierros</span>
          <span>Maksut käsittelee Paytrail Oyj</span>
        </div>
      </div>
    </footer>
  );
}
