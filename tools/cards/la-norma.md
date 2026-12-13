# La Norma (la-norma)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**67 runs (31 named, 33.8 km), 15 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Snowpark
- info: 5 joins made automatically (look at the longest ones on the map)  
  Myrtilles top ski 117 m; Myrtilles ski 18 m; Blanchons ski 18 m; Blanchons ski 41 m; Avenières ski 4 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1551198308, 236 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 3, run climbs: 1, stub: 1
- info: the resort's outline relation/4675075 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.691, 45.177, 6.7311, 45.2039] to [6.6813, 45.172, 6.7432, 45.21]
- pass: reachable from the base: 68 of 68 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (la-norma: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs la-norma
