# Aerial photo check, Japan, group 6, part 9: Jeunesse Kurikoma, Megahira, Kuzuryu, Norn Minakami, Hakusan Ichirino (2026-12-28, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-28. The comparison with each resort's own map was not repeated. Photos: Geospatial Information Authority of Japan (`cyberjapandata.gsi.go.jp`, no robots rules, one tile at a time, no refusal). Every run and both ends of every lift were looked at by eye. A run in forest more than about 10 m beside a clear lane is moved; one nearer than that stays. No run on these five mountains is drawn across open water.

| Mountain | Live build | Runs shown | Looked at by eye | Moved | Lifts looked at | Photo year | Squares needed | Squares opened | Lift sheets needed / opened | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Jeunesse Kurikoma (`jeunesse-kurikoma`) | 196b15019cd7 | 11 (3 more hidden for this winter) | all | 2 | 4 | 2022 | 2 | 2 | 1 / 1 | 6 |
| Megahiraonsen Megahira (`megahiraonsen-megahira`) | 39c01a058c47 | 13 | all | 0 | 3 | 2018 | 2 | 2 | 1 / 1 | 8 |
| Kuzuryu (`kuzuryu`) | 3ba68c3b5df0 | 8 | all | 0 | 4 | 2019, partly 2018 | 1 | 1 | 1 / 1 | 0 |
| Norn Minakami (`norn-minakami`) | c0f296651999 | 9 | all | 0 | 4 | 2019 | 2 | 2 | 1 / 1 | 0 |
| SAM Hakusan Ichirino (`sam-hakusan-ichirino`) | 10f7a21d2989 | 10 | all | 1 | 4 | 2021, partly 2019 | 1 | 1 | 1 / 1 | 6 |

**Pictures, counted from the session log** (the pictures really opened, against the list the drawing step made): 8 of 8 squares, 5 of 5 lift sheets, 20 of 20 run sheets, 20 enlarged. A square with even a few metres of a run counts as needed.

## Jeunesse Kurikoma: corrected map 3471a17149fc, from 196b15019cd7

- **連絡コース** (505797385, green, on a forest road): between about 200 and 340 m and between 480 and 640 m from its top it lay up to 21 m beside its road (6.7 m on average over the moved line). Moved onto the road. 735 to 751 m, climb 7.7 to 0.6 m, steepest 30 m 22 to 20 degrees. The photo score falls, from 0.20 to 0.13: it cannot see so narrow a road beside dark shadow. The climb that disappears is a second, independent sign that the road is the right place.
- **レブコース** (505797379, black): its end follows the road (7 m at most). 363 to 376 m, photo score 0.70 to 0.71.

Trips between all lift tops and bottoms, both ways, all four levels (60 with today's directions, 60 with v1.3.0): none lost, none with more ground above the skier's level, none over 5 minutes longer. No run lost.

## SAM Hakusan Ichirino: corrected map 0cafbd5a9d3f, from 10f7a21d2989

- **らくらくコース（馬の背コース）** (20452826534, green): its last 250 m lay up to 16 m inside the trees beside the forest road. Moved onto the road. Photo score 0.16 to 0.18, 726 to 729 m, climb 21.2 to 15.4 m, steepest 30 m 15 degrees as before.

Trips as above (112 with each router): none lost, none with more ground above the level, none over 5 minutes longer. No run lost.

## Written exceptions

The line check refuses all three lines, because the score does not rise by 0.05. They were accepted by hand under the rule for narrow forest tracks in `docs/LINE_ACCURACY.md`: each is one continuous road on the enlarged photo, no other shown run lies on it, and neither the climb nor the steepest 30 m gets worse. レブコース only follows the road it joins.

## Left uncertain

- **Megahira:** 900林間アウト (20451787840) runs along the edge of a wide clearing, up to 17 m from its middle but less than 10 m outside it. Two trial lines were refused (0.18 to 0.21, 0.21 to 0.21), so it stays. 1000林間 (451787840) and 900林間イン (451787839) run in wood without one clear lane.
- **Hakusan Ichirino:** らくらくコース（上部） (452826534) lies in deep hill shadow between about 290 and 570 m, so its lane cannot be judged there.
- **Norn Minakami:** the light and dark test asks for a shift of 9 m to the north, but the lift stations fit as they are and only 3 % of the runs lie under trees. No shift.
- **Kuzuryu:** nothing.

## Correction: the enlarged pictures

The enlarged pictures of this record drew our lines some metres beside their true place on the photo. The squares and the run and lift sheets were right. All lines moved here were looked at again and lie on their lanes. **Megahiraonsen Megahira:** 451787840 was left; it lies up to 14 m beside its track for about 60 m. 451787843 has no single clear track (row 1916). What this record says about it above no longer holds. **SAM Hakusan Ichirino:** 452826534 was left as "cannot be judged"; it lies up to 27 m beside its road. What this record says about it above no longer holds. Sizes and results: `aerial-check-japan-recheck.md`.
