# Ordino-Arcalis (ordino-arcalis)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**29 runs (26 named, 26.6 km), 11 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  l'Estadi ski 178 m
- info: audit: lift missing: 1, stub: 1
- info: the resort's outline relation/4638282 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 29 of 29 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (ordino-arcalis: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs ordino-arcalis
