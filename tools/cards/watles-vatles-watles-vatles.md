# Watles - Vatles, Watles, Vatles (watles-vatles-watles-vatles)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**19 runs (7 named, 9.5 km), 4 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 18 of 19 run pieces  
  not reachable: ['Gipfelabfahrt Watles']
- **LOOK**: 1 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  Magic carpet: does not climb (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.4796, 46.7002, 10.5141, 46.7229] to [10.4741, 46.6963, 10.5191, 46.7311]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Magic carpet: does not climb
- pass: 0 shown runs rated by guess
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (watles-vatles-watles-vatles: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs watles-vatles-watles-vatles
