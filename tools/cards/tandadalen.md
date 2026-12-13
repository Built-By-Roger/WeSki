# Tandådalen (tandadalen)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**48 runs (26 named, 23.8 km), 26 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom ski 85 m; None top ski 49 m
- info: audit: stub: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [12.9862, 61.1669, 13.0535, 61.1856] to [12.9671, 61.1629, 13.0618, 61.19]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 48 of 48 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (tandadalen: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs tandadalen
