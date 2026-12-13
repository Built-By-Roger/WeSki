# Beidahu Ski Resort, 北大湖滑雪度假区 (beidahu)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**74 runs (46 named, 59.5 km), 18 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 16 shown runs rated by guess  
  (no name), D30, 林海雪原, 连接道
- info: 5 joins made automatically (look at the longest ones on the map)  
  直9 bottom ski 62 m; D4 bottom ski 120 m; D23 bottom ski 250 m; D27 walk 62 m; D29 ski 12 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1245451199, 154 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 23
- pass: reachable from the base: 75 of 75 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs beidahu
