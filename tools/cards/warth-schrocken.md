# Warth-Schröcken (warth-schrocken)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**79 runs (34 named, 46.5 km), 14 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 76 of 79 run pieces  
  not reachable: ['Fürmesle', 'Juppenspitze', 'Skiroute - Älpele (Dorfabfahrt Schröcken)']
- **LOOK**: 4 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  Ski-Schaukel-Falken (Spielboden - Falkenkopf) (base): no way back; Ski-Schaukel-Falken (Spielboden - Falkenkopf) (top): no way back; Ski-Schaukel-Falken (Körbersee - Falkenkopf) (base): not reachable: no way back; Ski-Schaukel-Falken (Körbersee - Falkenkopf) (top): no way back (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- **LOOK**: 3 runs climb more than 12 m  
  Juppenspitze 38 m; Fürmesle 21 m; Auenfelder Horn 168 m
- info: 12 joins made automatically (look at the longest ones on the map)  
  Juppenspitze top walk 166 m; Fürmesle top ski 144 m; Ochsakopf bottom ski 41 m; Schöniplätz bottom walk 133 m; Ochsakopf bottom walk 162 m; Salober bottom ski 39 m; Skiroute - Wolfegg bottom ski 174 m; Wannenkopf bottom walk 114 m; Abfahrt Warth top ski 73 m; Wannenkopf ski 188 m; Ochsakopf ski 133 m; Salober ski 67 m
- info: audit: run climbs: 3, run missing: 7
- info: the resort's outline relation/3509387 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.1054, 47.224, 10.1804, 47.2702] to [10.0832, 47.2195, 10.187, 47.2747]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Kuchlbahn, Körbliftle, Salober-Jet, Ski-Schaukel-Falken
- pass: 0 shown runs rated by guess
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs warth-schrocken
