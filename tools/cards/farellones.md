# Farellones (farellones)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**7 runs (0 named, 2.4 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 5 joins made automatically (look at the longest ones on the map)  
  None top ski 103 m; None bottom ski 61 m; None top ski 105 m; None top ski 197 m; unnamed#5 ski 72 m
- info: audit: run climbs: 1
- info: the resort's outline relation/6559484 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Embudo, Farellones Express, Magic carpet, Novicios 1 y 2
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 7 of 7 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (farellones: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs farellones
