# Aerial photo check, Austria, group 10: Brunnalm, Großeck-Speiereck, Fageralm, Galtür, Rifflsee, Filzmoos-Neuberg, Radstadt (2026-12-27, #837)

Only the photo step (step 9 of `hand-check-method.md`) on the live maps of 2026-12-27. Photos and laser pictures: basemap.at. Every run was looked at by eye, on squares of 1.5 km with our lines drawn on them, at most six squares at a time with a written line after each batch; where a run goes through forest without a visible lane, again up close on the laser pictures. No line had to move.

| Mountain | Live build | Runs shown | Looked at by eye | Moved | Lifts looked at | Photo marked | Squares needed | Squares opened | Lift sheets needed / opened | Enlarged pictures opened |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Brunnalm / St. Jakob (`brunnalm-st-jakob`) | af1a6bb4e3fa | 45 | all | 0 m | 7 | 2025 | 6 | 6 | 1 / 1 | 2 |
| Großeck-Speiereck (`groeck-speiereck`) | f77bce09394a | 70 | all | 0 m | 11 | 2025 | 5 | 5 | 1 / 1 | 4 |
| Fageralm (`fageralm`) | c09ce2487ba2 | 29 | all | 0 m | 6 | 2025 | 4 | 4 | 1 / 1 | 5 |
| Galtür (`galtur`) | aec83379cd36 | 61 | all | 0 m | 9 | 2025 | 5 | 5 | 1 / 1 | 4 |
| Rifflsee (`rifflsee`) | ed0a703bd190 | 35 | all | 0 m | 6 | 2023 | 6 | 6 | 1 / 1 | 4 |
| Filzmoos-Neuberg (`filzmoos-neuberg`) | 4b045bae9fb7 | 21 | all | 0 m | 7 | 2025 | 6 | 6 | 1 / 1 | 3 |
| Radstadt - Altenmarkt (`radstadt-altenmarkt`) | 8d43256aaa5e | 18 | all | 0 m | 8 | 2025 | 5 | 5 | 1 / 1 | 3 |

**Pictures, counted from the session log** (the pictures really opened, against the list the drawing step made): 37 of 37 squares, 7 of 7 lift sheets, 25 enlarged. All runs and lifts of the seven maps lie in Austria.

## Left uncertain
- **Brunnalm / St. Jakob:** above the trees open ground, no lane to measure against. The Übungslift cannot be made out on a summer photo, only its meadow.
- **Großeck-Speiereck:** nothing on the runs. The carpet and the small practice lift at Mauterndorf show only on the laser surface.
- **Fageralm:** Wikingerland and Tiere im Fagerwald run between loose trees, no cut to compare. The Atomic Teststrecke lies 5 to 15 m beside its built track. The top of the Fageralmbahn is a building site on the 2025 photo. The Übungslift Tal cannot be made out.
- **Galtür:** the Kopsseebahn is newer than the photo, so its line and stations are not checked (row 1880 of `rebuild-queue.md`). Nearly all runs lie on open ground. 313840652 runs 5 to 15 m beside its road.
- **Rifflsee:** the Schiweg Gletscherbahn-Rifflseebahn (576503507) crosses the river near 46.9611, 10.8726, where the 2023 photo shows no bridge. It may be a snow crossing in winter.
- **Filzmoos-Neuberg:** nothing on the runs. Papageno blau is hidden by tree crowns on the photo; both laser pictures show its narrow lane under our line. The last 100 m of the south branch of Schwaigalm lie 10 to 15 m beside the track. The bottom of the Verbindungslift Halsegg is in the shade; the drag lifts Geierberglift and Bögrainlift are drawn on past their get-off.
- **Radstadt - Altenmarkt:** nothing on the runs. The magic carpet cannot be made out on a summer photo.

## Lachtal, looked at again
Lachtal (`lachtal`) was already recorded in group 3 and is not counted again. A new measurement of its roofs, stations and roads on the photo of 2022 shows that the lines and lifts lie right. What lies beside the ground is the stored tree cover: `tools/tree_offset.py` finds the clearings about 21 m west and 3 to 6 m north of the lines. Only the drawn trees are touched (row 1879 of `rebuild-queue.md`, with seven maps where the trees lie about 9 to 12 m to the east).
