# Boí Taüll (boi-taull)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**53 runs (41 named, 35.9 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: stub: 1
- info: the resort's outline relation/2928027 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [0.8569, 42.4571, 0.8932, 42.4809] to [0.8502, 42.4524, 0.9029, 42.4936]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 53 of 53 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (boi-taull: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs boi-taull
