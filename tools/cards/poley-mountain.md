# Poley Mountain (poley-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**39 runs (13 named, 12.7 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 43 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (321221893, 109 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 1
- pass: reachable from the base: 40 of 40 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (poley-mountain: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs poley-mountain
