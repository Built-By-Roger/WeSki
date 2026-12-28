# Aerial photo check, Japan, group 6, part 11: Tambara, Tateyama Sanroku, Hakodate Nanae, Hirugano Kogen, Miyagi Zao Sumikawa (2026-12-28, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-28. The comparison with each resort's own map was not repeated. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal). Every run and both ends of every lift were looked at by eye. A run in forest more than about 10 m beside a clear lane is moved; one nearer than that stays. No run on these five mountains is drawn across open water.

| Mountain | Live build | Runs shown | Looked at by eye | Moved | Lifts looked at | Photo year | Squares needed | Squares opened | Lift sheets needed / opened | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Tambara Ski Park (`tambara-park`) | 9ceeb475cc7f | 8 | all | 0 | 6 | 2019 | 4 | 4 | 1 / 1 | 0 |
| Tateyama Sanroku (`tateyama-sanroku`) | 4afef432da68 | 13 | all | 1 | 6 | 2020, partly 2017 | 3 | 3 | 1 / 1 | 5 |
| Hakodate Nanae Snowpark (`hakodate-nanae-snowpark`) | 14ff1a309bac | 14 | all | 1 | 3 | 2022 | 5 | 5 | 1 / 1 | 7 |
| Hirugano Kogen (`hirugano-kogen`) | dbc94280cd66 | 8 | all | 0 | 3 | 2019 | 1 | 1 | 1 / 1 | 0 |
| Miyagi Zao Sumikawa (`miyagi-zao-sumikawasu-snow-park`) | 48e1556583df | 12 | all | 2 | 3 | 2023 | 2 | 2 | 1 / 1 | 15 |

**Pictures, counted from the session log** (the pictures really opened, against the list the drawing step made): 15 of 15 squares, 5 of 5 lift sheets, 18 of 18 run sheets, 27 enlarged. A square with even a few metres of a run counts as needed.

Tambara was looked at on a copy on disk that was a few days old. Compared with the live map afterwards: every line is the same, only levels and marks differ.

## Tateyama Sanroku: corrected map e0ce6b5b6ff2, from 4afef432da68

- **An unnamed forest road run** (627382999, red): between about 180 and 640 m from its foot it lay up to 17 m beside its road. Moved onto the road. Photo score 0.05 to 0.06, 1471 to 1488 m, climb 3.9 to 2.3 m, steepest 30 m 30.4 to 30.5 degrees, on ground about 850 m from its foot that did not move.

Trips between all lift tops and bottoms, both ways, all four levels (264 with today's directions, 264 with v1.3.0): none lost, none with more ground above the skier's level, none over 5 minutes longer. No run lost.

## Hakodate Nanae Snowpark: corrected map 6801ba949e7b, from 14ff1a309bac

- **チャレンジコース** (506239107, red): its top 300 m and the bend at its foot lay up to 22 m beside the cut. Moved onto the cut. Photo score 0.61 to 0.66, 1894 to 1916 m, climb 0.4 m and steepest 30 m 24 degrees as before.

Trips as above (60 with each router): none lost, none with more ground above the level, none over 5 minutes longer. No run lost.

## Miyagi Zao Sumikawa: corrected map 6f5f2f7bd27f, from 48e1556583df

- **観光ツアーコース** (482033654, green): it follows a road, but lay up to 20 m beside it, mostly in the bends. Moved onto the road. The photo score falls, 0.42 to 0.37, because the bare wood on both sides is as bright as the road. 3101 to 3074 m, climb 4.3 to 1.4 m, steepest 30 m 14 to 10 degrees.
- **あとみBコース**, a short branch (482033668, black): up to 24 m beside its cut. Moved onto it. Photo score 0.17 to 0.44, 238 to 224 m, climb 0 to 0.1 m, steepest 30 m 29 degrees as before.

Trips as above (60 with each router): none lost, none with more ground above the level, none over 5 minutes longer. No run lost.

## Written exceptions

The line check refuses two lines: 627382999 at Tateyama (the score does not rise by 0.05) and 観光ツアーコース at Sumikawa (the score falls). They were accepted by hand under the rule for narrow forest tracks in `docs/LINE_ACCURACY.md`: each is one continuous road on the enlarged photo, no other shown run lies on it, the climb gets better at both, and the steepest 30 m gets better at Sumikawa and at Tateyama lies on ground that did not move.

## Left uncertain

- **Hakodate Nanae:** the link 506239100 and the lower part of 506239105 follow only a faint path.
- **Tambara and Hirugano Kogen:** nothing.

## Correction: the enlarged pictures

The enlarged pictures of this record drew our lines some metres beside their true place on the photo. The squares and the run and lift sheets were right. All lines moved here were looked at again and lie on their lanes. Sizes and results: `aerial-check-japan-recheck.md`.
