# Aerial photo check, Austria, group 2: Turracher Höhe, Hinterstoder, Schlick 2000, Reiteralm, St Johann in Tirol, Zauchensee-Flachauwinkl, See (2026-12-27, #837)

Only the photo step (`tools/align_trails.py`, step 9 of `hand-check-method.md`) on the live maps of 2026-12-27. **No line was moved, so there is no corrected copy and nothing to push.** Photos: basemap.at.

How: the program compares the runs with the strip of open ground on the photo. New in this group: after that **every run was looked at by eye**, on squares of 1.5 km at 1 m per pixel with our lines drawn on them, and doubtful places again up close, with and without the line. Both ends of every lift were looked at up close.

| Mountain | Live build | Runs shown | Compared by the program | Clear strip found | Looked at by eye | Moved | Lifts looked at | Photo marked |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Turracher Höhe (`turracher-hohe`) | dc4d70fdb019 | 57 | 46 | 37 | all | 0 m | 15 | 2025 |
| Hinterstoder (`hinterstoder`) | 9dcab2011634 | 80 | 54 | 30 | all | 0 m | 19 | 2025, 2026 |
| Schlick 2000 (`schlick-2000`) | 01cfa8195a45 | 93 | 53 | 42 | all | 0 m | 14 | 2025, upper part 2023 |
| Reiteralm (`reiteralm`) | fbd614d743c4 | 55 | 31 | 13 | all | 0 m | 13 | 2025, 2026 |
| St Johann in Tirol (`st-johann-in-tirol`) | d259a151f491 | 60 | 39 | 13 | all | 0 m | 13 | 2024 |
| Zauchensee-Flachauwinkl (`zauchensee-flachauwinkl`) | f600519d183e | 81 | 59 | 1 | all | 0 m | 14 | 2025, 2026 |
| See (`see`) | 3eab91136f99 | 88 | 57 | 34 | all | 0 m | 10 | 2023 |

No offset of a whole map was set. The best one brings little (Turracher 0.641 to 0.646, Hinterstoder 0.540 to 0.562, Schlick 0.611 to 0.624, Reiteralm 0.427 to 0.469, St Johann 0.343 to 0.366, Zauchensee 0.041 to 0.044, See 0.525 to 0.539).

## The program can be blind

At Zauchensee the program found a clear strip on 1 of 81 runs, and only 4 % of the points on open ground. The lines were not wrong: it takes the brightness that separates forest from open ground from the whole photo, and there it came out too high (124, elsewhere 72 to 100). By eye all 81 runs lie on their cuts, meadows or roads. **When few strips are found, look at the whole mountain by eye before believing the figures.**

So the group 1 mountains with a high value were looked at again. Sölden (137): the squares with forest were seen whole, and every run there lies on its cut or road but the known run 22. Hintertux (157): seen on an overview only; nearly all of it is rock and glacier.

## Left uncertain

- **St Johann in Tirol:** the upper 5a (1577201087, blue, 691 m) runs for about 500 m through closed forest, with no cut on the 2024 photo nor on the laser picture of the trees. Another 5a lies on open meadow about 100 m beside it. The resort's panorama (bergbahnen-stjohann.at/media/pistenplan.pdf, December 2022) draws two 5a lines round the Hochfeldalm, and its list has one 5a. The run stays until that is settled (row 1321). The Jodlalmbahn (1527349207) is new for this winter and newer than the photo. The Tauwiesenlift goes 51 m too far (known, row 760).
- **Turracher Höhe:** the eastern half of Alibi 33 (50495186, blue, 421 m) lies in tree shade.
- **Schlick 2000:** Skiroute Kreuzjoch (567954111, 719 m) goes through loose forest without a cut, which is normal for a ski route. The line of the Schanzlin T-bar (29263205) goes about 50 m past the start of run 15 into the trees; no station can be seen.
- **Reiteralm:** Übungslift (91254456) and Verbindungslift (91254453) go on about 35 m past the get-off, which is normal for a T-bar; no station can be seen. About 150 m of an unnamed blue run (197541401) lies in tree shade, with a road at both ends.
- **Zauchensee-Flachauwinkl:** no run. Some stations (Weltcup-Arena, Schwarzwand) were building sites on the photo.
- **Hinterstoder:** nothing.
- **See: run 25 is probably drawn wrong.** Our line named "25" (1580736792, black, 1,640 m, 2,361 to 1,848 m) goes for about 400 m in one straight line through forest, most of it closed, with no cut on the 2023 photo nor on the laser picture. On the resort's own list (kappl-see.com, read 2026-12-27) 25 is the black Rossmooswaldabfahrt, which our map has as well, in its own place from the Medrigalm down. So the map shows run 25 twice, and the one without a name crosses uncut forest. It stays until the resort's map can be read or a new extract is there (row 1864): its map stands on a host closed to us, and nothing is hidden on a missing cut alone. Also in See: a 142 m link of the Zeiniswaldabfahrt (51850503, row 45) crosses about 90 m of forest without a cut.

A missing cut hides nothing here: every run and lift above stays on the map.

## Photo tiles

Some tiles timed out and came at the second try. The server refused nothing, and every square under a run or a lift end is complete.

## Time

08:57 to about 10:00 UTC, most of it waiting for photos (one tile at a time).
