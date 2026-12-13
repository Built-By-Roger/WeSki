# გუდაური, Gudauri, Гудаури (gudauri)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**48 runs (22 named, 40.6 km), 16 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 6 shown runs rated by guess  
  Sadzele 1, Sadzele 2, Sadzele 3
- **LOOK**: 1 runs climb more than 12 m  
  Sadzele 1 39 m
- info: audit: no rating: 6, run climbs: 1, steep green: 1
- info: the resort's outline relation/6946649 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Kobi 1 (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Sadzele
- pass: reachable from the base: 48 of 48 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (gudauri: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs gudauri
