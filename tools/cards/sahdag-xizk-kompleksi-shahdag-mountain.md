# Şahdağ Xizək Kompleksi, قريه شاهداغ الثلجية, Shahdag Mountain Resort, Горнолыжный курорт Шахдаг (sahdag-xizk-kompleksi-shahdag-mountain)

Built 2026-12-15 by tools/pipeline.py. Terrain: reused from the work folder.

**30 runs (18 named, 31.5 km), 13 lifts. 4 things to look at.**

- **LOOK**: 17 runs on the resort's list are not on the map  
  10B, 10C, 12A, 13, 2B, 2C, 6B, Başlanğıc 1, Başlanğıc 2, Həsir, Merker 1, Merker 2, Palaz, Yamani 5A, Zili, Çətən, Şəddə (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 3 shown runs rated by guess  
  (no name)
- **LOOK**: 1 new lifts to review (no listed run at the top, or no listed terrain at the bottom)  
  20 (1300113450, chair, 591 m): no run on the resort's list starts at its top
- info: 1 joins made automatically (look at the longest ones on the map)  
  Yamani 1A bottom ski 247 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1585569824, 24 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 10
- info: change from the previous build: runs 33 -> 30, named 10 -> 18, km 31.6 -> 31.5
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): 20, Surface lift
- pass: ratings checked against the resort's own list  
  35 on the list, 22 matched, 0 corrected from OpenStreetMap
- pass: reachable from the base: 31 of 31 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
