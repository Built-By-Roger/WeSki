# Aerial photo check, Japan, group 6, part 6: Hida Nagareha, Yamaboku, Aizu Kogen Takahata, Hakuba Sanosaka, Togari Onsen (2026-12-28, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-28. The comparison with each resort's own map was not repeated. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal). Every run and both ends of every lift were looked at by eye. A run in forest more than about 10 m beside a clear lane is moved; one nearer than that stays. New here: is a run drawn across open water? On these five mountains none is.

| Mountain | Live build | Runs shown | Looked at by eye | Moved | Lifts looked at | Photo year | Squares needed | Squares opened | Lift sheets needed / opened | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hida Nagareha (`hida-nagareha`) | dfefecddbf37 | 15 | all | 1 | 6 | 2017 | 3 | 3 | 1 / 1 | 4 |
| Yamaboku Wild Snow Park (`yamaboku-wild-snow-park`) | cc73682048ac | 18 | all | 2 | 3 | 2022 | 2 | 2 | 1 / 1 | 10 |
| Aizu Kogen Takahata (`aizu-kogen-takahata`) | 7c3c90308d10 | 10 | all | 5 | 4 | 2019 | 2 | 2 | 1 / 1 | 12 |
| Hakuba Sanosaka (`hakuba-sanosaka-snow`) | 4c5a042b8ec5 | 13 | all | 0 | 4 | 2021 | 1 | 1 | 1 / 1 | 2 |
| Togari Onsen (`togari-onsen`) | fabddef42829 | 12 | all | 1 | 7 | 2022 | 3 | 3 | 1 / 1 | 9 |

**Pictures, counted from the session log** (the pictures really opened, against the list the drawing step made): 11 of 11 squares, 5 of 5 lift sheets, 24 of 24 run sheets, 37 enlarged. A square with even a few metres of a run counts as needed.

Trips between all lift tops and bottoms, both ways, all four levels, with today's directions and with v1.3.0 (264 at Hida Nagareha, 60 at Yamaboku, 112 at Takahata, 112 at Togari at each of the two): no trip and no run lost, none with more ground above the skier's level, none over 5 minutes longer; one trip at Hida Nagareha has less. The moved lines are in the configs (`way_pts`), so a rebuild keeps them. No new link was drawn.

| Run | Level | Moved, mean / most | Score | Length | Largest climb | Steepest 30 m |
| --- | --- | --- | --- | --- | --- | --- |
| Hida Nagareha, 山頂ゲレンデ (1486782962) | red | 3.1 / 18 m | 0.43 to 0.52 | 647 to 629 m | 0.6 to 0 m | 25 to 26 degrees |
| Yamaboku, フォール (503030617) | black | 5.0 / 11 m | 0.09 to 0.24 | 215 to 209 m | 0.2 m, same | 16 to 17 degrees |
| Yamaboku, 豊野南志賀公園線 (164652881) | green | 1.0 / 18 m | 0.181 to 0.184 | 3147 to 3146 m | 5.1 to 2.0 m | 16 to 15 degrees |
| Takahata, ブラックコース (257216480) | green | 14.6 / 51 m | 0.50 to 0.84 | 1261 to 1282 m | 0.1 to 0.2 m | 28 to 22 degrees |
| Takahata, ブルーセンターコース (257216484) | black | 4.7 / 17 m | 0.34 to 0.70 | 639 to 652 m | 0 m, same | 31 degrees, same |
| Takahata, スーパーブラックコース (257216475) | black | 4.4 / 17 m | 0.62 to 0.74 | 381 to 388 m | 0 m, same | 27 to 26 degrees |
| Takahata, レッドコース (257216487) | red | 1.1 / 37 m | 0.90 to 0.97 | 409 to 363 m | 2.7 to 0.7 m | 21 degrees, same |
| Takahata, ブルーハイウェイコース (257216485) | green | 0.3 / 32 m | 0.56 to 0.57 | 1100 to 1058 m | 8.7 to 0.1 m | 18 degrees, same |
| Togari, ファングライン (503411276) | green | 6.4 / 24 m | 0.59 to 0.70 | 828 to 823 m | 4.5 to 4.9 m | 18 to 19 degrees |

## Hida Nagareha: corrected map 608efb81cbd2, from dfefecddbf37

山頂ゲレンデ left its cut by up to 18 m; it now runs in it.

## Yamaboku: corrected map 916f7f574a92, from cc73682048ac

- **フォール** lay at the edge of its cut in its upper part and now runs in it.
- **豊野南志賀公園線**, the green forest road, lay up to 18 m beside the road in two places, 225 to 358 m and 1095 to 1275 m from its top. It now follows the road. **Written exception** (the controller, 2026-12-28, under the rule for narrow forest tracks in `docs/LINE_ACCURACY.md`): the check refuses it, because the photo score rises by less than 0.05. Seen enlarged the road is one visible track, and climb and steepness both get better.

## Aizu Kogen Takahata: corrected map 0816a5e138b9, from 7c3c90308d10

- **ブラックコース** ran up to 51 m inside closed forest at its top, beside the middle wood and below the houses. It now goes round the edge of the wood on the open slope.
- **ブルーセンターコース** ran inside the edge of the forest between about 300 and 610 m, **スーパーブラックコース** through a clump of trees. Both now lie on the open slope.
- **レッドコース** and **ブルーハイウェイコース** went on into the forest to the old line of ブラックコース. They now end where they meet the corrected line, 46 and 42 m shorter. **Written exception for ブルーハイウェイコース** (the controller, 2026-12-28): the check refuses it, because so small a part of a long run changed that the photo score rises by less than 0.05; its foot has to follow the corrected line.

## Togari Onsen: corrected map bb43715b93eb, from fabddef42829

ファングライン ran up to 24 m inside the trees between 310 and 620 m from its top; it now runs in its lane. The largest climb goes from 4.5 to 4.9 m.

## Left uncertain

- **Togari, バックボーン** (503411274): up to 15 m beside its lane for about 130 m. A line in the lane was refused by the check and gave five green trips 3 m more red ground, so it stays (row 1914).
- **Togari, 503411275:** about 11 m beside its lane, but the photo score is unsteady there and the climb would go from 1.0 to 3.3 m. It stays. The top stations of some lifts lie 12 to 16 m beside the drawn ends while the bottoms fit, so no single shift of the map would help.
- **Aizu Takahata, 257216479** (green road): up to 16 m beside a visible bend for about 65 m. The better line had a lower photo score (0.29 to 0.20) and a larger climb (0.8 to 2.0 m). It stays.
- **Yamaboku, ヒルシュ** (1562519538): 12 to 15 m beside its lane for some 30 m, about 9 m elsewhere. It stays. The first and second lift lie about 8 m west of their stations. ヒルズライト and ヒルズレフト are overgrown on the photo.
- **Hakuba Sanosaka:** 454565251 lies about 10 m beside its road for some 10 m. It stays.

## Correction: the enlarged pictures

The enlarged pictures of this record drew our lines some metres beside their true place on the photo. The squares and the run and lift sheets were right. All lines moved here were looked at again and lie on their lanes. Sizes and results: `aerial-check-japan-recheck.md`.
