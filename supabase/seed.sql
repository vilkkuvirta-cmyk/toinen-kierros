-- Esimerkkituotteet. Muokattavissa hallintapaneelissa.
with p as (
  insert into public.products (slug, name, brand, model, grade, short_description, description, condition_notes,
    cover_material, construction_pieces, compression, spin, launch, feel, color, dimples, swing_speed, player_level,
    new_price_per_ball_cents, features, featured, sort_order)
  values
  ('titleist-pro-v1-mint', 'Titleist Pro V1 – Mint', 'Titleist', 'Pro V1', 'mint',
   'Tour-tason suosikki lähes uutena. Pehmeä tunne, pitkä kantama ja paljon spinniä griinin ympärillä.',
   'Pro V1 on maailman pelatuin tour-pallo. Kolmiosainen rakenne ja uretaanikuori antavat tasaisen lentoradan, erinomaisen kontrollin lähipelissä ja pehmeän tunteen putatessa. Mint-luokan pallot on pelattu korkeintaan muutama reikä – niissä ei ole naarmuja, kuluneisuutta eikä värimuutoksia.',
   'Lähes uudenveroinen. Saattaa sisältää pelaajan tussimerkinnän tai pienen logon.',
   'Uretaani', 3, 87, 'korkea', 'keskitaso', 'pehmeä', 'valkoinen', 388, 'Yli 150 km/h', 'Matala tasoitus – kilpapelaajat',
   550, array['Uretaanikuori – maksimaalinen spin griinille','Tasainen, läpäisevä lentorata','Pehmeä tunne putatessa','Pesty, lajiteltu ja käsin tarkastettu'], true, 1),

  ('titleist-pro-v1x-near-mint', 'Titleist Pro V1x – Near Mint', 'Titleist', 'Pro V1x', 'near_mint',
   'Korkeampi lentorata ja enemmän spinniä rautalyönneissä. Erinomainen hinta-laatusuhde.',
   'Pro V1x on Pro V1:n neliosainen sisarmalli: korkeampi lentorata, kiinteämpi tunne ja hieman enemmän spinniä pitkillä raudoilla. Near Mint -luokan pallot ovat erittäin hyvässä kunnossa – pelikuntoon ei vaikuta mikään.',
   'Mahdollisia pieniä kosmeettisia jälkiä, ei kuluneisuutta tai kolhuja.',
   'Uretaani', 4, 97, 'korkea', 'korkea', 'keskitaso', 'valkoinen', 348, 'Yli 160 km/h', 'Matala tasoitus – kilpapelaajat',
   550, array['Neliosainen rakenne','Korkeampi lentorata kuin Pro V1:ssä','Kiinteämpi tunne','Pesty ja lajiteltu'], true, 2),

  ('taylormade-tp5-mint', 'TaylorMade TP5 – Mint', 'TaylorMade', 'TP5', 'mint',
   'Viisiosainen tour-pallo nopeudelle ja kontrollille. Mint-kunto.',
   'TP5 on TaylorMaden viisiosainen premium-pallo, joka yhdistää draiverin nopeuden ja lyhyen pelin pehmeyden. Uretaanikuori pureutuu griiniin ja antaa luotettavan pysähtymisen.',
   'Lähes uudenveroinen. Ei näkyviä käytön jälkiä.',
   'Uretaani', 5, 85, 'korkea', 'keskitaso', 'pehmeä', 'valkoinen', 322, 'Yli 150 km/h', 'Edistyneet pelaajat',
   500, array['Viisiosainen rakenne','Uretaanikuori','Erinomainen pysähtyminen griinille'], true, 3),

  ('callaway-chrome-soft-near-mint', 'Callaway Chrome Soft – Near Mint', 'Callaway', 'Chrome Soft', 'near_mint',
   'Pehmeä tour-pallo, joka antaa anteeksi. Sopii laajalle tasoitushaarukalle.',
   'Chrome Soft on suosittu pallo pelaajille, jotka hakevat tour-pallon kontrollia pehmeällä tunteella. Matalampi kompressio sopii myös hieman hitaammille svingeille.',
   'Pieniä kosmeettisia jälkiä mahdollisia. Pelikunto erinomainen.',
   'Uretaani', 4, 75, 'keskitaso', 'keskitaso', 'pehmeä', 'valkoinen', 332, '130–160 km/h', 'Kaikki tasot',
   450, array['Pehmeä tunne','Uretaanikuori','Anteeksiantava'], false, 4),

  ('srixon-z-star-mint', 'Srixon Z-Star – Mint', 'Srixon', 'Z-Star', 'mint',
   'Japanilaista laatua: paljon spinniä ja tarkka kontrolli.',
   'Z-Star on Srixonin tour-pallo, joka tunnetaan erinomaisesta lähipelin spinnistä. Mint-kunnossa pallot käyttäytyvät kuin uudet.',
   'Lähes uudenveroinen.',
   'Uretaani', 3, 90, 'korkea', 'keskitaso', 'keskitaso', 'valkoinen', 338, 'Yli 150 km/h', 'Edistyneet pelaajat',
   450, array['Erinomainen lähipelin spin','Kolmiosainen rakenne','Pesty ja lajiteltu'], false, 5),

  ('bridgestone-tour-b-xs-near-mint', 'Bridgestone Tour B XS – Near Mint', 'Bridgestone', 'Tour B XS', 'near_mint',
   'Pehmeä, spinnaava tour-pallo erinomaiseen hintaan.',
   'Tour B XS on kehitetty pelaajille, jotka arvostavat pehmeää tunnetta ja spinniä lyhyessä pelissä.',
   'Pieniä kosmeettisia jälkiä mahdollisia.',
   'Uretaani', 3, 85, 'korkea', 'keskitaso', 'pehmeä', 'valkoinen', 330, 'Yli 150 km/h', 'Edistyneet pelaajat',
   450, array['Pehmeä tunne','Hyvä spin','Uretaanikuori'], false, 6),

  ('titleist-velocity-good', 'Titleist Velocity – Hyvä', 'Titleist', 'Velocity', 'good',
   'Pitkälle lentävä kaksiosainen pallo – loistava kierrospallo edulliseen hintaan.',
   'Velocity on suunniteltu maksimaaliseen kantamaan. Kova ionomeerikuori on kestävä, ja korkea lentorata auttaa saamaan palloa ilmaan.',
   'Näkyviä käytön jälkiä, mahdollisia pieniä naarmuja tai logoja. Ei vaikutusta lentoon.',
   'Ionomeeri', 2, 65, 'matala', 'korkea', 'keskitaso', 'valkoinen', 328, 'Alle 150 km/h', 'Aloittelijat – keskitaso',
   250, array['Maksimaalinen kantama','Kestävä kuori','Korkea lentorata'], false, 7),

  ('callaway-supersoft-good', 'Callaway Supersoft – Hyvä', 'Callaway', 'Supersoft', 'good',
   'Todella pehmeä ja suora pallo. Suosituin valinta harrastajille.',
   'Supersoft on yksi markkinoiden pehmeimmistä palloista. Matala kompressio ja vähäinen sivuspin auttavat pitämään pallon väylällä.',
   'Näkyviä käytön jälkiä mahdollisia. Pelikunto hyvä.',
   'Ionomeeri', 2, 38, 'matala', 'korkea', 'pehmeä', 'valkoinen', 332, 'Alle 140 km/h', 'Aloittelijat – keskitaso',
   200, array['Erittäin pehmeä','Vähemmän koukkuja ja slaisseja','Hyvä hinta'], false, 8),

  ('sekalaiset-harjoituspallot', 'Sekalaiset merkkipallot – Harjoitus', 'Sekalaiset', 'Mix', 'practice',
   'Tunnettujen merkkien palloja treeniin, vesiesteille ja rangelle.',
   'Sekalaisia merkkipalloja (mm. Titleist, Callaway, TaylorMade, Srixon, Bridgestone). Täydellisiä harjoitteluun, chippailuun ja vesiesteiden yli pelaamiseen ilman huolta.',
   'Selviä käytön jälkiä, naarmuja, värimuutoksia ja logoja. Kaikki pallot ovat ehjiä.',
   null, null, null, null, null, null, 'valkoinen', null, 'Kaikki', 'Kaikki tasot',
   200, array['Ehjiä merkkipalloja','Edullisin tapa harjoitella','Isot pakkaukset'], false, 9)
  returning id, slug, grade
)
insert into public.variants (product_id, label, pack_size, price_cents, stock, sku, sort_order)
select p.id, v.label, v.pack_size, v.price_cents, v.stock, upper(replace(p.slug,'-','')) || '-' || v.pack_size, v.sort_order
from p
join (values
  ('titleist-pro-v1-mint', '12 palloa', 12, 2990, 14, 1), ('titleist-pro-v1-mint', '24 palloa', 24, 5490, 6, 2), ('titleist-pro-v1-mint', '48 palloa', 48, 9900, 0, 3),
  ('titleist-pro-v1x-near-mint', '12 palloa', 12, 2490, 9, 1), ('titleist-pro-v1x-near-mint', '24 palloa', 24, 4590, 3, 2), ('titleist-pro-v1x-near-mint', '48 palloa', 48, 8490, 1, 3),
  ('taylormade-tp5-mint', '12 palloa', 12, 2790, 0, 1), ('taylormade-tp5-mint', '24 palloa', 24, 4990, 0, 2),
  ('callaway-chrome-soft-near-mint', '12 palloa', 12, 2290, 11, 1), ('callaway-chrome-soft-near-mint', '24 palloa', 24, 4190, 4, 2),
  ('srixon-z-star-mint', '12 palloa', 12, 2490, 5, 1), ('srixon-z-star-mint', '24 palloa', 24, 4590, 2, 2),
  ('bridgestone-tour-b-xs-near-mint', '12 palloa', 12, 2190, 7, 1), ('bridgestone-tour-b-xs-near-mint', '24 palloa', 24, 3990, 0, 2),
  ('titleist-velocity-good', '24 palloa', 24, 2490, 8, 1), ('titleist-velocity-good', '48 palloa', 48, 4490, 5, 2),
  ('callaway-supersoft-good', '24 palloa', 24, 2290, 10, 1), ('callaway-supersoft-good', '48 palloa', 48, 3990, 6, 2),
  ('sekalaiset-harjoituspallot', '50 palloa', 50, 2990, 12, 1), ('sekalaiset-harjoituspallot', '100 palloa', 100, 4990, 7, 2)
) as v(slug, label, pack_size, price_cents, stock, sort_order) on v.slug = p.slug;
