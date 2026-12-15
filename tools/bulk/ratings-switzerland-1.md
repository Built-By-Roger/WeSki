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

## Ready but not pushed live (auto mode blocked `maps_r2.mjs push`, 2026-12-15)

Official lists committed and tests passed; the live maps still need `node tools/maps_r2.mjs push <id>`, and the index's
"checked" flag for them is left false until then.

| Mountain | Source | Result once pushed |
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
