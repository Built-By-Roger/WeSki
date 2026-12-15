# Skigebiet Fellhorn/Kanzelwand (fellhorn-kanzelwand)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**74 runs (32 named, 36.8 km), 12 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Gehrengrat 21 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Ideallift-Abfahrt bottom ski 180 m; Bierenwangpiste top walk 101 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1578358104, 276 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: flat black: 1, run climbs: 1, run missing: 1
- info: the resort's outline relation/18841519 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 75 of 75 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (fellhorn-kanzelwand: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs fellhorn-kanzelwand
