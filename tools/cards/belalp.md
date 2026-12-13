# Belalp (belalp)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**122 runs (62 named, 48.9 km), 13 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 7 shown runs rated by guess  
  13: Tyndall, 16: Längi, 18: Bruchji, 21: Tälli, 23: Stafel, 4: Häx unten, 55: Schwiibiel
- info: 4 joins made automatically (look at the longest ones on the map)  
  Tschugen - Blatten bottom walk 135 m; Belalp - Tschuggen bottom ski 89 m; Tunnel Westseite ski 112 m; Bruchegg ski 2 m
- info: audit: flat black: 1, no rating: 7, run climbs: 1, run missing: 1, stub: 6
- info: the resort's outline relation/15310559 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.9598, 46.3562, 8.0086, 46.4082] to [7.9487, 46.3517, 8.0152, 46.4143]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift
- pass: reachable from the base: 122 of 122 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs belalp
