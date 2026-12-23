# Губаха (Gubaha) (gubaha)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**19 runs (18 named, 15.1 km), 9 lifts. 3 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  Гигант: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; moved 256 m at most, more than 70 m (it may be the next run); joins changed: lift:Surface lift, run:Гигант, run:Лесная, run:Фрирайд (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 10 shown runs rated by guess  
  Дай пять, Диагональ, Каменная гряда 1, Каменная гряда 2, Обратка Чегета, Свечка, Сноупарк, Таёжная, Учебная, Фрирайд
- info: 2 joins made automatically (look at the longest ones on the map)  
  Surface lift (top) ski 118 m; Surface lift (top) ski 122 m
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: change from the previous build: km 14.7 -> 15.1
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  7 on the list, 8 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: reachable from the base: 19 of 19 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
