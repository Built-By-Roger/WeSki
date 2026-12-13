# Praz de Lys Sommand (praz-de-lys-sommand)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**84 runs (54 named, 47.7 km), 23 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 7 joins made automatically (look at the longest ones on the map)  
  Accès Praz L'Evèque top ski 204 m; retour station bottom ski 42 m; Planey (Stade de slalom) top walk 82 m; Beuloz top ski 41 m; Planey (Stade de slalom) walk 126 m; Les Terrasse ski 14 m; Piou Piou (bottom) ski 125 m
- info: audit: no rating: 2
- info: the resort's outline relation/5757942 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.5341, 46.1265, 6.601, 46.166] to [6.5276, 46.122, 6.6142, 46.1731]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Piou Piou
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 84 of 84 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs praz-de-lys-sommand
