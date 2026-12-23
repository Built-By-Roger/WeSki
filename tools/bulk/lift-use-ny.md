# Lifts that directions may use wrongly (hand-check NY, 2026-12-23)

A list only: no map, setting or code was changed.

**What was looked at.** The lifts of 326 maps on this machine (some only as a lift list), the OpenStreetMap tags of the
lifts whose extract is on disk (357 of 2,541 lifts), and the resort pages and PDFs already on disk. No website and no
map server was opened. Suspicious lifts were then tried in the app's own routing (`src/routing.js`): up to 9,240 routes
per map, for a green, a blue and an expert limit, never starting or ending at the tubing lift itself. The terrain file
was not loaded, so short cuts across open snow between runs were not part of the test. "Not seen" means not in these
routes; it is not proof that it cannot happen.

## Used wrongly

### 1. Tubing lifts: five maps send skiers up them

The build marks a lift named "tubing", "tube" or "sled" as `isolated` ("rule: tubing or sledding lift"), but
`src/routing.js` never reads `isolated`. The mark only silences checks. 59 mountains in `index.json` carry it.

| Map | Lift (way) | Routes using it | Example |
| --- | --- | --- | --- |
| brule | Whitewater Tube Tow (756340753) | 190 | Maple Syrup > Whitewater Tube Tow > Whitewater |
| west-mountain | Tubing Carpet (256443056) | 130 | North Face > Tubing Carpet > Race Face |
| mount-washington-alpine | Tube Carpet (66339693) | 98 | Big Easy > Tube Carpet > walk > Silhouette |
| roundtop-mountain | Snow Tubing Lift (256717306) | 46 | Fanny Hill > walk > Snow Tubing Lift > Susquehanna |
| selwyn-snow | Snowflake Tube Lift (258825570) | 21 | Easy Street > Snowflake Tube Lift > Beginner Bliss |

Marked, but not seen in a route: mt-seymour Enquist Tube Park Lift (397372366; the resort lists it under "Snowplay"),
trollhaugen Snow Tubing Lift (256898650), kayseri-erciyes YB-4 (472416960; its name says beginners and sledges, so
skiers may be allowed), canaan-valley's two unnamed carpets (1149328146, 1149328147; the resort lists two tubing lifts,
which are probably these). The other 50 or so marked mountains were not tried.

Suggested fix: directions skip lifts marked as tubing or sledding. Not simply everything `isolated`: that also holds real
ski lifts of separate areas (Gaisberg and Bichlalm at KitzSki).

### 2. Kappl: Alblittbahn (137310223) counts as two-way, but is one-way in winter

OpenStreetMap: `oneway=no` with `oneway:conditional=yes @ winter`. `tools/build_data.py` reads only `oneway=no`, so the
map says it can be ridden down. No tested route rode it down (0 of 8,910), but directions allow it. No resort page on
disk says anything about it. Of the 357 lifts whose tags are on disk, it is the only one with this.
Suggested fix: the build treats `oneway:conditional=yes @ winter` as one-way.

## Possibly wrong: to check with the resort

### 3. Chairlifts that directions ride down for easier limits

The map takes these as two-way. No page on disk confirms that skiers may ride down, and none denies it.

| Map | Chairlift (way) | Ridden down for |
| --- | --- | --- |
| mount-washington-alpine | Boomerang (66339704) | green and blue |
| latemar-dolomites | La Residenza - Passo Feudo (25626086), Gardonè - Passo Feudo (25916965) | green |
| shymbulak | Combi-1 (173568370), Combi-2 (167106523), KKD-4 (255904920) | green |
| shiga-kogen-yokoteyama | Yokoteyama 3rd Sky Lift (310082420) | green |
| voss-fjellheisar | Bavallsekspressheisen (30743028) | green, 5 routes in a first test only |
| bristol-mountain | Galaxy Express Quad (143024816) | green, 1 route |

If a resort does not allow it, someone is sent to a lift they cannot take down, with only harder runs from there.
All five chairlifts at Bristol Mountain are marked two-way, which looks like a mapping habit rather than a rule.

### 4. Drag lifts marked two-way

Nobody rides a drag lift down. No tested route did, but directions allow it: schonried-saanenmoser-zweisimmen Birrmoos
(95409407), saalbach Zillstattlift (31990057), katschberg-aineck Bärenwiesenlift (29188403), skiwelt Poldangerlift
(155865306), pitztaler-gletscher Brunnenkogellift (23511343). Fix (#662): a drag lift climbing more than 10% of its length is
never ridden down. Flat connecting tows (Alta's Transfer Tow, 4%) stay two-way.

### 5. Summer lifts on winter maps

- **Summer toboggan runs drawn as ski lifts:** tegelbergbahn Sommerrodelbahn (30159694, 262898270) and
  hundle-thalkirchdorf Sommerrodelbahn Hündle (26821856; the resort's page lists the Sommerrodelbahn as its own
  attraction). Not seen in a route, but they show as lifts. The tubing rule (`TUBING` in `tools/pipeline.py`) knows no
  German word; add "rodel".
- **shiga-kogen-yokoteyama Maeyama Summer Lift (538112900):** summer in its name, shown as a two-way chairlift. Not seen
  in a route. Whether it runs in winter is not known here.

### 6. deer-mountain-village: unnamed surface lift (1214112227)

The resort's page names one chairlift and a "Tubing Tow" as running. The map has an unnamed 327 m surface lift that 698
tested routes use. It may be the tubing tow; the page does not say where that is. The same page says the west lift was
being rebuilt, ready "by the fall of 2026".

### 7. glungezer: Schartenkogel-Express (54302055) is not running yet

The resort's opening-hours page (season 2026-27) says the new Schartenkogel-Express "ist noch nicht in Betrieb" and lists
it as closed. The map has it as a normal 1,721 m chairlift, so directions can use it. Temporary, and the page may have
changed since it was saved.

## Nothing found

- **Foot passengers only:** no page on disk names such a lift. The pages that mention walkers (Ischgl, Gurgl, Cima
  Piazzi) list lifts that carry skiers and also take walkers.
- **Night only:** no lift. Furano's night skiing in the Kitanomine zone, Sapporo Teine's Olympia zone until 20:00 and
  Bruce Mound's night session use lifts that, as far as the pages say, also run by
  day. The other way round matters more: Bruce Mound's chairlifts
  do not run in the night session, and directions do not know the hour.

## Copies that hide the lifts directions use now (2026-12-23)

Checked on every live map: 80 of 1,346 have a lift this rule touches. On 41, directions sent skiers up a lift for tubes or
toboggans. The copies below hide only that lift; nothing else on the map changes. The hide is `drop_ways` in the config
and comes out when the app version with #662 is released. With the lift hidden, no sampled trip lost its route.
Le Semnoz (Remonte Luge, 257006499) is the 41st: another session's rebuild is waiting on the preview, so it has no copy.
Selwyn's waiting rebuild hides it too (75e5d33d2a3a, which replaces 196cca0b2a64).
Withdrawn: Kreischberg Tubinglift (404696395), Todtnauberg Rodellift (554995656) and Snow Space Salzburg Rodelbahn Jet
(1077895653). The name was the only reason, no resort source says skiers may not use them, so their hide is out of the config
again and their copies (098416182545, 0f848989d788, 4f883ae94847) must not go live.

| Map | Copy | Lift hidden (way) |
| --- | --- | --- |
| andes-tower-hills | e672758a6ccb | Tube Lifts (313009493) |
| big-boulder | ed5539a93d85 | Tubing Only Carpet, Tubing Only Carpet (1128429577, 1128429578) |
| brule | d2f7851704b8 | Whitewater Tube Tow (756340753) |
| butternut | 79d2b32c4f3b | Tubing Carpet (255836217) |
| china-peak-mountain | af3c4bb8a6bd | Tubing Hill Carpet (1190054662) |
| dry-hill | f8d9ed7df6b3 | Snowtube tow (1546783317) |
| giants-ridge | 5339b878268c | Snow Tubing Lift (1202110117) |
| granite-gorge | c11e55358563 | Tubing Carpet (242365867) |
| harper-mountain | 38ccbe07452f | Tube Tow (1100753271) |
| heavenly | 44e369c82ab3 | Tubing Hill (313466728) |
| hundle-thalkirchdorf | 4da219eb1701 | Sommerrodelbahn Hündle (26821856) |
| magic-mountain | fc3c100632b8 | Tubing Park Tow (233126116) |
| mcintyre | b15540d7adef | Tubing Carpet (361567289) |
| mijanes-donezan | ad6e72157dd1 | Luges (265426327) |
| mount-peter | e404e16bfab0 | Tubing Carpet (910570203) |
| mount-washington-alpine | 0807981c175d | Tube Carpet (66339693) |
| mount-zion | fa867aa4a3b1 | Tubing Tow (1218935298) |
| mt-norquay | 57b3c5837b64 | Tubing Carpet (1347196860) |
| paul-bunyan | 4203397c6e73 | Tubing Tow (1251391828) |
| piani-di-bobbio-valtorta-skiarea | 738df54e4456 | Area Bob e Slittino 1 (277247834) |
| powder-ridge | e9f8f276f8ca | Tubing Lift #1, Tubing Lift #2 (661408181, 1322562337) |
| resort-khanty-mansi | 12b8118bbde2 | №6 тюбинговый, №6 тюбинговый (141177589, 141307927) |
| roundtop-mountain | f85deb0a051f | Snow Tubing Lift (256717306) |
| sawmill-family | 397e57e9edf9 | Tall Tale Tubing Park (1222877294) |
| selwyn-snow | 02519ee169c6 | Snowflake Tube Lift (258825570) |
| silver-star-mountain | 0b7e09951097 | Tube Town Carpet (874484360) |
| snow-king-mountain | 2bf9f9f62841 | King Tubes tow (1285965652) |
| snow-trails | 09618024ed28 | Tubing Carpet (256777325) |
| soda-springs | 9c4df0a8f702 | Tube Express (236772145) |
| spirit-mountain | 815c28831484 | Tubing Hill Handle Tow (1470101407) |
| stratton | 7107b091dc2c | Slider (Tube Park Lift) (1032762041) |
| szczyrk-mountain | aaae6d876167 | Snowtubing (333498168) |
| tegelbergbahn | 72568c46bbad | Sommerrodelbahn, Sommerrodelbahn (30159694, 262898270) |
| vail | 57f42d3beb36 | Tubing Hill Lift (444879005) |
| west-mountain | 90e3cef19dce | Tubing Carpet (256443056) |
| willard-mountain | f6bb7bc5ba6e | Tube Lift (256617628) |
| winsport-canada-olympic-park | 2b5ba5f28a13 | Tubing Carpet (1469627127) |

## Chairlifts ridden down (2026-12-23, #662)

**Cause:** the two-way mark comes from OpenStreetMap's tag `oneway=no`; no build rule adds it for chairs. Only the two chairs
of Biwako Valley have it from our own config (`two_way_lifts`). It is on 448 chairlifts on 235 of the 1,346 live maps.
**Permission:** no resort page on this machine says that skiers may ride a chairlift down, or that they may not.
**Before the fix:** 10,689 sampled trips on 108 maps ride a chairlift down. In about 3,700 of them there is a way on skis
within the skier's level; the app only found the chair quicker.
**Fix on the local branch `claude/lift-kinds`:** a chairlift is ridden down only when there is no other way, or the other way
goes onto a run above the skier's level or climbs more. After it: 6,975 trips on 75 maps, listed below (mostly a skier
limited to greens). Whether the resort allows the ride is still open for each. Gondolas and cable cars are not limited.

The counts are a wide sample and a lower limit: it missed Boomerang, for example. The six maps asked about were tried again
with 8,910 trips close to each chairlift, before and after the fix (green / blue / expert skier). All their marks come from the tag.

| Map | Chairlift | Before | After | What decides |
| --- | --- | --- | --- | --- |
| mount-washington-alpine | Boomerang | 383 / 387 / 99 | the same | trips to its own foot or Copper Glades. From its top there is a green way to the other lifts (Reverse Traverse), so nobody is stuck there. Our chair has no stop on the ridge, where the resort's map shows skiers get off, and the join to Copper Glades is made up: both belong to the rebuild (`lift_unloading`, join review) |
| latemar-dolomites | La Residenza - Passo Feudo | 429 / 0 / 0 | 421 / 0 / 0 | the way on skis is above green |
| latemar-dolomites | Gardonè - Passo Feudo | 380 / 0 / 0 | 380 / 0 / 0 | the same |
| latemar-dolomites | Obereggen - Oberholz | 42 / 0 / 0 | 20 / 0 / 0 | the same |
| shymbulak | Combi-2 | 672 / 0 / 0 | 624 / 0 / 0 | the same |
| shymbulak | Combi-1 | 219 / 0 / 0 | 219 / 0 / 0 | the same |
| shymbulak | KKD-4 | 164 / 0 / 0 | 164 / 0 / 0 | the same |
| shiga-kogen-yokoteyama | Yokoteyama 3rd Sky Lift | 84 / 0 / 0 | 3 / 0 / 0 | mostly just quicker before |
| voss-fjellheisar | Bavallsekspressheisen | 70 / 0 / 0 | 0 / 0 / 0 | just quicker before |
| bristol-mountain | Galaxy Express Quad | 11 / 0 / 0 | 10 / 0 / 0 | the way on skis is above green |

| Map | Chairlift (way) | Trips riding it down after the fix | Why |
| --- | --- | --- | --- |
| sugarbush | Slide Brook Express Quad (44992147) | 540 of 2436 | no run leads to its foot |
| arosa-lenzerheide | Obertor (388035152) | 448 of 1776 | no run leads to its foot |
| alta-badia | Colz (30074442) | 360 of 2436 | no run leads to its foot |
| hida-nagareha | Meteor (102916474) | 324 of 2268 | avoids a run above the level |
| zillertal-arena | Krummbach X-Press (46766438) | 280 of 1478 | avoids a run above the level |
| pontechianale | Seggiovia Maddalena-Serviero (124068033) | 228 of 2436 | avoids a run above the level |
| schnalstal | Grawand (189033631) | 199 of 2268 | avoids a run above the level |
| sahdag-xizk-kompleksi-shahdag-mountain | 2 (448257943) | 193 of 2436 | avoids a run above the level |
| kranjska-gora | Vitranc 1 (36732459) | 164 of 2112 | avoids a run above the level |
| obersaxen | Wali - Stein (30705357) | 162 of 2268 | avoids a run above the level |
| alta-badia | Pradüc (20853825) | 162 of 2436 | no run leads to its foot |
| shymbulak | Combi-1 (173568370) | 160 of 2436 | avoids a run above the level |
| sorochany | Lift (261939643) | 156 of 2268 | avoids a run above the level |
| skiareal-horni-domky-lysa-hora | Horní domky (23590512) | 156 of 2268 | no run leads to its foot |
| biwako-valley | Lift (452284900) | 152 of 2436 | avoids a run above the level |
| shymbulak | Combi-2 (167106523) | 147 of 2436 | avoids a run above the level |
| colere | Malga Polzone - Cima Bianca (251403955) | 128 of 2268 | avoids a run above the level |
| queyras-ceillac | Pré Girardin (191597178) | 120 of 1956 | avoids a run above the level |
| les-7-laux | Grand Cerf (4776074) | 113 of 2268 | avoids a run above the level |
| stoos | Sesselbahn Stoos-Mettlen (4766409) | 105 of 2268 | avoids a run above the level |
| spitzingsee-tegernsee | Stümpflingbahn (25189348) | 105 of 2268 | avoids a run above the level |
| zermatt | Findelbahn (Eja-Breitenboden) (28541394) | 95 of 524 | avoids a run above the level |
| alpe-d-huez-grand-domaine | Alpauris (23424099) | 94 of 1441 | avoids a run above the level |
| engelberg-titlis | Trübsee – Jochpass (40399282) | 92 of 2436 | avoids a run above the level |
| brigels-waltensburg-andiast-brigels-walt | Brigels - Crest Falla (22920532) | 92 of 2436 | avoids a run above the level |
| engelberg-titlis | Sessellift Trübsee-Hopper (14968159) | 84 of 2436 | avoids a run above the level |
| mount-buller | Northside Express (25795704) | 81 of 2268 | no run leads to its foot |
| familienparadies-kranzberg | Kranzbergbahn (27285844) | 81 of 2268 | no run leads to its foot |
| sinaia | Telescaun Expres (242343794) | 80 of 2268 | avoids a run above the level |
| nesselwang-alpspitzbahnen | Alpspitz-Kombibahn II (90453347) | 76 of 2268 | avoids a run above the level |
| latemar-dolomites | La Residenza - Passo Feudo (25626086) | 74 of 2436 | avoids a run above the level |
| golm | Außergolmbahn (98506582) | 74 of 2352 | avoids a run above the level |
| loon | Tote Road Quad (242368822) | 73 of 2268 | avoids a run above the level |
| park-snow-donovaly | Telemix Nová hoľa (99893664) | 69 of 2268 | avoids a run above the level |
| ofterschwang-gunzesried | Weltcup-Express (25794159) | 69 of 2436 | avoids a run above the level |
| geikopf | Geißkopfbahn (Sommer + Winter) (921350116) | 67 of 2436 | avoids a run above the level |
| schnalstal | Roter Kofel (189033633) | 57 of 2268 | avoids a run above the level |
| vivaldi-park-skiworld | Lift (1427700386) | 56 of 2268 | avoids a run above the level |
| vent | Wildspitze (26950678) | 55 of 1512 | avoids a run above the level |
| kralicak | Stříbrnice D-line (206970850) | 55 of 2352 | avoids a run above the level |
| vail | Cascade Village Lift (190560472) | 54 of 2268 | avoids a run above the level |
| park-city | Timberline (32205939) | 54 of 413 | avoids a run above the level |
| karpacz-arena | 1 - Wyciąg "Zbyszek" (4614882) | 52 of 2268 | avoids a run above the level |
| 4-vallees-verbier-la-tzoumaz-nendaz-veys | TSCD6/10 Prarion Telemixt (29289944) | 52 of 1094 | avoids a run above the level |
| zillertal-arena | Teufeltal (31895940) | 51 of 1478 | avoids a run above the level |
| tignes-val-disere | Leissières (30676445) | 50 of 1238 | avoids a run above the level |
| skiarea-san-domenico | Seggiovia San Domenico - Casa Rossa (1548786194) | 50 of 2268 | avoids a run above the level |
| graukogel | Graukogel II (187922256) | 48 of 2268 | avoids a run above the level |
| val-gardena-groden-gherdeina | Piza Pranseies (28461149) | 47 of 347 | avoids a run above the level |
| riserva-bianca | Morel Limonetto (44640096) | 47 of 2268 | avoids a run above the level |
| cerro-bayo | Telesilla del Bosque (259067303) | 47 of 2268 | avoids a run above the level |
| see | Zeinisbahn (51842454) | 42 of 2268 | avoids a run above the level |
| chamois | Corgnolaz - Lago Lod (322756823) | 42 of 2268 | avoids a run above the level |
| solden | Langeggbahn (24189367) | 41 of 2268 | avoids a run above the level |
| wildhaus | Gamsalpbahn (4960991) | 40 of 2109 | avoids a run above the level |
| tengendai-kogen | Tsugamori Lift (363485100) | 37 of 2268 | avoids a run above the level |
| skiareal-klinovec | Mapy.com Express (186975104) | 36 of 2436 | avoids a run above the level |
| les-orres | Pousterle (161021887) | 35 of 2268 | avoids a run above the level |
| mount-hutt | Summit Six Chair (26059141) | 32 of 2436 | avoids a run above the level |
| cerro-catedral | Telesilla Séxtuple Express (259063008) | 32 of 2268 | avoids a run above the level |
| vivaldi-park-skiworld | Lift (1427700392) | 27 of 2268 | avoids a run above the level |
| skiregion-dachstein-west | Hornspitz Express II (29223512) | 27 of 2268 | avoids a run above the level |
| la-clusaz | Combe des Juments (30245442) | 27 of 2268 | avoids a run above the level |
| dombay | D3 (33750404) | 27 of 2268 | avoids a run above the level |
| sahdag-xizk-kompleksi-shahdag-mountain | Kanat yolu Zirvə Otel (448257712) | 26 of 2436 | avoids a run above the level |
| lackenhof-otscher | Großer Ötscher - Sessellift (5083194) | 26 of 2436 | avoids a run above the level |
| arosa-lenzerheide | Pedra Grossa (23366873) | 26 of 1776 | avoids a run above the level |
| zauchensee-flachauwinkl | Gamskogelbahn I (23037873) | 25 of 2268 | avoids a run above the level |
| vivaldi-park-skiworld | Lift (1427700389) | 25 of 2268 | avoids a run above the level |
| dynaland | γライナー (365228911) | 25 of 2436 | avoids a run above the level |
| val-d-aveto | Rocca d'Aveto - Prato della Cipolla (38089609) | 23 of 2436 | avoids a run above the level |
| resort-bogovinje-municipality | Sin Vrv (ex Ceripasina) (49162971) | 23 of 2268 | avoids a run above the level |
| oi-qaragai | Jer-sy (1124608924) | 21 of 2268 | avoids a run above the level |
| graukogel | Graukogel I (443576005) | 21 of 2268 | avoids a run above the level |
| marmolada | Padon (24310341) | 19 of 2187 | avoids a run above the level |
| javorovy-vrch | Lanovka na Javorový vrch (42944440) | 19 of 2268 | avoids a run above the level |
| nax-mont-noble | Dzorniva (31265813) | 18 of 2268 | avoids a run above the level |
| la-clusaz | Croix Fry (30821580) | 18 of 2268 | avoids a run above the level |
| arosa-lenzerheide | Weisshorn Speed (30421318) | 18 of 1776 | avoids a run above the level |
| kiental | Sesselbahn Kiental-Ramslauenen (4809574) | 17 of 1656 | avoids a run above the level |
| jaun-gastlosen-bergbahnen | Gastlosenexpress (169071998) | 12 of 2436 | avoids a run above the level |
| cerro-catedral | Lynch (132765200) | 10 of 2268 | avoids a run above the level |
| mount-st-louis-moonstone | Josl Huter6 Express (205687396) | 9 of 2436 | avoids a run above the level |
| immenstadt | Mittagbahn II (26518755) | 9 of 36 | no run leads to its foot |
| immenstadt | Mittagbahn I (26259252) | 9 of 36 | no run leads to its foot |
| vivaldi-park-skiworld | Lift (1427700387) | 7 of 2268 | avoids a run above the level |
| arabba | Arabba Fly (388035231) | 6 of 2268 | avoids a run above the level |
| 4-vallees-verbier-la-tzoumaz-nendaz-veys | Chaux-Express (23154718) | 6 of 1094 | avoids a run above the level |
| wiriehorn | Wiriehornbahn (220862536) | 5 of 2268 | avoids a run above the level |
| val-gardena-groden-gherdeina | Tramans (29980640) | 4 of 347 | avoids a run above the level |
| cerro-bayo | Telesilla Principal (257328030) | 4 of 2268 | avoids a run above the level |
| val-d-aveto | Prato della Cipolla - Monte Bue (170065168) | 2 of 2436 | avoids a run above the level |
| thredbo | Kosciusko (16357479) | 1 of 2268 | avoids a run above the level |
| cerro-catedral | Esquiadores (259061659) | 1 of 2268 | avoids a run above the level |
| cerro-catedral | Cóndor I (30829511) | 1 of 2268 | avoids a run above the level |
| bristol-mountain | Galaxy Express Quad (143024816) | 1 of 2436 | avoids a run above the level |

## Lifts with other names that suggest they are closed to the public

- **resort-heilongjiang-c1de4b, 893821930** ("For training only. Not open to the public"): directions used it in 1,573 of
  24,030 trips started near it. Hidden in the live copy 22e617c87e47 and by the rule on `claude/lift-kinds`.
- **oberwiesenthal Nachtskilauflift (31101727):** the name says night skiing, which does not mean it stands still by day.
  No source on this machine; left as it is.
- **killington Alpine Training Venue Poma (751412809):** not among the lifts of the resort's 2025-26 map
  (`tools/official/killington.json`) nor, as another session read it, of the 2026 map. The run beside it is on the map.
  Suggested for hiding at the next rebuild, by the session that has the map.
