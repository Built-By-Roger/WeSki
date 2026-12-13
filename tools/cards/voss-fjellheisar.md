# Voss Resort Fjellheisar (voss-fjellheisar)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**62 runs (17 named, 23.1 km), 11 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- info: 3 joins made automatically (look at the longest ones on the map)  
  3 Alphacrossen top walk 90 m; 23 Selftimer slope top ski 42 m; 23 Selftimer slope bottom ski 45 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (902138056, 1063 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 3, stub: 2
- pass: reachable from the base: 63 of 63 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs voss-fjellheisar
