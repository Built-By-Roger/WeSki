# Aerial photo check, Japan, group 6, part 1: Geto again, Katashina Kogen, Kawaba (2026-12-27, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-27; the comparison with each resort's own map was not repeated. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal). Every run and both ends of every lift were looked at by eye, at most six squares at a time.

| Mountain | Live build | Runs shown | Looked at by eye | Moved | Lifts looked at | Photo year | Squares needed | Squares opened | Lift sheets needed / opened | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Geto Kogen (`geto-kogen`) | 092d76cd983a | 16 | all | **the whole map, 12 m west and 3 m south** | 5 | 2016 | 6 | 6 | 2 / 2 | 2 (buildings) |
| Katashina Kogen (`katashina-kogen`) | 2837252caef4 | 12 | all | 0 | 5 | 2019 | 2 | 2 | 1 / 1 | 13 |
| Kawaba (`kawaba-kawaba-suki-ba`) | 91e879eb4633 | 11 | all | 2 lines | 6 | 2019 | 5 | 5 | 1 / 1 | 11 |

**Pictures, counted from the session log** (the pictures really opened, against the list the drawing step made): 13 of 13 squares, 4 of 4 lift sheets, 26 others. A square with even a few metres of a run counts as needed.

## Geto: the map lay 12 m too far east and 3 m too far north

The config moved the whole map by `shift_m` [12, 3] since 2026-11-20, set with the light/dark test. OpenStreetMap was right.

- **Roofs:** the outlines of all eight buildings fit their roofs best 13 m west and 3 m south of where the live map had them (each one 11 to 15 m west, 3 m south to 1 m north). In the corrected map the best place for all together is 1 m away, and each one lies within 3 m.
- **Lift stations:** all ten ends lie on their stations without the shift; the bottom of the No. 2 Gondola fits either way.
- **Roads:** share of run points on a pale road, by square of 700 m, with the shift and without it: 8 and 20 %, 10 and 21 %, 8 and 21 %, 6 and 16 %, 2 and 24 %. Three more squares have too few roads to tell.
- **Runs:** without the shift every run lies on its clearing or road. No single line had to move. The cut of C5 is overgrown in the middle.

**Corrected map:** 9d698f103b02, from 092d76cd983a, live since 2026-12-27 20:54 UTC. Runs, lifts and their towers, buildings, places and connections 12 m further west and 3 m further south; heights read again from the map's own ground, which stays, like the trees. The config has no line, run or link drawn by hand, so nothing was already in its true place. No level, colour, guess mark or hidden run changed. The steepest 30 m of a run rise by 2.0 degrees at most (lower B1, red, 22.4 to 24.4). Trips, today's directions and v.1.3.0 alike: 180, none lost, none with more ground above the level, none over 5 minutes longer. No run lost, everything joined. The summit reads 1,063 m instead of 1,059 m, the base stays at 636 m; the card and the forecast follow.

## Kawaba: two lines moved

Ends and joins stay where they were; only the line between them follows the cut. The lines are in the config (`way_pts`), so a rebuild keeps them. Corrected copy 68f96fb7296b from live 91e879eb4633, not live until pushed.

| Run | Level | Moved, mean / most | Score | Length | Climb |
| --- | --- | --- | --- | --- | --- |
| Nishimine downhill (503101433) | black | 13 / 21 m | 0.26 to 0.89 | 266 to 261 m | 0 |
| Takate downhill (503101435) | red | 6 / 26 m | 0.33 to 0.62 | 956 to 976 m | 7.9 to 7.1 m |

Nishimine ran on the edge of its lane and in the trees. Takate cut the corners of the road's hairpins; its steepest 30 m read 18 instead of 21 degrees now. Trips, today's directions and v.1.3.0 alike: 264, none lost, none over 5 minutes longer, none with ground two levels above.

**Written exception, for this mountain only** (the controller, 2026-12-27, as at Kiroro): six green trips from the top of the Takate Pair count 935 instead of 916 m of red. It is the same run they skied before, now with its true length.

## Left uncertain

- **Katashina Kogen:** くちなしコース (503130251, red) lies up to 22 m inside the wood over its upper middle. Beside it is a mown lane, but for about 50 m the tree crowns nearly close over it and only a strip of shadow is left, so the photo does not prove one continuous cut. There is no other year's photo of the place in the yearly layers tried (2014, 2012, 2010, 2009, 2007). A line on the lane scored 0.35 to 0.47, but the check refused it because it follows the slope worse (0.89 to 0.75). It stays as live (row 1910 of `rebuild-queue.md`). ちぐさコース (503130256) follows the south-western edge of its lane, within about 10 m. As a whole the map lies right: its 22 buildings fit best 1 m west and 2 m north.
- **Kawaba:** Takate skyline (503101432) and the upper Takate downhill (503101434) lie up to about 10 m beside the middle of their lanes, on the lane or its edge, and were left. The three buildings are too few to measure the whole map; the lift stations and the carpet fit.
