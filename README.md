# Toinen Kierros – käytettyjen golfpallojen verkkokauppa

Next.js 16 · Supabase · Paytrail · Vercel

## Ominaisuudet
- Mustavalkoinen, mobiili edellä suunniteltu kauppa: etusivu, suodatettava tuotelistaus, kattavat tuotesivut (kuntoluokka, tekniset tiedot, spin/lentorata/tunne -asteikot, puristus, säästö uuteen verrattuna, JSON-LD)
- Pakkauskoot (variantit) omilla hinnoillaan ja varastosaldoillaan
- Ostoskori (sivupaneeli) ja yhden sivun kassa, joka muistaa palaavan asiakkaan tiedot
- Paytrail: maksutavat upotettuna omaan kassaan, Apple Pay ensimmäisenä Apple-laitteilla (natiivi Apple Pay -painike, jos Paytrail on aktivoinut sen)
- Varaston varaus atomisesti tilausta luotaessa, vapautus perutuista / 45 min vanhoista maksamattomista tilauksista
- ”Tilaa ilmoitus, kun taas saatavilla” – ilmoitukset lähtevät automaattisesti, kun saldo nousee nollasta
- Ylläpito `/admin`: tuotteiden luonti/muokkaus/kopiointi, kuvien lataus, pikasaldomuokkaus, tilaukset ja lähetyskuittaus, ilmoitusjono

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
`supabase/migrations/0001_schema.sql` (skeema, RLS, varausfunktiot, kuvat) ja `supabase/seed.sql` (esimerkkituotteet).
