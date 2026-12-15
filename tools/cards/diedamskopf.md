# Skigebiet Diedamskopf (diedamskopf)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**54 runs (30 named, 33.6 km), 10 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Waldabfahrt 13 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1557366346, 632 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: run climbs: 1
- info: the resort's outline relation/4815928 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.0045, 47.3136, 10.049, 47.3495] to [9.9977, 47.3044, 10.0557, 47.354]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 55 of 55 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (diedamskopf: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs diedamskopf
