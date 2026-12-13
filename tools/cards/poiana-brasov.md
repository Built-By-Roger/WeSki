# Poiana Brașov (poiana-brasov)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**40 runs (7 named, 18.4 km), 8 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  Lupului 28 m
- info: 4 joins made automatically (look at the longest ones on the map)  
  None top ski 80 m; Kanzel bottom walk 73 m; Bradul bottom ski 106 m; Sulinar ski 43 m
- info: audit: lift missing: 1, no rating: 1, run climbs: 2
- pass: reachable from the base: 40 of 40 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (poiana-brasov: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs poiana-brasov
