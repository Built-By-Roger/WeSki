# Riserva Bianca (riserva-bianca)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**61 runs (33 named, 42.4 km), 18 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Giorgio Armand ski 6 m; unnamed#56 ski 32 m
- info: audit: run climbs: 1
- info: the resort's outline relation/3545224 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 61 of 61 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (riserva-bianca: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs riserva-bianca
