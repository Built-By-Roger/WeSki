# Made-up links between 25° and 45° that blue skiers get without a warning (2026-12-24)

Second part of section 12 of `rebuild-queue.md` (rows 670 to 680). All 1,346 live maps were measured offline with the app's own rule: the
steepest 30 m of a link on our terrain, links that climb 5 m or less. No resort map was read and nothing was downloaded. "Told" means that a
sample of trips really uses the link, so a link that is not marked may still be told on another trip.

## The counts

| What | Links | Maps |
| --- | --- | --- |
| Skied links steeper than 25° | 1,341 | 418 |
| of these 25 to 45°, open to blue skiers without a warning | 1,240 | 410 |
| of these within the app's own limit for blue (35°) | 1,194 | 398 |
| of these counted as green, though over 25° | 46 | 31 |
| Told without a warning in sample trips | 433 | 227 |
| Level lowered by the "same name or as steep a run" rule | 47 | 32 |
| of these only because both ends have the same name | 26 | 22 |
| Lowered and told without a warning | 16 | 14 |
| Blue, 30° or more, told without a warning | 112 | 79 |
| of these with a gentler way that takes 1 min longer at most | 43 | 37 |

## The cause

`src/routing.js` gives a link the level of its own steepness, and then lowers it to the easiest run that has the same name at both ends or is
just as steep somewhere. Two pieces of a green run thus make a green link, however steep the gap between them. The limits are the owners'
decision, so nothing in the app was changed here.

## Links with a lowered level

The 46 that count as green. The 47th is a link of 9 m at Alpe d'Huez, 46° steep and already judged (row 615).

| Map | From → to | Length | Steepest | At | Verdict |
| --- | --- | --- | --- | --- | --- |
| rosa-khutor | Календула (597978154, level 0) → Yavor 2 (552920923, level 0) | 86 m | 30° | 43.60655, 40.31226 | told; needed, already judged in section 12 |
| snow-space-salzburg | 11 "Rote 8er" Talabfahrt (23660082, level 0) → 11 "Rote 8er" Talabfahrt (729220626, level 0) / 11 "Rote 8er" Talabfahrt (729220627, level 0) | 49 m | 33° | 47.35536, 13.34432 | same name only; told; needed, row 679 of the queue |
| les-arcs | Bois de Saule (822092032, level 0) → Bois de Saule (819377314, level 0) | 39 m | 31° | 45.60184, 6.79559 | same name only; told; nothing gained, row 680 |
| resort-sichuan-4bed4a | run without a name (1524517519, level 2) → run without a name (1524517533, level 0) | 42 m | 25° | 31.68341, 103.50166 | told; the only way, already judged in section 12 |
| solden | Skitunnel (41749537, level 0) → 32 (30247772, level 0) / 33 (30247775, level 0) | 15 m | 32° | 46.92490, 10.92703 | told; needed: the other way is 2.5 min longer and steeper (37°) |
| garmisch-classic | Kreuzwankl-Abfahrt (1020776789, level 0) → Kreuzwankl-Abfahrt (799170758, level 0) | 12 m | 32° | 47.45650, 11.08415 | same name only; told; too short to measure; not needed |
| bergbahnen-disentis | Cungieri (1154047257, level 0) → Cungieri (856748814, level 3) / Cungieri (1154047249, level 0) | 21 m | 26° | 46.69013, 8.77947 | same name only; told; needed: without it far more of Cungieri (level 3) |
| la-fouly | run without a name (267085694, level 0) / La Route (1026009324, level 0) → run without a name (267085675, level 0) / La Route (1026009326, level 0) | 14 m | 26° | 45.92872, 7.10655 | same name only; told; too short to measure; not needed |
| adelboden-lenk | Rehärti - Oey (147422305, level 0) → Rehärti - Oey (475945561, level 0) | 4 m | 39° | 46.48648, 7.55347 | same name only; told; too short to measure, or the only way |
| liftanlagen-oberwilhams | the lift Surface lift top → run without a name (899645124, level 0) | 10 m | 27° | 47.60989, 10.12019 | told; too short to measure, or the only way |
| garmisch-classic | Mittlerer Skiweg (1147663035, level 0) → Mittlerer Skiweg (799275107, level 0) | 8 m | 28° | 47.45709, 11.08231 | same name only; told; too short to measure, or the only way |
| damuls-mellau | Stofel (49293748, level 0) / Stofel (688495021, level 0) → Stofel (49293748, level 0) / Parallelslalom (1222289028, level 2) | 11 m | 26° | 47.28467, 9.87171 | same name only; told; too short to measure |
| trafoi | 5 (244924028, level 0) → 3 (180184885, level 0) | 10 m | 26° | 46.56597, 10.50375 | told; too short to measure, or the only way |
| bukowina | 5B (204688000, level 0) → 5B (145051313, level 0) | 6 m | 25° | 48.36513, 24.38490 | same name only; told; too short to measure, or the only way |
| jasna-low-tatras | Slnečná (1436572514, level 1) / run without a name (1437082662, level 0) → run without a name (640487528, level 0) / run without a name (1437082661, level 0) | 2 m | 25° | 48.93324, 19.59793 | told; too short to measure, or the only way |
| jasna-low-tatras | run without a name (640487528, level 0) / run without a name (1437082661, level 0) → Slnečná (1436572514, level 1) / run without a name (1437082662, level 0) | 2 m | 25° | 48.93326, 19.59792 | told; too short to measure, or the only way |
| taos-valley | the lift Lift 1 top → White Feather (1345357009, level 0) / run without a name (1345357013, level 0) | 268 m | 35° | 36.58407, -105.45259 | not told in the sample |
| praz-de-lys-sommand | Marmotte (943847732, level 0) → Marmotte (318939298, level 0) | 96 m | 29° | 46.15376, 6.57329 | same name only; not told in the sample |
| areal-kycerka | Dětský park (1046200663, level 0) → Dětský park (1046200665, level 0) | 85 m | 30° | 49.35456, 18.28819 | same name only; not told in the sample |
| snow-space-salzburg | Bergschleppliftabfahrt (199093043, level 0) → Flying Mozart Talabfahrt (199093063, level 1) | 101 m | 29° | 47.33148, 13.31308 | not told in the sample |
| aletsch-arena | Brunnegga Grat (1035931512, level 1) / Die Abfahrt (1354589144, level 3) → Brunnegga (1362568137, level 0) / Brunnega (1466819387, level 0) | 86 m | 29° | 46.42380, 8.09921 | same name only; not told in the sample |
| kaunertaler-gletscher | Karles-Easy (60925607, level 0) → Karles-Expert (60925596, level 1) / Karles-Easy (60925607, level 0) | 54 m | 33° | 46.85687, 10.69418 | same name only; not told in the sample |
| areal-kycerka | Výuková (1046200662, level 0) → Dětský park (1046200665, level 0) | 83 m | 28° | 49.35453, 18.28827 | not told in the sample |
| sundance | Lone Pine (769441091, level 1) / Outlaw (760087989, level 0) → Outlaw (760087989, level 0) / Maverick (769441086, level 1) | 80 m | 28° | 40.38140, -111.58336 | same name only; not told in the sample |
| taos-valley | High Five (9000000001, level 0) → Psycho Path (53769941, level 2) | 79 m | 28° | 36.58384, -105.45368 | not told in the sample |
| kronplatz-plan-de-corones-kronplatz-plan | Costa (52083543, level 0) → Costa (52083543, level 0) / Costa - Ruis (106092244, level 0) | 107 m | 26° | 46.72685, 11.96874 | same name only; not told in the sample |
| corvatsch-furtschellas | Furtschellas unten (29212060, level 0) → run without a name (55888122, level 0) / Furtschellas unten (773553284, level 0) | 78 m | 28° | 46.42234, 9.78484 | same name only; not told in the sample |
| niseko-united | Cruiser (506403452, level 0) → Koguma (506403450, level 1) / Cruiser (506403452, level 0) | 74 m | 28° | 42.84869, 140.66992 | same name only; not told in the sample |
| tanvaldsky-spicak | pod Lesem (1350742836, level 0) → pod Lesem (1350742836, level 0) / pod Lesem (1350742837, level 0) | 61 m | 28° | 50.75348, 15.27664 | same name only; not told in the sample |
| corvatsch-furtschellas | Furtschellas unten (29212060, level 0) / run without a name (55888125, level 2) → run without a name (55888122, level 0) / Furtschellas unten (773553284, level 0) | 78 m | 26° | 46.42230, 9.78476 | not told in the sample |
| sapporo-teine | Paradise (506729399, level 0) → Sapporo Olympic Course） Women’s Giants Slalom (506729390, level 2) / Paradise (506729397, level 0) | 69 m | 25° | 43.08085, 141.20426 | same name only; not told in the sample |
| val-d-aveto | Babycamp Prato Cipolla 1 (1336439715, level 0) / Babycamp Prato Cipolla 2 (1336439716, level 0) → run without a name (208547868, level 0) / run without a name (356984690, level 0) | 66 m | 25° | 44.55800, 9.48770 | not told in the sample |
| rosa-khutor | B52 (260509241, level 0) → Roza Plato (330356239, level 0) / run without a name (467819326, level 0) | 38 m | 27° | 43.65285, 40.31657 | not told in the sample |
| solden | 38 (30247773, level 0) / Skitunnel (41749537, level 0) → 38 (30247773, level 0) / run without a name (1315020996, level 3) | 15 m | 35° | 46.92324, 10.92633 | not told in the sample |
| queyras-molines-saint-veran | Le Forest (1235840172, level 0) → L'inglin (426722145, level 0) / Bouticari Vert (426725639, level 0) | 35 m | 25° | 44.70377, 6.87280 | same name only; not told in the sample |
| les-arcs | Lys (189016297, level 0) / Aiguille Rouge (1081364950, level 2) → Lys (367872170, level 0) / Lys (1081364953, level 0) | 27 m | 26° | 45.59365, 6.85680 | same name only; not told in the sample |
| garmisch-classic | Kreuzwankl-Abfahrt (1020776789, level 0) → Oberer Skiweg (438324246, level 0) / Kreuzwankl-Abfahrt (799170758, level 0) | 13 m | 26° | 47.45650, 11.08415 | same name only; not told in the sample |
| groarltal-dorfgastein | Rauchleit'n (451394471, level 0) → Rauchleit'n (1053039653, level 0) | 16 m | 25° | 47.24465, 13.11121 | same name only; not told in the sample |
| kimberley-alpine | Caper (374491361, level 0) / run without a name (1247338204, level 0) → run without a name (374491348, level 0) / run without a name (1247338204, level 0) | 11 m | 26° | 49.69356, -116.03128 | not told in the sample |
| la-fouly | run without a name (267085694, level 0) / La Route (1026009324, level 0) → run without a name (267085675, level 0) / run without a name (267085694, level 0) | 8 m | 25° | 45.92859, 7.10642 | same name only; not told in the sample |
| jasna-low-tatras | Vyhliadková (202740821, level 2) / run without a name (1437082661, level 0) → Slnečná (1436572514, level 1) / run without a name (1437082662, level 0) | 8 m | 25° | 48.93331, 19.59790 | not told in the sample |
| snow-king-mountain | Cougar (208099168, level 2) / Slow Trail (353516283, level 0) → Slow Trail (353516283, level 0) | 7 m | 26° | 43.46601, -110.75946 | same name only; not told in the sample |
| rosa-khutor | Yavor (555430759, level 0) → Yavor (556477374, level 0) / Yavor (556477378, level 0) | 7 m | 25° | 43.61088, 40.28740 | not told in the sample |
| belvedere-col-rodella-passo-pordoi | Col de Lin (9000000001, level 0) → Col de Lin (9000000001, level 0) | 6 m | 25° | 46.47577, 11.73413 | not told in the sample |
| jasna-low-tatras | Vyhliadková (202740821, level 2) / run without a name (1437082661, level 0) → run without a name (640487528, level 0) / run without a name (1437082661, level 0) | 6 m | 25° | 48.93331, 19.59790 | not told in the sample |
| jasna-low-tatras | run without a name (640487528, level 0) / run without a name (1437082661, level 0) → Vyhliadková (202740821, level 2) / run without a name (1437082661, level 0) | 6 m | 25° | 48.93326, 19.59792 | not told in the sample |

## Blue links of 30° or more with a gentler way

The 24 that are 40 m or longer were judged one by one; the 19 shorter ones were not. For each of the 24, the trips that use the link were
compared with and without it, at all levels and all three uphill settings. A link comes out only when no run is lost, no trip gets more ground
above the skier's level and none takes over 5 minutes longer. Sixteen come out. Those that stay are within the app's own limit for blue.

| Map | From → to | Length | Steepest | At | State |
| --- | --- | --- | --- | --- | --- |
| cerro-bayo | Fuga (294553154, level 1) → the lift Telesilla Panoramica base | 107 m | 32° | -40.75240, -71.60046 | stays: 1 of 113 kinds of trip would get 9 m more of a run above the level |
| obertauern | Kehrkopf (31812038, level 0) / Kehrkopf (1355809065, level 0) → the lift Schrotteralmlift base | 92 m | 34° | 47.25457, 13.52793 | **out**, live since 2026-12-24 |
| deer-valley | Uno (1383473527, level 0) → the lift Galena Express base | 102 m | 32° | 40.62423, -111.45283 | **out**, live since 2026-12-24 |
| tignes-val-disere | the lift Tovière top → Henri (89746230, level 0) | 84 m | 35° | 45.45580, 6.91962 | not needed (0.3 to 0.6 min longer), but up to 17 min longer for skiers who want little climbing: left |
| kappl | run without a name (1130857916, level 2) / run without a name (1130857918, level 0) → run without a name (141771652, level 1) | 91 m | 33° | 47.07533, 10.34868 | **out**, live since 2026-12-24 |
| montgenevre | the lift Chalmettes top → Souréous (155527571, level 1) | 104 m | 31° | 44.91518, 6.72906 | **out**, live since 2026-12-24 |
| pine-knob-snowboard | the lift Chair 5 top → Landslide (278379829, level 1) | 104 m | 31° | 42.74345, -83.36901 | stays: with the three links out, 1 kind of trip would get 31 m more of a run above the level |
| montgenevre | La Crête (39268350, level 0) → Souréous (155527571, level 1) | 93 m | 32° | 44.91515, 6.72944 | **out**, live since 2026-12-24 |
| rosa-khutor | the lift Tundra top → Gorizont (468023958, level 0) | 98 m | 31° | 43.61765, 40.31744 | stays: up to 6.2 min longer for skiers who want little climbing |
| pralognan-la-vanoise | Flottes (30746541, level 0) → run without a name (1419295253, level 0) | 73 m | 35° | 45.38576, 6.72138 | **out**, live since 2026-12-24 |
| zao-onsen | the lift 唐松ペアリフト top → run without a name (888270034, level 0) | 94 m | 31° | 38.17346, 140.39422 | **out**, 71061c529d2f (from 37591a8c05bc), live since 2026-12-24: round it 16° at most, 0.2 min longer at most |
| la-norma | run without a name (145484213, level 0) → run without a name (1353008650, level 2) | 77 m | 33° | 45.18741, 6.72369 | **out**, live since 2026-12-24 |
| tarvisio-tarvis | Malga (207601870, level 1) → Malga (329017486, level 1) | 81 m | 32° | 46.47788, 13.52613 | stays: green skiers who want little climbing would get 119 m of a run above the level |
| pine-knob-snowboard | the lift Chair 3 top → Landslide (278379829, level 1) | 87 m | 31° | 42.74357, -83.36916 | stays: with the three links out, 1 kind of trip would get 31 m more of a run above the level |
| madarao-kogen-mountain | Traverse (997050606, level 0) → run without a name (997072042, level 2) | 85 m | 31° | 36.84557, 138.27540 | **out**, 2d321e9ada7a (from cb569f4ea1fc), live since 2026-12-24: round it 17° at most, 0.2 min longer at most |
| park-city | Arrowhead (260543219, level 1) → the lift Super Condor Express base | 56 m | 34° | 40.68941, -111.57129 | **out**, live since 2026-12-24 |
| alta-snowbird | the lift Collins top → Mambo (129898822, level 1) | 69 m | 31° | 40.57254, -111.63175 | **out**, 616eabb3eab0 (from 8b411219ee7f), live since 2026-12-24: round it 17° at most, 0.4 min longer at most |
| latemar-dolomites | Ochsenweide (51182019, level 1) → Obereggen (51553592, level 1) / Ochsenweide (51553597, level 1) | 70 m | 31° | 46.38255, 11.52568 | **out**, f64e7de95017 (from 361417ae42f2), live since 2026-12-24: round it 23° at most, 0.2 min longer at most |
| prince-hotels-and-resorts-karuizawa | トップクルーズ (503437720, level 0) → run without a name (503437718, level 0) | 68 m | 31° | 36.33399, 138.64870 | **out**, df73c83a80fe (from 38bc6796d7f2), live since 2026-12-24: round it 11° at most, 0.3 min longer at most |
| oi-qaragai | the lift Umai top → Uki (1124777794, level 1) | 68 m | 31° | 43.22448, 77.14234 | **out**, 16b70bf91aac (from b0c6edcaa0e5), live since 2026-12-24: round it 16° at most, 0.2 min longer at most |
| pine-knob-snowboard | the lift Chair 2 top → Landslide (278379829, level 1) | 61 m | 32° | 42.74355, -83.36955 | stays: with the three links out, 1 kind of trip would get 31 m more of a run above the level |
| rosa-khutor | Azalea (555430761, level 0) → the lift Edelweis base | 65 m | 31° | 43.61033, 40.28657 | **out**, fa2fd3613fa6 (from e19ec92cebfa), live since 2026-12-24: round it 13° at most, 0.2 min longer at most |
| hinterstoder | the lift Lärchenlift top → Ahornabfahrt (28734218, level 1) / run without a name (28734212, level 1) | 53 m | 32° | 47.66963, 14.17071 | stays: 25 of 168 kinds of trip of a green skier would get another link above the level |
| sunrise-park | the lift Sunrise High Speed Quad top → Spirit Trail (151177783, level 1) | 56 m | 31° | 33.95535, -109.55910 | **out**, 069d178d295f (from 04654d1d0851), live since 2026-12-24: round it 20° at most, 0.3 min longer at most |
| saas-almagell-furggstalden-heidbodme | Furggstaldenstrasse (127879464, level 0) → Stutz (779858968, level 1) / Stutz (949314831, level 1) | 32 m | 33° | 46.09053, 7.96198 | not compared (under 40 m) |
| kaunertaler-gletscher | 15 (1552084079, level 0) → Karles-Expert (60925596, level 1) / Karles-Easy (60925607, level 0) | 28 m | 34° | 46.85704, 10.69443 | not compared (under 40 m) |
| serfaus-fiss-ladis | run without a name (209272369, level 1) → Arzköpflabfahrt (37482449, level 1) | 30 m | 31° | 47.03320, 10.53692 | not compared (under 40 m) |
| sun-valley-bald-mountain | Christmas Lane (342092647, level 1) → Gun Tower Lane (342092719, level 0) / Cold Springs Cut Off (342307966, level 1) | 25 m | 33° | 43.66149, -114.39050 | not compared (under 40 m) |
| panorama-mountain | Over Easy (777349951, level 1) / Cliff Glades (777349954, level 3) → Lower Village Way (48572329, level 1) | 28 m | 31° | 50.45157, -116.24085 | not compared (under 40 m) |
| whistler-blackcomb | Highway 86 (1315989204, level 1) / Pony Trail - Lower (1316165759, level 0) → Lower Cat Track (1171890556, level 1) | 24 m | 33° | 50.08036, -122.96241 | not compared (under 40 m) |
| elsigenalp | run without a name (949455814, level 0) → 126 Talabfahrt Elsigbach (949455813, level 0) | 29 m | 30° | 46.52255, 7.62249 | not compared (under 40 m) |
| sapporo-bankei | Orange Connection (1080146814, level 0) → Green A (1080146815, level 1) / Green Forest (1080146818, level 0) | 22 m | 31° | 43.02643, 141.27923 | not compared (under 40 m) |
| schlick-2000 | Galtalm-Abfahrt (1337744135, level 1) / Galtalm-Abfahrt (1568789623, level 1) → Galtalm-Abfahrt (1337744134, level 1) | 20 m | 32° | 47.14875, 11.32236 | not compared (under 40 m) |
| malenovice | Kombinovaná (328193357, level 1) → Velká (328180209, level 1) / Velká (328193359, level 1) | 14 m | 33° | 49.56691, 18.40763 | not compared (under 40 m) |
| whistler-blackcomb | Expressway (1134582534, level 0) → Last Resort (1166123090, level 0) / Raptor's Ride (39993381, level 2) | 18 m | 30° | 50.08835, -122.90141 | not compared (under 40 m) |
| liftanlagen-oberwilhams | the lift Surface lift top → run without a name (899645121, level 1) | 13 m | 33° | 47.60989, 10.12019 | not compared (under 40 m) |
| kaprun-kitzsteinhorn-maiskogel | the lift Gletscherjet 4 top → run without a name (400051289, level 1) | 11 m | 33° | 47.19026, 12.68324 | not compared (under 40 m) |
| zermatt | Gobba di Rollin (803858804, level 0) → the lift Plateau Breithorn base | 10 m | 33° | 45.93739, 7.72950 | not compared (under 40 m) |
| jasna-low-tatras | Lutonského (1548835714, level 0) → Biela Púť (29712554, level 0) | 9 m | 34° | 48.96314, 19.58432 | not compared (under 40 m) |
| thredbo | Bushranger Zone (822612039, level 2) → Upper Village Trail (1524291740, level 0) | 8 m | 30° | -36.49603, 148.29449 | not compared (under 40 m) |
| center-lavarone | Skiweg Nannufaro (96693485, level 0) → Skiweg Vivaio (278118280, level 0) | 5 m | 33° | 45.95557, 11.29993 | not compared (under 40 m) |
| santa-fe-santa-fe-q38555 | Highline Glade (1117006162, level 2) → Sunset (142982368, level 1) | 5 m | 30° | 35.79212, -105.77894 | not compared (under 40 m) |
| serfaus-fiss-ladis | run without a name (209272369, level 1) → the lift Lazidlift base | 2 m | 31° | 47.03322, 10.53684 | not compared (under 40 m) |
