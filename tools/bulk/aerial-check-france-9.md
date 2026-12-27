# Aerial photo check, France group 9 (the last 13): La Poya, Le Chazelet, Le Granier, Le Revard, Les Entremonts, Lus-la-Jarjatte, Mijoux - La Faucille, Mont-Saxonnex, Mont Serein, Queyras - Arvieux, Saint-Hilaire-du-Touvet, Sainte-Anne la Condamine, Serre-Eyraud (2026-12-27, #837)

Only the photo step (`tools/align_trails.py`, step 9 of `hand-check-method.md`) on the live maps of 2026-12-27. **Nothing was moved: no copy was made.** Photos: IGN (data.geopf.fr), read one tile at a time, no refusal and no error.

How: as in `aerial-check-france-1.md`. Every run in forest that the program found beside the open strip, and every run in forest without a clear strip, was looked at on overview photos of the whole mountain. The doubtful ones were looked at again close up, with the line and without it.

**Corrected 2026-12-27, not looked at one by one:** of 231 runs shown, 149 were looked at. The others: 29 the program found on their strip, 1 it found beside a strip but on open ground (looked at later the same day, nothing moved, see `aerial-check-france-10.md`), 13 on open ground without a clear strip, 39 shorter than 50 m. An earlier version of this file said that every run beside its strip was looked at; that was wrong.

| Mountain | Live build | Runs shown | Compared by the program | Looked at by eye | Moved | Lifts looked at | Photo taken |
| --- | --- | --- | --- | --- | --- | --- | --- |
| La Poya (`la-poya-chamonix`) | 2752ae62af1d | 8 | 5 | 7 | 0 | 4 | 2025-06-25 |
| Le Chazelet (`le-chazelet`) | 0172b9896580 | 31 | 13 | 20 | 0 | 7 | 2025-07-10 |
| Le Granier (`le-granier`) | 58fec2e9a424 | 8 | 4 | 2 | 0 | 4 | 2024-08-11 |
| Le Revard (`le-revard`) | f80c92a0d10a | 17 | 12 | 11 | 0 | 5 | 2024-08-11 |
| Les Entremonts (`les-entremonts`) | b322a34ba202 | 12 | 8 | 4 | 0 | 3 | 2024-08-11 |
| Lus-la-Jarjatte (`lus-la-jarjatte`) | 386a3e00d87e | 10 | 5 | 3 | 0 | 4 | 2026-06-15 |
| Mijoux - La Faucille (`mijoux-la-faucille`) | 0ef9ed45e02b | 28 | 16 | 17 | 0 | 6 | 2024-08-06 |
| Mont-Saxonnex (`mont-saxonnex`) | 0ca2f59fa59f | 20 | 14 | 15 | 0 | 6 | 2025-06-28 |
| Mont Serein (`mont-serein`) | a3022b4d4852 | 28 | 23 | 24 | 0 | 8 | 2024-06-13 |
| Queyras - Arvieux (`queyras-arvieux`) | 6e6922c6d308 | 26 | 14 | 16 | 0 | 6 | 2025-07-09 |
| Saint-Hilaire-du-Touvet (`saint-hilaire-du-touvet`) | 4e1e9aa602bd | 13 | 10 | 4 | 0 | 5 | 2024-08-10 |
| Sainte-Anne la Condamine (`sainte-anne-la-condamine`) | 6a6292878415 | 19 | 15 | 17 | 0 | 5 | 2024-07-04 |
| Serre-Eyraud (`serre-eyraud`) | f0adc4333fd4 | 11 | 10 | 9 | 0 | 3 | 2025-06-11 |

"Photo taken" is IGN's own flight date at one run of each mountain (see the last part). Two of the four lifts looked at in Lus-la-Jarjatte, Aiguilles and Champ Tondu 2, are hidden on our map.

No offset of a whole map was set. The best ones are small gains (at most 0.14, at Saint-Hilaire); the roads, tracks and lift stations lie on the photo.

## What the program measured, and what the photo shows

- **Le Revard, L'Ours** (549212997, program: 49 m beside): the line lies on its own narrow cut; the program had found the wide run next to it.
- **Serre-Eyraud, Tranquilité** (302657656, 28 m): on its forest track. **La Recula** (487744150, 15 m): inside its cut, near the western edge.
- **Mont-Saxonnex, Chemin des Vuargnes** (677435189, 38 m): along the edge of the forest below the road; the program had found the meadow.
- **Mont Serein, Piste en "V"** (262374897, 30 m) and **La Lisière** (262398689, 35 m): the first lies on its forest road, the second on open grass; the program had found neighbouring runs.
- **Sainte-Anne, La Solitude** (23 m): open ground, stays.

## Left uncertain

- **Le Revard:** the lower half of Le Lièvre (205733566) goes through trees where only a faint gap shows.
- **Mijoux - La Faucille:** large parts of the Liaison Mijoux (407921166, 1103589628) and the top of Les Mélèzes lie in deep shadow. The bends that can be seen fit; the lower half of 1103589628 cannot be confirmed.
- **Serre-Eyraud:** La Tetras (487744147) and the lower part of La Croix du Lauzet (487744149) each cross a short piece of forest to the lift without a visible cut.
- **Lus-la-Jarjatte:** the middle of the link 213210786 goes through trees without a visible cut.
- **Mont-Saxonnex:** the upper Chemin des Vuargnes (677435185) shows only in places. South-west of our runs, near the Éterlou lift, lie wide strips that look like runs and have no line on our map. The resort's plan 2025/26 was compared in full on 2026-12-26, so nothing is added.
- **Le Chazelet, La Poya, Sainte-Anne:** most runs cross open ground without a trace.

A missing cut hides nothing here: every run and lift above stays on the map.

## Photo squares that were not loaded

Every shown run (every 10 m) and every lift end was tested. One square was missing, at both ends of the Magic carpet in Arvieux (477331019); it was loaded and looked at. After that none was missing, empty, black or white.

## Could a run without a cut be newer than the photo?

IGN gives the flight date for every place (data.geopf.fr, layer `ORTHOIMAGERY.ORTHOPHOTOS.GRAPHE-MOSAIQUAGE`, read 2026-12-27 08:58 UTC). A line's OpenStreetMap number tells when it was first drawn, by the dated numbers next to it. For the runs doubted or changed most in groups 1 to 8:

| Run | Photo taken | Line first drawn | Newer than the photo? |
| --- | --- | --- | --- |
| Le Lioran, the lone piece of Piquet (667944782), taken off the map | 2025-08-05 | February 2019 | no |
| Métabief, Fraisier (400871230), stays | 2023-09-06 | February 2016 | no |
| Roc d'Enfer, the blue link (177028016), stays | 2025-06-25 | August 2012 | no |
| Sainte-Foy, the red link (1512277694), moved to the cut | 2024-08-30 | May 2026 | the line is; the cut is not |

At Sainte-Foy the cut we moved the line to was already there in 2024, and the resort's 2026-27 map draws one short red link in that place. Its pages on skiing and on the piste map (www.saintefoy-tarentaise.com, read 2026-12-27) announce no new run. So the moved line stays.

## Time

Photos were read on 2026-12-27 between 08:49 and 08:54 UTC. All overviews, close-ups and lift ends were looked at by 08:57 UTC.
