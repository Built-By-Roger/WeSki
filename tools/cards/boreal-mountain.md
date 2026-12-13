# Boreal Mountain (boreal-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS CA_SierraNevada_B22 (gaps filled from CA NoCAL Wildfires B1 2018, 10 m national elevation model (1/3 arc-second)).

**26 runs (26 named, 11.3 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 8 joins made automatically (look at the longest ones on the map)  
  Juniper bottom ski 46 m; Mariposa bottom ski 54 m; Ponderosa bottom ski 40 m; Halfpipe bottom ski 65 m; Race Course bottom ski 63 m; Yours top ski 56 m; Mariposa ski 146 m; Cedar Ridge (top) ski 114 m
- info: audit: run missing: 2
- info: the resort's outline relation/3184061 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Flying Dutchman
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 26 of 26 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs boreal-mountain
