# Goldeck (goldeck)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**44 runs (24 named, 25.2 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1418401671, 841 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Magic carpet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 45 of 45 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs goldeck
