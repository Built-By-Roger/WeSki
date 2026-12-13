# Ramzová (ramzova)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**10 runs (0 named, 3.1 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 10 joins made automatically (look at the longest ones on the map)  
  None bottom ski 48 m; None bottom ski 49 m; None top ski 60 m; None bottom ski 78 m; None top ski 48 m; None bottom walk 150 m; None bottom ski 58 m; None top ski 72 m; unnamed#8 walk 124 m; unnamed#3 ski 217 m
- info: audit: lift missing: 1
- info: the resort's outline relation/14003256 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Moby
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 10 of 10 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (ramzova: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs ramzova
