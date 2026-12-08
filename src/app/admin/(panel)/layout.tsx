import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/auth";
import { signOut } from "../actions";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ylläpito", robots: { index: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <div className="min-h-dvh bg-soft">
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Link href="/admin" className="text-sm font-bold tracking-[0.18em]">TOINEN KIERROS</Link>
          <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">Ylläpito</span>
          <div className="ml-auto flex items-center gap-4 text-sm">
            <Link href="/" target="_blank" className="hidden text-muted hover:text-ink sm:inline">Avaa kauppa ↗</Link>
            <span className="hidden text-muted md:inline">{user.email}</span>
            <form action={signOut}><button className="font-medium underline">Kirjaudu ulos</button></form>
          </div>
        </div>
        <AdminNav />
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</div>
    </div>
  );
}
