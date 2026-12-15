# Ratings shard Switzerland-1 (2026-12-15)

Issue #503. Instructions: "Instructions for every shard" in `tools/bulk/ratings-shards.md`.

## Sources

Most Swiss resorts publish their piste report through infosnow.ch (APG|SGA). The plain `tab=web-wi` page only works
for a few resort ids; the interactive status map `infosnow.ch/~apgmontagne/?id=<n>&tab=map-wi&lang=de` holds every
piste with number, name and colour icon (`showTip`, `showTipIco`), and `?type=ajax&tab=web-js&lang=de&id=<n>&saison=1`
holds the text report for some others. Icons: 13 blue, 14 red, 15 black, 16 itinerary (ski route), 17 half blue/half
red (taken as red), 18 half red/black (taken as black). Resort ids found by scanning `?id=1..420` titles.

## Results

| Mountain | Source | Result |
| --- | --- | --- |
| saint-luc-chandolin | infosnow 176 (map-wi) | live: 10 pieces harder (Tignousa, La Forêt, Cohà, L'Illhorn half blue/red → red; L'Epaule red → black; Le Poyo, Roua itineraries → route); 5 listed runs not on the map; "34 - Bisses" (7 m bridge) left at its OSM rating (`not_same`), as the loose match left it unreachable; 3 unnamed pieces hidden |
| corvatsch-furtschellas | infosnow 42 (map-wi) | live: no change (all 26 listed pistes already matched); 3 unnamed pieces hidden |
| melchsee-frutt | infosnow 117 (map-wi) | live: no change (17 listed pistes); 2 unnamed pieces hidden |
| scuol-motta-naluns | infosnow 178 (map-wi) | live: no change (31 listed pistes, held in R1 for a summer map) |
| elsigenalp | infosnow 112 (map-wi) | live: 1 harder (116 Verbindungspiste Metsch-Elsigen blue → red); race courses carry no colour icon, left at OSM |
| saas-fee | Intermaps saas_fee (behind saas-fee.ch) | live: 7 pieces harder (Allalin summer pistes, Längfluh, Ritzi blue → red); Spielboden read red, kept black; Galen listed in three parts (red, black, route) kept at the map's split; 2 unnamed pieces hidden |
| skiarena-andermatt-sedrun | Intermaps andermatt_sedrun_disentis | live: 1 harder (Hinter Bördli blue → black); Grind, Zielegg, Vorder Felli, Harte Plangge read black, kept as routes; Gemsstock pistes (70-77) not named on our map, left unchecked; lift Militärbahn Oberalp hidden (OSM: private military cable car); 3 unnamed pieces hidden |
| bergbahnen-disentis | same list | live: Cuolm da Vi blue → red (5 pieces); Acletta, Cungieri read black, kept as routes; 1 unnamed piece hidden |
| zillertal-arena | Intermaps zillertal.intermaps.com/zillertalarena | live: 30 pieces harder (numbered runs 11, 51-55, 53a; Krummbach, Hochalmkar, Isskogel ski route); Hochalmkar's blue entry held (map red); "Sportabfahrt" kept apart from "18 Sportabfahrt" (`not_same`); runs whose number sits in the wrong area (2, 10) left unrated; 3 unnamed pieces hidden |

## Pushed later (auto mode first blocked `maps_r2.mjs push`; the owner approved the push on 2026-12-15)

Official lists committed and tests passed; live since the owner's go-ahead on 2026-12-15 (R2 already held 48 of them,
pushed by another session from this branch; the other 11 were uploaded then).

| Mountain | Source | Result |
| --- | --- | --- |
| see | Intermaps kappl_see (kappl-see.com) | 14 harder (ski routes 26, 34, 41, Adrenalin, Boden-, Hinterkopfroute; Rossmooswaldabfahrt → black; Zeinisabfahrt → red) |
| splugen-tambo | spluegen.ch status page | 1 harder (Funpiste blue → black); Tröglipiste Freeride unrated |
| hochzillertal-hochfugen | Intermaps hochzillertal_spieljoch | 5 harder (Stephan Eberharter Goldpiste → black, Skiroute Schneeexpress → route, 3 unnamed numbered pieces → red); DSL Pfaffenbühel read red, kept black |
| bergbahnen-werfenweng | resort panorama PDF 2025/26 | 6 harder: Rosnerköpfl Talabfahrt → red; "Ladenberg Abfahrt" names three resort runs (red, blue, black), so all its pieces take black |
| galsterberg | Intermaps schladming_dachstein | 7 harder (upper Talabfahrt, Tellerlift → red); the lower Talabfahrt below Mauthang is blue on the list and is named "Talabfahrt unten" in the config (`way_names`) |
| arolla | infosnow 63 (map-wi, lang=fr) | no change (17 rated) |
| la-forclaz | infosnow 63 | no change (4 rated) |
| steinplatte-winklmoosalm | snow report PDF + 2026/27 panorama | 2 harder (Scheiblberg → red, Talabfahrt → route); Nordhang-Abfahrt read black, kept route |
| grusch-danusa | gruesch-danusa.ch piste report + 9/2026 map | no change (10 rated) |
| shuttleberg-flachauwinkl-kleinarl | Intermaps salzburger_sportwelt | 1 harder (lower Absolut Piste → red); Powder Piste listed easy but drawn red: left red |
| vals | SISControl report (siscontrol.ch/report/vals, rendered in headless Chromium) | no change (numbered runs 1-7 already match) |
| nax-mont-noble | piste map 11/2026 (all pistes drawn red; older maps' legend red = moyen) | 4 pieces harder (Chemin des Ecureuils blue → red); Baby Dzorniva unrated |
| vicheres-bavon | saint-bernard.ch status (Vichères-Liddes) + skimap 47125 panorama | no change (8 rated; Le Chameau, Route de Bavon placed by position) |
| nara | resort map 2022-23, our runs 1-7 = resort numbers; infosnow xid=150 agrees | no change; run 7 Monti is red on the list but a ski route in OSM: kept at route (a number match may not ease a run, and as an unlisted run directions avoided it and cut off Leontica) |
| gantrisch-gurnigel | operator's piste map + infosnow xid=311 | 2 harder (Läger → red; Langgrätli listed in a blue and a red part → red) |
| engelberg-titlis | Intermaps engelberg | 7 harder (6 Kanonenrohr → red; 10, 10b, 9b, 3b, 4b → black); 11 and 9a read red, kept black; the valley-floor link from run 6 to the TITLIS Xpress base (two unnamed pieces) named as run 6 in the config so it is not hidden (hiding it cut off Untertrübsee) |
| savognin | Intermaps savognin_bivio_albula | 12 harder: Traumpiste and Heidipiste each have a blue and a red numbered run under one name, so all their pieces take red; Somtgant;Naladas → red |
| cari | Intermaps cari | 1 harder (Lago (Rosso) → black: Lago is listed red and black) |
| san-bernadino-pian-cales | Intermaps san_bernardino | 3 pieces harder (San Bernardino = piste 4, red) |
| jaun-gastlosen-bergbahnen | infosnow 215 (web-wi) | 9 harder (Musersbergli, Bühl, Schattenhalb/FIS → red; Oberbach green → blue); Moos read blue, kept red |
| la-fouly | infosnow 83 (map-wi) | 1 harder (Le Chamois → black); Les Mélèzes listed black and route, kept route |
| les-marecottes | infosnow web-js 80 | 1 harder (Eau Neuve → red); Le Vélard read blue, kept red |
| bellwald | infosnow 184 (map-wi) | 2 harder (Chumelti → black) |
| rosswald | infosnow 224 (map-wi) | no change (Stafel only); Sommerweg matched only loosely, left |
| visperterminen | infosnow xid=229 (current) + heidadorf.ch piste map | 5 harder (Mettilmatte, Giwstrasse = run 11, red on the current list; the 2017 drawing shows blue) |
| adelboden-tschentenalp | infosnow xid=114 + panorama | no change; 3 unnamed pistes named from the list by position (config `way_names`); the two "Skiroute 96/97" lines are not on the resort's list or map |
| jeizinen | infosnow (operator's site) + piste map | no change (3 rated); Fäsilalpu Schwarz not on the resort's map, unrated |
| charmey | infosnow xid=247 + its panorama (map-wi) | no change; 5 unnamed runs placed on the panorama and named (`way_names`): Village, Intermédiaire, Banderettes, Nouvelle Bleue, Chalet Neuf |
| la-berra | infosnow xid=213 + panorama | 1 harder (Gîte des Communs blue → red); 6 unnamed pieces named (Allières, Espace débutant, Gîte des Communs, Piste course) |
| oberholz-farner | infosnow xid=197 + operator's piste map | 1 harder (Kinderland green → blue); 9 of 10 pieces named |
| grachen | infosnow xid=52 + Intermaps piste paths + 2026/27 panorama | 5 harder (Stafel-Hannigalp, Furggen-Stafel blue → red; Paradiesli-Bärgji black → route, the current list's freeride run); all 11 pistes placed on 24 pieces and named; 2 unnamed links hidden |
| skilift-oberiberg | infosnow xid=75 (Hoch-Ybrig) + Intermaps paths | no change (all blue); 7 pieces named Roggen, Schwändi, St. Johannesberg |
| rothwald | resort piste map with legend | no change; 9 pieces named from the legend |
| ebenalp-horn | ebenalp.ch winter map (each piste's number, name, colour and path) | no change; 11 pieces named |
| saint-george | stgeorge.ch plan + status page | no change; Lally named; the other pistes carry no names |

### Austria-1 (second list, given by the controller)

All live (pushed with the list above). Sources are the resorts' own typed lists unless noted; readers matched names, numbers and positions.

| Mountain | Source | Result |
| --- | --- | --- |
| hochoetz-kuhtai | Intermaps kuehtai_hochoetz | 26 harder (Ochsengarten, Brunnenkopf, Mittelstationsabfahrt → red; ski routes 3-5 → route; Gaiskogel, Wiesberg take black, Schwarzmoos red, as each name covers two colours); Wetterkreuz runs unrated |
| gerlitzen-alpe | Intermaps gerlitzen | 15 harder (ski routes 29-33 → route; shared pieces take the piste's colour) |
| kals-matrei | Intermaps kals_matrei | 17 harder (17, 17a, 20 listed in several colours → black; Skiroute 15, Skivariante 16 → route) |
| hochzeiger | Intermaps hochzeiger | 7 harder (Skiroute B, C → route; Talabfahrt → red) |
| obergurgl-hochgurgl | Intermaps obergurgl_hochgurgl | 7 harder (ski routes 1a, 2, 9; Plattach, Verwall → black; 35 → black) |
| damuls-mellau | Intermaps damuels_mellau_faschina | 7 harder (ski routes Sünserjoch, Hasenbühel, Hohe Kante, Hohes Licht; Hochblanken → red); Ragazer Blanken, Mellau Talabfahrt left unrated |
| hinterstoder | Intermaps hinterstoder | 6 harder (Carvingpiste, Talabfahrt → red; Weltcupabfahrt, Hösskogel → black) |
| kaprun-kitzsteinhorn-maiskogel | Intermaps kitzsteinhorn | 6 harder (practice slopes green → blue, Langwiedpiste → red, 30 → black); Black Mamba read black, kept route |
| lermoos-grubigstein | Intermaps zugspitz_arena | 5 harder (Skiroute 12, Wolfratshauserhütte → route; Hochmoostalabfahrt → red) |
| fussener-jochle-gran | tannheimertal.com live status | 5 harder (Füssener Jöchle names a red and a black run → black) |
| groarltal-dorfgastein | Intermaps ski_gastein | 2 harder (Fischbacherwiese → blue); Familien read blue, kept red |
| galtur | Intermaps galtuer | 2 harder (Variante, Ballunspitze → route) |
| kappl | Intermaps kappl_see | 2 harder (Oberhaus Hof → route) |
| golm, kristberg-silbertal, monte-popolo-eben-im-pongau, hahnenkamm | Intermaps golm, kristberg, salzburger_sportwelt; Hahnenkamm 2026 map + folder legend | 1 harder each (Skiroute 23, Skiroute zur Talstation → route; Popolo → red; Muldenabfahrt → red) |
| spieljoch-fugen, ehrwalder-alm, serlesbahnen, vent, embergeralm, hoch-imst, tannheim-neunerkopfle | Intermaps hochzillertal_spieljoch, zugspitz_arena, serlesbahnen, vent, emberger_alm; imst.at live list; tannheimertal.com | no change |
| (also in the first table) see, hochzillertal-hochfugen, bergbahnen-werfenweng, galsterberg, shuttleberg-flachauwinkl-kleinarl, steinplatte-winklmoosalm, zillertal-arena | | |

## Held (no list from the resort)

- avers: infosnow lists six pistes by name and colour, but no map places them; colours match our map.
- aeschiallmend: no piste names anywhere; the operator's map may show blue where our map has two black pieces (rough fit, not applied).
- jaunpass: the 2026/27 leaflet rates by colour but names no runs; colours match our map.
- rieseralm (Obdach): no winter map or list (skimap's only map is from 1980).
- raggal, grollerkopf-ubersaxen, heutal, schuttannen: no source rates single runs.
