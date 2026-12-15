# Turracher Höhe (turracher-hohe)

Built 2026-12-15 by tools/pipeline.py. Terrain: reused from the work folder.

**59 runs (38 named, 33.6 km), 15 lifts. 2 things to look at.**

- **LOOK**: 40 runs on the resort's list are not on the map  
  1 Kornockabfahrt, 13 Ländereckabfahrt, 14 Schafalmabfahrt, 18 Märchenwaldabfahrt, 19 Zirbenwaldabfahrt, 2 Hirschkogelabfahrt, 20 FIS - Abfahrt, 21 Eisenhutabfahrt, 26 Wildkopfabfahrt, 28 Skiweg zur Zirbenwaldbahn, 3 Pauliabfahrt, 33 Ski - Rodelweg, 34 Adrenalin - Skiroute, 36 Alibi für Seitensprung, 37 Alibi für Fis Abfahrt, 4 MAPAKI Familienabfahrt, 5 Engländerabfahrt, 6 Schafkopfabfahrt, 8 Alibi - für Panoramabahn, Adrenalin - Skiroute, Alibi - für Panoramabahn, Alibi für Fis Abfahrt, Alibi für Seitensprung, Eisenhutabfahrt, Engländerabfahrt, FIS - Abfahrt, Hirschkogelabfahrt, Kornockabfahrt (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 joins made automatically (look at the longest ones on the map)  
  9 - Hüttenexpress ski 16 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1362674623, 58 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 2, run missing: 1, stub: 3
- info: change from the previous build: runs 61 -> 59, km 33.7 -> 33.6
- pass: ratings checked against the resort's own list  
  86 on the list, 43 matched, 0 corrected from OpenStreetMap
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 60 of 60 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
