# Runs reached only over a made-up link that is too steep, or that starts at a doubtful run end

Worked out on 2026-12-24 from all 1,346 listed live maps, by computer only: no place was looked up on a resort's map, and
no map was changed. Found after Creek Road at Alta – Snowbird (row 718 of `rebuild-queue.md`).

- **Counted:** from the top of every lift, with the app's own directions at the expert setting (at most 300 m on foot and 25 m
  of climbing, the method of `reach.mjs`), what can no longer be reached once these links are taken out.
- **Too steep:** more than 18° on the steepest 30 m when the easiest run it leads to is green (level 0, the European
  blue), more than 25° when it is blue (level 1). A link shorter than 30 m is measured over its whole length, which says little.
- **Missing end:** the link starts at a run end judged "last piece missing" or "too far" in `tests/fixtures/run-ends.json`.
- **What lies behind:** metres of run that are lost, on all runs together. When several such links lead there, the gentlest is shown.
- **What the app says:** directions from the upper end of the link to the end of the first piece of the run, for a skier
  of that run's level. "Named" means a step "link off the marked runs" without a warning; "nothing said" means no step.
- The app also cuts across between runs by itself. Those ways count as ways here; without them it would be 168 places on
  122 maps instead of 105 on 95.
- A made-up walk is told from a mapped path by its shape only (one straight piece).
- `*`: ratings not checked against the resort. "Guess": the level is our guess.

## Links of 30 m and more: 70 places on 65 maps

| Mountain | Run it leads to | What lies behind | The link | Why listed | What the app says today | Upper end |
| --- | --- | --- | --- | --- | --- | --- |
| Sarn Heinzenberg (`sarn-heinzenberg`) * | unnamed (27178653), green | 9908 m, 8 runs | join from lift Surface lift: 66 m, 22.6° | steep | named, no warning | 46.73251, 9.36813 |
| Elm (`elm`) | Piste Bischof (151074365), green | 6584 m, 19 runs | join from lift Bischof: 88 m, 20.6° | steep | named, no warning | 46.92036, 9.12995 |
| Ski Juwel Alpbachtal-Wildschönau (`juwel-alpbachtal-wildschonau`) | unnamed (419339258), green | 4642 m, 8 runs | join from unnamed 779426522: 62 m, 18.1° | steep | named, no warning | 47.37639, 11.93435 |
| Saas Fee (`saas-fee`) | Allalin (Sommer) (30570790), blue | 4348 m, 7 runs | join from lift Mittelallalin 2: 52 m, 27.3° | steep | named, no warning | 46.05144, 7.89815 |
| Žacléř - Arrakis (`zacler-arrakis`) * | unnamed (202336558), green | 3718 m, 7 runs | join from lift Doplík: 65 m, 26.1° | steep | warned: link above the level | 50.64287, 15.88718 |
| Confin / San Bernardino (`confin-san-bernardino`) | 1 (31725864), green | 3117 m, 5 runs | join from lift Tre Omen: 79 m, 20.6°, 2.7 m up | steep | named, no warning | 46.45769, 9.14213 |
| Whitewater (`whitewater`) | Parking Lot Ski Way (475723225), blue | 2952 m, 2 runs | join from Summit Chair Ski Way 475723226: 94 m, 29.3° | steep | named, no warning | 49.44571, -117.15776 |
| Castle Mountain (`castle-mountain`) | Huckleberry Ridge (151441589), black | 2557 m, 9 runs | join from Huckleberry Bowl 1465230902: 35 m, 3.8° | missing end | nothing said | 49.31254, -114.4356 |
| Pitztaler Gletscher (`pitztaler-gletscher`) * | unnamed (23511329), green | 2040 m, 3 runs | join from lift Brunnenkogellift: 38 m, 21.7° | steep | nothing said | 46.92216, 10.85508 |
| Sauda skisenter (`sauda-skisenter`) * | unnamed (49260945), green | 1691 m, 5 runs | walk from unnamed 49260945: 98 m, 18.2°, 22.6 m up | steep | told as a walk | 59.61344, 6.22356 |
| Leysin (`leysin`) * | unnamed (48740066), green | 1503 m, 3 runs | join from unnamed 48740095: 75 m, 28.8°, 4.9 m up | steep | warned: link above the level | 46.36599, 7.01617 |
| Vent (`vent`) | 5a (507947690), green | 1401 m, 3 runs | join from lift Ochsenkopflift: 34 m, 22.1° | steep | nothing said | 46.85294, 10.91185 |
| Galibier-Thabor (`galibier-thabor`) | Églantiers (911578288), blue | 1289 m, 5 runs | join from Églantiers 448553696: 47 m, 19.4° | missing end | nothing said | 45.18497, 6.49319 |
| Weißsee Gletscherwelt (`weisee-gletscherwelt`) * | unnamed (209911907), green | 1170 m, 3 runs | walk from unnamed 992562839 / unnamed 992562840: 77 m, 20.7°, 19 m up | steep | told as a walk | 47.16208, 12.62112 |
| Avers (`avers`) * | unnamed (1569649700), green | 1050 m, 2 runs | join from lift Cavetta: 45 m, 21.4° | steep | nothing said | 46.44407, 9.56049 |
| Raggal (`raggal`) * | unnamed (137882868), green | 990 m, 4 runs | join from lift Pfiffareute: 59 m, 18.5° | steep | named, no warning | 47.20418, 9.83843 |
| Narvikfjellet (`narvikfjellet`) | Black Kid (107881815), blue | 982 m, 2 runs | join from lift Puddertransporten: 41 m, 26.2° | steep | nothing said | 68.42816, 17.46626 |
| Serre-Chevalier (`serre-chevalier`) | Vallons (1238802939), green | 923 m, 7 runs | join from Vallons 1238802942: 40 m, 10.6° | missing end | nothing said | 44.91639, 6.57063 |
| Mt. T (`mt-t`) * | unnamed (503094297), green | 877 m, 2 runs | walk from lift Lift: 30 m, 23.3°, 12.9 m up | steep | told as a walk | 36.81621, 138.95462 |
| Kampenwand (`kampenwand`) * | unnamed (29384170), blue | 859 m, 1 run | join from lift Steinlinglift: 193 m, 25.9°, 1.5 m up | steep | named, no warning | 47.75904, 12.36423 |
| Lélex (`lelex`) | Anémones (264589955), green | 779 m, 2 runs | join from Anémones 1544866380: 41 m, 8.3° | missing end | nothing said | 46.28622, 5.95829 |
| Wolf Creek (`wolf-creek`) * | Boundary Bowl (1563630001), black | 755 m, 3 runs | walk from Prospector Traverse 1563629998: 204 m, 4.4°, 9.9 m up | missing end | told as a walk | 37.45829, -106.80013 |
| Bardonecchia (`bardonecchia`) | Bretella (44410238), blue | 718 m, 2 runs | join from Roccette 520798131: 101 m, 27.7°, 2.5 m up | steep | named, no warning | 45.0512, 6.7037 |
| Aprica (`aprica`) | Collegamento Magnolta - B (319691947), green | 711 m, 10 runs | walk from Collegamento Magnolta - B 1125730337: 47 m, 11.9°, 7.3 m up | missing end | told as a walk | 46.14476, 10.14479 |
| Mammoth Mountain (`mammoth`) | Center Bowl (87217746), blue | 645 m, 2 runs | join from lift Face Lift Express: 99 m, 29.3° | steep | warned (other run) | 37.63473, -119.03273 |
| Macugnaga - Belvedere (`macugnaga-belvedere`) * | Burki (467789528), green | 612 m, 2 runs | join from Raccordo Ruonograbe 467789391 / lift Burki 3°: 108 m, 27.9° | steep | no way told | 45.96841, 7.93059 |
| SkiWelt (`skiwelt`) | 33 Übungslift Salvista (1246174319), green | 608 m, 2 runs | join from lift Tellerlift Salvista: 79 m, 28.2° | steep | warned: link above the level | 47.48301, 12.16772 |
| Skigebiet Hinterstoder (`hinterstoder`) | Lärchenhangpiste (28734213), green | 562 m, 3 runs | join from lift Lärchenlift: 71 m, 27.6° | steep | warned: link above the level | 47.66963, 14.17071 |
| Vent (`vent`) | 4 (507947702), green | 508 m, 3 runs | join from lift Gampenlift: 36 m, 19° | steep | nothing said | 46.85848, 10.91735 |
| St. Anton am Arlberg (`st-anton-st-christoph-stuben`) | Piste Walchlift (110299701), green | 479 m, 3 runs | join from lift Walchlift: 38 m, 24.9° | steep | nothing said | 47.14403, 10.15832 |
| Zinkenlifte – Dürrnberg (Hallein) (`zinkenlifte-durrnberg-hallein`) * | Verbindungspiste Zinken-Mautstelle Roßfeld (561702298), green | 434 m, 1 run | walk from Osthang 143208406: 45 m, 18.4°, 12.8 m up | steep | told as a walk | 47.64753, 13.0904 |
| Alpe d'Huez (`alpe-d-huez-grand-domaine`) | Chez Roger (334569817), green | 405 m, 2 runs | join from Bergers 23257935: 80 m, 27.4° | steep | warned: link above the level | 45.1015, 6.09149 |
| St Johann in Tirol (`st-johann-in-tirol`) | 8 Tauwiese (1133487891), green | 380 m, 3 runs | join from lift Tauwiesenlift: 51 m, 18.9° | steep | named, no warning | 47.49604, 12.40325 |
| Zillertal Arena (`zillertal-arena`) | 55b (51110770), green | 372 m, 2 runs | join from 55b 1016657374: 44 m, 10.5° | missing end | nothing said | 47.24327, 12.11221 |
| Skigebiet Fellhorn/Kanzelwand (`fellhorn-kanzelwand`) | Ideallift-Abfahrt (33400105), green | 363 m, 2 runs | join from lift Ideallift: 32 m, 24.4° | steep | nothing said | 47.35267, 10.18738 |
| Le Grand Domaine (`le-grand-domaine`) | La Praz du Pré (202619398), green | 338 m, 3 runs | join from lift Rocher: 60 m, 20.1° | steep | named, no warning | 45.46223, 6.45329 |
| Adelboden - Lenk (`adelboden-lenk`) | Sillerenbühl - Geils (236313488), green | 333 m, 3 runs | join from Sillerenbühl - Geils 608016420: 42 m, 2.1°, 1.7 m up | missing end | nothing said | 46.46048, 7.50579 |
| Katschberg-Aineck (`katschberg-aineck`) | Bärenwiesenpiste (198967612), blue | 296 m, 2 runs | join from lift Bärenwiesenlift: 49 m, 25.4° | steep | nothing said | 47.05963, 13.60089 |
| Niederau (Wildschönau) (`niederau-wildschonau`) * | unnamed (419790695), green | 295 m, 2 runs | join from lift Ungnadenlift: 35 m, 18.6° | steep | nothing said | 47.44435, 12.08547 |
| Obersaxen (`obersaxen`) | Surcuolm - Valata (572871674), green | 288 m, 1 run | join from Cuolm Sura - Valata 30975440: 330 m, 29.9° | steep | no way told | 46.7558, 9.14249 |
| Alta – Snowbird (`alta-snowbird`) | Creek Road (9000000005), green | 287 m, 1 run | join from Old Same Place 9000000003: 107 m, 21.8° | steep and missing end | named, no warning | 40.57928, -111.65685 |
| Sölden (`solden`) | 6 (316400954), blue | 283 m, 1 run | join from 6 432769132: 42 m, 9.6° | missing end | nothing said | 46.96283, 10.98611 |
| Hochoetz-Kühtai (`hochoetz-kuhtai`) | Sonnenlift Skiweg (1039369962), green | 259 m, 2 runs | join from lift Sonnenlift: 114 m, 20.6° | steep | named, no warning | 47.21544, 11.01428 |
| La Thuile ski (`la-thuile`) | 19 (1135188962), green | 258 m, 1 run | join from Var Bellecombe 257135175: 117 m, 24.5°, 2.1 m up | steep and missing end | named, no warning | 45.68033, 6.90319 |
| Ankogel Mallnitz (`ankogel-mallnitz`) * | unnamed (1216616345), green | 257 m, 1 run | join from lift Köfelelift I: 50 m, 25.3° | steep | warned: link above the level | 47.00935, 13.18878 |
| Skiregion Dachstein West (`skiregion-dachstein-west`) | Ötscher Abfahrt (81692582), green | 241 m, 2 runs | join from lift Ötscherlift: 42 m, 27.8° | steep | warned: link above the level | 47.56677, 13.51296 |
| Jiminy Peak (`jiminy-peak`) | Jiminy Cricket (9000000000), green | 237 m, 2 runs | walk from lift Cricket Triple: 35 m, 18.5°, 10.6 m up | steep | told as a walk | 42.55515, -73.28817 |
| Ratschings-Jaufen (`ratschings-jaufen`) * | Aberhamwiese (149821399), green | 231 m, 1 run | join from lift Surface lift: 40 m, 23.8° | steep | nothing said | 46.86149, 11.30923 |
| Aizu Kogen Daikura (`aizu-kogen-daikura`) | Novice (303144092), green | 193 m, 1 run | join from Komadome one 303144106: 47 m, 20.2°, 1.1 m up | steep | nothing said | 37.17947, 139.63089 |
| Crystal Mountain (`crystal-mountain`) | Jeremy's Road (1569896705), blue | 164 m, 1 run | join from lift Northway: 93 m, 29.3° | steep | named, no warning | 46.94474, -121.49843 |
| Tromsø Alpinpark (`troms-alpinpark`) | Bamseløypa (437479229), green | 136 m, 1 run | join from lift Bamsetrekket: 50 m, 25.1° | steep | warned: link above the level | 69.67329, 19.06584 |
| Biberwier - Marienberg (`biberwier-marienberg`) * | Almliftabfahrt (331407123), green | 114 m, 2 runs | join from lift Jochlift: 47 m, 24.3° | steep | nothing said | 47.3499, 10.90159 |
| Verena 2000 (`verena-2000`) | Baby (91963454), green | 108 m, 1 run | join from lift Verenetta Baby: 44 m, 21.7° | steep | nothing said | 45.91557, 11.40671 |
| La Clusaz (`la-clusaz`) | L'Etrivaz (551080075), green | 92 m, 1 run | join from lift Étrivaz: 74 m, 22.7° | steep | named, no warning | 45.90789, 6.47459 |
| Jakobshorn (`jakobshorn`) | unnamed (551029605), green | 86 m, 1 run | join from lift Geissloch: 103 m, 26.4° | steep | no way told | 46.78968, 9.82729 |
| Wolf Creek (`wolf-creek`) * | Rocky Ride (1563663125), black | 84 m, 1 run | walk from Prospector Traverse 1563629998: 57 m, 4.6°, 4.1 m up | missing end | told as a walk | 37.45829, -106.80013 |
| Beaver Creek (Arrowhead Mountain) (`beaver-creek-arrowhead-mountain`) | Rihubarb Skiway (445633894), green | 80 m, 2 runs | join from Bedstraw 445630448: 288 m, 18.1°, 21.6 m up | steep | told as a walk | 39.62164, -106.53449 |
| Axalp (`axalp`) | Chiemad (376577962), green | 79 m, 1 run | join from lift Tschingellift: 62 m, 22.7° | steep | named, no warning | 46.70888, 8.04299 |
| Vivaldi Park Skiworld (`vivaldi-park-skiworld`) * | Blues (739049321), green | 78 m, 1 run | join from Hip-hop 996683276: 290 m, 26.9°, 16.5 m up | steep | told as a walk | 37.64199, 127.68224 |
| Qiangrengu Ski Resort (`resort-sichuan-4bed4a`) * | unnamed (1524517533), green | 76 m, 1 run | join from unnamed 1524517519: 42 m, 25.2° | steep | nothing said | 31.68341, 103.50166 |
| Skigebiet Fellhorn/Kanzelwand (`fellhorn-kanzelwand`) | Kessler-Hang (29881368), green | 73 m, 2 runs | join from lift Kesslerlift: 43 m, 21.5° | steep | nothing said | 47.35322, 10.18989 |
| Altay Alps (`altay-alps`) * | unnamed (542759157), green | 71 m, 1 run | join from unnamed 542759164: 65 m, 20.4° | steep | named, no warning | 49.93729, 83.01189 |
| La Féclaz (`la-feclaz`) * | Myosotis (205417908), green | 70 m, 1 run | join from Campanule 205417827 / lift Téléski du Gust: 57 m, 18.1° | steep | named, no warning | 45.64095, 5.97976 |
| Boreal Mountain (`boreal-mountain`) | Yours (1042765285), black | 55 m, 1 run | join from Mariposa 332415932: 56 m, 6.3° | missing end | named, no warning | 39.33495, -120.34625 |
| Mammoth Mountain (`mammoth`) | Bristlecone (87174862), blue | 45 m, 1 run | join from Paranoid Flats 87276366: 93 m, 19.5° | missing end | named, no warning | 37.64109, -119.0433 |
| Skiarena Karlov (`skiarena-karlov`) * | unnamed (266118938), green | 45 m, 1 run | join from lift Surface lift: 50 m, 27.8° | steep | warned (other run) | 50.01622, 17.29373 |
| Hakusan Senjo Onsen Seymour (`hakusan-senjo-onsen-seymour`) * | unnamed (226107339), green | 40 m, 1 run | join from unnamed 452859419: 77 m, 19.2° | steep | named, no warning | 36.34187, 136.69323 |
| Kouty (`kouty`) * | unnamed (91644358), green | 36 m, 1 run | join from lift Přibližovák: 40 m, 19.2° | steep | nothing said | 50.09671, 17.12051 |
| Sölden (`solden`) | 50 (315888209), green | 34 m, 1 run | join from lift Innerwald I: 53 m, 21.1° | steep | named, no warning | 46.96208, 10.99863 |
| Raurisertal (`raurisertal`) * | 6 Kreuzboden-Übungshang (397807679), green | 19 m, 1 run | join from lift Kreuzboden Tellerlift: 34 m, 32° | steep | warned (other run) | 47.22914, 12.97958 |

## Links under 30 m: 35 places

| Mountain | Run it leads to | What lies behind | The link | Why listed | What the app says today | Upper end |
| --- | --- | --- | --- | --- | --- | --- |
| Lagazuoi - 5 Torri (`lagazuoi-5-torri`) * | Armentarola (923054903), blue | 9654 m, 5 runs | join from lift Falzarego - Lagazuoi: 15 m, 44.2°, 14.6 m up | steep | told as a walk | 46.52751, 12.00892 |
| Whistler Blackcomb (`whistler-blackcomb`) | Rock Alley (461517643), blue | 4811 m, 24 runs | walk from lift Glacier Express: 7 m, 28.8°, 3.8 m up | steep | told as a walk | 50.09582, -122.88124 |
| Arosa Lenzerheide (`arosa-lenzerheide`) | Weisshorngipfel-Sattelhütte-LAW Mitte (32792498), blue | 1773 m, 3 runs | walk from lift Weisshornbahn 2. Sektion: 15 m, 30°, 8.9 m up | steep | told as a walk | 46.78928, 9.63916 |
| Zermatt – Cervinia (`zermatt`) | Gornergrat (30833429), green | 1023 m, 2 runs | join from lift Gornergrat Bahn: Rotenboden – Gornergrat: 19 m, 33.3° | steep | warned: link above the level | 45.98332, 7.78231 |
| Pontechianale (`pontechianale`) * | unnamed (768080993), green | 542 m, 2 runs | join from lift Sciovia Pineta: 11 m, 28.8° | steep | warned: link above the level | 44.61819, 7.02775 |
| Les Arcs (`les-arcs`) | Petit Renard (227974226), blue | 507 m, 1 run | join from Grand Renard 1080055020 / Grand Renard 1149732618: 6 m, 28.6° | steep | nothing said | 45.56022, 6.80284 |
| Ischgl – Samnaun (Silvretta Arena) (`silvretta-arena-ischgl-samnaun`) | Übungspisten Mathon (9000000000), green | 437 m, 1 run | join from lift Übungslift Mathon: 7 m, 18.3° | steep | nothing said | 46.99011, 10.23865 |
| Hintertuxer Gletscher (`hintertuxer-gletscher`) | Olperer 1 (1458657041), green | 422 m, 1 run | join from Olperer 1 97871916: 9 m, 20.9° | steep | nothing said | 47.05738, 11.65836 |
| Liftanlagen Oberwilhams (`liftanlagen-oberwilhams`) * | unnamed (899645124), green | 310 m, 2 runs | join from lift Surface lift: 10 m, 26.5° | steep | nothing said | 47.60989, 10.12019 |
| Ischgl – Samnaun (Silvretta Arena) (`silvretta-arena-ischgl-samnaun`) | 1 Mittelstation Silvrettabahn A1 - Ischgl (748645545), blue | 283 m, 1 run | join from 1 Mittelstation Silvrettabahn A1 - Ischgl 680973779: 3 m, 25.1° | steep | nothing said | 47.0082, 10.29072 |
| Belvedere - Col Rodella - Passo Pordoi (`belvedere-col-rodella-passo-pordoi`) | Col de Lin (9000000001), green | 278 m, 1 run | join from lift Col de Lin: 29 m, 20.9° | steep | nothing said | 46.47559, 11.73385 |
| Ischgl – Samnaun (Silvretta Arena) (`silvretta-arena-ischgl-samnaun`) | Übungspisten Samnaun Dorf - Musella (480236698), green | 255 m, 1 run | join from lift Musellalift: 17 m, 20.1° | steep | nothing said | 46.94435, 10.35349 |
| Paganella, Area sciistica Andalo Fai della Paganella (`paganella-sciistica-andalo-fai-della-pag`) | Rindole (90938861), green | 243 m, 1 run | walk from lift Rindole - Dos de Leva: 7 m, 26°, 3.4 m up | steep | told as a walk | 46.1602, 11.00993 |
| Rosa Khutor (`rosa-khutor`) | Gorizont (468023959), green | 228 m, 1 run | join from Ober Khutor 260781069: 14 m, 24.8° | steep | nothing said | 43.62699, 40.3247 |
| La Forclaz (`la-forclaz`) | La Forclaz (907676316), green | 215 m, 2 runs | join from lift La Forclaz: 11 m, 19.8° | steep | nothing said | 46.0871, 7.5244 |
| Dombay (`dombay`) * | Нижний лягушатник (402648154), green | 212 m, 1 run | join from lift Нижний лягушатник: 10 m, 30.3° | steep | warned: link above the level | 43.29177, 41.63212 |
| Skiarena Steibis (`skiarena-steibis`) | zum Imberg (160559286), green | 204 m, 1 run | join from lift Hochbühllift: 16 m, 29° | steep | warned: link above the level | 47.50641, 10.00906 |
| La Norma (`la-norma`) | Clot (837596933), blue | 202 m, 1 run | join from Clot 145484194: 14 m, 29.4° | steep | nothing said | 45.18181, 6.72359 |
| Serlesbahnen (`serlesbahnen`) | 6 Kinderland (29284871), green | 172 m, 1 run | join from lift Lärchenlift: 14 m, 22.1° | steep | nothing said | 47.16183, 11.38215 |
| Aprica (`aprica`) | B del Palabione (1464579325), blue | 135 m, 2 runs | join from B del Palabione 1125793624: 15 m, 25.4° | steep | nothing said | 46.14906, 10.15315 |
| Funäsdalen (`funasdalen`) | Novan (260297663), green | 118 m, 1 run | join from lift Parkliften: 15 m, 20.4° | steep | nothing said | 62.5545, 12.55232 |
| Skigebiet Damüls-Mellau (`damuls-mellau`) | Sonnenheim (49293727), green | 100 m, 1 run | join from lift Sunnegg: 5 m, 18.8°, 1.7 m up | steep | nothing said | 47.28991, 9.86454 |
| Three Summits (`three-summits`) | Gallery (130432053), green | 99 m, 1 run | join from lift Gallery: 13 m, 19.5° | steep | nothing said | 47.41076, -121.41976 |
| Tandådalen (`tandadalen`) | unnamed (1586458232), green | 97 m, 1 run | join from lift Teknikliften 1: 18 m, 22.1° | steep | nothing said | 61.17491, 13.00966 |
| Val Thorens (`val-thorens`) | Boulevard Rosaël (1013509788), green | 94 m, 2 runs | walk from Niverolles 24877497 / Boulevard Rosaël 1052527018: 9 m, 21.4°, 3.5 m up | steep | told as a walk | 45.26628, 6.58042 |
| SkiWelt (`skiwelt`) | Keat - Antlasseeabfahrt (1468572310), green | 90 m, 1 run | join from Keat - Antlasseeabfahrt 50592419: 13 m, 22.3° | steep | nothing said | 47.47537, 12.21076 |
| La Norma (`la-norma`) | Avenières (837603769), green | 81 m, 1 run | join from lift Avenières: 21 m, 19.3° | steep | nothing said | 45.1991, 6.69696 |
| Aramón Cerler (`aramon-cerler`) | Epic Trail (1580171287), green | 72 m, 1 run | join from Epic Trail 208556334: 14 m, 18.4° | steep | nothing said | 42.55819, 0.5761 |
| Tignes – Val d'Isère (`tignes-val-disere`) | Petit Col (1154843713), green | 46 m, 2 runs | join from Petit Col 1154364278 / Petit Col 1416956631: 26 m, 19.3° | steep | nothing said | 45.47314, 6.9059 |
| Skigebiet Garmisch-Classic (`garmisch-classic`) | Mittlerer Skiweg (799275107), green | 44 m, 1 run | join from Mittlerer Skiweg 1147663035: 8 m, 28° | steep | nothing said | 47.45709, 11.08231 |
| Estació de muntanya Vall de Núria (`estacio-de-muntanya-vall-de-nuria`) * | Funicular (140258070), green | 42 m, 1 run | join from lift Telecabina Coma del Clot: 17 m, 20° | steep | nothing said | 42.39218, 2.15956 |
| Patscherkofel Ski (`patscherkofel`) * | unnamed (1112213818), green | 39 m, 1 run | join from lift Übungslift Patscherkofel: 11 m, 18.7° | steep | nothing said | 47.20768, 11.45128 |
| Ski Juwel - Reith im Alpbachtal (`juwel-reith-im-alpbachtal`) * | Brandach Abfahrt (1463401240), green | 38 m, 1 run | join from lift Brandachlift: 8 m, 18.2° | steep | nothing said | 47.41014, 11.88247 |
| Bukowina (`bukowina`) | unnamed (1029388131), green | 38 m, 1 run | join from lift Magic carpet: 6 m, 19.3° | steep | nothing said | 48.3588, 24.40625 |
| Kubínská hola (`kubinska-hola`) | unnamed (1116383820), green | 34 m, 1 run | join from lift Tatrapoma H210: 24 m, 27.5° | steep | named, no warning | 49.26042, 19.25767 |

## Follow-up: eight of these runs read on the resort's map (2026-12-24, ne1)

No run was found closed or given up. **In five of the eight the link is no way at all:** it is the last stretch of a drag
lift's line. OpenStreetMap draws the lift to its end wheel, and the runs start on that line 34 to 88 m earlier, where
skiers let go. A get-off point where the runs start would be right there, not a new run. The same overhang shows on at
least 13 more lifts of these mountains, so one general rule in the build may be better than single entries (open, with ne2).

| Run | The link | What it is | Read on |
| --- | --- | --- | --- |
| Elm, Piste Bischof (151074365) | 88 m, 20.6° | end of the lift's line: blue 4 starts right at the top of Skilift Bischof, no gentler way is missing | sportbahnenelm.ch, Pistenplan 2026-27 |
| Saas-Fee, Allalin (Sommer) (30570790) | 52 m, 27.3° | end of the lift's line; the winter map cannot say whether the summer piste runs there | saas-fee.ch, Pistenplan 2023-24 |
| Narvikfjellet, Black Kid (107881815) | 41 m, 26.2° | probably the end of the lift's line | our lines only: the resort's site refuses automated clients |
| San Bernardino, 1 (31725864) | 79 m, 20.6° | probably the end of the lift's line | our lines only: the official plan is one we may not use |
| Vent, 5a (507947690) | 34 m, 22.1° | probably the end of the lift's line | our lines only: no piste map found |
| Ski Juwel Alpbachtal, unnamed (419339258) | 62 m, 18.1° | a missing piece, the first part of 46a: row 730 of `rebuild-queue.md` | map.skijuwel.com |
| Whitewater, Parking Lot Ski Way (475723225) | 94 m, 29.3° | not on the resort's map: row 735 | whitewatermountainresort.com, trail map 2026-27 |
| Bardonecchia, Bretella (44410238) | 101 m, 27.7° | probably a short red run that we lack: row 736 | bardonecchiaski.com, ski map 2025-26 |
