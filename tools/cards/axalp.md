# Axalp (axalp)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**17 runs (9 named, 12.5 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/5634250 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.0316, 46.7062, 8.047, 46.7262] to [8.0247, 46.7012, 8.0635, 46.7315]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 17 of 17 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (axalp: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs axalp
