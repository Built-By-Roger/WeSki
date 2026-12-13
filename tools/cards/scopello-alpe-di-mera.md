# Scopello / Alpe di Mera (scopello-alpe-di-mera)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**39 runs (14 named, 14.5 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None bottom ski 150 m; Rientro Capricorno bottom ski 50 m; Colma ski 260 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  Boschetto (213421194, 125 m): OpenStreetMap: private
- info: audit: no rating: 1, overlap: 1, stub: 1
- pass: reachable from the base: 40 of 40 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (scopello-alpe-di-mera: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs scopello-alpe-di-mera
