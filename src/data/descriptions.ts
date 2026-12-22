import type { Feel, Grade, Level } from "@/lib/types";

export interface ReadyText {
  short: string;
  /** Mixeillä ei ole pitkää kuvausta */
  description?: string;
  construction_pieces?: number;
  cover_material?: string;
  spin?: Level;
  launch?: Level;
  feel?: Feel;
}

/** Laatuluokan mukainen lopetus, jotta saman mallin eri luokilla on oma tekstinsä. */
const ENDINGS: Record<Grade, string[]> = {
  mint: [
    "Nämä pallot ovat laatuluokkaa 5A/4A eli käytettyjä, mutta lähes uudenveroisia tai erinomaisessa kunnossa. Pesty, lajiteltu ja käsin tarkastettu.",
    "Laatu on 5A/4A: korkeintaan pieniä kosmeettisia jälkiä, jotka eivät vaikuta peliin. Joku muu löi ensimmäisen lyönnin, sinä saat loput.",
    "Kunto on 5A/4A eli erinomainen. Peliin nämä kelpaavat sellaisenaan, vaikka suoraan seurakisaan.",
  ],
  good: [
    "Nämä pallot ovat laatuluokkaa 3A. Pinnassa näkyy käytön jälkiä, kuten pieniä naarmuja tai logoja, mutta pallot ovat ehjiä ja pelikuntoisia.",
    "Laatu on 3A: pallo on jo nähnyt muutaman väylän, ja se saa näkyä. Naarmuja tai logoja voi olla, mutta peliin nämä kelpaavat hyvin.",
    "Kunto on 3A eli hyvä. Kosmeettisia jälkiä löytyy, joten nämä voi lyödä matkaan vähän rennommin myös vesiesteen yli.",
  ],
  practice: ["Laatu on 2A/1A eli harjoituskunto: näkyvää kulumaa, mutta ehjiä palloja."],
};

export function readyText(p: { brand: string; model: string; grade: Grade; slug: string }): ReadyText | null {
  const t = TEXTS[`${p.brand}|${p.model}`];
  if (!t) return null;
  if (!t.description) return t;
  const options = ENDINGS[p.grade];
  const n = [...p.slug].reduce((s, c) => s + c.charCodeAt(0), 0);
  return { ...t, description: `${t.description}\n\n${options[n % options.length]}` };
}

const TEXTS: Record<string, ReadyText> = {
  "Titleist|ProV1 2025": {
    "short": "Maailman tunnetuimman golfpallon uusi versio: vauhtia draiviin ja lisää puruvoimaa rautalyönteihin.",
    "description": "Pro V1 on se pallo, johon kaikkia muita verrataan. PGA Tourilla Titleist on ylivoimaisesti pelatuin pallomerkki, ja Pro V1 on iso syy siihen. Vuoden 2025 mallissa ydin meni uusiksi: pallo lähtee mailasta hieman nopeammin ja ottaa raudoilla ja wedgeillä enemmän kierrettä.\n\nRakenteeltaan se on kolmikerroksinen, ja pinnassa on ohut, pehmeä uretaanikuori. Käytännössä pallo lentää keskikorkealla, tuntuu pehmeältä ja pysähtyy griinille, kun osut siihen kunnolla. Sopii melkein kaikille, jotka haluavat yhden pallon koko kierrokselle.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Titleist|ProV1 2023": {
    "short": "Tourin luottopallo, joka tekee kaiken hyvin: pitkä, pehmeä ja pysähtyy griinille.",
    "description": "Jos et tiedä minkä pallon valitsisit, Pro V1 on harvoin väärä vastaus. Se on ammattilaisten kestosuosikki ja monen seuragolfarin haavepallo. Vuoden 2023 mallissa ytimeen tuli uusi rakenne, joka kovenee reunaa kohti. Suomeksi: vähemmän turhaa kierrettä draiviin, enemmän kontrollia lyhyisiin lyönteihin.\n\nPallossa on kolme kerrosta ja pehmeä uretaanikuori. Lentorata on keskikorkea ja tuntuma pehmeä myös putatessa. Chipit ja pitchit saa pysähtymään tavalla, johon perus distance-pallo ei pysty.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Titleist|ProV1": {
    "short": "Aito Pro V1 vähän vanhempana vuosikertana. Sama klassikko, ei turhaa hifistelyä.",
    "description": "Pro V1 on ollut golfin mittatikku yli 20 vuotta, eikä siitä ole tullut huonoa muutamassa vuodessa. Tässä myydään Pro V1:n aiempia vuosimalleja, joten merkinnät voivat vaihdella pallosta toiseen.\n\nResepti on kaikissa tuttu: kolme kerrosta, pehmeä uretaanikuori ja keskikorkea lento. Saat pituutta tiiltä ja kunnon otteen griinin ympärillä. Hyvä valinta, jos haluat pelata premium-pallolla mutta vuosimallin perään ei tarvitse kysellä.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Titleist|ProV1X 2025": {
    "short": "Pro V1:n korkealta lentävä sisarmalli: enemmän kierrettä ja hieman napakampi tuntuma.",
    "description": "Pro V1x on niille, joiden mielestä Pro V1 lentää aavistuksen matalalta. Se nousee korkeammalle, kiertää täysissä lyönneissä enemmän ja tuntuu mailassa vähän napakammalta. Vuoden 2025 mallissa kaksiosainen ydin uudistui, ja tuloksena on lisää vauhtia ja kierrettä lähestymisiin.\n\nKerroksia on neljä, siis yksi enemmän kuin tavallisessa Pro V1:ssä. Uretaanikuori pitää huolen, että wedgellä saa pallon pysähtymään. Sopii varsinkin pelaajalle, joka haluaa pallon laskeutuvan griinille jyrkästi eikä vierivän siitä yli.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "Titleist|ProV1X 2023": {
    "short": "Korkea lento ja nopea pysähdys. Tour-tason pallo pelaajalle, joka haluaa hyökätä lippuun.",
    "description": "Pro V1 vai Pro V1x? Nyrkkisääntö on helppo: x lentää korkeammalla, kiertää enemmän ja tuntuu hieman kovemmalta. Molempia näkee Tourilla jatkuvasti, joten kyse on enemmän mausta kuin paremmuudesta.\n\nTässä mallissa on neljä kerrosta ja kaksiosainen ydin, jonka päällä on pehmeä uretaanikuori. Jos lyöntisi jäävät matalaksi tai pallo tuppaa rullaamaan griiniltä yli, tätä kannattaa kokeilla.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "Titleist|ProV1X": {
    "short": "Aiempien vuosien Pro V1x: korkea lento, paljon kierrettä ja Tour-tason ote griinillä.",
    "description": "Hauska fakta: PGA Tourin kaudella 2026 eniten voittoja tuli Pro V1x:n vuoden 2019 mallilla. Vanhempi vuosikerta ei siis ole mikään hidaste, jos se ei ole sitä ammattilaisillekaan.\n\nTässä myydään Pro V1x:n aiempia vuosimalleja, joten vuosikerta voi vaihdella. Kaikissa on neljä kerrosta, uretaanikuori, korkea lentorata ja hieman napakampi tuntuma kuin Pro V1:ssä.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "Titleist|ProV1 Keltaiset": {
    "short": "Sama Pro V1, helpompi löytää. Keltainen näkyy ilmassa, raffissa ja syksyn lehtien seassa.",
    "description": "Keltainen Pro V1 on teknisesti täsmälleen sama pallo kuin valkoinen: kolme kerrosta, pehmeä uretaanikuori ja keskikorkea lento. Ero on siinä, että tämän löydät todennäköisemmin myös toisella lyönnillä.\n\nKirkas väri auttaa hämärässä, pilvisellä säällä ja raffin reunassa. Jos silmät eivät enää seuraa valkoista palloa 200 metrin päähän, keltainen on halvin mahdollinen apuväline. Vuosimalli voi vaihdella.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Titleist|ProV1X Keltaiset": {
    "short": "Korkealle lentävä Pro V1x keltaisena. Näet mihin se meni, niin hyvässä kuin pahassa.",
    "description": "Pro V1x lentää korkealla, ja keltaisena sen myös erottaa taivasta vasten. Pallo itsessään on sama kuin valkoinen versio: neljä kerrosta, kaksiosainen ydin ja uretaanikuori, joka ottaa griiniin kiinni.\n\nTuntuma on hieman napakampi kuin tavallisessa Pro V1:ssä ja kierrettä on tarjolla reilusti. Hyvä valinta pelaajalle, joka haluaa Tour-tason pallon mutta on kyllästynyt etsimään sitä. Vuosimalli voi vaihdella.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "Titleist|AVX 2025": {
    "short": "Titleistin matalalta lentävä premium-pallo. Pehmeä tuntuma ja vähän kierrettä pitkissä lyönneissä.",
    "description": "AVX on Titleistin vastaus kysymykseen \"entä jos Pro V1 kiertää minulla liikaa\". Se lentää matalammalla ja läpäisevämmin, eikä pitkissä lyönneissä synny turhaa kierrettä. Tuuleen lyödessä sen huomaa.\n\nKerroksia on kolme ja kuori on uretaania, joten lyhytpeli ei jää distance-pallon tasolle. Tuntuma on pehmeä, jopa Pro V1:tä pehmeämpi. Sopii erityisesti pelaajalle, jonka pallo nousee helposti liian korkealle.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "keskitaso",
    "launch": "matala",
    "feel": "pehmeä"
  },
  "Titleist|AVX 2023": {
    "short": "Pehmeä premium-pallo matalalla lennolla. Hyvä kaveri tuulisille kentille.",
    "description": "Kaikki eivät halua korkeinta mahdollista kaarta. AVX pysyy matalampana kuin Pro V1 ja Pro V1x, kiertää pitkissä lyönneissä vähemmän ja rullaa siksi mukavasti myös väylällä.\n\nPinnassa on uretaanikuori ja kerroksia on kolme, eli kyse on oikeasta premium-pallosta. Tuntuma on todella pehmeä. Jos pelaat paljon avoimilla ja tuulisilla kentillä, tämä kannattaa ottaa testiin.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "keskitaso",
    "launch": "matala",
    "feel": "pehmeä"
  },
  "Titleist|AVX": {
    "short": "Titleistin pehmeä ja matalalta lentävä premium-pallo aiempina vuosimalleina.",
    "description": "AVX jää usein Pro V1:n varjoon, vaikka se sopii monelle seuragolfarille jopa paremmin. Pallo lentää matalammalla, kiertää draiverilla vähemmän ja tuntuu pehmeältä.\n\nRakenne on kolmikerroksinen ja kuori uretaania, joten chipit ja pitchit pysyvät hallinnassa. Tässä myydään aiempia vuosimalleja, ja vuosikerta voi vaihdella.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "keskitaso",
    "launch": "matala",
    "feel": "pehmeä"
  },
  "Titleist|Velocity 2025": {
    "short": "Titleistin nopeusmalli: tehty lentämään pitkälle, ei keräämään tyylipisteitä wedgellä.",
    "description": "Velocityn idea on nimessä. Tämä on Titleistin distance-pallo, joka on tehty tuomaan metrejä draiviin ja pitkiin rautoihin. Rakenne on yksinkertainen: iso, nopea ydin ja sen päällä kestävä ionomeerikuori.\n\nVastapainona griinin ympärillä kierrettä tulee selvästi vähemmän kuin Pro V1:ssä, joten kannattaa varata pallolle vähän rullausvaraa. Jos tärkeintä on päästä pidemmälle tiiltä, Velocity tekee juuri sen mitä lupaa.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "Titleist|Velocity": {
    "short": "Kaksikerroksinen distance-pallo Titleistiltä. Vauhtia, kestävyyttä ja lisää metrejä.",
    "description": "Haluatko pidemmälle ilman, että pallosta tarvitsee tietää sen enempää? Velocity on tehty siihen. Kaksikerroksinen rakenne antaa nopean lähdön ja vähän kierrettä, mikä yleensä tarkoittaa lisää pituutta.\n\nIonomeerikuori kestää hyvin kolhuja ja osumia puihin, joita ei tietenkään satu. Lyhytpelissä pallo rullaa enemmän kuin uretaanikuorinen, mutta siihen tottuu. Vuosimalli voi vaihdella.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "Titleist|Trufeel": {
    "short": "Titleistin pehmein pallo. Helppo lyödä ja mukava myös rauhallisemmalle svingille.",
    "description": "TruFeel on Titleistin malliston pehmein pallo, ja sen huomaa heti ensimmäisellä putilla. Klikin sijaan kuuluu ennemminkin tussahdus.\n\nRakenne on kaksikerroksinen: iso, pehmeä ydin ja ohut ionomeerikuori. Pallo puristuu helposti myös rauhallisemmalla svingillä, eikä pitkissä lyönneissä tule liikaa kierrettä. Mainio perusvalinta pelaajalle, joka haluaa Titleistin laadun mutta ei tarvitse Tour-palloa.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Titleist|Tour Soft 2025": {
    "short": "Pehmeä yleispallo Titleistin keskikastista. Enemmän tuntumaa kuin perus distance-pallossa.",
    "description": "Tour Soft asettuu Titleistin mallistossa TruFeelin ja Tour-pallojen väliin. Iso ydin tuo pituutta, ja ohut kuori tekee lyhyistä lyönneistä ja puteista miellyttävän pehmeitä.\n\nKerroksia on kaksi ja kuori on ionomeeria, joten wedgellä ei irtoa ihan Pro V1:n tason pysäytystä. Moni seuragolfari ei sitä kaipaakaan, vaan arvostaa sitä, että pallo menee suoraan ja tuntuu hyvältä. Siihen Tour Soft on osuva valinta.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Titleist|Tour Soft": {
    "short": "Pehmeä ja helppo Titleist, joka viihtyy seuragolfarin bägissä koko kauden.",
    "description": "Tour Soft tuli aikanaan korvaamaan suositun NXT-sarjan, ja idea on pysynyt samana: hyvä yleispallo ilman Tour-pallon hintalappua.\n\nKaksikerroksinen rakenne, iso ydin ja ohut kuori tekevät siitä pehmeän ja reippaasti lentävän. Pitkissä lyönneissä kierrettä on vähän, ja griinin ympärillä pallo tuntuu mukavan pehmeältä. Vuosimalli voi vaihdella.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Titleist|Tour Speed": {
    "short": "Kolme kerrosta ja uretaanikuori: askel kohti Tour-palloa, vauhti edellä.",
    "description": "Tour Speed on vähän salainen vinkki. Se on Pro V1 -perheen alapuolella oleva Titleist, jossa on silti uretaanikuori. Kuori on eri uretaanityyppiä (TPU) kuin Pro V1:ssä, mutta griinillä eron tavallisiin ionomeeripalloihin huomaa.\n\nKerroksia on kolme ja pallo on rakennettu nopeaksi. Sopii pelaajalle, joka haluaa pituutta tiiltä mutta myös vähän pysäytysvoimaa lyhyisiin lyönteihin.",
    "construction_pieces": 3,
    "cover_material": "Uretaani (TPU)",
    "spin": "keskitaso",
    "launch": "keskitaso",
    "feel": "keskitaso"
  },
  "Titleist|Dt Trusoft": {
    "short": "Pehmeä kaksikerroksinen Titleist, TruFeelin edeltäjä. Simppeli ja toimiva peruspallo.",
    "description": "DT TruSoft oli Titleistin pehmeä peruspallo ennen TruFeelia. Se on kaksikerroksinen, puristuu helposti ja tuntuu mailassa mukavan pehmeältä.\n\nKierrettä syntyy draiverilla vähän, joten pallo kulkee yleensä suoraan ja rullaa vielä päälle. Hyvä valinta rennolle kierrokselle, aloittelevalle pelaajalle tai kaikille, joilta palloja tuppaa jäämään metsään.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "matala",
    "feel": "pehmeä"
  },
  "Titleist|DT Solo": {
    "short": "Vanha tuttu Titleist punaisesta laatikosta: pehmeä, kestävä ja mutkaton.",
    "description": "DT SoLo on monelle se ensimmäinen Titleist. Punaisesta laatikosta tuttu kaksikerroksinen pallo keräsi vuosien varrella uskollisen fanijoukon, eikä syytä tarvitse kauan etsiä: se on pehmeä, kestää kolhuja ja lentää tasaisesti.\n\nUusinta tekniikkaa tästä ei löydy, mutta ei kaikkeen tarvitakaan. Oiva pallo rennolle kierrokselle ja niille väylille, joiden oikealla puolella on vettä.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Titleist|NXT-Tour": {
    "short": "Titleistin entinen seuragolfarin luottopallo: kolme kerrosta, pituutta ja hyvä tuntuma.",
    "description": "Ennen Tour Softia ja Tour Speediä oli NXT Tour. Se oli Titleistin paras vaihtoehto pelaajalle, joka halusi enemmän kuin peruspallon mutta ei tarvinnut Pro V1:tä.\n\nRakenne on kolmikerroksinen, ja kaksiosainen ydin tuo mukavasti pituutta draiviin. Fusablend-kuori on pehmeämpi kuin perinteinen Surlyn, joten chipatessakin on tuntumaa. Malli on poistunut tuotannosta, mutta peliin se kelpaa edelleen.",
    "construction_pieces": 3,
    "cover_material": "Ionomeeri (Fusablend)",
    "spin": "keskitaso",
    "launch": "keskitaso",
    "feel": "keskitaso"
  },
  "Titleist|NXT-Tour S": {
    "short": "NXT Tourin pehmeämpi versio. S niin kuin soft.",
    "description": "S-kirjain kertoo kaiken oleellisen: tämä on NXT Tourin pehmeämpi sisarmalli. Kerroksia on kaksi, ydin on iso ja kuori vielä vähän pehmeämpi kuin tavallisessa NXT Tourissa.\n\nPallo sopii rauhallisemmalle svingille ja pelaajalle, joka tykkää pehmeästä tuntumasta putatessa. Myöhemmin tämän paikan mallistossa otti Tour Soft, eli jos olet pitänyt siitä, olet täällä tutuilla vesillä.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri (Fusablend)",
    "spin": "keskitaso",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Callaway|Chromesoft 2026": {
    "short": "Callawayn pehmeä premium-pallo uusimpana versiona. Tour-pallon kuori, seuragolfarin puristus.",
    "description": "Chrome Soft on Callawayn uretaanikuorisista palloista se pehmein. Se on tehty pelaajalle, joka haluaa Tour-pallon otteen griinillä mutta jonka svingi kulkee ihmisen vauhtia.\n\nVuoden 2026 malli on kolmikerroksinen. Pallo nousee helposti, tuntuu pehmeältä kaikilla mailoilla ja pysähtyy wedgellä hyvin. Jos Chrome Tour tuntuu sinusta liian kovalta, aloita tästä.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Callaway|Chromesoft 2024": {
    "short": "Pehmeä uretaanipallo, joka antaa anteeksi ja pysähtyy silti griinille.",
    "description": "Vuonna 2024 Callaway jakoi mallistonsa kahtia: Chrome Tour kovempaa lyöville ja Chrome Soft kaikille muille. Se oli hyvä päätös, koska nyt valinta on helppo.\n\nChrome Soft on kolmikerroksinen ja sen pinnassa on pehmeä uretaanikuori. Se sopii parhaiten keskivertoon svinginopeuteen, lentää korkealla ja tuntuu pehmeältä myös huonommin osuneissa lyönneissä. Niitäkin kuulemma joillekin sattuu.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Callaway|Chromesoft 2022": {
    "short": "Chrome Soft kolmikerroksisena: korkea lento, pehmeä osuma ja uretaanin pito.",
    "description": "Vuoden 2022 Chrome Soft oli iso muutos, sillä pallo muuttui nelikerroksisesta kolmikerroksiseksi. Callawayn mukaan uusi ydin hoiti homman yhtä kerrosta vähemmällä.\n\nLopputulos on yksi pehmeimmistä uretaanipalloista, joita premium-luokassa on ollut. Se nousee helposti ilmaan ja tottelee griinin ympärillä. Erinomainen pallo, jos pidät pehmeästä tuntumasta ja haluat silti chipin pysähtyvän.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Callaway|Chromesoft": {
    "short": "Callawayn suosittu pehmeä premium-pallo aiempina vuosimalleina.",
    "description": "Chrome Soft teki pehmeästä Tour-pallosta ison jutun. Ennen sitä premium-pallot olivat yleensä napakoita, ja sitten Callaway todisti, että hyvä pallo saa tuntua myös mukavalta.\n\nTässä myydään aiempia vuosimalleja. Ennen vuotta 2022 tehdyissä on neljä kerrosta ja uudemmissa kolme, mutta idea on sama: pehmeä uretaanikuori, korkea lento ja hyvä ote lyhyissä lyönneissä.",
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Callaway|Chromesoft X": {
    "short": "Chrome Softin napakampi versio nopeammalle svingille. Tour-tason kierrettä ja vauhtia.",
    "description": "Älä anna nimen hämätä: Chrome Soft X on selvästi napakampi kuin tavallinen Chrome Soft. Se on tehty pelaajalle, jolla riittää vauhtia mailassa ja joka haluaa siitä kaiken irti.\n\nNeljä kerrosta, uretaanikuori ja reilusti kierrettä rautalyönteihin. Tourilla tätä pelattiin ennen kuin Chrome Tour X otti sen paikan vuonna 2024. Jos Chrome Soft tuntuu liian pehmeältä, tämä on seuraava askel.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "Callaway|Chromesoft X LS": {
    "short": "Vähemmän kierrettä, enemmän metrejä. LS tulee sanoista low spin.",
    "description": "LS on lyhenne sanoista \"low spin\", ja siinä on koko idea. Pallo on Chrome Soft X, josta on karsittu ylimääräistä kierrettä pitkistä lyönneistä. Se tekee lennosta suoremman ja usein myös pidemmän.\n\nRakenne on nelikerroksinen ja kuori uretaania, joten lyhytpelissä on edelleen Tour-pallon ote. Sopii pelaajalle, joka lyö kovaa ja jonka draivit nousevat ilmapallona taivaalle.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "keskitaso",
    "launch": "keskitaso",
    "feel": "keskitaso"
  },
  "Callaway|ChromeTour": {
    "short": "Callawayn lippulaiva ja suora haastaja Pro V1:lle. Neljä kerrosta ja Tour-tason kontrolli.",
    "description": "Kun Callaway halusi oman Pro V1:nsä, syntyi Chrome Tour. Vuonna 2024 esitelty pallo on malliston ykkönen: nopea, tasaisesti lentävä ja lyhyissä lyönneissä tarkka.\n\nNeljä kerrosta ja ohut uretaanikuori. Tuntuma on napakampi kuin Chrome Softissa, ja lentorata asettuu keskikorkealle. Jos olet aina pelannut Titleistillä, tämä on se pallo, jolla kannattaa kerran käydä vieraissa.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "keskitaso"
  },
  "Callaway|ChromeTour X": {
    "short": "Callawayn napakin Tour-pallo: korkea lento ja maksimaalinen kierre nopealle svingille.",
    "description": "Chrome Tour X on Callawayn vastine Pro V1x:lle. Se lentää korkeammalla ja kiertää enemmän kuin tavallinen Chrome Tour, ja tuntuma on kunnolla napakka.\n\nNeljä kerrosta ja uretaanikuori ovat juuri sitä mitä Tour-pallolta odottaa. Parhaimmillaan pallo on nopealla svingillä. Jos draiverisi kulkee rauhallisemmin, Chrome Tour tai Chrome Soft on todennäköisesti mukavampi.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "kova"
  },
  "Callaway|Chromesoft Triple Track": {
    "short": "Chrome Soft kolmella tähtäysviivalla. Loppuvat selitykset siitä, että putti oli tähdätty väärin.",
    "description": "Tämä on tuttu Chrome Soft, johon on painettu kolme värikästä viivaa. Triple Track auttaa kohdistamaan pallon puttilinjaan, ja moni ei sen jälkeen palaa viivattomaan palloon.\n\nMuuten kaikki on ennallaan: pehmeä tuntuma, uretaanikuori ja korkea lento. Kokeile samalla tähdätä viivat väylän keskelle ennen draivia. Vuosimalli voi vaihdella.",
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Callaway|Chromesoft X Triple Track": {
    "short": "Napakka Chrome Soft X ja kolmen viivan tähtäysapu samassa paketissa.",
    "description": "Chrome Soft X on malliston napakampi versio, ja Triple Track -viivat tekevät siitä myös hyvän puttikaverin. Kolme rinnakkaista viivaa näyttää heti, osoittaako pallo sinne minne luulet.\n\nNeljä kerrosta, uretaanikuori ja reilusti kierrettä rautoihin. Sopii pelaajalle, jolla on vauhtia svingissä mutta joka haluaa ottaa puteista kaiken avun irti.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "Callaway|Chrometour Triple Track": {
    "short": "Callawayn lippulaivapallo tähtäysviivoilla. Tour-tason peli, helpompi linjaus.",
    "description": "Chrome Tour on Callawayn lippulaiva, ja tässä versiossa siihen on painettu Triple Track -viivat. Kolme viivaa auttaa asettamaan pallon puttilinjaan ja tiillä kohti väylää.\n\nPallo on nelikerroksinen, uretaanikuorinen ja lentää keskikorkealla. Peliominaisuudet ovat samat kuin tavallisessa Chrome Tourissa. Viivat eivät lyö puttia puolestasi, mutta poistavat yhden tekosyyn.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "keskitaso"
  },
  "Callaway|Chrometour X Triple Track": {
    "short": "Korkealle lentävä Chrome Tour X ja kolme viivaa, jotka näyttävät suunnan.",
    "description": "Nopealle svingille tehty Chrome Tour X, jossa on lisäksi Triple Track -tähtäysviivat. Pallo lentää korkealla, kiertää paljon ja tuntuu napakalta.\n\nRakenteessa on neljä kerrosta ja pinnassa ohut uretaanikuori. Viivoista on eniten iloa puteissa, mutta niillä voi tähdätä myös par-kolmosten tiillä. Hyvä valinta kovaa lyövälle pelaajalle, joka on tarkka linjoistaan.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "kova"
  },
  "Callaway|ChromeTour Truvis": {
    "short": "Chrome Tour jalkapallomaisella Truvis-kuviolla. Näet pallon pyörivän.",
    "description": "Truvis-kuvio näyttää hauskalta, mutta siitä on hyötyäkin. Kuvio tekee pallosta helpomman seurata, ja chippiä tai puttia katsoessa näet heti, miten pallo pyörii.\n\nKuoren alla on Callawayn lippulaiva Chrome Tour: neljä kerrosta, uretaanikuori ja keskikorkea lento. Eikä kukaan peliryhmässä lyö vahingossa sinun palloasi.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "keskitaso"
  },
  "Callaway|Chromesoft Truvis": {
    "short": "Chrome Soft tutulla Truvis-kuviolla. Hauskan näköinen ja oikeasti hyvä pallo.",
    "description": "Näyttää pieneltä jalkapallolta, pelaa kuin premium-pallo. Truvis on Callawayn kuviointi, jonka ansiosta pallo erottuu nurmelta ja pyörimisen näkee paljaalla silmällä.\n\nItse pallo on pehmeä, uretaanikuorinen Chrome Soft, joka lentää korkealla ja pysähtyy lyhyissä lyönneissä hyvin. Loistava myös lyhytpelin harjoitteluun, kun kierteen todella näkee. Väri ja vuosimalli voivat vaihdella.",
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Callaway|Chromesoft Truvis Keltamustat": {
    "short": "Keltamusta Truvis erottuu kaikkialla. Taatusti ainoa laatuaan lähdössäsi.",
    "description": "Jos golfpallolla voi olla asennetta, sitä on tässä. Keltamusta Truvis-kuvio näkyy raffissa, ilmassa ja kolmen väylän päähän.\n\nPelillisesti kyse on tavallisesta Chrome Softista eli pehmeästä uretaanikuorisesta pallosta, jossa on korkea lento ja hyvä ote griinin ympärillä. Kuvio auttaa myös näkemään, pyöriikö puttisi puhtaasti. Vuosimalli voi vaihdella.",
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Callaway|Chromesoft Truvis “Erikoisemmat”": {
    "short": "Truvis-palloja harvinaisemmilla kuvioilla ja väreillä. Keräilijälle tai persoonalliselle pelaajalle.",
    "description": "Tähän on koottu Chrome Soft Truvis -pallot, joissa on tavallisesta poikkeava kuvio tai väritys. Mitä tarkalleen saat, on osa hauskuutta.\n\nKuvion alla on tuttu Chrome Soft: pehmeä tuntuma, uretaanikuori ja korkea lento. Voit siis hyvin pelata näillä, vaikka osa päätyy varmasti hyllyyn tai lahjaksi golfkaverille. Vuosimalli ja kuviot vaihtelevat.",
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Callaway|Chromesoft X Truvis": {
    "short": "Napakka Chrome Soft X Truvis-kuviolla. Tour-tason peliä pilke silmäkulmassa.",
    "description": "Vakava pallo, vähemmän vakava ulkonäkö. Chrome Soft X on nelikerroksinen, uretaanikuorinen ja nopeammalle svingille tehty pallo. Truvis-kuvio tekee siitä helpon tunnistaa ja seurata.\n\nKierrettä irtoaa raudoilla ja wedgeillä reilusti, ja kuvion ansiosta sen myös näkee. Tuntuma on napakampi kuin tavallisessa Chrome Softissa. Väri ja vuosimalli voivat vaihdella.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "Callaway|Chromesoft Keltaiset": {
    "short": "Pehmeä Chrome Soft keltaisena. Vähemmän etsimistä, enemmän pelaamista.",
    "description": "Keltainen Chrome Soft on sama pehmeä premium-pallo kuin valkoinen, vain helpompi löytää. Hämärällä syyskierroksella ero on yllättävän iso.\n\nUretaanikuori antaa hyvän otteen griinin ympärillä, lento on korkea ja tuntuma pehmeä. Mukava valinta pelaajalle, joka haluaa laadukkaan pallon mutta myös nähdä mihin se lensi. Vuosimalli voi vaihdella.",
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Callaway|Supersoft 2022-2026": {
    "short": "Yksi maailman suosituimmista pehmeistä palloista. Kevyt lyödä, suora ja reippaan pituinen.",
    "description": "Supersoft on ollut vuodesta toiseen yksi myydyimmistä palloista, ja syy on yksinkertainen: sitä on kiva lyödä. Pallo on todella pehmeä, nousee helposti ilmaan ja kulkee suoraan.\n\nKaksikerroksinen rakenne ja matala puristus tarkoittavat, että pallosta saa tehoja irti myös rauhallisemmalla svingillä. Wedgellä se ei pure kuin uretaanipallo, mutta moni ottaa vaihdossa mieluummin suoremmat draivit. Vuosimallit 2022–2026.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeriseos",
    "spin": "matala",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Callaway|Supersoft": {
    "short": "Pehmeä, suora ja helppo. Callawayn kestosuosikki aiempina vuosimalleina.",
    "description": "Jos kysyt seurakaverilta suositusta helpoksi peruspalloksi, vastaus on aika usein Supersoft. Se tuntuu mailassa pehmeältä ja lentää korkealla ilman, että siihen tarvitsee takoa voimaa.\n\nKerroksia on kaksi ja puristus on malliston matalimpia. Pitkissä lyönneissä kierrettä on vähän, joten sivulle karkaavat lyönnit eivät karkaa aivan niin pahasti. Tässä myydään aiempia vuosimalleja.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeriseos",
    "spin": "matala",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Callaway|ERC Soft Triple Track": {
    "short": "Pituutta ja pehmeyttä samassa pallossa, ja kolme viivaa puttien tähtäämiseen.",
    "description": "ERC Soft on Callawayn malli pelaajalle, joka haluaa pitkän pallon mutta ei halua luopua pehmeydestä. Mallistossa se asettuu Supersoftin ja Chrome Softin väliin.\n\nKerroksia on kolme ja kuori on hybridi, joka antaa lyhytpeliin vähän enemmän otetta kuin tavallinen ionomeeri. Triple Track -viivat auttavat linjaamaan putin ja draivin. Vaikea keksiä syytä olla kokeilematta, jos Supersoft tuntuu jo tutulta.",
    "construction_pieces": 3,
    "cover_material": "Hybridi",
    "spin": "keskitaso",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Callaway|Superhot": {
    "short": "Kolmikerroksinen distance-pallo. Tehty kulkemaan, ei jäämään miettimään.",
    "description": "Superhot on Callawayn mutkaton pituuspallo. Kolmikerroksinen rakenne ja nopea ydin on viritetty siihen, että pallo lähtee lujaa ja pysyy ilmassa pitkään.\n\nIonomeerikuori kestää hyvin käyttöä. Griinin ympärillä pallo rullaa enemmän kuin uretaanikuoriset serkkunsa, joten chipit kannattaa pudottaa vähän lyhyemmäksi. Reilu valinta pelaajalle, joka laskee metrejä mieluummin kuin kierroksia minuutissa.",
    "construction_pieces": 3,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "Callaway|Warbird": {
    "short": "Suoraviivainen distance-pallo. Kova, kestävä ja menee lujaa.",
    "description": "Warbird ei esitä olevansa Tour-pallo. Se on kaksikerroksinen, tuntumaltaan napakka pituuspallo, jossa on iso ydin ja kestävä ionomeerikuori.\n\nPallo lentää korkealla ja kiertää vähän, eli se on omiaan pitkille ja leveille väylille. Aloittelijalle ja satunnaiselle pelaajalle oikein kelpo pallo, eikä harmita ihan niin paljon, kun yksi uppoaa lampeen.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "korkea",
    "feel": "kova"
  },
  "Callaway|HX Diablo Tour": {
    "short": "Callawayn klassikko, jossa kuoppien tilalla on kuusikulmioita. Kolme kerrosta ja asennetta.",
    "description": "Diablo-sarja muistetaan kovista lupauksista ja vielä kovemmasta nimestä. HX Diablo Tour on sarjan monipuolisempi malli: kolmikerroksinen pallo, joka antaa enemmän kontrollia lyhyisiin lyönteihin kuin tavallinen Diablo.\n\nHX viittaa pinnan kuusikulmaiseen kuviointiin, jolla Callaway korvasi perinteiset pyöreät kuopat. Malli on jo poistunut tuotannosta, mutta hyväkuntoinen yksilö lentää yhä mainiosti.",
    "construction_pieces": 3,
    "cover_material": "Ionomeeriseos",
    "spin": "keskitaso",
    "launch": "keskitaso",
    "feel": "keskitaso"
  },
  "Srixon|Z-Star 2026": {
    "short": "Srixonin Tour-pallo uusimpana versiona. Paljon kierrettä ja pehmeä tuntuma.",
    "description": "Z-Star on Srixonin lippulaiva ja monen mielestä premium-luokan aliarvostetuin pallo. Srixonin omissa palloissa tämä on se, joka kiertää griinin ympärillä eniten.\n\nKerroksia on kolme ja pinnassa on hyvin ohut uretaanikuori. Lento on keskikorkea ja tuntuma pehmeä. Jos tykkäät nähdä wedgen pysähtyvän lipun viereen, tai edes samalle griinille, Z-Star on hyvä kumppani.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Srixon|Z-Star 2024": {
    "short": "Tour-tason pallo pelaajalle, joka tekee tuloksensa lyhytpelillä.",
    "description": "Kaikkien ei tarvitse pelata samalla pallolla. Z-Star on oikea Tour-pallo, jonka paras puoli näkyy sadan metrin sisällä: kierrettä ja kontrollia riittää.\n\nKolmikerroksinen rakenne, ohut uretaanikuori ja pehmeä tuntuma. Pallo ei vaadi aivan huippunopeaa svingiä, joten hyvä seuragolfarikin saa siitä paljon irti.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Srixon|Z-Star": {
    "short": "Srixonin pehmeä Tour-pallo aiempina vuosimalleina. Kova kaveri griinin ympärillä.",
    "description": "Z-Starilla on uskollinen fanijoukko, ja useimmat heistä löysivät pallon vahingossa. Yksi kokeilukierros, muutama hyvin pysähtynyt chippi, ja vaihto oli siinä.\n\nKolme kerrosta, ohut uretaanikuori, keskikorkea lento ja pehmeä tuntuma. Tässä myydään aiempia vuosimalleja, joten vuosikerta voi vaihdella.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Srixon|Z-Star XV": {
    "short": "Z-Starin nopeampi ja napakampi versio. Pituutta kovalle svingille, kontrollia lyhyeen peliin.",
    "description": "XV on Z-Starin urheiluversio. Se on napakampi, lentää korkeammalla ja on tehty pelaajalle, jolla draiveri liikkuu lujaa. PGA Tourilla se on Titleistin mallien jälkeen yksi pelatuimmista palloista.\n\nUretaanikuori hoitaa lyhytpelin, vaikka pääpaino on vauhdissa. Vuosimallista riippuen kerroksia on kolme tai neljä. Jos svingisi on rauhallisempi, tavallinen Z-Star tuntuu todennäköisesti mukavammalta.",
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "Srixon|Z-Star Keltaiset": {
    "short": "Tour-tason Z-Star keltaisena. Pysähtyy griinille ja löytyy sieltä myös.",
    "description": "Srixonin Tour Yellow on niitä keltaisen sävyjä, jotka oikeasti näkyvät. Pallo on muuten sama Z-Star kuin valkoinen: kolme kerrosta, ohut uretaanikuori ja paljon kierrettä lyhyissä lyönneissä.\n\nJos olet ajatellut, että keltaiset pallot ovat vain halpoja distance-palloja, tämä korjaa käsityksen. Vuosimalli voi vaihdella.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Srixon|Z-Star XV Keltaiset": {
    "short": "Nopea Z-Star XV näkyvänä keltaisena. Lyö kovaa ja näe mihin meni.",
    "description": "Kun pallo lähtee lujaa, on kiva nähdä mihin se menee. Z-Star XV on Srixonin nopeammalle svingille tehty Tour-pallo, ja keltaisena sitä on helppo seurata.\n\nLento on korkea, tuntuma napakampi kuin tavallisessa Z-Starissa ja uretaanikuori pitää lyhytpelin hallinnassa. Vuosimalli ja sen myötä kerrosten määrä voivat vaihdella.",
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "Srixon|Soft Feel 2024-2026": {
    "short": "Pehmeä ja suora peruspallo Srixonilta. Todella paljon palloa pienellä vaivalla.",
    "description": "Nimi ei valehtele. Soft Feel on pehmeä, kaksikerroksinen pallo, jonka matala puristus sopii hyvin rauhallisemmalle svingille.\n\nPitkissä lyönneissä kierrettä on vähän, joten pallo kulkee suoraan. Putatessa tuntuma on miellyttävän pehmeä. Loistava valinta aloittelijalle, kerran viikossa pelaavalle ja kaikille, jotka eivät halua tehdä pallon valinnasta tiedettä. Vuosimallit 2024–2026.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Srixon|Soft Feel": {
    "short": "Srixonin pehmeä suosikki aiempina vuosimalleina. Helppo, suora ja mukava.",
    "description": "Soft Feel on ollut Srixonin mallistossa pitkään, koska se toimii. Kaksi kerrosta, pehmeä ydin ja kestävä ionomeerikuori. Siinä se.\n\nPallo sopii parhaiten rauhalliselle tai keskinopealle svingille, lentää suoraan ja tuntuu pehmeältä putterissa. Tässä myydään aiempia vuosimalleja, joten merkinnät voivat hieman vaihdella.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Srixon|AD333": {
    "short": "Eurooppalaisten seuragolfarien kestosuosikki: pitkä, tasainen ja hyvän tuntuinen.",
    "description": "AD333 on niitä palloja, joita löytyy jokaisen seuran klubitalolta ja joka toisesta bägistä. Se on kaksikerroksinen yleispallo, jossa pituus ja tuntuma ovat hyvässä tasapainossa.\n\nSe on aavistuksen napakampi kuin Soft Feel ja sopii siksi mukavasti myös vähän reippaammalle svingille. Jos haluat yhden hyvän peruspallon etkä jaksa vertailla, tämä on turvallinen valinta.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "Srixon|Distance": {
    "short": "Lupaa pituutta ja pitää sanansa. Kestävä kaksikerroksinen distance-pallo.",
    "description": "Joskus tuotenimi on koko tuotekuvaus. Srixon Distance on tehty lentämään pitkälle: kaksi kerrosta, nopea ydin ja kestävä kuori.\n\nTuntuma on napakka ja kierrettä on vähän, joten griinille kannattaa jättää vähän rullausvaraa. Hyvä pallo aloittelijalle, treenikierroksille ja pitkille väylille, joilla ei tarvita hienostelua.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "korkea",
    "feel": "kova"
  },
  "Srixon|Q-Star Tour": {
    "short": "Tour-pallon uretaanikuori ja kolme kerrosta, mutta pehmeämpänä. Seuragolfarin täsmäpallo.",
    "description": "Q-Star Tour on tehty pelaajalle, joka haluaa wedgellään pysäytysvoimaa mutta jonka svingi ei ole Tour-tasoa. Eli aika monelle meistä.\n\nKolme kerrosta, ohut uretaanikuori ja selvästi Z-Staria pehmeämpi puristus. Lyhytpelissä eron ionomeeripalloon huomaa nopeasti. Jos haluat kokeilla ensimmäistä kertaa \"oikeaa\" uretaanipalloa, tämä on erinomainen paikka aloittaa.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Srixon|Ultisoft": {
    "short": "Srixonin pehmein pallo. Kun Soft Feel ei ole tarpeeksi soft.",
    "description": "Srixon teki pehmeän pallon ja sitten vielä pehmeämmän. UltiSoftin puristus on malliston matalin, joten se lähtee kevyesti liikkeelle myös rauhallisella svingillä.\n\nKaksikerroksinen rakenne pitää kierteen kurissa ja lennon suorana. Suosittelemme erityisesti pelaajalle, joka tykkää hiljaisesta, pehmeästä osumasta ja jonka peli on enemmän rytmiä kuin voimaa.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "TaylorMade|TP5 2026": {
    "short": "Viisi kerrosta ja TaylorMaden suurin Tour-pallon ydin. Pehmeämpi TP5-kaksikon pallo.",
    "description": "Useimmissa premium-palloissa on kolme tai neljä kerrosta. TaylorMade laittoi viisi. Jokaisella on oma tehtävänsä: sisemmät tuovat vauhtia, uloimmat kontrollia.\n\nVuoden 2026 mallissa ydin on suurempi kuin yhdessäkään aiemmassa TaylorMaden Tour-pallossa, ja maalipintakin hiottiin tasaisemmaksi. TP5 on kaksikosta se pehmeämpi ja lyhytpelissä enemmän kiertävä. Jos emmit TP5:n ja TP5x:n välillä ja rakastat wedgejäsi, ota tämä.",
    "construction_pieces": 5,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "TaylorMade|TP5 2024": {
    "short": "Viisikerroksinen Tour-pallo pehmeällä tuntumalla. Pro V1:n kovimpia haastajia.",
    "description": "Jos haluat joskus kokeilla jotain muuta kuin Pro V1:tä, TP5 on hyvä paikka aloittaa. Pallo on pehmeä, kiertää lyhytpelissä reilusti ja on silti tiillä nopea.\n\nSalaisuus on viisi kerrosta, joiden päällä on valettu uretaanikuori. Vuoden 2024 mallissa ydintä uudistettiin niin, että osumasta tuli pehmeämmän kuuloinen. Sopii monenlaiselle pelaajalle, kunhan svingissä on vähän vauhtia.",
    "construction_pieces": 5,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "TaylorMade|TP5 2019-2023": {
    "short": "Viiden kerroksen TP5 vuosilta 2019–2023. Edelleen täyttä Tour-tasoa.",
    "description": "TP5 teki viisikerroksisesta pallosta TaylorMaden tavaramerkin. Vuosien 2019–2023 mallit ovat edelleen täyttä Tour-tasoa, eikä kentällä kukaan kysy vuosikertaa.\n\nPallo tuntuu pehmeältä, lentää keskikorkealla ja ottaa wedgellä hyvin kiinni. Hyvä tapa kokeilla, mitä viisi kerrosta tekee omalle pelille.",
    "construction_pieces": 5,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "TaylorMade|TP5": {
    "short": "TaylorMaden viisikerroksinen Tour-pallo. Pehmeä osuma ja hyvä ote griinillä.",
    "description": "Viisi kerrosta golfpallossa kuulostaa liioittelulta, kunnes pallolla pelaa. TP5 on tiillä nopea ja griinin ympärillä pehmeä, eli juuri sitä mitä Tour-pallolta toivoo.\n\nPinnassa on uretaanikuori, lento on keskikorkea ja kierrettä riittää lyhyisiin lyönteihin. Vuosimalli voi vaihdella, resepti ei.",
    "construction_pieces": 5,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "TaylorMade|TP5X 2026": {
    "short": "TaylorMaden nopein Tour-pallo. Viisi kerrosta ja kaasu pohjassa.",
    "description": "TP5 tai TP5x? X on se nopeampi. Se on tuntumaltaan napakampi, kiertää pitkissä lyönneissä vähemmän ja on tehty pelaajalle, joka haluaa pituutta tinkimättä Tour-tason lyhytpelistä.\n\nVuoden 2026 mallissa on viisi kerrosta, uretaanikuori ja entistä tasaisempi maalipinta, jonka tarkoitus on pitää lento samanlaisena lyönnistä toiseen. Kovaa lyövälle pelaajalle todella houkutteleva pallo.",
    "construction_pieces": 5,
    "cover_material": "Uretaani",
    "spin": "keskitaso",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "TaylorMade|TP5X 2024": {
    "short": "Nopea, napakka ja pitkä. Tour-pallo pelaajalle, joka tykkää lyödä draiveria.",
    "description": "TP5x on kaksikon pituusmies. Se on napakampi kuin TP5 ja lähtee mailasta lujaa, eikä kierrettä kerry pitkiin lyönteihin turhaan.\n\nViisikerroksinen rakenne ja uretaanikuori takaavat, että lyhytpeli pysyy mukana. Jos svingisi on nopea ja pidät napakasta osumasta, tämä kannattaa valita ennen tavallista TP5:tä.",
    "construction_pieces": 5,
    "cover_material": "Uretaani",
    "spin": "keskitaso",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "TaylorMade|TP5X 2019-2023": {
    "short": "Vuosien 2019–2023 TP5x: viisi kerrosta, paljon vauhtia ja Tour-tason kuori.",
    "description": "Pari vuotta vanhempi TP5x on edelleen erittäin nopea pallo. Fysiikan lait eivät ole muuttuneet, ja viisi kerrosta on yhä enemmän kuin useimmissa kilpailijoissa.\n\nTuntuma on napakka, lento reipas ja uretaanikuori tuo otetta wedgeihin. Hyvä valinta pelaajalle, joka hakee pituutta mutta haluaa pallon myös pysähtyvän.",
    "construction_pieces": 5,
    "cover_material": "Uretaani",
    "spin": "keskitaso",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "TaylorMade|TP5X": {
    "short": "TP5:n nopeampi versio. Napakka tuntuma ja pitkä lento viidellä kerroksella.",
    "description": "X-kirjain tarkoittaa TaylorMadella vauhtia. TP5x on napakampi ja vähemmän kiertävä kuin TP5, joten se on omiaan pelaajalle, joka hakee lisää metrejä tiiltä.\n\nRakenteessa on viisi kerrosta ja pinnassa uretaanikuori, joka pitää lyhytpelin Tour-tasolla. Vuosimalli voi vaihdella.",
    "construction_pieces": 5,
    "cover_material": "Uretaani",
    "spin": "keskitaso",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "TaylorMade|Tour Response": {
    "short": "TP5:n pikkuveli: uretaanikuori ja pehmeä tuntuma ilman, että svingin pitää olla Tourilta.",
    "description": "Tour Response on TaylorMaden vastaus toiveeseen \"haluan Tour-pallon, mutta en ole Tourilla\". Siinä on uretaanikuori kuten TP5:ssä, mutta pallo on pehmeämpi ja helpompi rauhallisemmalle svingille.\n\nKerroksia on kolme. Pallo pysähtyy chipeissä ja pitcheissä selvästi paremmin kuin ionomeerikuoriset pallot, ja putatessa se tuntuu mukavan pehmeältä. Yksi parhaista ensiaskelista uretaanipallojen maailmaan.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "TaylorMade|Distance+": {
    "short": "Edullisen pään pituuspallo TaylorMadelta. Kestää, lentää ja löytää perille.",
    "description": "Distance+ on nimensä mukainen. Kaksi kerrosta, nopea ydin ja kestävä kuori, jonka aerodynamiikka on viritetty kantamaan pitkälle.\n\nTämä ei ole lyhytpelin taikuri, vaan pallo jolla lyödään reippaasti eikä mietitä liikaa. Passaa hyvin aloittelijalle, kesämökin lähikentälle ja kierrokselle, jolla vesiesteitä on enemmän kuin haluaisi muistaa.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "Wilson Staff|Model": {
    "short": "Wilsonin Tour-pallo neljällä kerroksella. Harvinaisempi valinta, vakavasti otettava pallo.",
    "description": "Wilson Staff Model on pallo, jota harva osaa ajatella ja moni yllättyy kokeiltuaan. Se on nelikerroksinen Tour-pallo ohuella uretaanikuorella, samassa sarjassa kuin Pro V1 ja Chrome Tour.\n\nPallo lentää tasaisesti ja kiertää lyhyissä lyönneissä reilusti. Model X:ään verrattuna se on hieman pehmeämpi. Hyvä valinta pelaajalle, joka haluaa Tour-tasoa mutta ei samaa palloa kuin kaikilla muilla.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "keskitaso"
  },
  "Wilson Staff|Model X": {
    "short": "Staff Modelin napakampi versio nopealle svingille.",
    "description": "Tuttu kaava: X tarkoittaa napakampaa ja nopeampaa. Staff Model X on Wilsonin Tour-pallo pelaajalle, jolla mailanpään nopeutta riittää.\n\nNeljä kerrosta, ohut valettu uretaanikuori ja reilusti kierrettä lyhytpeliin. Wilsonin oma puristuslukema on noin 100, eli kyse on oikeasti napakasta pallosta. Rauhallisemmalle svingille suosittelemme mieluummin Staff Modelia tai Triadia.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "korkea",
    "feel": "kova"
  },
  "Wilson Staff|Professional": {
    "short": "Pehmeä uretaanipallo, jossa on Tour-pallon kuori ja poikkeuksellisen matala puristus.",
    "description": "Wilson lanseerasi Duo Professionalin maailman pehmeimpänä kolmikerroksisena uretaanipallona. Puristus on noin 60, kun tyypillinen Tour-pallo liikkuu 90:n tienoilla.\n\nMitä se tarkoittaa kentällä? Pallo tuntuu pehmeältä ja puristuu rauhallisellakin svingillä, mutta uretaanikuoren ansiosta chipit silti tottelevat. Mainio yhdistelmä, jota ei tule vastaan joka hyllyssä.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "keskitaso",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Wilson Staff|Triad": {
    "short": "Kolme yhtä tiheää kerrosta. Pallo pelaajalle, joka metsästää alle 80 lyönnin kierrosta.",
    "description": "Wilson teki Triadin pelaajalle, joka yrittää alittaa 80 lyöntiä. Se ei takaa tulosta, mutta idea on fiksu: kaikki kolme kerrosta ovat yhtä tiheää materiaalia, joten pallo on tasapainossa ja rullaa puhtaasti.\n\nPinnassa on ohut uretaanikuori, joka antaa lyhytpeliin kunnon otteen. Puristus on keskitasoa eli sopii hyvin tavalliselle seurapelaajalle. Yksi mielenkiintoisimmista palloista keskihintaluokassa.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "keskitaso"
  },
  "Wilson Staff|Duo Soft": {
    "short": "Yksi maailman pehmeimmistä golfpalloista. Kuin löisi vaahtokarkkia, mutta pidemmälle.",
    "description": "Wilson on tehnyt pehmeistä palloista erikoisalansa, ja Duo Soft on siitä paras esimerkki. Puristus on alle 40, kun monella peruspallolla se on 60–80.\n\nKäytännössä se tarkoittaa todella pehmeää osumaa ja palloa, joka lähtee kevyesti liikkeelle rauhallisemmallakin svingillä. Kaksikerroksinen rakenne pitää lennon suorana. Erittäin mukava pallo senioreille, junioreille ja kaikille, joiden ranteet arvostavat hellyyttä.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Wilson Staff|Dx2 Soft": {
    "short": "Ennätyspehmeä pituuspallo Wilsonilta. Puristus vain 29.",
    "description": "DX2 Softia on kutsuttu maailman pehmeimmäksi golfpalloksi, ja puristuslukemalla 29 väite on helppo uskoa. Vertailun vuoksi Tour-palloissa luku on yleensä 90–100.\n\nKaksikerroksinen rakenne pitää kierteen vähäisenä tiiltä ja tuntuman pehmeänä griinillä. Hyvin nopealle svingille pallo voi tuntua liian pehmeältä, mutta rauhalliselle rytmille se on nappivalinta.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Bridgestone|Tour B X": {
    "short": "Bridgestonen napakka Tour-pallo kovaa lyövälle. Pituutta ja kontrollia yli 105 mph:n svingille.",
    "description": "Bridgestone tekee pallon valinnasta helppoa. Jos draiverisi mailanpään nopeus on yli 105 mph, katso X-malleja. Jos alle, katso R-malleja. Tour B X on niistä se napakin ja pisin.\n\nKolme kerrosta ja uretaanikuori, jonka Bridgestone on kehittänyt toimimaan napakasti draiverilla ja pehmeämmin lyhyissä lyönneissä. Ei tiedä nopeuttaan? Jos draivisi ei yleensä kanna yli 230 metriä, kokeile mieluummin Tour B RX:ää.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "kova"
  },
  "Bridgestone|Tour B XS": {
    "short": "Tour B X:n pehmeämpi ja enemmän kiertävä versio nopealle svingille.",
    "description": "Tour B XS on Bridgestonen Tour-pallo tuntumapelaajalle. Se on tehty nopealle svingille, mutta X-malliin verrattuna se on pehmeämpi ja kiertää griinin ympärillä enemmän.\n\nRakenne on kolmikerroksinen ja kuori uretaania. Jos sinulla on vauhtia mutta teet tuloksesi wedgeillä ja putterilla, tämä on Bridgestonen mallistosta se oikea. Valitettavasti lyhytpeli pitää edelleen hankkia itse.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Bridgestone|Tour B RX": {
    "short": "Tour-pallo tavallisen golfarin svingille. Suunniteltu alle 105 mph:n mailanpäänopeudelle.",
    "description": "Suurin osa Tour-palloista on tehty Tour-pelaajille. Tour B RX on tehty meille muille: Bridgestone on suunnitellut sen alle 105 mph:n svingille, ja siihen kuuluu valtaosa golfareista.\n\nKolme kerrosta ja uretaanikuori, mutta matalampi puristus kuin X-malleissa. Saat pituutta tiiltä ilman väkisin lyömistä ja silti Tour-pallon otteen griinille. Todella järkevä valinta seuragolfarille.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Bridgestone|e12": {
    "short": "Kolmikerroksinen pallo, joka haluaa mennä suoraan. Hyvä kaveri slaissin kanssa kamppailevalle.",
    "description": "e12 on Bridgestonen pallo pelaajalle, joka on valmis siirtymään peruspallosta vähän eteenpäin. Kaksikerroksisen e6:n sijaan tässä on kolme kerrosta, ja ylimääräinen välikerros tuo lisää otetta rautalyönteihin.\n\nKierrettä syntyy pitkissä lyönneissä vähän, joten pallo pysyy paremmin linjalla. Surlyn-kuori kestää hyvin. Se ei paranna slaissia, mutta voi kaventaa sitä.",
    "construction_pieces": 3,
    "cover_material": "Surlyn",
    "spin": "matala",
    "launch": "keskitaso",
    "feel": "keskitaso"
  },
  "Bridgestone|e6 2022-2024": {
    "short": "Pehmeä ja suora Bridgestone vuosilta 2022–2024. Seuragolfarin helppo valinta.",
    "description": "e6 on ollut Bridgestonen myyntihitti vuodesta 2005, ja maine perustuu yhteen asiaan: pallo lentää suoraan.\n\nVuosien 2022–2024 malli on kaksikerroksinen. Iso, pehmeä ydin puristuu helposti myös maltillisella svingillä, ja ohut Surlyn-kuori kestää kierroksesta toiseen. Erittäin hyvä pallo pelaajalle, joka viihtyy mieluummin väylällä kuin sen vieressä.",
    "construction_pieces": 2,
    "cover_material": "Surlyn",
    "spin": "matala",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Bridgestone|e6": {
    "short": "Bridgestonen kestosuosikki aiempina vuosimalleina. Suora lento ja pehmeä tuntuma.",
    "description": "Pehmeä, suora ja vaivaton. Sillä reseptillä e6 on kerännyt faneja jo parikymmentä vuotta.\n\nTässä myydään aiempia vuosimalleja. Ennen vuotta 2019 pallo oli kolmikerroksinen ja sen jälkeen kaksikerroksinen, mutta luonne on pysynyt samana: vähän kierrettä pitkissä lyönneissä ja pehmeä osuma. Mukava pallo tavalliselle svingille.",
    "cover_material": "Surlyn",
    "spin": "matala",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Bridgestone|e6 Keltaiset": {
    "short": "Suoraan lentävä e6 keltaisena. Kaksi hyvää syytä olla etsimättä palloa.",
    "description": "Pallo, joka lentää suoraan, on jo puoli voittoa. Pallo, joka lentää suoraan ja on kirkkaan keltainen, säästää lähtöryhmältäsi monta minuuttia.\n\ne6 on pehmeä, maltilliselle svingille sopiva pallo, jossa on vähän kierrettä pitkissä lyönneissä ja kestävä Surlyn-kuori. Vuosimalli ja kerrosten määrä voivat vaihdella.",
    "cover_material": "Surlyn",
    "spin": "matala",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Bridgestone|e6 Lady": {
    "short": "Rauhallisemmalle svingille viritetty e6. Pehmeä osuma ja helppo nousu.",
    "description": "e6 Lady on Bridgestonen pehmeä pallo rauhallisemmalle svingille. Nimestä huolimatta pallo ei kysy, kuka sitä lyö: jos mailanpään nopeus on maltillinen, tästä on apua.\n\nPallo puristuu helposti, nousee mukavasti ilmaan ja tuntuu pehmeältä myös putatessa. Kierrettä on vähän, joten suunta pysyy hallinnassa.",
    "cover_material": "Surlyn",
    "spin": "matala",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Bridgestone|e6 soft": {
    "short": "e6:n vielä pehmeämpi versio. Korkea lento ja todella kevyt osuma.",
    "description": "Bridgestone otti suositun e6:n ja teki siitä pehmeämmän. e6 Softin puristus on alle 40, eli olemme samoissa lukemissa maailman pehmeimpien pallojen kanssa.\n\nKaksikerroksinen rakenne, iso pehmeä ydin ja saumaton Surlyn-kuori. Pallo nousee korkealle ja kiertää vähän, joten se antaa mukavasti anteeksi. Sopii parhaiten rauhalliselle ja keskinopealle svingille.",
    "construction_pieces": 2,
    "cover_material": "Surlyn",
    "spin": "matala",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Bridgestone|Treosoft": {
    "short": "Pehmeä ja edullinen perus-Bridgestone rennolle kierrokselle.",
    "description": "TreoSoft on Bridgestonen mutkaton peruspallo: pehmeä tuntuma, vähän kierrettä ja kestävä kuori.\n\nErityistä tuotekehitystarinaa tästä ei saa väännettyä, eikä tarvitse. Se on hyvän merkin pehmeä pallo, jolla on mukava pelata ja jonka menettäminen ei pilaa iltaa. Sopii aloittelijalle, satunnaiselle pelaajalle ja kesäkierrokselle kavereiden kanssa.",
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Vice|Vice Pro": {
    "short": "Saksalaisen haastajan hittipallo: kolme kerrosta, uretaanikuori ja asenne kohdillaan.",
    "description": "Vice on münchenläinen merkki, joka päätti myydä Tour-tason palloja ilman Tour-tason mainosbudjettia. Pro on malliston ydin, ja sitä verrataan jatkuvasti Pro V1:een.\n\nVertailu ei ole tuulesta temmattu: kolme kerrosta, ohut valettu uretaanikuori ja hyvä ote lyhyissä lyönneissä. Jos olet pelannut aina samaa merkkiä, Vice Pro on hyvä syy olla vähän uskoton.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "keskitaso"
  },
  "Vice|Vice Pro Plus": {
    "short": "Vicen kovin Tour-pallo. Neljä kerrosta nopealle svingille.",
    "description": "Pro Plus on Vicen vastine Pro V1x:n tyyppisille palloille. Se on nelikerroksinen, tuntumaltaan napakka ja tehty pelaajalle, jolla on vauhtia svingissä.\n\nUretaanikuori tuo kierrettä wedgeihin, ja ylimääräinen kerros pitää pitkät lyönnit kurissa. Vicen oma puristuslukema on 100, joten rauhallisemmalle svingille suosittelemme mieluummin tavallista Prota tai Pro Airia.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "kova"
  },
  "Vice|Vice Drive": {
    "short": "Vicen peruspallo: kestävä, pitkä ja mutkaton.",
    "description": "Kaikki eivät tarvitse uretaanikuorta. Vice Drive on kaksikerroksinen distance-pallo, jossa on kestävä Surlyn-kuori ja kaikki painotus pituudessa.\n\nTuntuma on napakka ja pallo rullaa hyvin. Griinin ympärillä se ei tee temppuja, mutta tiiltä se on omassa elementissään. Hyvä valinta pelaajalle, joka haluaa coolin merkin ilman turhaa hienostelua.",
    "construction_pieces": 2,
    "cover_material": "Surlyn",
    "spin": "matala",
    "launch": "keskitaso",
    "feel": "kova"
  },
  "Vice|Vice Tour": {
    "short": "Kolme kerrosta ja kestävä kuori. Vicen välimalli, joka pitää linjansa.",
    "description": "Nimestä huolimatta Vice Tour ei ole malliston Tour-pallo, vaan järkevä välimalli Driven ja Pron välissä. Kolmas kerros tuo vähän lisää monipuolisuutta ja Surlyn-kuori kestävyyttä.\n\nPitkissä lyönneissä kierrettä on vähän, joten pallo kulkee suoraan. Sopii pelaajalle, joka haluaa enemmän kuin peruspallon mutta kuluttaa palloja sen verran, että kestävyydellä on väliä.",
    "construction_pieces": 3,
    "cover_material": "Surlyn",
    "spin": "matala",
    "launch": "keskitaso",
    "feel": "kova"
  },
  "Vice|Vice Pro Soft": {
    "short": "Vicen pehmeä uretaanipallo. Tour-pallon kuori rauhallisemmalle svingille.",
    "description": "Pro Soft on Vice Pro pehmeämpänä. Kerroksia on kolme ja kuori on uretaania, mutta puristus on matalampi, joten pallosta saa paljon irti myös ilman Tour-pelaajan vauhtia.\n\nTuntuma on miellyttävän pehmeä putterista draiveriin, ja lyhyissä lyönneissä kierrettä on tarjolla. Myöhemmin mallin korvasi Pro Air, joten nämä vähenevät maailmasta päivä päivältä.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "pehmeä"
  },
  "Vice|Vice Pro Air": {
    "short": "Vicen pehmein: korkea lento, kevyt osuma ja uretaanikuori.",
    "description": "Pro Air korvasi Vicen mallistossa Pro Softin. Uutta on erityisesti korkeampi lento: nimi kannattaa ottaa kirjaimellisesti.\n\nPallo on kolmikerroksinen, uretaanikuorinen ja selvästi pehmeämpi kuin Vice Pro. Se on tehty pelaajalle, jonka lyönnit kaipaavat vähän lisää korkeutta. Lyhytpelissä kierrettä on hieman vähemmän kuin Prossa, mutta tuntuma on todella miellyttävä.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "keskitaso",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Vice|Vice Pro Zero": {
    "short": "Uretaanikuori, joka kestää. Vicen kompromissi Tour-pallon ja kestopallon väliltä.",
    "description": "Uretaanipallot pysähtyvät hyvin mutta naarmuuntuvat helposti. Pro Zerossa Vice käytti kestävämpää, niin sanottua fused urethane -kuorta, jonka idea on yhdistää kierre ja kulutuskestävyys.\n\nKerroksia on kolme ja tuntuma on napakahko. Valettuun uretaaniin verrattuna wedgen puruvoima on hieman maltillisempi, mutta pallo kestää pidempään siistinä. Malli on poistunut tuotannosta.",
    "construction_pieces": 3,
    "cover_material": "Uretaani (fused)",
    "spin": "keskitaso",
    "launch": "keskitaso",
    "feel": "kova"
  },
  "Vice|Vice Pro Värilliset": {
    "short": "Vice Pro väreissä. Tour-tason pallo, joka ei huku nurmeen.",
    "description": "Vice tunnetaan palloista, joita ei tarvitse arvailla kenen ne ovat. Tässä on malliston ydin, Vice Pro, muissa väreissä kuin tylsässä valkoisessa.\n\nVäri ei vaikuta peliin: kolme kerrosta, uretaanikuori ja hyvä kontrolli lyhyissä lyönneissä. Näkyvyys sen sijaan paranee huomattavasti. Värit vaihtelevat pakkauksittain.",
    "construction_pieces": 3,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "keskitaso"
  },
  "Vice|Vice Pro Plus Värilliset": {
    "short": "Nelikerroksinen Vice Pro Plus näyttävissä väreissä nopealle svingille.",
    "description": "Jos aiot lyödä palloa lujaa, on hyvä että sen näkee vielä perillä. Pro Plus on Vicen napakka Tour-pallo nopealle svingille, ja tässä se on värillisenä.\n\nNeljä kerrosta, uretaanikuori ja reilusti kierrettä wedgeihin. Ominaisuudet ovat samat kuin valkoisessa, mutta löydät pallon nopeammin ja kaveri huomaa sen varmasti. Värit vaihtelevat pakkauksittain.",
    "construction_pieces": 4,
    "cover_material": "Uretaani",
    "spin": "korkea",
    "launch": "keskitaso",
    "feel": "kova"
  },
  "Pinnacle|Pinnacle Rush": {
    "short": "Edullinen pituuspallo Titleistin valmistajalta. Tehty kulkemaan pitkälle.",
    "description": "Harva tietää, että Pinnacle tulee samalta valmistajalta kuin Titleist. Merkki on tehnyt pituuspalloja jo vuosikymmeniä ja Rush on siitä suoraviivainen esimerkki.\n\nKaksi kerrosta, nopea ydin ja kestävä ionomeerikuori. Pallo lähtee lujaa ja kiertää vähän. Oivallinen valinta aloittelijalle, treenikierrokselle ja väylille, joilla draiveri saa laulaa.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "korkea",
    "feel": "keskitaso"
  },
  "Pinnacle|Pinnacle Soft": {
    "short": "Pinnaclen pehmeä vaihtoehto. Kevyt osuma ja mukava pituus.",
    "description": "Pinnacle tunnetaan kovista pituuspalloista, mutta Soft on poikkeus. Sen ydin on erittäin pehmeä, joten pallo tuntuu miellyttävältä ja sopii hyvin rauhallisemmalle svingille.\n\nKaksikerroksinen rakenne ja ionomeerikuori tekevät siitä kestävän ja suoraan kulkevan. Valmistaja on sama kuin Titleistillä, joten perusasiat ovat kunnossa. Hyvä huoleton kierrospallo.",
    "construction_pieces": 2,
    "cover_material": "Ionomeeri",
    "spin": "matala",
    "launch": "korkea",
    "feel": "pehmeä"
  },
  "Titleist|Titleist Mix": {
    "short": "Sisältää eri mallisia Titleistin palloja."
  },
  "Srixon|Srixon Mix": {
    "short": "Sisältää eri mallisia Srixonin palloja."
  },
  "Wilson Staff|Wilson Staff Mix": {
    "short": "Sisältää eri mallisia Wilson Staffin palloja."
  },
  "Nike|Nike Mix": {
    "short": "Sisältää eri mallisia Niken palloja."
  },
  "Bridgestone|Bridgestone Mix": {
    "short": "Sisältää eri mallisia Bridgestonen palloja."
  },
  "Bridgestone|Tour B330 Mix": {
    "short": "Sisältää eri mallisia Bridgestonen Tour B330 -sarjan palloja."
  },
  "Vice|Vice Pro Mix": {
    "short": "Sisältää eri mallisia Vice Pro -sarjan palloja."
  },
  "Pinnacle|Pinnacle Mix": {
    "short": "Sisältää eri mallisia Pinnaclen palloja."
  },
  "Sekalaiset|Economy Mix": {
    "short": "Sisältää eri merkkisiä ja mallisia palloja edulliseen hintaan."
  },
  "Sekalaiset|Väri Mix": {
    "short": "Sisältää eri merkkisiä ja mallisia värillisiä palloja."
  },
  "Sekalaiset|Harjoituspallot": {
    "short": "Sekalaisia palloja treeniin, rangelle ja chippailuun."
  }
};
