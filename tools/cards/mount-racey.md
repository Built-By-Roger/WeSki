# マウントレースイスキー場, Mount Racey (mount-racey)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**22 runs (2 named, 11.2 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom ski 94 m; unnamed#17 ski 87 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (507084384, 1306 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (507084381, 1249 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 3
- pass: reachable from the base: 24 of 24 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mount-racey
