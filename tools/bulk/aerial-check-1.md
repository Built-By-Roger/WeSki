# Aerial photo check, group 1: Courchevel – Méribel, Val Thorens, Kitzbühel, Saalbach (2026-12-27, #837)

Only the photo step (`tools/align_trails.py`, step 9 of `hand-check-method.md`) on the live maps of 2026-12-27. **No line was moved, so there is no corrected copy and nothing to push.** Photos: IGN (France), basemap.at (Austria; its pictures here are marked 2024).

How: the program compares the runs with the strip of open ground on the photo. Every run whose strip lies 8 m or more to the side on average (or 25 m at one place), and every run at least 35 % in forest without a clear strip, was then to be looked at by eye, with the line and without it. So were both ends of every lift.

**Correction, 2026-12-27:** the first version of this page said that every one of those runs had been looked at. For the two French maps that was wrong: only 79 of 410 at Courchevel – Méribel and about 30 of 173 at Val Thorens had been. All of them have been looked at since, together with the runs the program found on their strip and those partly in trees (see "The two French maps, looked at in full").

**Not looked at one by one:** at Kitzbühel and Saalbach the runs the program found on their strip, runs on open ground, where a photo shows no cut, and seven pieces under 50 m (six at Saalbach, one at Kitzbühel); at the two French maps only the open ground and the short pieces counted below.

| Mountain | Live build | Runs shown | Compared by the program | Looked at by eye | Moved | Lifts looked at |
| --- | --- | --- | --- | --- | --- | --- |
| Courchevel – Méribel (`courchevel-meribel`) | 9388465dfcbf | 576 | 365 | 488 | 0 m | 102 |
| Val Thorens (`val-thorens`) | d117b73edfad | 265 | 173 | 206 | 0 m | 32 |
| Kitzbühel (`kitzski`) | d75db2c90bef | 278 | 220 | 39 | 0 m | 62 |
| Saalbach (`saalbach`) | c9250f73238c | 479 | 334 | 103 | 0 m | 82 |

No offset of a whole map was set: the best one is within 5 m for the two French maps, 15 m west for Kitzbühel (0.305 to 0.335) and 11 m for Saalbach (0.387 to 0.424, as on 2026-12-20), but lift stations and tracks lie exactly on the Austrian photo, so those maps are not shifted. Where the program's strip lay beside a run, it was nearly always the middle of an open meadow, not a cut.

## The two French maps, looked at in full

| | Courchevel – Méribel | Val Thorens |
| --- | --- | --- |
| Runs shown | 576 | 265 |
| Marked by the program | 410 | 173 |
| On their strip | 56 | 24 |
| On open ground, but trees or shade beside at least a tenth | 22 | 9 |
| **Looked at by eye** | **488** | **206** |
| Not looked at: open ground | 15 | 19 |
| Not looked at: under 50 m | 73 | 40 |
| Overview pictures needed, all opened | 68 | 41 |
| Metres per pixel | 0.7 to 2.62 | 0.7 to 1.88 |

At Courchevel – Méribel 20 doubtful runs were looked at again close up (50 views), and so were the 31 runs of the crowded Méribel-Mottaret picture, which was too coarse at first (45 views). The first look was at build 1f8837625733; the live build 9388465dfcbf has the same lines. Nothing had to be moved on either map.

## Left uncertain

- **Courchevel – Méribel:** Chandon (1550497830, red, 232 m) goes down to the village through trees with no clear cut. Piste des Inuits (1044507240): the last 130 m or so to the golf meadow run through forest with no clear cut. Perdrix (1516955235) lies 15 to 18 m beside a track on open meadow. The bottom of the lift Olympe 1 is outside the photos read. Seen in the full look, also with no clear cut on the photos (23 and 30 August 2024): Folyères (655035695), about 175 m of its upper part through trees; Plan du Vah (685013569), the last 150 m or so to the car park; Plan Fontaine (30602386), a piece near the chalets on a faint path; Villages (152343141), through a clump of trees above Chandon; Saint-Bon (329191808), its upper part between trees on pieces of path. All stay as they are.
- **Val Thorens:** mostly above the trees. Many lines follow a graded track that the photo of 30 August 2024 shows; others are drawn freely on open ground, where a photo cannot confirm them, for example Lory (387884359), Mauriennaise (685013100) and the unnamed blue run 1044470313 (834 m, a jagged line). The Face Nord gondola (1312521457) is newer than the photo: it is on the resort's list, its stations are not on the photo. The bottom of the Orelle gondola is outside the photos read.
- **Kitzbühel:** two short T-bars have an end among trees with no cut to be seen: Rasmusleiten (306018805, both ends) and Übungslift Aschau (331711776, top about 40 m past the edge of the meadow). The Panoramabahn, whose lower end was outside the photo at first, was looked at on 2026-12-27: both stations match.
- **Saalbach:** two photo squares had holes (tiles that had not arrived) under 15 runs and two lifts; read again on 2026-12-27, all 15 lie on their road, cut or open meadow and both lifts end at their stations. Reiterkogelbahn II (1514822049) is new this winter, so the photo shows neither station nor cut. Our line ends in the wood 76 m from the top of the Rosswaldbahn and 90 m on foot from the first run. Press reports put the new top station near the Rosswald 6er; the exact place is open (rebuild queue row 1856). The unnamed red run 712516251 (434 m, Sonnenmulde) has a jagged line round rocks and dwarf pine. Skiroute 208 (1551695832) lies inside its clear strip but along its eastern edge, about 16 m from the middle: left, because it is on its cut. The Schönleiten magic carpet (766070585, 23 m) lies on the main road on the photo; it may be a covered crossing or one that is only there in winter.

A missing cut hides nothing here: every run and lift above stays on the map.

## Time

05:35 to about 06:30 UTC. The first, incomplete look at the French pair took about 10 minutes; the full one, later the same day, about 12 (11:28 to 11:40 UTC). About 40 minutes went on waiting for the Austrian photos (one tile at a time, no refusal), the rest on looking and writing.
