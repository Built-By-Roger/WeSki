# Ski Brule (brule)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MI_FEMA_2019_C19 (gaps filled from WI_AshlandIronFlorence_2019_D19, MI Ottawa NF 2017, WI Forest 2016, 10 m national elevation model (1/3 arc-second)).

**24 runs (17 named, 8.7 km), 12 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Whitewater Tube Tow
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 24 of 24 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (brule: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs brule
