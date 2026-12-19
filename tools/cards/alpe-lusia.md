# Ski Area Alpe Lusia (alpe-lusia)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**47 runs (25 named, 27.4 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 6 joins made automatically (look at the longest ones on the map)  
  Discesa sci principianti top ski 51 m; Fiamme Oro I bottom ski 46 m; None top ski 46 m; raccordo Cune bottom ski 49 m; None top ski 40 m; None bottom ski 53 m
- info: audit: run missing: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [11.6769, 46.3086, 11.7267, 46.3718] to [11.6509, 46.3059, 11.7321, 46.3827]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 47 of 47 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs alpe-lusia
