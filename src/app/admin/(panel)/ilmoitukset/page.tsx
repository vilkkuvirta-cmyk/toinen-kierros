import { requireAdmin } from "@/lib/supabase/auth";
import { dateFi } from "@/lib/format";
import { emailConfigured } from "@/lib/email";
import { RetryButton } from "@/components/admin/RetryButton";

export default async function Notifications() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("restock_subscriptions")
    .select("id, email, created_at, notified_at, variants(label, stock), products(name)")
    .order("created_at", { ascending: false })
    .limit(300);
  type Row = { id: string; email: string; created_at: string; notified_at: string | null; variants: { label: string; stock: number } | null; products: { name: string } | null };
  const rows = (data ?? []) as unknown as Row[];
  const open = rows.filter((r) => !r.notified_at);
  const groups = new Map<string, Row[]>();
  open.forEach((r) => {
    const k = `${r.products?.name} · ${r.variants?.label ?? "mikä tahansa koko"}`;
    groups.set(k, [...(groups.get(k) ?? []), r]);
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <div className="mr-auto">
          <h1 className="text-2xl font-semibold tracking-tight">Saatavuusilmoitukset</h1>
          <p className="mt-1 text-sm text-muted">Ilmoitus lähtee automaattisesti, kun pakkauksella on taas saldoa ja hinta. Jokainen asiakas saa yhden viestin.</p>
        </div>
        <RetryButton disabled={!emailConfigured()} />
      </div>

      <section>
        <h2 className="mb-3 font-semibold">Odottavat ({open.length})</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {[...groups.entries()].sort((a, b) => b[1].length - a[1].length).map(([k, list]) => (
            <div key={k} className="rounded-2xl bg-white p-5">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-semibold">{k}</p>
                <span className="text-2xl font-semibold tabular-nums">{list.length}</span>
              </div>
              {list[0].variants && <p className="mt-1 text-xs text-muted">Varastossa nyt: {list[0].variants.stock}</p>}
              <p className="mt-3 line-clamp-3 text-sm text-muted">{list.map((r) => r.email).join(", ")}</p>
            </div>
          ))}
          {open.length === 0 && <p className="text-sm text-muted">Ei odottavia ilmoituksia.</p>}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-semibold">Lähetetyt</h2>
        <div className="divide-y divide-line rounded-2xl bg-white text-sm">
          {rows.filter((r) => r.notified_at).slice(0, 100).map((r) => (
            <div key={r.id} className="flex flex-wrap justify-between gap-2 px-5 py-3">
              <span>{r.email}</span>
              <span className="text-muted">{r.products?.name} · {r.variants?.label ?? "mikä tahansa koko"}</span>
              <span className="text-muted">{dateFi(r.notified_at!)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
