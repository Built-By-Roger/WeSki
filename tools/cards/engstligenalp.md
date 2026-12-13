# Engstligenalp (engstligenalp)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**16 runs (11 named, 11.1 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/14360201 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.5612, 46.4275, 7.5844, 46.4619] to [7.5537, 46.4193, 7.5923, 46.4664]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Bockmatti, Globi Luftseilbahn, Kleinskilift, Ponylift, Unter dem Birg-Engstligenalp
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 16 of 16 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs engstligenalp
