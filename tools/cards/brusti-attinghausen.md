# Brüsti – Attinghausen (brusti-attinghausen)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**4 runs (0 named, 2.1 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 0 of 5 run pieces  
  not reachable: ['unnamed#0', 'unnamed#1', 'unnamed#2', 'unnamed#3', 'unnamed#4']
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1552392948, 340 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Luftseilbahn Attinghausen-Kohlplatz, Luftseilbahn Kohlplatz–Brüsti, Waldnacht-Brüsti
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (brusti-attinghausen: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs brusti-attinghausen
