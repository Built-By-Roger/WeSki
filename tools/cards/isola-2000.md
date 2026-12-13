# Isola 2000 (isola-2000)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**63 runs (47 named, 53.5 km), 19 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Avenue bottom ski 76 m; Chevrette bottom walk 137 m; Combe ski 122 m
- info: the resort's outline relation/3545221 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 63 of 63 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (isola-2000: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs isola-2000
