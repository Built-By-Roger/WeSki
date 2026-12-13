# Ancelle (ancelle)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**67 runs (6 named, 22.6 km), 14 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 5 joins made automatically (look at the longest ones on the map)  
  None top walk 194 m; None top ski 175 m; None top walk 197 m; unnamed#19 ski 388 m; unnamed#11 ski 107 m
- info: audit: stub: 1
- info: the resort's outline relation/8021598 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Coste-Belle, Serreglier
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 67 of 67 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (ancelle: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs ancelle
