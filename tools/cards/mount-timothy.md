# Mount Timothy (mount-timothy)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**37 runs (32 named, 25.8 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 10 joins made automatically (look at the longest ones on the map)  
  None top ski 60 m; None top ski 60 m; Outrider top walk 94 m; Shotgun top ski 46 m; Ubatundae top ski 46 m; Upper Backdoor top ski 44 m; Outrider walk 188 m; Shotgun ski 52 m; unnamed#4 ski 287 m; Ubatundae ski 94 m
- info: audit: lift missing: 1
- info: the resort's outline relation/5535639 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-121.2593, 51.9019, -121.2473, 51.9182] to [-121.2806, 51.8948, -121.2261, 51.9227]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 37 of 37 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mount-timothy
