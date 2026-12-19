# Embach (embach)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**6 runs (1 named, 3.1 km), 2 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 4 of 6 run pieces  
  not reachable: ['Babylift Embach', 'unnamed#0']
- info: the resort's outline relation/14367675 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [12.9901, 47.2776, 13.0134, 47.2922] to [12.9859, 47.2731, 13.0245, 47.2967]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Hörndllift
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (embach: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs embach
