# Mont Saxonnex (mont-saxonnex)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**19 runs (8 named, 6.7 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 19 of 20 run pieces  
  not reachable: ['unnamed#0']
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (677435189, 168 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Éterlou
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (mont-saxonnex: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs mont-saxonnex
