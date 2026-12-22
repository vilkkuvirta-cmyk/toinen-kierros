-- Tuotteet ja kategoriat dokumentista "Verkkokaupan kategoriat ja navigointi".
-- Aja kerran migraation 0002 jälkeen. Olemassa olevia tuotteita, hintoja ja saldoja ei muuteta.
-- Listan merkintä: malli=laatu, jossa 5 = 5A/4A, 3 = 3A, 2 = 2A/1A. Hinta 0 = ei asetettu, ei voi ostaa.

insert into public.categories (slug, name, is_all, sort_order) values
  ('kaikki', 'Kaikki golfpallot', true, 0),
  ('titleist', 'Titleist', false, 1),
  ('prov1-prov1x', 'ProV1 & ProV1X', false, 2),
  ('callaway', 'Callaway', false, 3),
  ('srixon', 'Srixon', false, 4),
  ('taylormade', 'TaylorMade', false, 5),
  ('wilson-staff', 'Wilson Staff', false, 6),
  ('nike', 'Nike', false, 7),
  ('bridgestone', 'Bridgestone', false, 8),
  ('vice', 'Vice', false, 9),
  ('pinnacle', 'Pinnacle', false, 10),
  ('muut-setit-ja-mixit', 'Muut setit ja mixit', false, 11)
on conflict (slug) do nothing;

with lista(brand, mallit) as (values
  ('Titleist', 'ProV1 2025=5|ProV1 2023=5|ProV1=5|ProV1 2025=3|ProV1 2023=3|ProV1=3|ProV1X 2025=5|ProV1X 2023=5|ProV1X=5|ProV1X 2025=3|ProV1X 2023=3|ProV1X=3|ProV1 Keltaiset=5|ProV1X Keltaiset=5|ProV1 Keltaiset=3|ProV1X Keltaiset=3|AVX 2025=5|AVX 2023=5|AVX=5|AVX=3|Velocity 2025=5|Velocity=5|Velocity=3|Trufeel=5|Trufeel=3|Tour Soft 2025=5|Tour Soft=5|Tour Soft=3|Tour Speed=5|Tour Speed=3|Dt Trusoft=5|Dt Trusoft=3|NXT-Tour=5|NXT-Tour=3|NXT-Tour S=5|NXT-Tour S=3|DT Solo=5|Titleist Mix=5|Titleist Mix=3'),
  ('Callaway', 'Chromesoft 2026=5|Chromesoft 2024=5|Chromesoft 2022=5|Chromesoft=5|Chromesoft=3|Chromesoft X=5|Chromesoft X=3|ChromeTour=5|ChromeTour X=5|Chromesoft Triple Track=5|Chromesoft X Triple Track=5|Chrometour Triple Track=5|Chrometour X Triple Track=5|Chromesoft X LS=5|Supersoft 2022-2026=5|Supersoft=5|Supersoft=3|ERC Soft Triple Track=5|Superhot=5|Warbird=5|HX Diablo Tour=5|Chromesoft Truvis=5|Chromesoft Truvis Keltamustat=5|Chromesoft Truvis “Erikoisemmat”=5|Chromesoft X Truvis=5|Chromesoft Keltaiset=5|Chromesoft Truvis=3|Chromesoft X Truvis=3|ChromeTour Truvis=5'),
  ('Srixon', 'Z-Star 2026=5|Z-Star 2024=5|Z-Star=5|Z-Star=3|Z-Star XV=5|Z-Star XV=3|Z-Star Keltaiset=5|Z-Star XV Keltaiset=5|Soft Feel 2024-2026=5|Soft Feel=5|Soft Feel=3|AD333=5|AD333=3|Distance=5|Q-Star Tour=5|Ultisoft=5|Srixon Mix=5|Srixon Mix=3'),
  ('TaylorMade', 'TP5 2026=5|TP5 2024=5|TP5 2019-2023=5|TP5=5|TP5=3|TP5X 2026=5|TP5X 2024=5|TP5X 2019-2023=5|TP5X=5|TP5X=3|Tour Response=5|Tour Response=3|Distance+=5'),
  ('Wilson Staff', 'Model=5|Model X=5|Professional=5|Triad=5|Duo Soft=5|Dx2 Soft=5|Wilson Staff Mix=5|Wilson Staff Mix=3'),
  ('Nike', 'Nike Mix=5|Nike Mix=3'),
  ('Bridgestone', 'e6 2022-2024=5|e6=5|e6=3|e6 Keltaiset=5|e6 Lady=5|e6 soft=5|e12=5|Treosoft=5|Tour B X=5|Tour B XS=5|Tour B RX=5|Tour B330 Mix=5|Tour B330 Mix=3|Bridgestone Mix=5|Bridgestone Mix=3'),
  ('Vice', 'Vice Pro=5|Vice Pro Plus=5|Vice Drive=5|Vice Tour=5|Vice Pro Soft=5|Vice Pro Air=5|Vice Pro Zero=5|Vice Pro Mix=3|Vice Pro Värilliset=5|Vice Pro Plus Värilliset=5'),
  ('Pinnacle', 'Pinnacle Rush=5|Pinnacle Soft=5|Pinnacle Mix=5'),
  ('Sekalaiset', 'Economy Mix=5|Economy Mix=3|Väri Mix=5|Väri Mix=3|Harjoituspallot=2')
), rivit as (
  select l.brand, split_part(m, '=', 1) as model, split_part(m, '=', 2) as g, row_number() over () * 10 as sort_order
  from lista l cross join lateral regexp_split_to_table(l.mallit, '\|') as m
), tiedot as (
  select *, case g when '5' then '5A/4A' when '3' then '3A' else '2A/1A' end as laatu,
    case when brand = 'Sekalaiset' or starts_with(lower(model), lower(brand)) then model else brand || ' ' || model end as nimi
  from rivit
), uudet as (
  insert into public.products (slug, name, brand, model, grade, short_description, color, model_year, sort_order)
  select trim(both '-' from regexp_replace(translate(replace(lower(nimi), '+', ' plus'), 'äö', 'ao'), '[^a-z0-9]+', '-', 'g')) || '-' || replace(lower(laatu), '/', ''),
    nimi || ' – ' || laatu, brand, model, case g when '5' then 'mint' when '3' then 'good' else 'practice' end,
    case g
      when '5' then 'Käytettyjä palloja erinomaisessa kunnossa (5A/4A). Pesty, lajiteltu ja käsin tarkastettu.'
      when '3' then 'Hyväkuntoisia pelipalloja (3A) edulliseen hintaan. Pesty, lajiteltu ja käsin tarkastettu.'
      else 'Ehjiä palloja harjoitteluun (2A/1A). Pesty ja lajiteltu.' end,
    case when model like '%Kelta%' then 'keltainen' when model like '%Väri%' then 'värillinen' else 'valkoinen' end,
    substring(model from ' (20\d\d)$')::int, sort_order
  from tiedot on conflict (slug) do nothing
  returning id, slug, brand, model
), pakkaukset as (
  insert into public.variants (product_id, label, pack_size, price_cents, stock, sku, sort_order)
  select u.id, s.n || ' kpl', s.n, 0, 0, upper(u.slug) || '-' || s.n, s.ord
  from uudet u cross join (values (25, 0), (50, 1)) as s(n, ord)
)
insert into public.product_categories (product_id, category_id)
select u.id, c.id from uudet u join public.categories c on not c.is_all and (
  c.name = u.brand
  or (c.slug = 'muut-setit-ja-mixit' and u.brand = 'Sekalaiset')
  or (c.slug = 'prov1-prov1x' and u.model ~ '^ProV1X?( 20\d\d)?$')
);

-- Esimerkkituotteet piiloon (ei poisteta; näkyvät hallinnassa "Piilotettu"-merkinnällä)
update public.products set is_published = false, featured = false where slug in (
  'titleist-pro-v1-mint','titleist-pro-v1x-near-mint','taylormade-tp5-mint','callaway-chrome-soft-near-mint','srixon-z-star-mint',
  'bridgestone-tour-b-xs-near-mint','titleist-velocity-good','callaway-supersoft-good','sekalaiset-harjoituspallot');
