# Aerial photo check, Austria, group 1: SkiWelt, Sölden, Nassfeld, Bad Kleinkirchheim, Dachstein West, Hintertux, Katschberg-Aineck (2026-12-27, #837)

Only the photo step (`tools/align_trails.py`, step 9 of `hand-check-method.md`) on the live maps of 2026-12-27. **No line was moved, so there is no corrected copy and nothing to push.** Photos: basemap.at.

How: the program compares the runs with the strip of open ground on the photo. Runs whose strip lies clearly to the side (8 m or more on average, or 25 m at one place), and runs at least 35 % in forest without a clear strip, were then looked at by eye, with and without the line. So were both ends of every lift. **Not looked at one by one:** the runs the program found on their strip, runs on open ground, and the short forest pieces named below.

| Mountain | Live build | Runs shown | Compared by the program | Looked at by eye | Moved | Lifts looked at | Photo marked |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SkiWelt (`skiwelt`) | 593528578a99 | 444 | 300 | 56 | 0 m | 80 | not noted |
| Sölden (`solden`) | 717bd60eeb16 | 177 | 149 | 41 | 0 m | 37 | 2022, 2023 |
| Nassfeld (`nassfeld-mokrine`) | ac262f7e503a | 162 | 113 | 28 | 0 m | 28 | 2025 |
| Bad Kleinkirchheim (`bad-kleinkirchheim`) | 8cf0001d1803 | 140 | 97 | 32 | 0 m | 27 | 2025 |
| Dachstein West (`skiregion-dachstein-west`) | 196e0ecaf6d1 | 95 | 69 | 15 | 0 m | 24 | 2024, Gosau side 2025 |
| Hintertuxer Gletscher (`hintertuxer-gletscher`) | bde5aa614208 | 104 | 73 | 25 | 0 m | 22 | 2025 |
| Katschberg-Aineck (`katschberg-aineck`) | fd1b200041d1 | 86 | 57 | 27 | 0 m | 18 | 2025 |

Short forest pieces not looked at: SkiWelt one (48 m), Sölden 13 (under 100 m each), Dachstein West two (40 and 75 m), Hintertux one (40 m).

No offset of a whole map was set. The best one brings little (SkiWelt 0.261 to 0.285, Sölden 0.226 to 0.229, Nassfeld 0.272 to 0.298, Bad Kleinkirchheim 0.514 to 0.584, Dachstein West 0.604 to 0.622, Hintertux 0.444 to 0.448, Katschberg-Aineck 0.454 to 0.509), and the lift stations lie on the photo as the maps are now. Where the program's strip lay beside a run, it was nearly always the middle of an open meadow or of bare rock, not a cut.

**Later the same day** Nassfeld, Bad Kleinkirchheim, Dachstein West, Hintertux and Katschberg-Aineck were looked at whole by eye, and one line at Nassfeld was moved (`aerial-check-austria-3.md`).

## Left uncertain

- **SkiWelt:** both stations of the Salvistabahn (842240900), not loaded at first, match the photo. the T-bar Tellerlift Salvista (1238600132) goes on about 90 m past the start of run 33 and ends in deep shade, on ground that may be open; no station shows there or further down (rebuild queue row 1857). Directions already get off at the run. Knolln (47659786) ends about 40 m inside the trees. The tops of Schusterbühellift (155771804) and Marcher (155210994) lie in tree shadow. The Eibergbahn stations are still being built on the photo. Row 1071 (Osthangbahn) stays as it is.
- **Sölden:** run 22 (1421304464, red) runs for about 1,195 m through forest without a cut on the photo of 2022/2023. **It is right** (corrected the same day): the resort opened this connection of runs 7 and 22 (1,800 m, about 10 % slope) in November 2025, after the photo, and its map draws red 22 going round and black 22a as the short cut, as we do; a second AI reader agrees. The line is coarse (row 1858). The top of the Gratl chair (30247815) is about 100 m past the old station on the photo. **It is right too:** the resort built a new, longer 6-seat chair for this winter, with its top station in a new place at 2,500 m and a new blue run 1b from there (bergbahnen.soelden.com/de/projekte-investitionen/geplante-projekte/2026-gratl, read 2026-12-27); our map has both.
- **Nassfeld:** a wide fresh cut of about 480 m between the Eggerboden and Tressdorfer practice slopes is not on our map as a run (row 1860). The new 6-seat Tressdorfer Alm chair (31364584) is newer than the photo; Rossalmlift, Übungsgelände Tressdorfer Alm and Blue Day-Park lie on a building site there and could not be judged. The top of the Trögl chair is about 20 m beside its station; directions are not affected. The black Zweikofel-Abfahrt (31118554) lies along the south edge of its clear strip, about 12 m from the middle: left, because it is on its cut. Part of Bobo-Skiweg Zweikofel (31118555) is in tree shadow.
- **Bad Kleinkirchheim:** the wide cut under Wiesernockabfahrt (248905953) goes on about 200 m to the meadow, our line turns off onto a narrow gap (row 1861). The bottom of the Sonnenhanglift (29361398) is about 30 m inside the trees. The two lines left open on 2026-12-22 are settled: Priedröfabfahrt (141827182) lies on a narrow forest track and the lower Hirschsprungabfahrt (368375286) on a track round a clump of trees, so neither has to move.
- **Dachstein West:** the Ötscherlift (81692578) goes on about 42 m past the start of its run. It is right (corrected the same day): a narrow clearing follows the line, with what looks like the turning wheel at its very end. Angeralmbahn (29224389) and Aussichtsbergbahn (1408218883) share a bottom end where the photo shows no station; both are on the resort's list and probably newer than the photo. The top of the Hornbabylift (84129187) is about 25 m among trees.
- **Hintertux:** nearly everything lies above the trees, on rock or glacier, so the photo cannot confirm where most runs lie. The one run through forest, the Waldabfahrt (8143546), lies on its forest track all the way.
- **Katschberg-Aineck:** Sonnalmpiste Süd (200154954, red, on the resort's list) runs for about 590 m in a straight line through loose trees with no clear cut on the photo (row 1863). The new Almbahn is still being built on the photo; both its stations are where we draw them. The lower end of the practice slope at St. Margarethen (209225862) lies 10 to 15 m inside the edge of the trees; the meadow is right beside it.

A missing cut hides nothing here: every run and lift above stays on the map.

Nassfeld's earlier aerial check (2026-12-22) was made on a rebuilt map that was held; this one is of the live map.

## Photo tiles that did not arrive

Between 08:10 and 08:27 UTC some tiles from basemap.at timed out. `tools/align_trails.py` does not report that: it leaves the tile black and reads black as forest. It showed at Katschberg-Aineck, where 12 of the 29 photo squares had holes, two of them nearly empty. Those squares were read again, one tile at a time and with the server's answer noted each time. Every tile then arrived and the server refused nothing, and the whole mountain was compared and looked at again. The figures above are from the complete photos.

All squares under the runs of the other six mountains and of Kitzbühel were then tested: no holes. **Saalbach (`aerial-check-1.md`) had two missing tiles of about 200 m**, in squares crossed by 15 runs. They were read again the same day: complete, and the runs there are fine. The tool now reports missing tiles.

## Time

06:28 to about 08:40 UTC, most of it waiting for photos (one tile at a time).
