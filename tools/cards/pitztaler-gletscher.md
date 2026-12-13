# Pitztaler Gletscher (pitztaler-gletscher)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**40 runs (5 named, 32.2 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 4 joins made automatically (look at the longest ones on the map)  
  Notwegabfahrt bottom ski 166 m; None bottom ski 85 m; None top ski 39 m; None bottom ski 133 m
- info: audit: flat black: 1, run climbs: 3
- info: the resort's outline relation/5682591 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.8511, 46.9086, 10.8937, 46.961] to [10.8446, 46.8994, 10.9126, 46.9667]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 40 of 40 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (pitztaler-gletscher: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs pitztaler-gletscher
