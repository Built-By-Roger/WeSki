# Showdown (showdown)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MT_Statewide_Phase5_D23 (gaps filled from MT_Statewide_Phase3_2021_B21, 10 m national elevation model (1/3 arc-second)).

**40 runs (34 named, 26.1 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Forest Service Road 834 bottom ski 206 m
- info: the resort's outline relation/5264735 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-110.7208, 46.8244, -110.6951, 46.8428] to [-110.7315, 46.8199, -110.6855, 46.8518]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 40 of 40 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (showdown: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs showdown
