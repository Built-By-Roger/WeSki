# Sestriere (sestriere)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**145 runs (39 named, 58.4 km), 22 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 143 of 147 run pieces  
  not reachable: ["Strada militare del Colle dell'Assietta"]
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top walk 146 m; Strada militare del Colle dell'Assietta bottom ski 212 m; unnamed#133 ski 56 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1131862979, 197 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1551006643, 49 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: stub: 5
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (sestriere: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs sestriere
