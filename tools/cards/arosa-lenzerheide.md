# Arosa Lenzerheide (arosa-lenzerheide)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**376 runs (146 named, 174.3 km), 48 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 6 shown runs rated by guess  
  (no name)
- info: 9 joins made automatically (look at the longest ones on the map)  
  None bottom ski 45 m; Verbindung Lenzerheide - Crestas top walk 214 m; None bottom ski 61 m; Bossi Hang bottom walk 106 m; None top ski 45 m; None top ski 47 m; Kulmwiese bottom walk 180 m; Weisshorngipfel-Sattelhütte-LAW Mitte walk 15 m; Skischul-Piste ski 280 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (574178906, 466 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (471235661, 325 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, no rating: 10, run climbs: 5, run missing: 2, steep green: 2, stub: 5
- info: the resort's outline relation/7119568 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.4983, 46.7173, 9.6825, 46.7967] to [9.4896, 46.7068, 9.6958, 46.8084]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Fastatsch
- pass: reachable from the base: 378 of 378 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs arosa-lenzerheide
