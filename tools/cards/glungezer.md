# Glungezer (glungezer)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**16 runs (10 named, 13.3 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/6125772 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [11.5159, 47.2163, 11.5522, 47.2591] to [11.5082, 47.2091, 11.564, 47.27]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 16 of 16 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (glungezer: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs glungezer
