# Bruce Mound Winter Sports Area (bruce-mound-winter-sports)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WI_12County_B22 (gaps filled from WI_Statewide_2018_A18, 10 m national elevation model (1/3 arc-second)).

**13 runs (12 named, 3.5 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: flat black: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing Magic Carpet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 13 of 13 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (bruce-mound-winter-sports: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs bruce-mound-winter-sports
