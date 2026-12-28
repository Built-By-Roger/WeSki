# Aerial photo check, Japan, group 6, part 5: Palcall, Chateraise Koumi, Edelweiss, Hakusan Seymour (2026-12-28, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-28. The comparison with each resort's own map was not repeated; the course map of Hakusan Seymour was opened for one question (which lane is シンフォニー), and Palcall's course page for the speed of two lifts. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal). Every run and both ends of every lift were looked at by eye. A run in forest more than about 10 m beside a clear lane is moved; one nearer than that stays.

| Mountain | Live build | Runs shown | Looked at by eye | Moved | Lifts looked at | Photo year | Squares needed | Squares opened | Lift sheets needed / opened | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Palcall Tsumagoi (`palcall-tsumagoi-hotel`) | 0467b0774a20 | 16 | all | 1 | 6 | 2015 and 2016, the eastern part older | 5 | 5 | 1 / 1 | 5 |
| Chateraise Koumi (`chateraise-valley-koumi`) | f7c9fe315522 | 10 | all | 0 | 5 | 2022 | 2 | 2 | 1 / 1 | 5 |
| Edelweiss (`edelweiss`) | b3e783af4571 | 17 | all | 0 | 5 | 2017 | 1 | 1 | 1 / 1 | 4 |
| Hakusan Senjo Seymour (`hakusan-senjo-onsen-seymour`) | 4c713b2b6a3e | 14 | all | 4 | 4 | 2022 | 1 | 1 | 1 / 1 | 11 |

**Pictures, counted from the session log** (the pictures really opened, against the list the drawing step made): 9 of 9 squares, 4 of 4 lift sheets, 21 of 21 run sheets, 25 enlarged. A square with even a few metres of a run counts as needed.

Trips between all lift tops and bottoms, both ways, all four levels, with today's directions and with v1.3.0 (112 at each of the two): no trip and no run lost, none over 5 minutes longer. One green trip at Hakusan Seymour counts 2 m more red ground than before (935 to 937 m, from the top of lift 2 to the bottom of lift 1), with today's directions only: the same way, a slightly longer line. The moved lines are in the configs (`way_pts`), so a rebuild keeps them. No new link was drawn. All lifts end on their stations.

| Run | Level | Moved, mean / most | Score | Length | Steepest 30 m |
| --- | --- | --- | --- | --- | --- |
| Palcall, D-9 / C-1 (502983730) | red | 0.8 / 13 m | 0.44 to 0.44 | 2427 to 2426 m | 18 degrees, same |
| Hakusan, ボレロコース (452859418) | black | 15.6 / 34 m | 0.16 to 0.40 | 372 to 379 m | 36 to 37 degrees |
| Hakusan, シンフォニーコース (452859416) | black | 15.6 / 33 m | 0.03 to 0.16 | 610 m, same | 39 to 38 degrees |
| Hakusan, プレリュードコース (452859421) | black | 2.3 / 17 m | 0.24 to 0.29 | 481 to 490 m | 33 to 31 degrees |
| Hakusan, ロマンス林道コース (226107349) | green | 8.6 / 16 m | 0.04 to 0.05 | 1393 to 1352 m | 19 to 16 degrees |

## Hakusan Senjo Seymour: corrected map 79dc9a82c828, from 4c713b2b6a3e

- **ボレロコース** ran through closed forest; it now runs along its cleared lane south of it.
- **シンフォニーコース** ran in the forest between two lanes. The resort's course map (https://www.sam-hakusan.com/seymour/course/, read 2026-12-28), season 2026-27, draws it narrow, beside lift 2 on the side of lift 3, so it is the western lane. Between the road and the top of the lane, about 30 m, the photo shows trees; the line goes straight there. Its steepest 30 m is now 38 degrees, the figure the resort prints.
- **プレリュードコース** cut a corner through trees in its last bend, over about 100 m; it now follows the lane.
- **ロマンス林道コース** lay beside the forest road for most of its length; it now follows the road. Its climb goes from 4.7 to 2.9 m. The end of ロマンスコース slid 2.5 m along with it.

**Written exceptions for プレリュードコース and ロマンス林道コース** (the controller, 2026-12-28): the check refuses both, because the photo score rises by less than 0.05. Seen enlarged each lane is one continuous cut or road and no other shown run lies on it.

## Palcall Tsumagoi: corrected map 0e049be81dd4, from 0467b0774a20

D-9 / C-1 ran in the trees beside its lane for about 130 m; it now runs in the middle. **Written exception for this one line** (the controller, 2026-12-28): the photo score stays the same, because so small a part of a long run moved. The largest climb is 0.2 m, before 0.1 m.

The two chairs 第1高速リフト (92183473) and 第2高速ペアリフト (92183474) now have the ride time of a high-speed lift, 248 and 164 seconds instead of 517 and 342. The resort's lift status list names both 高速 (https://palcallresort.com/course-guide/, read 2026-12-28).

## Left uncertain

- **Palcall:** C-4 (502983732) lies about 10 m beside its lane for some 70 m. Moving it sent seven green trips over 82 m more red ground, so it stays (row 1913).
- **Chateraise Koumi:** the measurement points 12 m north for the whole map, but every lift ends exactly on its station. The dark band along the south side of each run is the long autumn shadow of the trees, which lies on the cut. The lower part of 454070892 and 454070891 go through open bush with no clear lane.
- **Edelweiss:** the unnamed green link 1458425147 has no lane to be seen under its last 120 m or so, and no better one beside it.
- **Hakusan Seymour:** バリエーション林道コース lies about 8 m beside its road, 10 to 11 m at a few spots. It stays.
