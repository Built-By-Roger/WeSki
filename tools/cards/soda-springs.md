# Soda Springs (soda-springs)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS CA_SierraNevada_B22 (gaps filled from CA NoCAL Wildfires B1 2018, 10 m national elevation model (1/3 arc-second)).

**18 runs (18 named, 6.9 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Upper Crystal
- info: 1 joins made automatically (look at the longest ones on the map)  
  Fun Slope ski 58 m
- info: audit: no rating: 1
- info: the resort's outline relation/3185906 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Surface lift, Tube Express
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (soda-springs: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs soda-springs
