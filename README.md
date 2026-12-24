# Mullikaani – käytettyjen golfpallojen verkkokauppa

Next.js 16 · Supabase · Paytrail · Vercel

## Ominaisuudet
- Mustavalkoinen, mobiili edellä suunniteltu kauppa: etusivu, kategoriasivut (`/kategoria/…`), kattavat tuotesivut (laatuluokitus 5A/4A, 3A tai 2A/1A, tekniset tiedot, spin/lentorata/tunne -asteikot, kompressio, säästö uuteen verrattuna, JSON-LD)
- Pakkauskoot (variantit) omilla hinnoillaan ja varastosaldoillaan
- Ostoskori (sivupaneeli) ja yhden sivun kassa, joka muistaa palaavan asiakkaan tiedot
- Paytrail: maksutavat upotettuna omaan kassaan, Apple Pay ensimmäisenä Apple-laitteilla (natiivi Apple Pay -painike, jos Paytrail on aktivoinut sen)
- Varaston varaus atomisesti tilausta luotaessa, vapautus perutuista / 45 min vanhoista maksamattomista tilauksista
- ”Tilaa ilmoitus, kun taas saatavilla” – ilmoitukset lähtevät automaattisesti, kun saldo nousee nollasta
- Kategorian järjestys: automaattinen (myydyimmät ensin, sitten varastossa olevat) tai oma, raahaamalla tallennettu
- Varastotila pakkauskoittain: vihreä vähintään 10, keltainen alle 10, punainen 0 (raja: `src/lib/stock.ts`). Ilman hintaa pakkausta ei voi ostaa.
- Ylläpito `/admin`: hinnat ja saldot suoraan tuotelistalta, kategoriat ja raahaus myös puhelimella, tuotteiden luonti/muokkaus/kopiointi, kuvat (`/admin/kuvat`: kuvaus puhelimella, pienennys, järjestys raahaamalla), tilaukset ja lähetyskuittaus, ilmoitusjono

## Ympäristömuuttujat
| Muuttuja | Kuvaus |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase-projektin URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
| `SHOP_SERVER_KEY` | Palvelimen avain; sen SHA-256-tiiviste on taulussa `private.server_keys` |
| `NEXT_PUBLIC_SITE_URL` | Kaupan julkinen osoite (Paytrailin paluu- ja callback-osoitteet) |
| `PAYTRAIL_ACCOUNT_ID`, `PAYTRAIL_SECRET` | Paytrail-tunnukset (oletuksena julkiset testitunnukset) |
| `RESEND_API_KEY`, `EMAIL_FROM` | Sähköpostit (tilausvahvistus, lähetysilmoitus, saatavuusilmoitus) |
| `ADMIN_NOTIFY_EMAIL` | Kopio uusista tilauksista ylläpidolle |
| `VAT_PERCENT` | ALV-prosentti Paytrailin tuoteriveille (oletus 25.5) |

## Apple Pay
1. Ota Apple Pay käyttöön Paytrailin kauppiaspaneelissa ja lisää verkkotunnus.
2. Vahvistustiedosto tarjoillaan valmiiksi osoitteessa `/.well-known/apple-developer-merchantid-domain-association`.
3. Natiivi Apple Pay -painike (ilman uudelleenohjausta) aktivoidaan pyytämällä Paytrailin tuelta; koodi tukee sitä automaattisesti (`customProviders.applepay`).

## Tietokanta
`supabase/migrations/0001_schema.sql` (skeema, RLS, varausfunktiot, kuvat) `0002_categories.sql` (kategoriat, järjestys, laatuluokat, ilmoitukset), `supabase/tuotteet.sql` (142 tuotetta ja 12 kategoriaa) ja `supabase/seed.sql` (vanhat esimerkkituotteet).
