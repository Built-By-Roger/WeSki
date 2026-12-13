# Devil's Head (devil-s-head)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WI_8County_2020_A20 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**25 runs (19 named, 11.7 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 26 of 28 run pieces  
  not reachable: ['unnamed#23', 'unnamed#27']
- info: 2 joins made automatically (look at the longest ones on the map)  
  The Burns ski 5 m; unnamed#24 ski 224 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1301655762, 946 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1301655764, 619 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1301655763, 464 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 3
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs devil-s-head
