# Run ends with no way on to a lift

Searched 2026-12-24 on the live maps, offline, with the app's own directions: for every named run that is shown, can a skier who
stands at its end get back to a lift, with every setting open and nothing closed? **238 ends on 78 maps cannot.** Many runs share a bottom, so
these are 118 places. An earlier count said 260 ends; it had Alta and Snowbird in it, two old maps that the app no longer shows.

| What it is | Places | Run ends |
| --- | --- | --- |
| Valley, village or road end, as far as the map shows | 72 | 153 |
| A line is missing or drawn the wrong way round | 4 | 10 |
| A piece that we hide leads on from there | 9 | 11 |
| The run goes on in the neighbour's map | 3 | 3 |
| Unclear | 30 | 61 |

The table was judged from our own maps (houses, places, contour lines, hidden pieces), so a "valley end" says that the run arrives at houses or
a road, not that a bus runs there. Resort maps were read afterwards for Telluride and for the eight "former pistes" only. Many of these
ends were already looked at the day before: `no-way-out-ny.md` and the rows of `rebuild-queue.md` come first where they say more, and are named
below. **No join was added.** Three live maps changed on 2026-12-24: five former pistes are hidden (see "former piste").

## Lines missing or wrong

Heights and steepness are along the straight line between the two points, steepest over 20 m. A straight line is not a proposal for the run.

| Mountain | Ends at | Should lead to | Distance | Height difference | Average / steepest | How sure | State |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Telluride (`telluride`) | Lower Galloping Goose 1055162330 and Bridges 1055162331 (both green), 37.93365, -107.86130; three more ends drain there | Lower Galloping Goose 1240043836 (green), 37.93823, -107.85589 | 696 m | 77.0 m down | 6° / 27° | clear: the resort's map (2024-25, the one its site still offers on 2026-12-24) draws Lower Galloping Goose as one green line (easiest / advanced beginner) from Teddy's Way round to Meadows, and Bridges and Marmot run into it | known: row 236. **Draw it at the rebuild, do not join it** (see below) |
| Alta – Snowbird (`alta-snowbird`) | Greeley Hill 776839661 (red), 40.58628, -111.62636 | Home Run 564199052 (green), 40.58641, -111.62504 | 112 m | 3.7 m up | 2° / 18° | not clear: Alta's 2026-27 map prints Greeley Hill as a black area name with no line, beside green Home Run; our line crosses a rise, 11 m of climbing in all | known: row 244 and `no-way-out-ny.md`; stays as it is |
| Nassfeld (`nassfeld-mokrine`) | the two Tressdorfer Alm practice meadows 31118543, 31118547 (green), 46.57788, 13.26278 | the lift base at 46.58211, 13.26141 | 482 m | 83.4 m down | 10° / 23° (over 10 m) | known: blue 52 is missing | row 488 |
| SilverStar (`silver-star-mountain`) | Criss Cross 1027262809 (green), 50.35921, -119.07694 | its last 228 m point uphill to this place | - | - | - | known | row 441 |

**Telluride, why the join in the config is not enough.** Row 236 calls the way to Meadows ready, because the config joins "Lower Galloping Goose
(bottom)" to Meadows. Four pieces carry that name. The config's own note gives 14 m for the join, which fits only the short last piece by the lift base
(1240043836). The end where skiers stop (1055162330) is 728 m from Meadows and 696 m from that last piece. So the rebuild may join the wrong piece and
leave the gap. The line between them has to come from OpenStreetMap, or be drawn from the resort's map and marked as approximate.

## A hidden piece leads on from there

The first eight are unnamed pieces that we hide because OpenStreetMap marks them as backcountry. Each touches the end of a run that we do show, and
leads to another run we show (at Saalbach to an unofficial way). Already noted elsewhere: Sapphire Chutes (row 244), Billabong (its entry is in the config), Ballunspitze (row 254), The Bite and Playland (entries written). Whether to show them again needs the resort's map: nothing is shown that the resort does not show.
Figures are along the hidden line, steepest over 20 m.

| Mountain | Run that ends | At | Hidden piece | Way on along it | Average / steepest |
| --- | --- | --- | --- | --- | --- |
| Whistler Blackcomb (`whistler-blackcomb`) | The Bite (89867173) | 50.10464, -122.89821 | 1167250470 (level 1) | 187 m, 28.2 m down | 9° / 18° |
| Whistler Blackcomb (`whistler-blackcomb`) | Sapphire Chutes (1167657610, 1167657611, 1167657612) | 50.09905, -122.87318 | 1167657613 (level 2) | 270 m, 57.4 m down | 12° / 22° |
| Whistler Blackcomb (`whistler-blackcomb`) | Playland (1167852429) | 50.10491, -122.87745 | 1168161545 (level 2) | 86 m, 21.2 m down | 14° / 17° |
| Whistler Blackcomb (`whistler-blackcomb`) | Cafe Chute (1168308425) | 50.09767, -122.90113 | 1168308424 (level 1) | 131 m, 34.2 m down | 15° / 18° |
| Mount Washington Alpine (`mount-washington-alpine`) | Billabong (769199970) | 49.75940, -125.30127 | 1562608189 (level 3) | 235 m, 59.4 m down | 14° / 25° |
| Rosa Khutor (`rosa-khutor`) | Crazy Khutor (1021499617) | 43.63799, 40.32468 | 468282231 (level 3) | 120 m, 21.3 m down | 10° / 16° |
| Galtür (`galtur`) | Ballunspitze (1161400265) | 46.96186, 10.14798 | 1161400261 (level 3) | 750 m, 184.7 m down | 14° / 32° |
| Saalbach Hinterglemm (`saalbach`) | Skiroute zum Wallegghof (334660426) | 47.37620, 12.54674 | 333653561 (level 1) | 132 m, 1.2 m down, 3.2 m of climbing | 1° / 9° |
| Yongpyong (`yongpyong`) | Red to Gold (533196095) | 37.63564, 128.68650 | New Gold 533196096 (level 2), hidden by hand: closed in 2026-27, so right | 207 m, 41.1 m down | 11° / 18° |

## Goes on in the neighbour's map

- Lagazuoi - 5 Torri (`lagazuoi-5-torri`): Armentarola (42690956) goes on in `alta-badia`; there the app finds the way to a lift.
- Brighton (`brighton`): Solbright (618578232) goes on in `solitude`; there the app finds the way to a lift.
- La Rosière (`la-rosiere`): Liaison (257135174) goes on in `la-thuile`; there the app finds the way to a lift.

## Unclear, worst first

| Mountain | Ends | Runs | Bottom | What the map shows |
| --- | --- | --- | --- | --- |
| Keystone (`keystone`) | 8 | Revolution, Midnight Ride, Patriot, Liberty Trees, Liberty, Two If By Sea, Indy Face, Independence Bowl | 39.57064, -105.91593, 3,478 m | eight Independence Bowl runs meet at 3,478 m and stop; no lift there on our map; row 240 |
| Powder Mountain (`powder-mountain`) | 7 | Powder Country Boundary, Pumphouse, Freeride, Baldy Face, Eden View, Faceshot, Southface | 41.36456, -111.78373, 2,244 m | seven Powder Country runs meet in a ravine; a road should be near, it is not on our map. **Settled:** the Powder Country shuttle stop (2026-27 trail map, in the config) |
| Estació d'esquí i muntanya Vallter 2000 (`estacio-d-esqui-i-muntanya-vallter-2000`) | 7 | El Xalet | 42.42106, 2.26695, 2,009 m | **settled:** chairlift Enric Planella, the way back, closed for good, and the resort keeps El Xalet only as a ski touring route. Hidden in the copy `preview/saved/estacio-d-esqui-i-muntanya-vallter-2000-xalet` (row 255) |
| Powder Mountain (`powder-mountain`) | 5 | Dakine, Sounder Ridge, Cut Run, Moose Hollow, Powder Hog | 41.37123, -111.78077, 2,331 m | five runs, the same kind of ravine; the nearest run with a way back is 526 m off and 218 m higher. **Settled:** the shuttle, as above |
| Kronplatz - Plan de Corones, Kronplatz, Plan de Corones (`kronplatz-plan-de-corones-kronplatz-plan`) | 4 | 2d Weiden, 0 Lumen, 0 | 46.75807, 11.94929, 1,480 m | four runs meet under the gondola at 1,480 m and stop. Known: a station partway up the gondola (row 241); where our lift line is split is open |
| Peyragudes (`peyragudes`) | 2 | Vallée Blanche, Petite Vallée | 42.78683, 0.48406, 1,389 m | houses 160 m away, no way back drawn; row 243 |
| Courchevel – Méribel (`courchevel-meribel`) | 2 | Jérusalem, Cherferie | 45.37578, 6.54332, 2,060 m | two runs meet at 2,060 m and stop, may lead to the next valley. **Settled:** both are Saint-Martin runs on the resort's own live list (les3vallees.com) and go on in Les Ménuires, whose map is built but held (config `les-menuires`), so not in the app |
| Saas Grund (`saas-grund`) | 2 | Heimfahrtpiste Saas-Balen | 46.14674, 7.93093, 1,631 m | stops above the village of Saas-Balen, houses 200 m away |
| Sansicario (`sansicario`) | 2 | 25, Canale Colò | 44.98131, 6.85864, 2,439 m | two runs on the Sansicario side, stop at 2,439 m. Not checked: the resort's site refuses automated clients |
| Rosa Khutor (`rosa-khutor`) | 2 | Gorizont, Ober Khutor | 43.63870, 40.32984, 1,185 m | two runs, stop at 1,185 m above houses. **The lower part is missing on our map:** the resort's run list (rosakhutor.ru, 2026-12-24) gives both runs below 1,600 m, 2,710 m long with 510 m of drop (Gorizont) and 2,580 m with 540 m (Ober Khutor), so they go on roughly 100 to 170 m lower. Draw them at a rebuild; no line to draw from yet |
| Artesina (`artesina`) | 1 | 14 Gavo | 44.23803, 7.78623, 1,637 m | stops on a slope at the edge of the map; may lead on to Frabosa or Prato Nevoso |
| Mt. Baldy Family (`mt-baldy-family`) | 1 | Lower Cabin Trail | 49.14975, -119.24261, 1,733 m | level ground among the cabins, no houses on our map |
| Nassfeld, Mokrine (`nassfeld-mokrine`) | 1 | ehemalige rote Piste | 46.58863, 13.26268, 1,212 m | its name says "former red piste" (see below); hidden on the live map since 2026-12-24 |
| Passo Stelvio - Stilfserjoch (`passo-stelvio-stilfserjoch`) | 1 | Skiroute 9 / fuori pista primaverile | 46.49913, 10.45780, 3,075 m | spring ski route, stops at 3,075 m in the open |
| Powder Mountain (`powder-mountain`) | 1 | Dead Horse Point | 41.37385, -111.78268, 2,385 m | stops half-way down, drains to the bottom above. **Settled:** the shuttle, as above |
| Pra-Loup 1600 (`pra-loup-1600`) | 1 | Sources du Verdon | 44.30107, 6.56236, 1,914 m | stops at 1,914 m in the open |
| Scopello / Alpe di Mera (`scopello-alpe-di-mera`) | 1 | Rientro Capricorno | 45.75774, 8.08734, 1,157 m | stops on the line of the gondola; a middle station? |
| Scopello / Alpe di Mera (`scopello-alpe-di-mera`) | 1 | Rientro Capricorno | 45.75787, 8.08796, 1,158 m | the same place, 50 m on |
| Courchevel – Méribel (`courchevel-meribel`) | 1 | Verdet | 45.37894, 6.52876, 1,860 m | **settled:** a Saint-Martin run, as Jérusalem above |
| Crystal Mountain (`crystal-mountain`) | 1 | Lower North | 46.96178, -121.48341, 1,184 m | goes on 100 m of drop below the Northway chair and stops; a road should be near |
| Sansicario (`sansicario`) | 1 | 27 alta | 44.97970, 6.86189, 2,593 m | stops at 2,593 m; the name "27 alta" (upper) suggests a lower part we lack |
| Sulden (`sulden`) | 1 | 11 Marlet | 46.53625, 10.56807, 1,808 m | ski route, stops in the open |
| The Remarkables (`the-remarkables`) | 1 | Outward Bound Run | -45.04418, 168.80459, 1,473 m | below the lifts; a pick-up on the access road is likely |
| The Remarkables (`the-remarkables`) | 1 | Homeward Bound Run | -45.04647, 168.80799, 1,480 m | the same |
| Keystone (`keystone`) | 1 | The Windows | 39.57292, -105.92309, 3,422 m | stops at 3,422 m in the open |
| Metabief - Mont d'or (`metabief-mont-d-or`) | 1 | Liaison | 46.77291, 6.36543, 974 m | "Liaison", stops at the edge of a settlement |
| Mont Ste. Marie (`mont-ste-marie`) | 1 | Sudermann Ridge | 45.92718, -75.88768, 189 m | stops on level ground at the height of the lift base |
| Whiteface (`whiteface`) | 1 | The Slides | 44.37125, -73.90536, 1,191 m | the upper part; the lower part starts 188 m on (row 650) |
| Whiteface (`whiteface`) | 1 | The Slides | 44.36343, -73.91405, 1,040 m | the lower part, stops in the open |
| Tignes – Val d'Isère (`tignes-val-disere`) | 1 | Leisse | 45.41919, 6.89833, 2,763 m | stops at 2,763 m on a valley floor. Known: not drawn on the resort's 2026-27 map; open |

## Shown although the name says "former piste"

Eight pieces on four maps are shown as runs while OpenStreetMap's own name calls them former pistes. Read on 2026-12-24 on each resort's map and
run list. Hiding a named run needs two resort sources. **Five can be hidden, three stay.**

| Mountain | Piece | What the resort's map shows | What the resort's run list says | Proposal | How sure |
| --- | --- | --- | --- | --- | --- |
| Nassfeld (`nassfeld-mokrine`) | ehemalige rote Piste 1540957836, 636 m, double black, from Sonnleitn (1,383 m) down into the forest | nothing below Sonnleitn (ski panorama 2025-26, nassfeld.at) | not on it (nassfeld.at) | hide | sure |
| Schönried (`schonried-saanenmoser-zweisimmen-st-step`) | ehemalige rote Piste Parwengesattel - Lengebrand 688051099, 1,608 m, double black, from Lengebrand down towards St. Stephan | every run ends at Lengebrand, 1,383 m; below it only a road (panorama on bergbahnen-gstaad.ch, no season printed) | Parwengesattel-Lengebrand, blue and red: both are the runs above Lengebrand; nothing below | hide (row 222) | sure |
| Schönried | the same name, 1422976151, 187 m, beside the lift base | no line of its own; the picture is small | as above | hide with it: alone it would lead nowhere new | fairly sure |
| Schönried | ehemalige blaue Piste Nr. 30, 34203408, 81 m, green, at Saanenwald | too small to tell | the list has no numbers | **stays** | not clear |
| St. Johann in Tirol (`st-johann-in-tirol`) | ehemalige rote Piste 2a 1424454677, 389 m, double black, and ehemalige rote Piste 1424454678, 158 m, double black, below the Jodlalm chair | only 4a and 4b there, nothing between them (piste plan, file of December 2022, still the one on the site) | 20 runs, 1 to 12; no 2a (live list, December 2026) | hide both | sure |
| St. Johann in Tirol | Skiweg ehemalige rote Piste 1e 1424454675, 831 m, blue, from 5a to the hotels in the west | **a green line "Ski-Out Apfeldorf" in the same place** | no 1e | **stays**: it seems to be in use under a new name. The tie is by position only, so no renaming yet | likely |
| Arolla (`arolla`) | La Remointze - ancienne piste 1375037670, 583 m, blue sign | a yellow ski route leaves the blue Remointse run there and comes down to the foot of the lift (Evolène region map, infosnow.ch, 4/2024) | the route closest to it is "Itinéraire n°4 - Les Chottes" | **stays**: it may be that route. Then it should carry the ski route sign, which is harder than today's | not clear; needs a second map |

**Live since 2026-12-24** (pushed by the controller session): the live maps with only those five pieces hidden and nothing else changed. Build before, then after:
Nassfeld ed59fab0231c, 2dc501de32d3; Schönried db08728881c7, 1acc1211f5a6; St. Johann 4543db320517, 7401a5036b31. Checked before and after
at all four levels and all three uphill settings: 0 runs lost, 0 of 14,508 trips between lifts lost, no other run left without a way to a lift. The map and
connection tests pass on the copies. None of the five was the only way anywhere.

So that a rebuild leaves them out too, the three configs name them under `drop_ways` with the sources.
The full Gstaad map (PDF) was not opened: its host refuses robots.

## Valley, village or road ends

- Bear Valley (`bear-valley`), 20: Lunch Run, Home Run, Inner Space, Wild Wild West (2,222 m); Single Tree Slot, West Finger, Mayan Ruins, Bruc's Run, Applebonkers East, Applebonkers West, Sea Hunt, Outer Space (2,225 m); Greg's Way, Patty's Way, East Ridge, School House Ridge, Sea of Holes, Sunrise, Schimke's (2,162 m)
- Verbier – 4 Vallées (`4-vallees-verbier-la-tzoumaz-nendaz-veys`), 17: L'Eteygeon (1,533 m)
- Kitzbühel (KitzSki) (`kitzski`), 12: Obwiesen (852 m); Pengelstein Süd (881 m); Giggling (839 m); Skiroute Alte Wacht (986 m); Golf (788 m)
- Saint-Luc - Chandolin (`saint-luc-chandolin`), 10: Prilett (1,694 m); Prilet, Funiculaire, Bisse (1,679 m)
- Marmolada (`marmolada`), 7: Serrai di Sottoguda (1,333 m)
- Corvatsch-Furtschellas (`corvatsch-furtschellas`), 6: Hahnensee (1,778 m)
- Aletsch Arena (`aletsch-arena`), 5: 79, Abfahrtsroute Lax ab Galvera Tal, 79 Abfahrtsroute Lax ab Galvera Tal (1,058 m)
- Wildkogel (`wildkogel`), 5: 1A / 6B (852 m); Skiweg und Rodelbahn "Stockenbaum" (1,134 m); Skiweg und Rodelbahn "Neuhaus" (1,132 m)
- Belvedere - Col Rodella - Passo Pordoi (`belvedere-col-rodella-passo-pordoi`), 5: Canazei, Mortic, Rodella 3 / Tre (1,506 m)
- Saalbach Hinterglemm (`saalbach`), 4: Eibingabfahrt, Skiroute Eibing (1,007 m); Eibingabfahrt (1,021 m); Eibingabfahrt (1,011 m)
- Obersaxen (`obersaxen`), 4: Piz Sezner - Lumbrein (1,425 m); Piz Sezner - Vignogn (1,241 m); Triel - Morissen (1,385 m); Waldegg - Flond (1,098 m)
- Ski Juwel Alpbachtal-Wildschönau (`juwel-alpbachtal-wildschonau`), 3: Skiroute 27 Thierbach (1,173 m); Skiroute 28 Mühltal (802 m)
- Bad Kleinkirchheim (`bad-kleinkirchheim`), 3: Priedröfabfahrt (1,331 m); FIS K70 (1,084 m)
- Arosa Lenzerheide (`arosa-lenzerheide`), 3: Bossi Hang (1,475 m); Heimfahrtpiste Robinson (1,723 m)
- Jakobshorn (`jakobshorn`), 2: Müli (1,642 m); Teufi (1,701 m)
- Kappl (`kappl`), 2: Oberhaus Hof (1,345 m)
- Leukerbad (Torrent) (`leukerbad-torrent`), 2: Feuillerette (1,432 m); Feuillerette (1,441 m)
- Serfaus Fiss Ladis (`serfaus-fiss-ladis`), 2: Südabfahrt (1,453 m); Südabfahrt (1,456 m)
- Unterberg (`unterberg`), 2: Talabfahrt (686 m)
- Wildhaus (`wildhaus`), 2: Galferroute (531 m)
- Ski Area Alpe Lusia (`alpe-lusia`), 2: skiweg Moena (1,187 m); skiweg Moena (1,185 m)
- Hochzillertal-Hochfügen (`hochzillertal-hochfugen`), 2: Skiroute Aschau, Skiroute 17 - Talabfahrt Aschau (613 m)
- Planai & Hochwurzen (`planai-hochwurzen`), 2: Skiroute (976 m); Skiroute 43 (870 m)
- Ischgl – Samnaun (Silvretta Arena) (`silvretta-arena-ischgl-samnaun`), 2: 60 Alp Trida-Samnaun Laret, 61 (1,710 m)
- Savognin (`savognin`), 2: 3 Parsonz-Riom (1,265 m)
- SkiWelt (`skiwelt`), 2: Skiroute Schrandl (1,083 m); Tanzer Abfahrt (813 m)
- Hemavan (`hemavan`), 2: Transportsträcka (511 m)
- Tschiertschen (`tschiertschen`), 2: Alpina-Parkplatz (1,321 m)
- Beaver Creek (Arrowhead Mountain) (`beaver-creek-arrowhead-mountain`), 1: McCoy's Skiway (2,447 m)
- Grindelwald First (`grindelwald-first`), 1: Stepfi (1,231 m)
- Hemsedal skisenter (`hemsedal-skisenter`), 1: Sentrumsløypa (621 m)
- Mount Bohemia (`mount-bohemia`), 1: Wild Bill (195 m)
- Courchevel – Méribel (`courchevel-meribel`), 1: Saint-Bon (1,111 m)
- Crystal Mountain (`crystal-mountain`), 1: Lower Employee Housing (1,277 m)
- Golm (`golm`), 1: Skiroute 23 - Latschau-Tschagguns (692 m)
- Hudson Bay Mountain (`hudson-bay-mountain`), 1: Rotary Trail to Town (527 m)
- Katschberg-Aineck (`katschberg-aineck`), 1: S1 - Talabfahrt Stranach (1,064 m)
- Kittelfjäll (`kittelfjall`), 1: Konsumravinen (583 m)
- Queyras - Ceillac (`queyras-ceillac`), 1: Chaurionde (1,945 m)
- Sulden (`sulden`), 1: 11 Marlet (1,831 m)
- Zinkenlifte – Dürrnberg (Hallein) (`zinkenlifte-durrnberg-hallein`), 1: Verbindungspiste Zinken-Mautstelle Roßfeld (1,182 m)
- Hiihtokeskus Himosvuori (`hiihtokeskus-himosvuori`), 1: Luoteisväylä (97 m)
- Puy-Saint-Vincent (`puy-saint-vincent`), 1: Vallouise (1,150 m)
- Stratton (`stratton`), 1: Tree Top Way (610 m)
- Auron (`auron`), 1: Le Puy (1,671 m)
- Galsterberg (`galsterberg`), 1: Talabfahrt nach Pruggern (682 m)
- Gerlitzen Alpe (`gerlitzen-alpe`), 1: Talabfahrt Bodensdorf Skiroute 29 (627 m)
- Latemar Dolomites (`latemar-dolomites`), 1: Skiweg Parcheggi (1,730 m)
- Schönried - Saanenmöser - Zweisimmen - St. Stephan (`schonried-saanenmoser-zweisimmen-st-step`), 1: ehemalige rote Piste Parwengesattel - Lengebrand (974 m)
