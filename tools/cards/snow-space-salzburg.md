# Snow Space Salzburg (snow-space-salzburg)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**217 runs (76 named, 89.7 km), 49 lifts. 4 things to look at.**

- **LOOK**: 138 runs on the resort's list are not on the map  
  1 FIS-Hochbifang, 1 Höchalmrinne, 1 Rossbrand, 1 Skiroute Flachauwinkl, 1 Verbindung - Neuberg, 10 Tauernkar, 10 Tauernkar Familienabfahrt, 10 Tauernkar Zwölferhang, 10 Verbindung Panorama Link – Achterjet, 11 Tauernkarlift Abfahrt, 12 Kogelalm, 13 Skiroute Weberlandl, 13a Wagrainis Übungshang, 14 Skiweg Topliner, 14 Steilhang Mulde, 15 Piste 8er-Highliner I, 15 Schiweg 8er-Highliner I, 16c Skiroute Standard, 2 Abfahrt Skiweg (Starjet 2 Bergstation bis Spacejet 2 Talstation), 2 Grossberg, 2 Nössler, 2 Rosskopfabfahrt, 2 Rosskopfabfahrt Mitte, 2 Skiroute Rosskopf, 21 Kühberg Talabfahrt, 21 Skir (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 2 ratings changed against the live map  
  Familienabfahrt: rating 0 -> 3 with no source and date in the official json "changes"; Übungshang Hahnbaum: rating 1 -> 0 with no source and date in the official json "changes"
- **LOOK**: reachable from the base: 203 of 224 run pieces  
  not reachable: ['Familienabfahrt', 'Großunterbergabfahrt', 'Hahnbaum', 'unnamed#221', 'unnamed#72', 'unnamed#74', 'unnamed#75', 'unnamed#81', 'Übungshang Hahnbaum']
- info: 15 joins made automatically (look at the longest ones on the map)  
  None top ski 182 m; Hirschkogel - blaue Abfahrt bottom ski 46 m; None top ski 77 m; Skiweg Buchau bottom walk 234 m; Skiweg Buchau top ski 73 m; None bottom ski 50 m; Familienabfahrt top ski 117 m; Familienabfahrt bottom ski 131 m; starjet 2 bottom ski 62 m; 11 "Rote 8er" Talabfahrt ski 49 m; unnamed#8 ski 232 m; Familienabfahrt ski 399 m; Familienabfahrt ski 28 m; unnamed#75 ski 299 m; Rodelbahn Jet (bottom) ski 118 m
- info: 7 run pieces hidden (not on the resort's list and not a link)  
  (no name) (547259395, 79 m): unnamed piece, not on the resort's list, not joined to it; (no name) (547408692, 73 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (120952393, 51 m): unnamed piece, not on the resort's list, not joined to it; (no name) (144329713, 32 m): unnamed piece, not on the resort's list, not joined to it; (no name) (120952387, 18 m): unnamed piece, not on the resort's list, not joined to it; (no name) (120952382, 15 m): unnamed piece, not on the resort's
- info: 11 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, run missing: 3, stub: 7
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  223 on the list, 78 matched, 2 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
