# Aerial photo check, Austria, group 3: Kreischberg, Diedamskopf, Sonnenkopf, Kaunertaler Gletscher, Kasberg, Hochkar, Lachtal; and five mountains of group 1 looked at whole (2026-12-27, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-27. Photos and laser pictures: basemap.at. How: the program compares the runs with the strip of open ground on the photo; after that **every run was looked at by eye**, on squares of 1.5 km with our lines drawn on them, and doubtful places again up close. Both ends of every lift were looked at up close.

**One line was moved: Nassfeld, Bobo-Skiweg Zweikofel. The copy is in `preview/saved/nassfeld-mokrine-eu/`** (below). In group 3 no line was moved.

## Group 3

| Mountain | Live build | Runs shown | Compared by the program | Clear strip found | Looked at by eye | Moved | Lifts looked at | Photo marked |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Kreischberg (`kreischberg`) | 6283d48d890a | 67 | 49 | 34 | all | 0 m | 11 | 2022 |
| Diedamskopf (`diedamskopf`) | ece80372ba37 | 54 | 42 | 36 | all | 0 m | 10 | 2025 |
| Sonnenkopf (`sonnenkopf`) | 69ba401c8bac | 57 | 40 | 30 | all | 0 m | 12 | 2025 |
| Kaunertaler Gletscher (`kaunertaler-gletscher`) | 11de01b97971 | 49 | 40 | 7 | all | 0 m | 9 | 2023 |
| Kasberg (`kasberg-grunau-almtal`) | 93616af87a0a | 76 | 41 | 26 | all | 0 m | 13 | 2025, west edge 2023 |
| Hochkar (`hochkar`) | f43d6e1c7abf | 49 | 40 | 30 | all | 0 m | 9 | 2025 |
| Lachtal (`lachtal`) | 7d62abc6fe01 | 59 | 43 | 24 | all | 0 m | 10 | 2022 |

No offset of a whole map was set. The best one brings little (Kreischberg 0.639 to 0.668, Diedamskopf 0.628 to 0.695, Sonnenkopf 0.485 to 0.536, Kaunertal 0.143 to 0.149, Kasberg 0.391 to 0.401, Hochkar 0.576 to 0.594, Lachtal 0.697 to 0.699), and the lift stations lie on the photo as the maps are now.

## Group 1, looked at whole

In group 1 only the runs the program pointed at were looked at by eye. Now every run was: Katschberg-Aineck (86), Dachstein West (95), Bad Kleinkirchheim (140), Nassfeld (162) and Hintertux (104). All lie on their cuts, tracks, meadows or on rock and glacier, but for the places group 1 already names and the line at Nassfeld. SkiWelt and Sölden (group 1), Kitzbühel and Saalbach (`aerial-check-1.md`) are still only partly looked at by eye.

## Nassfeld: Bobo-Skiweg Zweikofel moved (`nassfeld-mokrine`, copy build f6db02cc313a, live base ac262f7e503a)

About 330 m of blue 78 (31118555) ran through trees and over a meadow without a track. The laser pictures show one built track, with an open lane over it, from the same bend to the same end. The resort's panorama 2025-26 (nassfeld.at/media-archive/Nassfeld_Ski_Panorama_2025-26.png, read 2026-12-27) draws 78 like that: two bends on the outer side of black 77, then straight down. No other run lies on the track.

- Moved: 78 m at most. Length 1,142 m, now 1,083 m. Steepest 30 m: 35.1 degrees, now 22.4. Metres climbed on the way down: 39, now 8.
- Trips, today's directions: 6,160, 0 lost, 0 over 5 minutes longer; for 28 the count of ground above the level grows by 67 m. **The way is the same and 9 seconds shorter.** The 67 m are the link from the Zweikofelbahn to the start of the run (21.6 degrees, unchanged): a link no steeper than its run counts as the run, and the false line was steeper than the link, so no warning came. Now it does, for green skiers. **Accepted by the controller on 2026-12-27 as a written exception (Nassfeld, 28 green trips, 67 m):** the same way as before; a true level now counts on ground already skied. The map was put live the same day (f6db02cc313a).
- Trips with v.1.3.0: 6,160, 0 lost, 0 with more ground above the level, 0 longer.
- `check_lost_runs`: 0 lost. The tests for resorts, connections and run-ends pass. The line is in the config (`way_pts`).

## Left uncertain

- **Kasberg:** Umfahrung Sonnenhang (51707243, blue 6) goes for about 250 m through closed forest where the ground shows no track. A track of about 800 m goes round further south-west and comes back to the same end. The resort's plan 2026/27 clearly draws 6 as a loop round that far side, away from red 7, and gives it 1,150 m; ours has 718 m. The track may be a forest road and is up to 100 m away, so the line stays (row 1866). The bottom of the Hochberg-Nord T-bar is about 25 m inside the trees.
- **Kreischberg:** the new Rosenkranz chair is newer than the photo (row 1437). The unnamed blue run 1239397119 (456 m) looks like closed forest on the photo; the laser picture shows a narrow lane exactly under it.
- **Kaunertaler Gletscher:** nearly all rock and ice, so the photo cannot confirm where most runs lie.
- **Diedamskopf, Sonnenkopf, Hochkar, Lachtal:** nothing. Where the found strip lay beside a run it was open meadow, a road or a car park. Hirzmann and Kleinlachtalweg at Lachtal lie on their forest tracks (laser pictures).

A missing cut hides nothing here: every run and lift above stays on the map. The server refused nothing.
