# Aerial photo check, Japan, group 6, part 3: Oze Tokura, Yuzawa Park, Takasu (2026-12-27, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-27; the comparison with each resort's own map was not repeated, except for the two fast lifts and one level at Oze Tokura. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal). Every run and both ends of every lift were looked at by eye, at most six pictures at a time.

| Mountain | Live build | Runs shown | Looked at by eye | Moved | Lifts looked at | Photo year | Squares needed | Squares opened | Lift sheets needed / opened | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Oze Tokura (`snow-park-oze-tokura`) | d29cafc4ec01 | 9 | all | 1 | 6 | 2019 | 1 | 1 | 1 / 1 | 7 |
| Yuzawa Park (`yuzawa-park-yuzawa-paku-suki-ba`) | 24a19f926ebe | 11 | all | 1 | 6 | 2019 | 1 | 1 | 1 / 1 | 13 |
| Takasu (`takasu-snow-park`) | fdc331b1bfb7 | 20 | all | 1 | 4 | 2021, west part 2019 | 2 | 2 | 1 / 1 | 26 |

**Pictures, counted from the session log** (the pictures really opened, against the list the drawing step made): 4 of 4 squares, 3 of 3 lift sheets, 46 others. A square with even a few metres of a run counts as needed.

Trips between all lift tops and bottoms, both ways, all four levels, with today's directions and with v1.3.0: no trip and no run lost, none over 5 minutes longer. The moved lines are in the configs (`way_pts`), so a rebuild keeps them. No new link was drawn.

| Run | Level | Moved, mean / most | Score | Length | Steepest 30 m |
| --- | --- | --- | --- | --- | --- |
| Oze Tokura, 十二平ゲレンデ (913870562) | red | 17 / 57 m | 0.50 to 0.815 | 358 to 268 m (the resort says 240 m) | 23 to 24 degrees |
| Yuzawa Park, 銀河コース (226379162) | green | 11 / 27.7 m | 0.02 to 0.065 | 974 to 929 m | 17 to 14 degrees |
| Takasu, パノラマコース (452698896) | red | 4 / 16 m | 0.633 to 0.83 | 1579 to 1589 m | 23 to 24 degrees |

## Oze Tokura: corrected map 8cddeea4c05e, from d29cafc4ec01

- **十二平ゲレンデ** ran along the trees at the edge of its slope; it now runs down the open slope.
- **ロマンスコース (503228253, 503228247) is red now, not green.** The resort contradicts itself, read 2026-12-27 21:30 UTC. Its course list (https://ozetokura.co.jp/pages/cource) says "中級 ロマンスコース 2200m 斜度13.4°" (intermediate). The legend of the course map on the same page (https://ozetokura.co.jp/cdn/shop/files/coursemap_ee33331b-8517-4a4b-a8cb-980b22d2d8a4.png) says "ロマンスコース 初級" (beginner). The harder one counts. The level is printed by the resort, so there is no guess mark. The ground is mild: at most 17.8 and 13.3 degrees on 30 m. `full-checks-world-4.md` said that all levels agree; corrected there. Queue row 1911: ask the resort.
- **What this costs:** no green run is left on this map (レッスンゲレンデ is not drawn, row 1818). 26 of 264 trips count more red ground for a green skier, up to 1,053 m today and 1,131 m with v1.3.0. It is the same snow under its new name: counted by place, the change of level gives no trip more and 66 less. Black ground on these trips is unchanged. Accepted by the controller, 2026-12-27.
- **第3 and 第5高速ペアリフト** (503228256, 503228258) run at the speed of a detachable chair: 424 to 204 s and 310 to 149 s. The resort calls both 高速 (fast) on its page and on its map.

## Yuzawa Park: corrected map 47abac41c40a, from 24a19f926ebe

銀河コース lay 10 to 27 m beside its lane, in closed forest. It now runs along the middle of the lane. Its lower join moved 12.8 m with it, so two links on flat ground are longer: 31 to 44 m and 17 to 29 m. Trips: 264, none with more ground above the level.

**Written exception, for this one line only** (the controller, 2026-12-27, as for Swing at Aizu): the check refuses it, because the photo score rises only from 0.02 to 0.065 and 0.05 more is needed. The lane lies in the shadow of its trees, so the score is low even on the middle of it. Seen enlarged, the lane is one continuous cut from top to bottom, no other shown run lies on it, and closed forest is under the old line.

## Takasu: corrected map 9733104db51d, from fdc331b1bfb7

The upper 350 m of パノラマコース lay in the tree edge beside an open lane about 25 m wide; they now lie in the lane. The walking link at its top is 37 m long, not 30. Trips: 112, none with more ground above the level.

**Lifts, measured at their pylons:** SPゴンドラ (365228908) lies too far south, 17 m at the bottom and 7 m at the top; チャンピオンクワッド (365228913) about 12 m; ダイヤモンドクワッド (365228912) about 5 m; パノラマクワッド (365228914) fits. So no single shift fits the map. Nothing was moved; queue row 1912.

## Left uncertain

- **Oze Tokura:** the top 40 m of 503228253, at the hike-up area, lie inside the trees.
- **Takasu:** the seven buildings have no roof clear enough to measure the whole map. Several lines lie up to about 10 m off the middle of their lane or road, and were left.
