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
