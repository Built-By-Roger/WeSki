# Severní svahy (severni-svahy)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**9 runs (5 named, 2.7 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Žlutá bottom ski 191 m; Tatrapoma F (top) ski 138 m
- info: audit: stub: 2
- info: the resort's outline relation/4285403 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): SKI-BAG
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 9 of 9 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (severni-svahy: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs severni-svahy
