# Estación Esquí Antillanca (estacion-esqui-antillanca)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**19 runs (16 named, 17.7 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  El Puma ski 22 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1412277223, 1225 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1412277228, 933 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 2
- pass: reachable from the base: 21 of 21 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (estacion-esqui-antillanca: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs estacion-esqui-antillanca
