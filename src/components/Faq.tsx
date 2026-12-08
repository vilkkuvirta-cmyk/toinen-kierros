import { Plus } from "lucide-react";

export const FAQ = [
  ["Mistä pallot tulevat?", "Pallot kerätään golfkenttien vesiesteistä ja rough-alueilta yhteistyössä kenttien kanssa. Jokainen pallo pestään, lajitellaan merkin ja mallin mukaan ja tarkastetaan käsin ennen myyntiä."],
  ["Lentävätkö käytetyt pallot yhtä hyvin kuin uudet?", "Mint- ja Near Mint -luokan pallot käyttäytyvät käytännössä kuin uudet. Pallot eivät ole uusittuja (refinished) – emme maalaa tai hio kuorta, joten lento-ominaisuudet säilyvät alkuperäisinä."],
  ["Miten nopeasti tilaus lähtee?", "Lähetämme tilaukset 1–2 arkipäivän kuluessa. Toimitus pakettiautomaattiin tai noutopisteeseen kestää yleensä 1–3 arkipäivää."],
  ["Voinko palauttaa pallot?", "Kyllä. Avaamattomilla ja käyttämättömillä palloilla on 14 päivän palautusoikeus. Jos pallojen kunto ei vastaa kuntoluokkaa, korvaamme ne veloituksetta."],
  ["Miten voin maksaa?", "Maksut käsittelee Paytrail: Apple Pay, MobilePay, kaikki suomalaiset verkkopankit, Visa, Mastercard sekä lasku ja osamaksu (esim. Klarna)."],
] as const;

export function Faq() {
  return (
    <div className="divide-y divide-line border-y border-line">
      {FAQ.map(([q, a]) => (
        <details key={q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium">
            {q}
            <Plus className="size-5 shrink-0 transition group-open:rotate-45" />
          </summary>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted">{a}</p>
        </details>
      ))}
    </div>
  );
}
