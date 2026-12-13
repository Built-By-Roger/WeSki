# Timberline Mountain (timberline-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WV_FEMAHQ_2018_D18 (gaps filled from VA FEMA R3 Northeast 2016, 10 m national elevation model (1/3 arc-second)).

**28 runs (25 named, 14.0 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/5883857 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-79.4042, 39.0295, -79.3917, 39.0452] to [-79.4134, 39.0247, -79.3761, 39.05]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 28 of 28 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (timberline-mountain: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs timberline-mountain
