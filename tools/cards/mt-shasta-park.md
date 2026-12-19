# Mt. Shasta Ski Park (mt-shasta-park)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS CA_CarrHirzDeltaFires_2019_B19 (gaps filled from CA_NorthernCA_B22, 10 m national elevation model (1/3 arc-second)).

**35 runs (33 named, 27.7 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/4666979 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-122.2111, 41.3182, -122.1869, 41.3486] to [-122.2196, 41.3128, -122.175, 41.3531]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Gray Butte Lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 35 of 35 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (mt-shasta-park: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs mt-shasta-park
