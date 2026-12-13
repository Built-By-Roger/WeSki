# Bad Kleinkirchheim (bad-kleinkirchheim)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**143 runs (48 named, 69.1 km), 27 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 142 of 144 run pieces  
  not reachable: ['Ski- und Rodelweg Wöllaner Nock']
- **LOOK**: 1 runs climb more than 12 m  
  Priedröfabfahrt 13 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Priedröfabfahrt bottom walk 65 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (754062570, 141 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, no rating: 1, run climbs: 3, run missing: 1, stub: 2
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [13.7286, 46.7799, 13.836, 46.8599] to [13.7227, 46.7687, 13.8425, 46.864]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (bad-kleinkirchheim: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs bad-kleinkirchheim
