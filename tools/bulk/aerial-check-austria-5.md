# Aerial photo check, Austria, group 5: Serfaus-Fiss-Ladis, Zillertal Arena, Mayrhofen, Ski Juwel, Damüls-Mellau, Hochzillertal-Hochfügen (in progress; more follow) (2026-12-27, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-27. Photos and laser pictures: basemap.at. **Every run that has a photo was looked at by eye**, on squares of 1.5 km with our lines drawn on them; where a run goes through forest without a visible lane, again up close on the laser pictures. The program's comparison of these mountains is of an earlier date and was not repeated.

| Mountain | Live build | Runs shown | Looked at by eye | Moved | Lifts looked at | Photo marked |
| --- | --- | --- | --- | --- | --- | --- |
| Serfaus-Fiss-Ladis (`serfaus-fiss-ladis`) | e22fe7d7c849 | 273 | all | 0 m | 47 | 2023 |
| Zillertal Arena (`zillertal-arena`) | 695286e2982b | 294 | all | 0 m | 61 | 2025 |
| Mayrhofen-Hippach (`mayrhofen-hippach`) | ea9b2d781135 | 286 | all | 0 m | 54 | 2025 |
| Ski Juwel (`juwel-alpbachtal-wildschonau`) | b14900eb4f1e | 150 | all | 0 m; **the whole map lies 9 m too far west**, see below | 22 | 2025 |
| Damüls-Mellau (`damuls-mellau`) | 1383e12049d4 | 132 | all | 0 m | 25 | 2025 |
| Hochzillertal-Hochfügen (`hochzillertal-hochfugen`) | 36f22daa934d | 174 | all | 0 m | 34 | 2025 |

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

The runs were looked at with our lines drawn 9 m further east. That way all of them lie on their roads, lanes and clearings, on the laser pictures also Skiroute 28 Mühltal, the hairpins of Skiweg Kafner Häuselber, 61 and the wood of the ski route Baumgarten. No single line was moved. What to do: row 1871 of `rebuild-queue.md`.

## Left uncertain

- **Serfaus-Fiss-Ladis:** the ski route Adlerroute goes for about 130 m of its upper wood through scattered trees without a clear lane; its lower part lies on its lane. The unnamed connection between Almabfahrt and Urgabfahrt (813683564) goes through open wood without a clear lane. The small lifts on the meadows cannot all be made out on a summer photo. Most of the area above Komperdell and round Masner lies above the trees, where a photo shows no cut.
- **Zillertal Arena:** nothing left uncertain on the runs. Narrow lanes that the photo hides under the trees (the forest road above Zell, 1a at Gerlosstein, the lower Isskogel ski route) are clear on the laser and our lines lie on them. The upper end of the drag lift Märchenwald in Königsleiten stands among trees and cannot be made out on the photo, like some of the small practice lifts.
- **Mayrhofen:** the ski route Talabfahrt Schwendau (390227704, 4,280 m) goes for about 100 m through closed trees, between a straight lane and the clearings below it; neither the photo nor the laser pictures show a track there to move it to. The rest of it lies on its lane and clearings. Two lifts are not quite in place and need a newer drawing (row 1870 of `rebuild-queue.md`): the line of the chair Penken-Express runs on about 35 m past its top station to the edge of the lake, and the upper end of the practice carpet on the Ahorn lies about 15 m beside the covered carpet.
- **Ski Juwel:** nothing on single runs, once the map is moved back. The upper ends of the drag lifts Thalerkogllift and Böglerlift and the carpet at the Schatzberg middle station cannot be made out on the photo.
- **Damüls-Mellau:** nothing left uncertain on the runs. Where the Dorfabfahrt Mellau goes through closed forest, the laser pictures show its narrow lane, and the bare ground its track (within 10 m); the same holds for Skiroute Hohe Kante, Skiroute Hochegg Mellau and Abfahrt Grüsch. The photo shows the chair Hohes Licht as a building site at both ends, in the place where our lift stands. The practice carpet Indianer 2 lies a few metres beside a strip on the meadow that may be the carpet itself, turned to another direction; the small carpets are not visible on a summer photo.
- **Hochzillertal-Hochfügen:** nothing left uncertain on the runs. The ski routes to Aschau and the Skiroute Schneeexpress go through closed forest on roads the photo hides; on the laser ground our lines lie on those roads for their whole length (within 10 m). The upper end of the drag lift Achteralm and of the drag lift Pfaffenbühel III cannot be made out on the photo.
