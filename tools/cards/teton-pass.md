# Teton Pass (teton-pass)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MT_Statewide_Phase3_2021_B21 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**39 runs (38 named, 15.0 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: flat black: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 39 of 39 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (teton-pass: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs teton-pass
