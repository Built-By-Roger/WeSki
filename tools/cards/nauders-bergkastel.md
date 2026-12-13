# Nauders Bergkastel (nauders-bergkastel)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**80 runs (43 named, 56.0 km), 21 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: overlap: 1, run missing: 6, stub: 1
- info: the resort's outline relation/5634878 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Mutzkopf, Winterwunderwelt Nauders
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 80 of 80 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (nauders-bergkastel: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs nauders-bergkastel
