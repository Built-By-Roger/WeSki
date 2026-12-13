# Temple Basin (temple-basin)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**8 runs (0 named, 4.2 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 7 joins made automatically (look at the longest ones on the map)  
  None top ski 81 m; None bottom ski 79 m; None bottom walk 100 m; None top walk 146 m; None bottom ski 194 m; None top walk 110 m; unnamed#10 ski 368 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (276158889, 1730 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (276158892, 1136 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (276158903, 360 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: run climbs: 4
- info: the resort's outline relation/11082907 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 11 of 11 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (temple-basin: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs temple-basin
