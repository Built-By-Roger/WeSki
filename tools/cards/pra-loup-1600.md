# Pra-Loup 1600 (pra-loup-1600)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**265 runs (130 named, 103.7 km), 21 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 260 of 272 run pieces  
  not reachable: ['Seregnier', 'Seregnier - Chemin', 'Seregnier Hors Piste', 'Sources du Verdon', 'Sources du Verdon Grand Hors Piste', 'Sources du Verdon Hors Piste', 'Vallon de Seregnier Hors Piste']
- **LOOK**: 1 runs climb more than 12 m  
  Grande Rouge Hors Piste 17 m
- info: 16 joins made automatically (look at the longest ones on the map)  
  Sources du Verdon Hors Piste top walk 46 m; Vallon de Seregnier Hors Piste top ski 100 m; Chemin des Agneliers top ski 93 m; Chemin des Agneliers bottom walk 74 m; None top ski 41 m; Chemin des Agneliers bottom ski 240 m; Seregnier top ski 51 m; Vallon de Seregnier Hors Piste top walk 225 m; Vallon de Seregnier Hors Piste top ski 58 m; None top ski 53 m; TSD6 Bergeries Hors Piste top ski 54 m; Bois Hors Piste bottom ski 72 m; Retour Clos Sorel Hors Piste bottom ski 188 m; Grande Rouge - Freeride walk 117 m; Lac Hors Piste ski 92 m; unnamed#18 ski 228 m
- info: 7 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1424223409, 340 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1417939782, 127 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1422921169, 86 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1422921168, 80 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1417613060, 76 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1424223410, 70 m): OpenStreetMap: backcountry, no name (n
- info: audit: dead end: 1, flat black: 3, run climbs: 2, run missing: 1
- info: the resort's outline relation/19325185 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.5593, 44.3288, 6.6175, 44.3729] to [6.5378, 44.2939, 6.6237, 44.3774]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): TSF3 Agneliers
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs pra-loup-1600
