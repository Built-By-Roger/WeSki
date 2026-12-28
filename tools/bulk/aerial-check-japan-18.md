# Aerial photo check, Japan, group 6, part 12: Ani, Mt. T, Sanlaiva, Ichinose Family, Tengendai Kogen (2026-12-28, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-28. The comparison with each resort's own map was not repeated. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal). Every run and both ends of every lift were looked at by eye. A run in forest more than about 10 m beside a clear lane is moved; one nearer than that stays. No run on these five mountains is drawn across open water.

| Mountain | Live build | Runs shown | Looked at by eye | Moved | Lifts looked at | Photo year | Squares needed | Squares opened | Lift sheets needed / opened | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Ani (`ani-mt-moriyoshi`) | 10eebd8a1420 | 20 | all | 5 | 4 | 2016 | 3 | 3 | 1 / 1 | 17 |
| Mt. T (`mt-t`) | 7e69fccc4191 | 11 | all | 2 | 5 | 2019 | 2 | 2 | 1 / 1 | 18 |
| Sanlaiva (`sanlaiva`) | 7ec17d2f7471 | 12 | all | 0 | 3 | 2019 | 1 | 1 | 1 / 1 | 3 |
| Shiga Kogen Ichinose Family (`shiga-kogen-ichinose-family`) | 81c366bcff47 | 17 | all | 0 | 4 | 2022 | 1 | 1 | 1 / 1 | 0 |
| Tengendai Kogen (`tengendai-kogen`) | 10dbb1d73d39 | 10 | all | 0 | 4 | 2016 | 3 | 3 | 1 / 1 | 0 |

**Pictures, counted from the session log** (the pictures really opened, against the list the drawing step made): 10 of 10 squares, 5 of 5 lift sheets, 23 of 23 run sheets, 38 enlarged. A square with even a few metres of a run counts as needed.

Ani, Mt. T and Sanlaiva were looked at on copies on disk that were a few days old. Compared with the live maps afterwards: every line is the same, only names, levels, seats, texts and hidden marks differ. The two corrected maps were made again from the live maps named above, and every check was run on those. From now on every map is pulled fresh before its photos are opened.

## Ani: corrected map 20d3054bc39b, from 10eebd8a1420

- **Tsukinowa Course** (1134029379, red): between about 290 and 750 m from its top it lay up to 25 m beside its lane. Moved. Photo score 0.10 to 0.33, 1162 to 1144 m, climb 0.7 to 1.1 m, steepest 30 m 23 to 25 degrees, on an open face about 355 m from the top.
- **Two red links** (1134029381 and 1134029384): moved into their lanes. Photo score 0.23 to 0.86 and 0.44 to 0.86; 300 to 287 m and 82 to 69 m; steepest 30 m 20 degrees after, and 23 to 17 degrees.
- **A green run** (1134029372): up to 12 m, moved. Photo score 0.76 to 0.95, 408 to 407 m, steepest 30 m 22 to 23 degrees.
- **A red crossing run** (1134029383): only its last metres changed, so that it still ends on Tsukinowa Course. Photo score 0.40 to 0.45, 199 to 197 m, steepest 30 m 29 to 30 degrees.

Trips between all lift tops and bottoms, both ways, all four levels (112 with today's directions, 112 with v1.3.0): none lost, none with more ground above the skier's level, 13 with less, none over 5 minutes longer. No run lost.

## Mt. T: corrected map 8e134eb432e7, from 7e69fccc4191

- **田尻沢Aコース** (503094470, black): it lay up to 45 m beside its forest road. Moved onto the road. The photo score falls, 0.22 to 0.11, because the road is too narrow for it. 2803 to 2684 m, climb 10.5 to 5.5 m, steepest 30 m 29 to 26 degrees.
- **田尻沢Bコース** (503094469, black): it lay up to 34 m beside its grassy lane. Moved onto it, except the first 150 m or so, where the photo shows no clear lane. Photo score 0.12 to 0.16, 681 to 691 m, climb 7.1 to 3.1 m. The steepest 30 m goes from 32 to 33 degrees.

Trips as above (180 with each router): none lost, none with more ground above the level, 10 with less, none over 5 minutes longer. No run lost.

## Written exceptions

The line check refuses both lines at Mt. T (the score falls, or rises by less than 0.05). They were accepted by hand under the rule for narrow forest tracks in `docs/LINE_ACCURACY.md`: each is one continuous track on the enlarged photo and no other shown run lies on it.

- **田尻沢Aコース:** climb and steepest 30 m both get better.
- **田尻沢Bコース:** the steepest 30 m is 1 degree more. The rule allows that when it is explained by where it sits: the 33 degrees are on the lane itself, about 400 m below the top, and stay 33 wherever the points are set along it. The run stays black, and the climb gets better, 7.1 to 3.1 m.

## Left uncertain

- **Ani:** the top of 109706401 lies about 10 m beside its lane. 1134029393, 1134029374 and 109700913 lie in tree shadow, 10 m or less from the open lane.
- **Mt. T:** 180888349, 503094305 and 503094303 lie on open ground, where the photo shows no lane to follow.
- **Tengendai Kogen:** コブ・新雪バーン (481413700) has no clear cut of its own on the photo. It stays as drawn.
- **Sanlaiva and Ichinose Family:** nothing.

## Correction: the enlarged pictures

The enlarged pictures of this record drew our lines some metres beside their true place on the photo. The squares and the run and lift sheets were right. All lines moved here were looked at again and lie on their lanes. Sizes and results: `aerial-check-japan-recheck.md`.
