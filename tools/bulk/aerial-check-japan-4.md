# Aerial photo check, Japan, group 4: ten mountains (2026-12-27, #837)

Only the photo step (`tools/align_trails.py`, step 9 of `hand-check-method.md`) on the live maps of 2026-12-27. The comparison with each resort's own map was not repeated. **Nine run lines were moved onto their own clear cut, on four mountains.** Those four maps are corrected copies and are not live until pushed. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal).

How: as in group 1 (`aerial-check-japan-1.md`). Every shown run and every lift end was looked at on the photo, with the line and without it, on squares of 1.5 km; runs the program flagged, and most of those it could not measure, were enlarged and looked at one by one.

| Mountain | Live build | Photo of | Runs shown | Compared by the program | Enlarged | Moved | Lifts looked at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Hakuba Cortina (`hakuba-cortina`) | 972936a7c09b | 2021 | 20 | 19 | 12, one of them hidden | 1 | 6 |
| Aomori Spring (`aomori-spring`) | f1bc1d61e52a | 2015 at the top and south edge, the rest older than 2007 or of unknown year | 25 | 22 | 18 | 0 | 4 |
| Numajiri (`numajiri`) | 391926b8b9bd | 2014 | 11 | 18, seven of them hidden on the map | 12, five of them hidden | 0 | 2 |
| Meiho (`meiho`) | 11a01f9af5bc | 2018 | 18 | 14 | 7 | 0 | 6 |
| Grandeco (`grandeco-snow`) | d27f4d0bee1c | 2016 | 22 | 20 | 8 | 2 | 4 |
| Dynaland (`dynaland`) | babc124762f6 | 2018 | 21 | 21 | 8 | 1 | 5 |
| Aizu Kogen Daikura (`aizu-kogen-daikura`) | 633efc85e97f | 2013 | 18 | 14 | 13 | 0 | 6 |
| Kusatsu Onsen (`kusatsu-onsen`) | 0b27d767fed1 | 2016, a strip in the south of another year | 14 | 13 | 8 | 0 | 7 |
| Yabuhara Kogen (`yabuhara-kogen`) | 2efb89d20559 | 2015 | 16 | 16 | 12 | 5 | 6 |
| Sapporo Kokusai (`sapporo-kokusai-skiing`) | 8f367a308848 | 2025, small parts 2022 or unknown | 22 | 12 | 15 | 0 | 4 |

Aomori Spring counts as done although most of its photo is old: every run's cut is already there.

## Moved

Ends and joins stay where they were; only the line between them follows the cut. The score says how well a line sits in its cut (1 is best). The same lines are in each mountain's config (`way_pts`), so a rebuild keeps them.

| Mountain | Run | Level | Moved, mean / most | Score | Length | Climb |
| --- | --- | --- | --- | --- | --- | --- |
| Hakuba Cortina | Itadaira Ridge Course (454962220) | black | 10 / 22 m | 0.15 to 0.60 | 727 to 729 m | 1.5 to 1.7 m |
| Grandeco | The Rock (254086264) | black | 11 / 19 m | 0.52 to 0.94 | 666 to 658 m | 0 |
| Grandeco | Tree, the lower part (254090118) | green | 7 / 14 m | 0.33 to 0.84 | 560 to 566 m | 0 |
| Dynaland | βーα連絡コース (452698884) | green | 4 / 18 m | 0.29 to 0.59 | 726 to 721 m | 5.5 to 0.6 m |
| Yabuhara Kogen | unnamed run (453536366), upper part | black | 13 / 32 m | 0.03 to 0.33 | 373 to 398 m | 0.2 to 2.5 m |
| Yabuhara Kogen | unnamed run (453536368) | black | 11 / 23 m | 0.27 to 0.71 | 333 to 335 m | 0.1 m |
| Yabuhara Kogen | unnamed run (453536369), lowest part | black | 6 / 35 m | 0.67 to 0.81 | 1081 to 1106 m | 0 |
| Yabuhara Kogen | unnamed run (453536374) | red | 10 / 23 m | 0.37 to 0.77 | 815 to 816 m | 2.9 m |
| Yabuhara Kogen | unnamed run (453536377) | green | 13 / 30 m | 0.28 to 0.72 | 794 to 817 m | 0.1 m |

Trips between all lift tops and bottoms, both ways, all four levels, with today's app and with v1.3.0 (264 at Cortina, 112 at Grandeco, 180 at Dynaland, 264 at Yabuhara): none lost, none with more ground above the skier's level, none more than 5 minutes longer. No level was changed.

## Left uncertain

- **Hakuba Cortina:** the lower 400 m of Mt Hieda Forest Course (454962224) follow a path half hidden in the trees' shadow; its middle cuts off a bend of its road by up to about 15 m.
- **Aomori Spring:** the upper 150 m and lower 250 m of The Corkscrew (505927652) lie in trees; its cut is only seen in the middle.
- **Numajiri:** 一本松林間 (254093637) follows a winding forest path that is only partly seen; the top of アカマツ (20254093628) lies in shadow.
- **Meiho:** the children's carpet (1562530309) is not on the summer photo; its line lies in a row of trees.
- **Grandeco:** runs and lift ends alike lie about 5 to 9 m west of their cuts and stations. Too little to hurt a skier, so only the two lines outside their strip were moved; a shift of the whole map is for a rebuild. Queue row 1901. **Corrected the same day** by a roof test: no single shift fits (`aerial-check-japan-8.md`).
- **Dynaland:** オトメツリーラン (1140721093) is a tree run and has no cut; the zigzag path of クマダナコース (1140721089) is only partly seen.
- **Aizu Kogen Daikura:** the lower end of Komadome one (303144106) goes straight through about 200 m of wood, up to 25 m south of the road it follows. Shadow and Swing end on that line in the wood, so all three must be moved together. Queue row 1903.
- **Kusatsu Onsen:** the western branch of しゃくなげコース (408021376) goes through young trees for about 300 m, its old path only partly seen; the branch beside it is clear.
- **Yabuhara Kogen:** many lines lie 10 to 25 m south-east of their cuts, by a different amount in each part. Five were moved. The bend at the foot of the long red run (453536372) lies up to 38 m beside its strip; the better line was refused by the check (score 0.44 to 0.46). Two short pieces and their join near the first lift's top lie in a clump of trees. Queue row 1902. **Moved the same day** at a second look (`aerial-check-japan-8.md`).
- **Sapporo Kokusai:** the lower end of Downhill (506713307) and of Märchen Trail (506713322) lie in deep shadow, their lanes only just seen.

A missing cut hides nothing here: every run and lift above stays on the map.
