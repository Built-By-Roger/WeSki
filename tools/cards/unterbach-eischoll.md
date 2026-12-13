# Unterbäch - Eischoll (unterbach-eischoll)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**88 runs (27 named, 37.5 km), 11 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: flat black: 2, stub: 3
- info: the resort's outline relation/9142700 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Luftseilbahn Raron - Unterbäch (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Luftseilbahn Raron – Eischoll, Sessellift Eischoll - Strygge, Skilift Strygge - Erez, Übungslift Strygge
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 88 of 88 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (unterbach-eischoll: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs unterbach-eischoll
