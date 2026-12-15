# Lagunillas (lagunillas)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**11 runs (9 named, 5.8 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 9 of 14 run pieces  
  not reachable: ['Bajada Punta Satler', 'unnamed#0', 'unnamed#1', 'unnamed#12', 'unnamed#13']
- info: 5 joins made automatically (look at the longest ones on the map)  
  None top ski 150 m; None bottom ski 167 m; None top walk 163 m; Bajada Punta Satler top walk 217 m; None top walk 190 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1550596111, 1925 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1550596112, 642 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1550596113, 452 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-70.2942, -33.6102, -70.2821, -33.5963] to [-70.3004, -33.6239, -70.2609, -33.5918]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (lagunillas: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs lagunillas
