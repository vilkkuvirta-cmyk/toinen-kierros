import { PasswordForm } from "@/components/admin/PasswordForm";
import { emailConfigured } from "@/lib/email";
import { isPaytrailTestMode } from "@/lib/paytrail";

export default function Settings() {
  const rows: [string, boolean, string][] = [
    ["Paytrail", !isPaytrailTestMode, isPaytrailTestMode ? "Testitilassa (PAYTRAIL_ACCOUNT_ID, PAYTRAIL_SECRET)" : "Tuotantotunnukset käytössä"],
    ["Sähköposti (Resend)", emailConfigured(), emailConfigured() ? "Käytössä" : "Ei määritetty (RESEND_API_KEY, EMAIL_FROM)"],
    ["Tilausilmoitus ylläpidolle", Boolean(process.env.ADMIN_NOTIFY_EMAIL), process.env.ADMIN_NOTIFY_EMAIL || "Ei määritetty (ADMIN_NOTIFY_EMAIL)"],
  ];
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Asetukset</h1>
      <section className="rounded-2xl bg-white p-6">
        <h2 className="mb-4 font-semibold">Integraatiot</h2>
        <dl className="divide-y divide-line text-sm">
          {rows.map(([k, ok, v]) => (
            <div key={k} className="flex items-center justify-between gap-4 py-3">
              <dt className="flex items-center gap-2"><span className={`size-2 rounded-full ${ok ? "bg-ink" : "border border-ink"}`} />{k}</dt>
              <dd className="text-right text-muted">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="rounded-2xl bg-white p-6">
        <h2 className="mb-4 font-semibold">Vaihda salasana</h2>
        <PasswordForm />
      </section>
    </div>
  );
}
