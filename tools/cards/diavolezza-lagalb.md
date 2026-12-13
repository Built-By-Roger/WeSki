# Diavolezza-Lagalb (diavolezza-lagalb)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**24 runs (8 named, 19.2 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (158414910, 181 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: stub: 1
- info: the resort's outline relation/9061196 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lagalp, Zauberteppich Alp Bondo
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 25 of 25 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (diavolezza-lagalb: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs diavolezza-lagalb
