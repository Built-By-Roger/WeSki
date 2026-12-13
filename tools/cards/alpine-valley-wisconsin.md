# Alpine Valley (alpine-valley-wisconsin)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WI SEWRPC 2017 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**21 runs (21 named, 5.8 km), 15 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1455213811, 427 m): OpenStreetMap: backcountry, no name (not a resort run)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 22 of 22 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs alpine-valley-wisconsin
