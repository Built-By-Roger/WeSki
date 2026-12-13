# Seli (seli)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**16 runs (13 named, 14.6 km), 10 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  6. Εγνατία 16 m
- info: 4 joins made automatically (look at the longest ones on the map)  
  6. Εγνατία top ski 72 m; None top ski 74 m; 2. Ολυμπιάδα top ski 41 m; 2. Ολυμπιάδα ski 105 m
- info: audit: run climbs: 1
- info: the resort's outline relation/3919332 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [22.001, 40.5177, 22.0167, 40.5459] to [21.9895, 40.5132, 22.0234, 40.5504]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 16 of 16 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs seli
