# Fox Peak (fox-peak)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**17 runs (13 named, 9.4 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  South Basin bottom ski 39 m; Meadow bottom ski 48 m; South Slope ski 110 m
- info: audit: flat black: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 17 of 17 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (fox-peak: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs fox-peak
