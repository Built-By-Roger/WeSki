# Perisher (perisher)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**211 runs (106 named, 83.6 km), 45 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  CV Duplex Slope
- **LOOK**: reachable from the base: 220 of 221 run pieces  
  not reachable: ['unnamed#56']
- info: 3 joins made automatically (look at the longest ones on the map)  
  None bottom walk 60 m; None bottom ski 40 m; The Cornice ski 129 m
- info: 10 run pieces hidden (not on the resort's list and not a link)  
  (no name) (704467686, 649 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (704467699, 532 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (709206472, 423 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (705711269, 374 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (179251332, 295 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (705413600, 239 m): OpenStreetMap: backcountry, no name (not
- info: audit: flat black: 1, lift missing: 1, no rating: 4, run missing: 1, run uphill: 1, stub: 1
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (perisher: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs perisher
