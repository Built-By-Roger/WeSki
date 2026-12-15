# Aletsch Arena (aletsch-arena)

Built 2026-12-15 by tools/pipeline.py. Terrain: reused from the work folder.

**219 runs (74 named, 92.9 km), 40 lifts. 3 things to look at.**

- **LOOK**: 40 runs on the resort's list are not on the map  
  Aletsch 1, Aletschhang, Bettmeralp-Blausee, Bettmerhorn, Blauseehang, Bletter, Blätz-Fieschertal, Brunni, Fiescheralptraverse, Flesch, Fährich, Galvera, Giltsteina, Ins Mittel, Kanzel, Laxeralp, Lischa, Lischa 46a blau, Läger, Nagulschbalmu, Panorama, Salzgäb-Laxeralp, Salzgäb-Schönbiel, Scheene Bodu - Blausee Talstation, Schlüchpiste, Schweibe, Schönebodu, Schönebodu via SKL Golmenegg, Skitunnel Abfahrtsrouten, Sparrhorn, Trainer, Trainerlifte Alpenrose, Variante Tunnel Piste, Verbindung Brunnegga, Verbindung Konkordia, Verbindung Laxeralp 1, Verbindung Laxeralp 2, Verbindung Laxeralp-Trainer (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 2 runs climb more than 12 m  
  48a 22 m; Die Abfahrt 36 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Blausee Trail ski 11 m; Bettmersee ski 39 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  (no name) (514044179, 4855 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1448176901, 413 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1448176900, 119 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (102219833, 64 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1361099006, 53 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 16 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 6, run climbs: 5, stub: 3
- info: change from the previous build: runs 220 -> 219
- pass: ratings checked against the resort's own list  
  74 on the list, 49 matched, 0 corrected from OpenStreetMap
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 224 of 224 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
