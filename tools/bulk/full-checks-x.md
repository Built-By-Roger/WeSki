# Full hand checks, twenty-fourth part: Europe, third group (#837)

The next twelve mountains of `europe-to-check.md`. Levels, names and lifts were compared with the resort's own current map and its list of pistes. A second reader read each map without seeing
our names or levels. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Bernex (`bernex`) | ten runs had no name; the last 148 m of Le Petit Combet Bas were blue and are red on the map; Les Pellys went on for 705 m below its lift, where the resort has no piste | Pelluaz, Combet Haut, Combet Bas, Le Petit Combet Bas, L'Arête, La Lanche, L'Ugine and others named; the end of Petit Combet red; Les Pellys ends at its lift; every other level is the same; patrol number | row 1201 |
| Bergbahnen Werfenweng (`bergbahnen-werfenweng`) | the last stretch of the IKARUS Talabfahrt was blue from end to end; its upper half is red on the map | the upper 455 m are red, the rest to Zaglau is blue; every other level is the same | row 1202 |
| Skigebiet Hündle-Thalkirchdorf (`hundle-thalkirchdorf`) | the family run from the Gratlift to the gondola was blue and is red; the ends of the Schwandlift run were blue and are red; the end of the Waldvariante was blue and is a ski route; nine runs had no name; the upper family run (red) and the upper Talabfahrt (black) were a level too hard; the gondola only went up | those levels corrected; names as on the list; the gondola also takes people down | row 1203 |
| Grasgehren (`grasgehren`) | the right branch of the Familien Abfahrt was a guess without a name | it is named and no longer a guess; every level is the same | row 1204 |
| Gstaad (Saanen, Rougemont) (`gstaad-saanen-rougemont`) | eight lines had no number | 70, 71, 73, 74, 75, 46 and 88; every level is the same | row 1205 |
| Le Chazelet (`le-chazelet`) | its levels rested on a map from 2016 without names | the map of December 2026 prints every name; every level is the same, and the marks for unconfirmed levels go | row 1206 |
| Le Melette (`lemelette`) | several runs had old numbers or none | 3, 4, 5, 7, 8, 9, 10 and 13 as in the leaflet; every level is the same | row 1207 |
| Camurac (`camurac`) | nothing | nothing to correct: every name and level is the same | row 1208 |
| Gressoney-Saint-Jean (`gressoney-saint-jean`) | Leonardo David variante 2 (black, 120 m) was shown and is on neither map nor list | it is hidden; every level is the same; patrol number | row 1209 |

Harder: at Hündle the Familienabfahrt Gratlift - Hündlebahn (about 1.2 km) and the ends of the Schwandlift run, blue to red, and the end of the Skiroute Waldvariante, blue to ski route; the last 148 m
of Le Petit Combet Bas at Bernex and 455 m of the IKARUS Talabfahrt at Werfenweng, blue to red.

Easier, one level each, by the full name in the resort's list, the place on its map and both readers, both at Hündle: Familienabfahrt Hochsiedelbahn - Gratlift, red to blue (steepest 30 m 21 degrees);
Talabfahrt - oberer Teil, black to red (steepest 30 m 20 degrees).

Lifts that also take people down, as the resort's own winter prices say: the Pré Richard chair at Bernex (it did already) and the Hündle gondola.

Patrol numbers, read on 2026-12-26: Bernex, on the piste map: "Secours / Urgences : 112 ou 04.50.73.62.77". Gressoney-Saint-Jean, in the red box on the piste map: "In caso di incidente o necessità chiama
subito il soccorso in pista: +39 0125 303111". Both are also the number of the lift company. Grasgehren prints 112. The other pages give none.

Could not be checked, their levels stay as they are: Crévacol and Confin (San Bernardino), whose sites refuse us. Näsfjället is closed for good; the owner has the question.

The notes of changes (`changes` in the ratings files) of Arolla, Ascou, Beitostølen, Ukkohalla and Mijoux gave the levels in the app's own scale and not in colours, so the check before a live push could not
match them (`tools/check_easier.py`). They are in colours now; no level on a map changes.

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-26. Camurac has no copy: nothing changes on its map.

| Mountain | Copy | Runs lost | Trips (today / v1.3.0) | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- |
| Bernex | `preview/saved/bernex-chk/` | 0, one run cut in two | 760 / 760 | 10 / 10 green trips from the top of Pelluaz, 4 m of red each: the end of Petit Combet has its true level now | 12 / 12, 6.5 minutes and 141 to 161 m on foot more: from the Mont Baron and Pellys lifts to Pré Richard or La Mouille. They used the line that is not a piste |
| Bergbahnen Werfenweng | `preview/saved/bergbahnen-werfenweng-chk/` | 0, one run cut in two | 480 / 480 | none | none |
| Skigebiet Hündle-Thalkirchdorf | `preview/saved/hundle-thalkirchdorf-chk/` | 0 | 364 / 364 | none (24 / 24 trips have less) | 4 / 4, 8 minutes, green, 70 m less on foot: down with the gondola in place of red ground |
| Grasgehren | `preview/saved/grasgehren-chk/` | 0 | 112 / 112 | none | none |
| Gstaad (Saanen, Rougemont) | `preview/saved/gstaad-saanen-rougemont-chk/` | 0 | 760 / 760 | none | none |
| Le Chazelet | `preview/saved/le-chazelet-chk/` | 0 | 364 / 364 | none | none |
| Le Melette | `preview/saved/lemelette-chk/` | 0 | 264 / 264 | none | none |
| Gressoney-Saint-Jean | `preview/saved/gressoney-saint-jean-chk/` | 0 | 180 / 180 | none | none |
