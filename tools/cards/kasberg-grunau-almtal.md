# Kasberg Grünau - Almtal (kasberg-grunau-almtal)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**79 runs (18 named, 24.5 km), 13 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Verbindungsweg ski 42 m
- info: audit: run climbs: 1
- info: the resort's outline relation/18701245 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 79 of 79 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (kasberg-grunau-almtal: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs kasberg-grunau-almtal
