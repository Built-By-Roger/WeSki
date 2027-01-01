# Aerial photo check, Japan, group 6, part 4: 2in1 Shirakaba, Hakuba 47, IOX-AROSA, Muikamachi Hakkaisan (2026-12-27, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-27; the comparison with each resort's own map was not repeated. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal). Every run and both ends of every lift were looked at by eye. A run in forest more than about 10 m beside a clear lane is moved; one nearer than that stays.

| Mountain | Live build | Runs shown | Looked at by eye | Moved | Lifts looked at | Photo year | Squares needed | Squares opened | Lift sheets needed / opened | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2in1 Shirakaba (`2in1-shirakaba-2-in-1`) | b6d7cf95744f | 16 | all | 3 | 4 | 2013 | 1 | 1 | 1 / 1 | 2 |
| Hakuba 47 (`47-hakuba-47`) | 9c83e7771a53 | 13 | all | 2 | 6 | 2021 | 3 | 3 | 1 / 1 | 8 |
| IOX-AROSA (`iox-arosa`) | cc87ba68c1bd | 10 | all | 0 | 6 | 2019 | 2 | 2 | 1 / 1 | 3 |
| Muikamachi Hakkaisan (`muikamachi-hakkaisan`) | 3b636a2a7839 | 13 | all | 2 | 4 | 2020 and 2019 | 2 | 2 | 1 / 1 | 8 |

**Pictures, counted from the session log** (the pictures really opened, against the list the drawing step made): 8 of 8 squares, 4 of 4 lift sheets, 17 of 17 run sheets, 21 enlarged. A square with even a few metres of a run counts as needed.

Trips between all lift tops and bottoms, both ways, all four levels, with today's directions and with v1.3.0 (112 at 2in1, 264 at Hakuba 47, 112 at Muikamachi): no trip and no run lost, none with more ground above the level, none over 5 minutes longer. The moved lines are in the configs (`way_pts`), so a rebuild keeps them. No new link was drawn. All 20 lifts end on their stations.

| Run | Level | Moved, mean / most | Score | Length | Steepest 30 m |
| --- | --- | --- | --- | --- | --- |
| 2in1, パラダイスコース (1568250067) | red | 9.9 / 18 m | 0.00 to 0.00 | 213 to 226 m | 20 to 17 degrees |
| 2in1, unnamed (454290396) | black | 4.1 / 18 m | 0.32 to 0.42 | 331 to 328 m | 29 to 28 degrees |
| 2in1, unnamed (454290397) | black | 4.9 / 17 m | 0.33 to 0.53 | 395 m, same | 26 to 27 degrees |
| Hakuba 47, ルート1 (454570727) | red | 13.4 / 17 m | 0.17 to 0.78 | 240 to 263 m | 22 to 21 degrees |
| Hakuba 47, unnamed (454570742) | green | 1.7 / 14 m | 0.40 to 0.41 | 3652 to 3638 m | 21 to 23 degrees |
| Muikamachi, Raku Raku Trail A (626844185) | green | 1.0 / 20 m | 0.06 to 0.06 | 2553 to 2506 m | 19 to 18 degrees |
| Muikamachi, Raku Raku Trail B (626844187) | green | 1.5 / 13 m | 0.01 to 0.02 | 1458 to 1439 m | 17 degrees, same |

## 2in1 Shirakaba: corrected map dae9d53c6927, from b6d7cf95744f

パラダイスコース lay on the tree edge, up to about 7 m inside it between 100 and 190 m; it now runs along the middle of its lane, which is 20 to 24 m wide. The two unnamed black runs moved into their lanes. The lower part of 454290396, from about 200 m, goes through scattered trees with no clear lane and was left.

**Written exception for パラダイスコース, for this one line only** (the controller, 2026-12-27): the check refuses it, because the photo score stays 0.00; the lane is brown and shaded. Seen enlarged it is one continuous cut and no other shown run lies on it.

## Hakuba 47: corrected map d538d3b2a46e, from 9c83e7771a53

- **ルート1 (454570727)** lay in the tree edge about 15 m beside its lane; it now runs in the lane.
- **454570742** lay 10 to 14 m beside the road it follows in two stretches in the forest (about 2,400 to 2,850 m and 3,120 to 3,510 m from its top). Only these moved. In the second one the road lies in tree shadow and is faint, but continuous. The ends of ルート2, ルート5 and 454570721 slid along with it, by up to 11 m.

**Written exception for 454570742** (the controller, 2026-12-27): the check refuses it, because only a small part of a long run moved and the photo score hardly changes. Seen enlarged the track is continuous and no other shown run lies on it. Where the ground got steeper or climbs, read every 10 m along both lines:

- The steepest 30 m is at 2,620 m, in the first stretch: 21.5 degrees before, 23.2 now. The line lies inside a clear cut 12 to 15 m wide there, and the ground is about that steep across the whole cut. In the second stretch it is 10.7 before, 10.9 now.
- The largest climb is between the two stretches, where nothing moved: 3.8 m before, 3.6 m now.
- At the join with ルート2 and ルート5 (about 3,280 m) a dip has a rise of 0.7 m, before 0.3 m. In the first stretch a rise of 0.7 m is gone.

## Muikamachi Hakkaisan: corrected map 18cc7b3cc4e4, from 3b636a2a7839

The two long green zigzags follow narrow forest tracks that are clear on the photo. Raku Raku Trail A lay 10 to 20 m beside its track in three stretches below 1,500 m, Raku Raku Trail B 10 to 13 m in two stretches in its upper third. Only these stretches moved.

**Written exceptions for these two lines** (the controller, 2026-12-27): the check refuses both, because the photo score cannot see so narrow a track. Seen enlarged each track is continuous and no other shown run lies on it. Trail A's steepest 30 m goes from 19 to 18 degrees; Trail B's climb goes from 5.2 to 1.9 m. The general rule is now in `docs/LINE_ACCURACY.md`.

## Left uncertain

- **2in1:** the photo is from 2013, but each of the 16 runs has its lane or open slope on it, so it is not older than the runs.
- **Hakuba 47:** 154250577 lies up to about 12 m beside its likely track for some 80 m, near 1,650 to 1,720 m from its top; the track is not clear there, so it stays.
- **IOX-AROSA:** ユウギリコース lies 6 to 10 m beside the middle of its strip (12 m at one open spot), ヨーデルコース about 10 m for 60 m, ハミングコース 5 to 9 m. All stay.
