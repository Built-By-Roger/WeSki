# Black River Basin (black-river-basin)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MI_FEMA_2019_C19 (gaps filled from MI Ottawa NF 2017, 10 m national elevation model (1/3 arc-second)).

**21 runs (21 named, 10.8 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  Family X Cross, Shanty Girl
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1283812549, 264 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 2
- pass: reachable from the base: 22 of 22 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (black-river-basin: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs black-river-basin
