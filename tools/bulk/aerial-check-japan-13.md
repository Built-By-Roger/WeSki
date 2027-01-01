# Aerial photo check, Japan, group 6, part 7: Kurumayama Kogen, Mount Racey, Asarigawa Onsen, Minakami Kogen, Miyagi Zao Shiroishi (2026-12-28, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-28. The comparison with each resort's own map was not repeated. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal). Every run and both ends of every lift were looked at by eye. A run in forest more than about 10 m beside a clear lane is moved; one nearer than that stays. No run on these five mountains is drawn across open water.

| Mountain | Live build | Runs shown | Looked at by eye | Moved | Lifts looked at | Photo year | Squares needed | Squares opened | Lift sheets needed / opened | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Kurumayama Kogen SKYPARK (`skypark-kurumayama-kogen-skypark`) | 2e4709ba66e0 | 14 | all | 0 | 5 | 2013 in the south, older than 2007 in the north | 2 | 2 | 1 / 1 | 1 |
| Mount Racey (`mount-racey`) | e8e1b65f1d5b | 24 | all | 0 | 3 | 2023 | 2 | 2 | 1 / 1 | 6 |
| Asarigawa Onsen (`asarigawa-onsen`) | 2456e065f14f | 21 | all | 0 | 4 | 2025 | 4 | 4 | 1 / 1 | 3 |
| Minakami Kogen (`minakami-kogen`) | 123647f98373 | 13 | all | 0 | 4 | 2019 | 2 | 2 | 1 / 1 | 8 |
| Miyagi Zao Shiroishi (`miyagi-zao-shiroishi`) | dbfdab66aefe | 13 | all | whole map, and 1 more | 4 | 2023 | 1 | 1 | 1 / 1 | 9 |

**Pictures, counted from the session log** (the pictures really opened, against the list the drawing step made): 11 of 11 squares, 5 of 5 lift sheets, 30 of 30 run sheets, 27 enlarged. A square with even a few metres of a run counts as needed.

## Miyagi Zao Shiroishi: corrected map 488a8c3677ab, from dbfdab66aefe

**The whole map lay about 9 m too far west and 3 m too far south.** Not the light and dark of the trees, but fixed things show it: the two roofs that can be measured surely were 4 and 8 m too far west, and with the move all six roofs lie within 2 m and all eight lift ends on their stations; the road under エプロン (481606053) fits exactly. Tree cover under the runs falls from 20 to 10 %, under the lifts from 62 to 21 %. Everything from OpenStreetMap was moved (`shift_m` in the config, which had no hand-drawn line before); ground and trees stay, heights and slopes were read again.

**Dコース** (481606076, black) still lay up to 14 m beside its cut for its first 230 m or so and was moved into it (`way_pts`, read from the photo and so not to be moved again): photo score 0.12 to 0.41, 492 to 488 m, steepest 30 m 33 to 34 degrees.

The photo score of the whole map goes from 0.480 to 0.549, and the check accepts it without an exception (the move alone: 0.523). Steepest 30 m: Aコース 24 to 21, 481606059 12 to 13, Pコース 18 to 19 degrees. The top goes from 1137 to 1133 m and the base from 850 to 851 m; the index and forecast rows follow.

Trips between all lift tops and bottoms, both ways, all four levels (112 with today's directions, 112 with v1.3.0): none lost, none with more ground above the skier's level, none over 5 minutes longer. No run lost. No new link was drawn.

## Left uncertain

- **Kurumayama Kogen:** the photo is old, but nearly all runs lie on open grassland, where there is no cut to leave.
- **Mount Racey:** Winding Road (327025711) lies at most about 12 m beside its road for some 40 m; a trial line was refused by the check (0.249 to 0.272), so it stays. The lower part of Carving Line (507084384), Thrilling Line (507084381) and Dear Line (327027323) are in wood without a visible lane.
- **Asarigawa Onsen:** Purple (506717450) lies up to about 14 m north of its road for some 30 m, mostly on open ground. The west end of Blue (506717456) goes some 250 m through closed forest with no lane to move it to. The unnamed 1080156926 crosses young trees.
- **Minakami Kogen:** のんびりカタツムリ (503238148) has no visible lane. The bends of トップオブみなかみ lie in the shaded cut. The dark patch on おっきりこみ (503238163) is brown ground, not water.

## Correction: the enlarged pictures

The enlarged pictures of this record drew our lines some metres beside their true place on the photo. The squares and the run and lift sheets were right. All lines moved here were looked at again and lie on their lanes. Sizes and results: `aerial-check-japan-recheck.md`.
