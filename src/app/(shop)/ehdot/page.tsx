import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tilaus- ja toimitusehdot" };

const S = ({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) => (
  <section id={id} className="scroll-mt-24 border-t border-line py-10">
    <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
    <div className="mt-4 space-y-3 leading-relaxed text-neutral-700">{children}</div>
  </section>
);

export default function Ehdot() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-12 sm:px-6">
      <h1 className="font-display text-5xl tracking-tight sm:text-6xl">Tilaus- ja toimitusehdot</h1>
      <p className="mt-4 text-muted">Päivitetty {new Date().getFullYear()}</p>
      <S title="Myyjä">
        <p>Virran Virma Oy · Toinen Kierros -verkkokauppa. Yhteydenotot sähköpostitse tilausvahvistuksessa mainittuun osoitteeseen.</p>
      </S>
      <S title="Tuotteet ja hinnat">
        <p>Myymme käytettyjä, pestyjä ja lajiteltuja golfpalloja. Jokainen tuote on luokiteltu kuntoluokkaan (Mint, Near Mint, Hyvä, Harjoitus). Kuvat ovat havainnollistavia. Hinnat sisältävät arvonlisäveron.</p>
      </S>
      <S title="Tilaaminen ja maksaminen">
        <p>Tilaus syntyy, kun maksu on hyväksytty. Saat tilausvahvistuksen sähköpostiisi. Maksunvälityspalvelun toteuttajana ja maksupalveluntarjoajana toimii Paytrail Oyj (2122839-7) yhteistyössä suomalaisten pankkien ja luottolaitosten kanssa. Paytrail Oyj näkyy maksun saajana tiliotteella tai korttilaskulla ja välittää maksun kauppiaalle. Paytrail Oyj:llä on maksulaitoksen toimilupa. Reklamaatiotapauksissa pyydämme ottamaan ensisijaisesti yhteyttä tuotteen toimittajaan.</p>
        <p>Paytrail Oyj, y-tunnus: 2122839-7, Innova 2, Lutakonaukio 7, 40100 Jyväskylä, paytrail.com/kuluttaja.</p>
      </S>
      <S id="toimitus" title="Toimitus">
        <p>Lähetämme tilaukset 1–2 arkipäivän kuluessa maksun vahvistumisesta. Toimitus Posti-pakettiautomaattiin tai Matkahuollon noutopisteeseen 4,90 € (ilmainen yli 59 € tilauksiin) tai kotiinkuljetuksena 8,90 €. Toimitamme Suomeen.</p>
      </S>
      <S id="palautus" title="Palautus- ja peruutusoikeus">
        <p>Kuluttajalla on 14 päivän peruutusoikeus tuotteen vastaanottamisesta. Palautettavien pallojen tulee olla käyttämättömiä. Ilmoita palautuksesta sähköpostitse, niin lähetämme ohjeet. Palautamme maksun 14 päivän kuluessa palautuksen vastaanottamisesta.</p>
        <p>Kuntotakuu: jos pallot eivät vastaa ilmoitettua kuntoluokkaa, korvaamme ne veloituksetta.</p>
      </S>
      <S id="tietosuoja" title="Tietosuoja">
        <p>Käsittelemme tilauksen yhteydessä annettuja tietoja (nimi, osoite, sähköposti, puhelin) vain tilauksen toimittamiseen, asiakaspalveluun ja kirjanpitovelvoitteiden täyttämiseen. Saatavuusilmoitusta varten annettua sähköpostiosoitetta käytetään vain kyseisen ilmoituksen lähettämiseen. Tietoja ei luovuteta kolmansille osapuolille muutoin kuin toimituksen ja maksunvälityksen edellyttämässä laajuudessa.</p>
      </S>
    </div>
  );
}
