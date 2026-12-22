# Shared stretches to check at the next full rebuild

Two runs sometimes share a stretch, and the map keeps both names. Until 2026-12-22 the map builder rated such a stretch
by the name that is on the resort's list, even when the first name is not on it and OpenStreetMap has the stretch harder.
At Les Deux Alpes that turned the black off-piste line Chalmette blue in a rebuild. `rate_shared` in
`tools/official_ratings.py` now keeps the harder rating.

These are the 17 stretches on the live maps of 2026-12-22 that the old rule rated. None looks clearly wrong from its
slope and its neighbours, but OpenStreetMap's own rating was not looked up (downloads were paused). At the next full
rebuild of each map, look at the way: if it now shows harder, that is the new rule at work and it stays. Delete the row
when it is done, and this file with the last row.

| Map | Way | First name (not on the list) | Shown now | Second name: resort rating | Other pieces of the first name | Length, slope |
| --- | --- | --- | --- | --- | --- | --- |
| alpe-d-huez-grand-domaine | 1219500861 | Retour TC Alpette | red piste | L'Olmet: red | - | 90 m, 5° |
| alta-badia | 1499453988 | Collegamento Boè - Vallon | red piste | Boe - Campolongo: red | blue piste | 57 m, 3° |
| alta-snowbird | 564199004 | High Traverse | black diamond | High Race Course: black diamond | - | 280 m, 8° |
| alta-snowbird | 564199004 | High Traverse | black diamond | High Sunspot: black diamond | - | 207 m, 6° |
| angel-fire | 1317300481 | Ridge Road (Abandonded) | green circle (hidden on the map) | Ridge Run: green circle | - | 7 m, -8° |
| aramon-cerler | 986702925 | Bosque Encantado | blue piste | Camino Les Pllanes: blue | - | 235 m, 6° |
| bormio | 1133560990 | Stella Alpina 3 | black piste | Muro Stella Alpina: black | - | 515 m, 22° |
| burke | 1364289655 | Lew's Leap | blue square | Deer Run: blue square | - | 11 m, 5° |
| foret-blanche-vars-risoul | 662864070 | Liaison Vars | blue piste | Saluces: blue | blue piste | 111 m, 1° |
| la-plagne | 822323459 | Cornegidouille | blue piste | Edmond Blanchoz: blue | - | 19 m, 12° |
| la-thuile | 23856480 | San Bernardo | red piste | Liaison: blue | black piste, red piste | 260 m, 6° |
| le-grand-bornand | 199915317 | Défi Môm | blue piste | Les ancelles: blue | green circle | 1250 m, 7° |
| ramundberget | 204838119 | Helags | red piste | Pucklarna: red | blue piste | 46 m, 17° |
| serre-chevalier | 1100587546 | Stde | red piste | Stade: red | - | 286 m, 15° |
| vail | 1595791343 | Grand Junction Catwalk | green circle | Mill Creek Road: green circle | - | 278 m, 2° |
| zermatt | 49884627 | Bardoney | red piste | Ventina-Cieloalto: red | red piste | 27 m, 8° |
| zermatt | 440764607 | Bontadini | red piste | Plateau Rosa - Bontadini: red | red piste | 62 m, 14° |

One more to look at, for another reason: at **kranjska-gora** the run 45821357 (red 8) starts at the middle station of
Vitranc 2, where the resort's map has the black link to slopes 10 and 11 leave as well. At the next rebuild see whether
its first metres belong to the black link; if so, that piece is black.
