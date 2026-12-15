| Resort | Region | Time (s) | Lifts (ours / OpenSkiMap) | Runs shown / named (OpenSkiMap runs) | Run pieces reachable | Ratings | Terrain | Gate | Why held / notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Pralognan-la-Vanoise (`pralognan-la-vanoise`) | Savoie, France | 54 | 12 / 12 | 77 / 24 (41) | 75 / 77 | OpenStreetMap, not checked | 1 m | publish | isolated by rule: Poucet; ratings not checked against the resort |
| Hochkönig (`hochkonig`) | Salzburg, Austria | 391 | 28 / 28 | 180 / 45 (120) | 180 / 182 | OpenStreetMap, not checked | 30 m | HOLD (resort test fails: Karlift base unreachable) | lift ends: 20 outside the network, 0 with no run; isolated by rule: Sonnleitenlift, Faschinglift 1, Faschinglift 2; ratings not checked against the resort; 30 m terrain |
| Dévoluy (`devoluy`) | Hautes-Alpes, France | 250 | 23 / 23 | 109 / 61 (107) | 108 / 109 | OpenStreetMap, not checked | 1 m | hold | 4 runs climb more than 12 m; ratings not checked against the resort |
| Vercorin (`vercorin`) | Valais, Switzerland | 143 | 12 / 12 | 44 / 16 (42) | 44 / 44 | OpenStreetMap, not checked | 1 m | publish | isolated by rule: Surface lift, Baby Lift ESS Lavioz, Magic carpet; ratings not checked against the resort |
| Wendelstein (`wendelstein`) | Bavaria, Germany | 75 | 3 / 51 | 26 / 5 (13) | 26 / 26 | OpenStreetMap, not checked | 30 m | hold | lifts 3 of OpenSkiMap's 51; only 3 of the 51 lifts OpenSkiMap assigns are on the map; 4 dead-end runs; ratings not checked against the resort; 30 m terrain; 1 lift ends joined by rule |
| Sonnenkopf (`sonnenkopf`) | Vorarlberg, Austria | 105 | 12 / 11 | 59 / 23 (48) | 59 / 59 | OpenStreetMap, not checked | 30 m | publish | isolated by rule: Fuchslochlift; ratings not checked against the resort; 30 m terrain |
| Praz de Lys Sommand (`praz-de-lys-sommand`) | Haute-Savoie, France | 77 | 23 / 23 | 84 / 54 (95) | 84 / 84 | OpenStreetMap, not checked | 1 m | publish | isolated by rule: Piou Piou; ratings not checked against the resort; 1 lift ends joined by rule |
| Hintertuxer Gletscher (`hintertuxer-gletscher`) | Tyrol, Austria | 65 | 23 / 23 | 104 / 24 (100) | 104 / 104 | OpenStreetMap, not checked | 30 m | publish | ratings not checked against the resort; 30 m terrain |
| Galtür (`galtur`) | Tyrol, Austria | 44 | 9 / 9 | 56 / 4 (59) | 64 / 64 | OpenStreetMap, not checked | 30 m | publish | ratings not checked against the resort; 30 m terrain |

Not in the table: villard-de-lans-correncon failed to build (a broken area outline in the OpenStreetMap data stops build_data.py: "A linearring requires at least 4 coordinates"; dropping the resort's own outline did not help), so it is held in its config.

## Questions for the owner

- hochkonig: held by hand. The gate passed it, but tests/resorts.test.js fails: the base of the Karlift cannot be reached from 25 lifts' ends (nobody can ski or walk down to it). Needs a link from a run bottom to that base. The gate's lift-end check missed this case, so the coordinator may want to look at it.
- Held for the gate's reasons: devoluy (4 runs climb more than 12 m), wendelstein (3 of 51 lifts on the map, 4 dead-end runs).
- vercorin publishes with a written reason for its Chalais–Vercorin valley cable car (no run reaches its bottom). Worth a glance if you know it.
