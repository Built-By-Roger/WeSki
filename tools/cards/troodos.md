# Troodos (troodos)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**26 runs (7 named, 5.7 km), 4 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 6 shown runs rated by guess  
  (no name), Sun Valley 1, Sun Valley II
- **LOOK**: reachable from the base: 18 of 26 run pieces  
  not reachable: ['Family Run', 'Family Run to Hera Connection', 'Jubilee Run', 'North Face II', 'Racing Run (North Face I)', 'unnamed#19', 'unnamed#24', 'unnamed#25']
- **LOOK**: 2 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  Hera Lift (North Face II) (base): not reachable: no way back; Hera Lift (North Face II) (top): not reachable: no way back (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- info: 1 joins made automatically (look at the longest ones on the map)  
  North Face II ski 3 m
- info: audit: no rating: 10
- info: the resort's outline relation/3913834 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Hera Lift, Zeus Chairlift
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (troodos: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs troodos
