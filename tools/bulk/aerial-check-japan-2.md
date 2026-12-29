# Aerial photo check, Japan, group 2: ten mountains (2026-12-27, #837)

Only the photo step (`tools/align_trails.py`, step 9 of `hand-check-method.md`) on the live maps of 2026-12-27. The comparison with each resort's own map was not repeated. **Two run lines were moved onto their own clear cut, on two mountains**; those two maps are corrected copies and are not live until pushed. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal).

How: as in group 1 (`aerial-check-japan-1.md`). Every shown run and every lift end was looked at on the photo, with the line and without it, on squares of 1.5 km; runs the program flagged, and most of those it could not measure, were enlarged and looked at one by one.

**The "Enlarged" numbers were corrected later on 2026-12-27.** The first version counted enlarged pictures that had been made, not those that had been opened. The missing ones were opened the same day and the numbers now count only runs that somebody looked at enlarged. Gala, Kamui and Iwatake were looked at again run by run, every shown run enlarged; no line had to be moved.

| Mountain | Live build | Photo of | Runs shown | Compared by the program | Enlarged | Moved | Lifts looked at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Yuzawa Nakazato (`yuzawa-nakazato`) | 9330b67b0ed3 | 2019 | 17 | 17 | 13 | 0 | 10 |
| Hachi Kogen (`hachikogen`) | 065482daed11 | 2020 | 18 | 12 | 15 | 0 | 11 |
| Gala Yuzawa (`gala-yuzawa-snow`) | 7112aa460bf2 | 2022 | 33 | 25 | all 33 | 0 | 9 |
| Marunuma Kogen (`marunuma-kogen`) | b8097643e3e9 | 2019 | 19 | 19 | 8 | 0 | 8 |
| Kamui Ski Links (`kamui-links`) | b3a45be580a8 | **2014** | 50 | 33 | all 50 | 0 | 6 |
| Togakushi (`togakushi`) | f04f482b9239 | 2024 | 29 | 28 | 18 | 1 | 7 |
| Hakuba Iwatake (`hakuba-iwatake`) | b7c1658c675e | 2021 | 31 | 32, one of them hidden on the map | all 31 | 0 | 9 |
| Osorakan (`osorakan-snow-park`) | 7df5516813b3 | 2018 | 21 | 20 | 14 | 0 | 8 |
| Hodaigi (`hodaigi`) | e1a6e7e5e935 | 2019 | 18 | 17 | 11 | 1 | 7 |
| Iwappara (`iwappara`) | 286d4e539af4 | 2019 | 18 | 16 | 10 | 0 | 7 |

Kamui's photo is 12 years old, but every cut run of today's map is on it, so it counts as checked.

No whole map was shifted. The best offsets are 7 to 23 m, but the lifts lie on their stations at every one of the ten. The tall trees throw their shadow on the southern side of the cuts, so the bright strip the program looks for lies a little beside the middle of the real cut.

## Moved

Ends and joins stay where they were; only the line between them follows the cut. The score says how well a line sits in its cut (1 is best). The same lines are in each mountain's config (`way_pts`), so a rebuild keeps them.

| Mountain | Run | Level | Moved, mean / most | Score | Length | Climb |
| --- | --- | --- | --- | --- | --- | --- |
| Togakushi | 岩戸コース, one piece (455562640) | red | 10 / 15 m | 0.09 to 0.39 | 323 to 326 m | 0 |
| Hodaigi | 第9コース (503235483), upper half | black | 3 / 9 m | 0.55 to 0.63 | 967 to 967 m | 0 |

Trips between all lift tops and bottoms, both ways, all four levels, with today's app and with v1.3.0 (364 on each map): none lost, none with more ground above the skier's level, none more than 5 minutes longer. No level was changed.

## Left uncertain

- **Yuzawa Nakazato:** the lower halves of Giant (504313958) and Challenge (504313961) cross terraced scrub with no single cut. The small carpet (948851188) is not on the summer photo.
- **Hachi Kogen:** mostly open grass. スーパースター (452147330) runs down an open burnt meadow with no cut to compare.
- **Gala Yuzawa:** Edelweiss lies up to about 10 m beside its road. A green piece (592107657, 107 m) and the same stretch of a red run (1364267714) go straight through closed wood with no cut to be seen. A black run (1235733889, 363 m) crosses scrub on a faint band.
- **Marunuma Kogen:** the bottom station of the 3rd pair lift (503232568) is hidden in tree shadow; its lane and its top station are seen.
- **Kamui Ski Links:** the tree runs (Treerun, Todomatsu, Bumps, Deep Powder, The Rock, 668364417, Fresh Powder 1084535597) have no cut, as expected. Logging Road (507098659, red, 961 m) runs in a smooth arc through wood where no road is seen in 2014, and Roller Coaster (668376176, green, 475 m) winds through trees between two strips.
- **Togakushi:** two winding forest paths cannot be seen under the trees (172591330, and スイート 455535258). ドリーム (455562652) lies up to about 6 m beside its road.
- **Hakuba Iwatake:** DANGAN (454682842) lies in deep shadow. The lower half of a black run (454682847) follows the left edge of its strip, 10 to 15 m from the middle; another (454682846, 171 m) goes through scrub without a clear strip. ViewD (454682837) lies up to about 10 m beside its road.
- **Osorakan:** the lower half of 立山谷 (451793185, black) goes through a wood with no cut. The path of the lower 林間 (451793210) is only partly seen.
- **Hodaigi:** パノラマ (180760509, black) lies up to 32 m beside its path over about 130 m; the path is half hidden by trees. A line on the path was tried and not kept: the check refused it (score 0.24 to 0.16). Queue row 1097. Two links (1467092046, 503235502) are forest paths under trees.
- **Iwappara:** one wide open slope. The lower bends of クルーズ (226375923) are in scrub, the upper half of スカイ (504451737) follows an overgrown path, and a short run (877916757) lies on a meadow.

A missing cut hides nothing here: every run and lift above stays on the map.
