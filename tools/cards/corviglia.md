# Corviglia (corviglia)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**119 runs (38 named, 65.4 km), 25 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 5 joins made automatically (look at the longest ones on the map)  
  Corviglia/Free Fall DH Men top walk 123 m; Standard bottom ski 39 m; Survih West bottom ski 71 m; Corviglia/Free Fall DH Men walk 231 m; Magic carpet (top) ski 130 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (916832594, 306 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: flat black: 1, run missing: 2, stub: 2
- info: the resort's outline relation/9061197 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.7719, 46.4808, 9.8694, 46.5415] to [9.7654, 46.4735, 9.878, 46.546]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Magic carpet, Ponylift Marguns, Skilift Survih
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 120 of 120 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (corviglia: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs corviglia
