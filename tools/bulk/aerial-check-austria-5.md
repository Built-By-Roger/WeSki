# Aerial photo check, Austria, group 5: Serfaus-Fiss-Ladis, Zillertal Arena, Mayrhofen, Ski Juwel, Damüls-Mellau, Hochzillertal-Hochfügen, Planai-Hochwurzen (2026-12-27, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-27. Photos and laser pictures: basemap.at. **Every run that has a photo was looked at by eye**, on squares of 1.5 km with our lines drawn on them; where a run goes through forest without a visible lane, again up close on the laser pictures. The program's comparison of these mountains is of an earlier date and was not repeated.

| Mountain | Live build | Runs shown | Looked at by eye | Moved | Lifts looked at | Photo marked | Squares needed | Squares opened | Lift sheets needed / opened | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Serfaus-Fiss-Ladis (`serfaus-fiss-ladis`) | e22fe7d7c849 | 273 | all | 0 m | 47 | 2023 | 27 | 27 | 2 / 2 | 4 |
| Zillertal Arena (`zillertal-arena`) | 695286e2982b | 294 | all | 0 m | 61 | 2025 | 32 | 32 | 3 / 3 | 4 |
| Mayrhofen-Hippach (`mayrhofen-hippach`) | ea9b2d781135 | 286 | all | 0 m | 54 | 2025 | 28 | 28 | 3 / 3 | 12 |
| Ski Juwel (`juwel-alpbachtal-wildschonau`) | b14900eb4f1e | 150 | all | 0 m; **the whole map lies 9 m too far west**, see below | 22 | 2025 | 16 | 16 | 1 / 1 | 9 |
| Damüls-Mellau (`damuls-mellau`) | 1383e12049d4 | 132 | all | 0 m | 25 | 2025 | 16 | 16 | 2 / 2 | 8 |
| Hochzillertal-Hochfügen (`hochzillertal-hochfugen`) | 36f22daa934d | 174 | all | 0 m | 34 | 2025 | 20 | 20 | 2 / 2 | 8 |
| Planai-Hochwurzen (`planai-hochwurzen`) | 4198dc9d5e08 | 145 | all | 0 m | 25 | 2025 | 17 | 17 | 2 / 2 | 9 |

**Pictures, counted from the session log** (the pictures really opened, against the list the drawing step made): a square is 1.5 by 1.5 km with at least one run in it. Each square was opened as a picture of its own, 1,500 by 1,500 pixels, so the runs were seen at 1 m per pixel, with the photo as it is and our lines on it. Lift ends were not counted by square: both ends of every lift are on the lift sheets, 140 m of ground round each end at 0.6 m per pixel, up to 48 ends on a sheet. The enlarged pictures are the photo and the laser pictures of narrow or unclear pieces; most were seen at 0.4 to 1.7 m per pixel, because the wide ones were shrunk when opened. There they add the laser layers, not always a finer picture. Ski Juwel: all 16 squares were opened with our lines drawn 9 m further east, and 2 of them also with the lines where the live map has them. Hochzillertal-Hochfügen: the drawing step had left out one square, because only the last 4 m of a run reach into it; it was opened afterwards, on the same day, and showed nothing new.

## Ski Juwel: the whole map lies 9 m too far west

All runs and lifts of the live map lie about 9 m west of where they are, in both valleys. Seen on the photo of 2025: the roads that runs follow, and the lift stations, all lie the same distance east of our lines. Measured square by square, by how many points of our runs lie on a pale road when the whole map is moved:

| Square | Now | Best | Moved by (east, north) |
| --- | --- | --- | --- |
| Skiroute 27 towards Thierbach | 17 % | 52 % | 9 m, 1 m |
| Schatzberg, north side | 14 % | 44 % | 9 m, 1 m |
| Schatzberg, top | 4 % | 28 % | 10 m, 1 m |
| Wiedersbergerhorn, middle | 10 % | 15 % | 10 m, 0 m |
| Wiedersbergerhorn, top | 6 % | 20 % | 9 m, 0 m |
| Hornbahn 2000 side | 6 % | 42 % | 9 m, 1 m |
| Inneralpbach, ski route Baumgarten | 8 % | 19 % | 9 m, 2 m |

The other squares have too few roads under runs to measure. The laser pictures said the same beforehand (9 to 13 m). The cause is `shift_m` [-9, 0] in the config, set on 2026-12-22: OpenStreetMap's own lines were right. That test (`align_trails.py --shift`) only compares light with dark ground, and here the share of open ground rose from 0.51 to 0.62 on the wrong side; shadows of trees may be the reason. Roads and lift stations are the better test. Wildkogel, the other Austrian map with a `shift_m`, was measured on its roads as well: it lies right (best at 0 to 1 m).

The runs were looked at with our lines drawn 9 m further east. That way all of them lie on their roads, lanes and clearings, on the laser pictures also Skiroute 28 Mühltal, the hairpins of Skiweg Kafner Häuselber, 61 and the wood of the ski route Baumgarten. No single line was moved.

**Corrected copy:** `juwel-alpbachtal-wildschonau` 0cbc62fb3622, base b14900eb4f1e, in `preview/saved/juwel-alpbachtal-wildschonau-eu/`. Runs, lifts, stations, buildings, places and zones 9 m further east, heights read again from the map's own ground; the ground and the trees stay. No level, colour or guess mark changed. The steepest 30 m of a run rise by 2.2 degrees at most (14.4 to 16.6, a green run). One automatic join of 44 m at the top of the Wiedersberger Horn is left out: it would climb 5.8 m, and no trip needs it.

| | Today's directions | v.1.3.0 |
| --- | --- | --- |
| Trips compared, lost, over 5 minutes longer | 3,784, 0, 0 | 3,784, 0, 0 |
| More ground above the level, trips | 221 (green 162, blue 59) | 172 (green 113, blue 59) |
| Largest and middle value | green 737 and 36 m, blue 40 and 40 m | green 80 and 40 m, blue 40 and 40 m |
| Gain over 100 m | 3 | 0 |
| Less ground above the level, trips | 238 | 40 |

The three over 100 m: Galtenberglift bottom to Acherfeldlift top (5 to 742 m of red; the green way now climbs 26 m on foot, the limit is 25 m; the link in `after-release.md` brings it back, and v.1.3.0 keeps the way without it); Gipfelbahn and Thalerkogllift top to Gmahbahn bottom (102 and 142 m: shortcuts the app makes up itself start elsewhere, and 62 m of the same way now carry a warning).

**One exception, for this mountain only** (the controller, 2026-12-27): 59 green trips ski 676 instead of 636 m of black run 41. They were on that run already. A shortcut the app had made up itself falls away, because the slope beside it reads 25.1 instead of 24.9 degrees (limit 25), so the trips follow the run to its real junction. Accepted because the whole map moved to its true place; it is no general rule.

## Left uncertain

- **Serfaus-Fiss-Ladis:** the ski route Adlerroute goes for about 130 m of its upper wood through scattered trees without a clear lane; its lower part lies on its lane. The unnamed connection between Almabfahrt and Urgabfahrt (813683564) goes through open wood without a clear lane. The small lifts on the meadows cannot all be made out on a summer photo. Most of the area above Komperdell and round Masner lies above the trees, where a photo shows no cut.
- **Zillertal Arena:** nothing left uncertain on the runs. Narrow lanes that the photo hides under the trees (the forest road above Zell, 1a at Gerlosstein, the lower Isskogel ski route) are clear on the laser and our lines lie on them. The upper end of the drag lift Märchenwald in Königsleiten stands among trees and cannot be made out on the photo, like some of the small practice lifts.
- **Mayrhofen:** the ski route Talabfahrt Schwendau (390227704, 4,280 m) goes for about 100 m through closed trees, between a straight lane and the clearings below it; neither the photo nor the laser pictures show a track there to move it to. The rest of it lies on its lane and clearings. Two lifts are not quite in place and need a newer drawing (row 1870 of `rebuild-queue.md`): the line of the chair Penken-Express runs on about 35 m past its top station to the edge of the lake, and the upper end of the practice carpet on the Ahorn lies about 15 m beside the covered carpet.
- **Ski Juwel:** nothing on single runs, once the map is moved back. The upper ends of the drag lifts Thalerkogllift and Böglerlift and the carpet at the Schatzberg middle station cannot be made out on the photo.
- **Damüls-Mellau:** nothing left uncertain on the runs. Where the Dorfabfahrt Mellau goes through closed forest, the laser pictures show its narrow lane, and the bare ground its track (within 10 m); the same holds for Skiroute Hohe Kante, Skiroute Hochegg Mellau and Abfahrt Grüsch. The photo shows the chair Hohes Licht as a building site at both ends, in the place where our lift stands. The practice carpet Indianer 2 lies a few metres beside a strip on the meadow that may be the carpet itself, turned to another direction; the small carpets are not visible on a summer photo.
- **Hochzillertal-Hochfügen:** nothing left uncertain on the runs. The ski routes to Aschau and the Skiroute Schneeexpress go through closed forest on roads the photo hides; on the laser ground our lines lie on those roads for their whole length (within 10 m). The upper end of the drag lift Achteralm and of the drag lift Pfaffenbühel III cannot be made out on the photo.
- **Planai-Hochwurzen:** the unlisted blue connector 680880860, between WM Herrenstrecke oben and Lärchkogelabfahrt, goes for about 300 m through closed forest without a track on the photo or the laser; the real track lies up to 100 m further north-west and has another lower end, too far to move by the rules (row 1873 of `rebuild-queue.md`). The upper wood of the Skiroute Burgstallalm (about 400 m) goes through open trees without a clear lane. The narrow connections through closed forest (Verbindungsweg WM Herrenstrecke, Verbindungsweg Burgstallalm, Skiweg zur Jagerabfahrt, 198970304, Abfahrt Pichl) lie on their tracks on the laser ground. The practice lifts Hopsilift and Schütterlift cannot be made out on a summer photo. The photo shows the chair Mitterhausalm I as a building site at both ends, where our lift stands.
