# Les Karellis (les-karellis)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**77 runs (26 named, 45.1 km), 14 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 7 joins made automatically (look at the longest ones on the map)  
  None top ski 69 m; None top ski 69 m; Lac top ski 40 m; Lac bottom ski 40 m; unnamed#65 ski 87 m; Gentianes ski 70 m; unnamed#13 ski 132 m
- info: audit: run missing: 1, stub: 4
- info: the resort's outline relation/4661006 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 77 of 77 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (les-karellis: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs les-karellis
