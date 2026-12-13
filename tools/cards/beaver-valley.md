# Beaver Valley (beaver-valley)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**28 runs (26 named, 11.5 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/5429073 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-80.5593, 44.3474, -80.5419, 44.3618] to [-80.5655, 44.3411, -80.5356, 44.3695]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Avalanche
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 28 of 28 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs beaver-valley
