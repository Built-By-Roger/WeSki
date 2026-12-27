# Aerial photo check, Japan, group 6, part 2: Itoigawa, Kashimayari, Yabuhara again; roof tests at Grandeco, Oguna Hotaka and Honokidaira (2026-12-27, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-27; the comparison with each resort's own map was not repeated. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal). Every run and both ends of every lift were looked at by eye, at most six squares at a time.

| Mountain | Live build | Runs shown | Looked at by eye | Moved | Lifts looked at | Photo year | Squares needed | Squares opened | Lift sheets needed / opened | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Itoigawa Seaside Valley (`itoigawa-seaside-valley`) | 8aa13c5fbd00 | 18 | all | 0 | 5 | 2020 (rims 2019 and 2021) | 2 | 2 | 1 / 1 | 5 |
| Kashimayari (`kashimayari-snow`) | 0ada979e06d3 | 15 | all | 0 | 5 | 2021 | 3 | 3 | 1 / 1 | 6 |
| Yabuhara Kogen (`yabuhara-kogen`), second look | 73907ae98414 | 16 | all | 5 lines, and one made longer | 6 | 2015 | 3 | 3 | 1 / 1 | 21 |

**Pictures, counted from the session log** (the pictures really opened, against the list the drawing step made): 8 of 8 squares, 3 of 3 lift sheets, 32 others. A square with even a few metres of a run counts as needed.

## Yabuhara: the lines left over from the first look

The first look moved five lines (`aerial-check-japan-4.md`) and left the rest in row 1902. This time the joins were moved together with the lines. The lines are in the config (`way_pts`), so a rebuild keeps them. Corrected map ef2d01151a44, from 73907ae98414, live since 2026-12-27. None of the runs has a name on our map.

| Run | Level | Moved, mean / most | Score | Length | Steepest 30 m |
| --- | --- | --- | --- | --- | --- |
| 453536372, the long run | red | 7 / 36 m | 0.44 to 0.51 | 2146 to 2157 m | 24 to 21 degrees |
| 453536373 | red | 23 / 60 m (at the join) | 0.19 to 0.92 | 151 to 236 m | 20 to 15 degrees |
| 453536379 | green | 3 / 30 m | 0.73 to 0.83 | 598 to 597 m | 27 to 22 degrees |
| 453536366 | black | 6 / 35 m | 0.30 to 0.39 | 398 to 386 m | 27 to 26 degrees |
| 453536362 | red | 3 / 32 m (at the join) | 0.25 to 0.36 | 315 to 358 m | 22 to 21 degrees |
| 453536364, lower end only | black | 0 | 0.81 to 0.64 | 159 to 218 m | 29 degrees, the same |

453536372 left its lane in three places: at the wood below the top, through a clump of trees below the middle chair, and in the bend above the base. 453536373 went through the clump of trees beside the top of the first pair lift; it now takes the lane west of the clump, 453536379 the one east of it.

**Written exception, for this one line only** (the controller, 2026-12-27, as for Swing at Aizu): the check refuses 453536364, because its score falls. Its own 159 m did not move. The join with 453536366 lies further down now, and the 58 m more are ground 453536366 was drawn on before; both are black.

An automatic link of 19 m from the top of the first pair lift to 453536373 is gone, because it would cross the clump of trees; 453536379 leads to the same join. No new link was drawn. Trips, today's directions and v.1.3.0 alike: 264, none lost, none with more ground above the level, 15 with less, none over 5 minutes longer. No run lost, everything joined. No level, colour, guess mark or hidden run changed; top and base stay.

## Roof tests: is the whole map shifted?

Groups 4 and 5 suggested shifts of the whole map for three mountains, measured with the light/dark test. That test was wrong at Geto, so the building roofs and lift stations were measured instead. Nothing was moved.

- **Oguna Hotaka:** no shift. Roofs and lift stations fit as they are. Row 1904 is closed.
- **Honokidaira:** no shift. Twenty buildings fit best about 1 m west and 6 m north, not 9 and 9. Four lift ends lie 3 to 8 m east of their stations. Row 1905 has the new numbers.
- **Grandeco:** no single shift fits. On the hill the best place is 4 to 9 m east and 0 to 4 m north, in the base village 0 to 4 m east and 5 to 9 m south; the bottom of the gondola fits. Row 1901 stays open with these numbers, for the hill only.

## Left uncertain

- **Itoigawa:** 21 clear roofs fit within 1 m. The upper 98 m of 大会コース (455172552) lie up to about 8 m inside the edge of a patch of bushes, left.
- **Kashimayari:** only three buildings and no clear roof, so the whole map could not be measured; the lift ends lie on their stations and 5-A (454518760) follows its lane exactly. 454518759 (row 1811) lies in a strip that can be seen on the photo; that does not prove it is a run.
- **Yabuhara:** 453536378 lies about 16 m from the middle of the open base area. 453536370, 453536371 and 453536374 lie within about 10 to 15 m of the middle of their strips.
