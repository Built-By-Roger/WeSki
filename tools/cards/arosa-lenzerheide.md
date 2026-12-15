# Arosa Lenzerheide (arosa-lenzerheide)

Built 2026-12-15 by tools/pipeline.py. Terrain: reused from the work folder.

**367 runs (146 named, 173.8 km), 48 lifts. 3 things to look at.**

- **LOOK**: 20 runs on the resort's list are not on the map  
  25b, Carigolaweg, Carmenna Berg, Chumscheals blau, Die Schwarze, Gondelbahn Kulm Berg-Vetter, Heimfahrtspiste Robinson, Heimfahrtspiste Tschuggen, Herrenbächli-Hundschopf, LAW Mittelstation - Tomeli Tal, Leichte Maran, Originale 60a, Originale 60b, Pedra Grossa, Schluocht, Strada, Tomelitäli, Traxloch-Hintere Hütte-Ried Tal, Verbindung Crestas, Weisshornmulde (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 6 shown runs rated by guess  
  (no name)
- info: 9 joins made automatically (look at the longest ones on the map)  
  None bottom ski 45 m; None top ski 45 m; Verbindung Lenzerheide - Crestas top walk 214 m; None bottom ski 61 m; Bossi Hang bottom walk 106 m; None top ski 47 m; Kulmwiese bottom walk 180 m; Weisshorngipfel-Sattelhütte-LAW Mitte walk 15 m; Skischul-Piste ski 280 m
- info: 8 run pieces hidden (not on the resort's list and not a link)  
  (no name) (574178906, 466 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (471235661, 325 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (471235644, 61 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (574178905, 60 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1486915745, 58 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1074284439, 39 m): unnamed piece, not on th
- info: 4 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, no rating: 9, run climbs: 5, run missing: 2, steep green: 2, stub: 6
- info: change from the previous build: runs 368 -> 367
- info: the resort's outline relation/7119568 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  124 on the list, 173 matched, 0 corrected from OpenStreetMap
- pass: reachable from the base: 375 of 375 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
