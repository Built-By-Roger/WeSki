# Lifts on the resort's list or map that our map lacks (2026-12-23)

The other way round from `lifts-not-listed.md`: for the 449 mountains whose `tools/official/<id>.json` holds a lift
list, each listed lift was matched to one lift of the live map, one to one. (The first, loose match counted "Combes 2"
as "Combes 1".) 361 listed lifts on about 166 mountains had no partner. Most are other spellings, sections of one lift,
carpets, or valley areas outside the map, and are explained in the files. What is left is below. The 897 mountains
without a list were not compared.

**A list for the rebuilds.** Only Saas-Fee has a corrected copy (0aa5bec6b584, at `preview/saved/saas-fee-metro/`, made
from the live build dc8a93430ee1); it goes live with the four-branch merge, because the lift count in the index changes. "Measured" = an even sample of routes (every lift foot to
runs up to red), worked out by the app's own router with and without the lift. Nothing was tried on a real phone.

## A skier gets a wrong answer now (measured)

| Mountain | Lift | Effect | At the rebuild |
|---|---|---|---|
| Saas-Fee (`saas-fee`) | **Metro Alpin**, underground funicular Felskinn (2,983 m) - Mittelallalin (about 3,450 m). On the resort's open-lifts page, "Offen" on 2026-12-23 | 380 of 2,075 routes would use it; half of those are 18 minutes or more too long, the worst 49 (Alpin Express II to the run Metro: 71 instead of 23 minutes). Nothing is unreachable: we send people round by the T-bars | done in the config (`extra_lifts`). It runs up and down: the resort's winter timetable gives a last ascent and a last descent. A straight line, all of it marked as tunnel; the ride of 4.5 minutes is our estimate, the resort gives none. In the copy 879 of 4,992 routes get faster, none slower, none lost |
| Courchevel-Méribel (`courchevel-meribel`) | **Combes 2**, chair at Mottaret from the top of Combes 1 (1,960 m) to the foot of Roc de Tougne (2,164 m). On the live lift list and on the Méribel piste map | 26 of 1,489 routes would use it; half are 4 minutes or more too long, the worst 11, 12 of them 5 or more. Nothing is unreachable | find its way in OpenStreetMap; about 45.36844, 6.57305 to 45.36528, 6.56744 |

## Really missing, and measured without effect

| Mountain | Lift | Measured |
|---|---|---|
| Courchevel-Méribel | Châtelet chair (OpenStreetMap way 29422053) | 0 of 1,489 routes. Known in the config; add to `include_ways` |
| Les Deux Alpes (`les-deux-alpes`) | funicular Dôme Express, 3,200 to 3,400 m | 0 of 1,358 routes: the Puy Salié drags beside it do the same. Skiers who want the funicular do not find it |

## Missing together with runs of its own (the runs are missing or cannot be reached; not measured)

| Mountain | Lift | What is known |
|---|---|---|
| Hemavan (`hemavan`) | Syterliften | new on the 2026-27 map, with the red run Syterbacken; neither is in OpenStreetMap |
| Shahdag (`sahdag-xizk-kompleksi-shahdag-mountain`) | lifts 25 and 27 | with runs 7A, 14, 14A and 14B |
| Disentis | Valtgeva and Strem | blue 53 Salins can only be reached over Cungieri |
| Fellhorn (`fellhorn-kanzelwand`) | new Scheidtobelbahn, six-seat chair | not running yet: the resort says it opens shortly. The upper Bierenwangpiste (564225700) cannot be reached on our map; whether the new chair is the reason is not known |
| Arabba (`arabba`) | Cherz 1 and 2, La Vizza, Incisa, Masarei, Padon, and the Marmolada cable cars | on the list, partly outside the map's area; Marmolada is a map of its own |
| Piancavallo (`piancavallo`) | Collalto 113 and 114 | the Collalto runs are not on our map either |
| Anilio | L4 | with P8 to P10 |
| Les Angles (`les-angles-els-angles`) | drag Castor | the run Castor is listed and not on our map |
| Benecko (`skiareal-benecko`) | drag Sychrov | with run 8, blue, 144 m |

## Missing, no effect found or expected (not measured)

- **Beside another lift that does the same:** Grand Massif Chariande 2 (beside the lower part of Chariande Express);
  Saint-Luc funicular (village to Tignousa: needs `extra_lifts`; for skiers it matters as the way up from the village).
- **Between two areas, or into one:** Saalbach zellamseeXpress I and II (waits for the owner's decision on that link);
  4 Vallées Les Creux - Savoleyres and the Les Collons drag; Lutsen Bridge Chair (the way back from the river also works
  over the Raptor Express).
- **Single lifts to look for:** SkiWelt Ranhart, Mittererwieslift, Hochalm and Eiberg II; Mayrhofen 4er Rastkogel;
  La Clusaz Mélèzes; Hauser Kaibling Ennslingalm; Sansicario 13 Colò and 14 Rio Nero; Le Sauze Bologne and Pré-Guérin
  (ours has 3 Mélèzes, not on the list); Straja drags 4, 6 and 7; Trysil Håvi 1; Hafjell Lunnstadheisen; Beitostølen
  Beitoheisen; Lindvallen Kaninen and the second Tjädern; Verena Buco della Neve; Jochgrimm La Rocca; Malyovitsa's new
  four-seat chair; Ishiuchi Chuo Family Lift; Songhua Lake E; Eaglecrest Black Bear; Snow Valley Chair 14; Baqueira
  Saboredo; Engelberg Untertrübsee; Sölden Minilift Tiefenbach; Vuokatti 1 and 10; Steinplatte Dorflift; Poiana
  Subteleferic; Yongpyong Pink, Yellow and New Yellow (one of the three may be ours under another name).
- **Closed or doubtful:** Bansko Tsarna Mogila (closed); Vail Gopher Hill (tagged abandoned in OpenStreetMap); Cherry
  Peak Stout Heart (on the list only; a 2016 report knows Stout Heart as a run, not as a lift).

## Probably not missing, only named otherwise

- **Zermatt Theodul Express:** a lift database (lift-world.info) calls our chair Furgg - Sandiger Boden (22341536)
  "Theodul-Express I". So it is very likely the same chair. Not a resort source: check on the resort's map before the
  name is changed.
- Zermatt "Cime Bianche Laghi - Plateau Rosa" is our Plateau Rosa cableway. Aprica Quadrifoglio is our Stella Alpina.
- Sinaia, Erciyes, Björnrike, Kungsberget, Willamette, Lake Louise, Espace Diamant: other names or listed twice.

## Rail lifts in general

The build leaves out every funicular and railway unless `extra_lifts` in the config names it. So this fault can be on
any mountain with one. Eight maps have theirs. By name and place the known ski funiculars were checked against all 1,346
maps, lists or not; besides Saas-Fee, Les Deux Alpes and Saint-Luc this leaves:

- **Pitztaler Gletscher** (`pitztaler-gletscher`): the Gletscherexpress from the valley is not on the map. It is the way
  up from the valley; the lifts and runs we show start at its top (2,840 m) or are reached from there, so routes on the
  glacier are not affected.
- Andermatt: the train over the Oberalp Pass is not on the map. Whether the resort counts it as a lift was not checked.

The cause is issue #663; since 2026-12-24 the build takes a funicular that is on the resort's lift list from its track
(`tools/rail_lifts.py`), so these maps get theirs at their next rebuild, Pitztal only once it has a lift list. This check was made from memory of which resorts have a funicular, so it can have missed small ones.
