# Parsenn (parsenn)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**112 runs (38 named, 80.9 km), 20 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 10 joins made automatically (look at the longest ones on the map)  
  Schifer - Küblis bottom walk 229 m; Schifer - Küblis bottom ski 77 m; Schifer - Serneus bottom ski 125 m; Höhenweg - Davos 2 bottom walk 84 m; None bottom ski 86 m; None bottom ski 57 m; unnamed#5 ski 115 m; unnamed#49 ski 151 m; Mäder Rechts ski 93 m; Klosters - Gotschnaboden (bottom) ski 123 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (478619602, 1353 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: run climbs: 1, stub: 3
- info: the resort's outline relation/5974629 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.7923, 46.8057, 9.8844, 46.8916] to [9.7629, 46.8013, 9.8954, 46.9202]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Mottalift, Parsennmäder, Wakeboard-Lift Davos
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 113 of 113 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (parsenn: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs parsenn
