# Nordkette (nordkette)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**23 runs (8 named, 7.4 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  5 - Karrinne top walk 213 m; 2 - Zweier Skiroute top ski 42 m; 2 - Zweier Skiroute bottom ski 42 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1268853933, 276 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: stub: 1
- info: the resort's outline relation/6151454 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 24 of 24 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (nordkette: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs nordkette
