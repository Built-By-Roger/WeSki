# Mont Ripley (mont-ripley)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MI_FEMA_2019_C19 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**35 runs (30 named, 7.2 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 40 m; No Name Trail bottom ski 53 m; Copper Chute Glades ski 11 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (997586600, 122 m): OpenStreetMap: backcountry, no name (not a resort run)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 36 of 36 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mont-ripley
