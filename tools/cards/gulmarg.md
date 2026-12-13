# گلمرگ, Gulmarg (gulmarg)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**16 runs (5 named, 18.3 km), 5 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 16 of 18 run pieces  
  not reachable: ['Bunny Slopes']
- info: 5 joins made automatically (look at the longest ones on the map)  
  Sheenmai Bowl bottom walk 367 m; Apharwat S Bowl top walk 399 m; Groomer Run top ski 63 m; None bottom walk 178 m; Gulmarg Ski Resort area Phase 2 ski 220 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1479259459, 3100 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1358174213, 1665 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 1, run climbs: 4
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [74.3402, 34.0155, 74.3932, 34.0542] to [74.327, 34.0111, 74.3987, 34.0587]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): T-Lift- 2, T-Lift-1
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (gulmarg: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs gulmarg
