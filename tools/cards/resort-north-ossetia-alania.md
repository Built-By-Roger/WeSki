# Мамисон (resort-north-ossetia-alania)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**12 runs (1 named, 19.5 km), 2 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#11 walk 51 m
- info: the resort's outline relation/20348154 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [43.8008, 42.6598, 43.8428, 42.6921] to [43.7935, 42.6551, 43.8497, 42.7027]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 12 of 12 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (resort-north-ossetia-alania: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs resort-north-ossetia-alania
