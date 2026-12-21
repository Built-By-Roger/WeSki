# GrandValira (grandvalira)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**245 runs (137 named, 158.7 km), 74 lifts. 4 things to look at.**

- **LOOK**: 35 runs on the resort's list are not on the map  
  Aigües Tortes, Bassots, Camí dels Pessons, Colibrí, Diagonal enllaç, Escola, Escola I, Escola Soldeu, Eslàlom, Espiolets, Estany, Falcó, Forn I, Forn II, Gençana, Grió, Jardí Espiolets, Jardí Forn, Jardí Riba, Jardí de neu, Jardí de neu II, Jordi Anglès, Josep Torrallardona, Moretó, Mufló, Obac de la Solana, Pi de Migdia, Pla de les Pedres, Port, Riba I, Riba II, Riu de les Solanelles, Teixó, Trencalós, Tritó (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: lifts on the resort's list: 59 of 61 on the map  
  MISSING: TLC Estany, Tapís Guarderia Espiolets. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained)
- **LOOK**: 5 runs have a moved line against the live map; 5 must go back  
  #1465930030: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Cortalets; #152802163: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Gall de Bosc, run:Trencalos; #760899750: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.38 -> 0.24: the new line follows the slope worse (the two signals disagree); joins changed: run:Gall de Bosc; #762609595: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; #759011154: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 new lifts to review (no listed run at the top, or no listed terrain at the bottom)  
  TK El Peretol (261577226, surface, 160 m): no run on the resort's list starts at its top
- info: 3 joins made automatically (look at the longest ones on the map)  
  Acces PDP top ski 73 m; None top ski 119 m; unnamed#140 ski 10 m
- info: 4 run pieces hidden (not on the resort's list and not a link)  
  (no name) (758768530, 70 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (759551029, 58 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (759543541, 57 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (760899750, 55 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 12 lifts flagged for review were already on the previous build (checked then)
- info: audit: lift missing: 2, no rating: 1, run climbs: 2, run missing: 1
- info: change from the previous build: runs 251 -> 245, lifts 73 -> 74, km 159.7 -> 158.7
- info: the resort's outline relation/3445954 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  131 on the list, 127 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 249 of 249 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
