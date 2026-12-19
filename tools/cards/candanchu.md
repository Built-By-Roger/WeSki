# Candanchu (candanchu)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**62 runs (57 named, 33.0 km), 24 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 runs climb more than 12 m  
  La Zapatilla 22 m; Aludes 18 m
- info: audit: run climbs: 2
- info: the resort's outline relation/4631868 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-0.5601, 42.7659, -0.526, 42.7924] to [-0.5711, 42.7614, -0.5175, 42.7969]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 62 of 62 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (candanchu: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs candanchu
