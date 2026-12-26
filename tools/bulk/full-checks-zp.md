# Full hand checks, forty-second part: Europe, twenty-first group (#837)

Twelve more mountains of the second list in `europe-to-check.md`, and the last piece of Coquelet at Les Monts d'Olmes. Names, levels, lifts and hidden runs were compared with the resort's own map and list.
At Vall de Núria, Zuoz, Le Revard, Isaberg, Niederalpl, Fjätervålen and Les Monts d'Olmes a second reader read the map without seeing our names or levels; the others had one reader. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Vall de Núria (`estacio-de-muntanya-vall-de-nuria`) | the upper half of a run had no name | five blue pieces are 5 Les Creus; every level is the same | - |
| Zuoz (`zuoz`) | five runs had names the resort does not use | Blova, Spih Sura, Rinch da las Strias, Acla Naira and Indiauns; no level changes; the rescue number | row 1400 |
| Platak (`platak`) | nothing | every level is the same | row 1401 |
| Le Revard (`le-revard`) | a blue run was red as a guess, without a name | 727050388 is the blue L'Épervier; the rescue number | - |
| Sorochany (`sorochany`) | nothing | every level is the same or harder | - |
| Isaberg (`isaberg-hestra`) | three runs and a lift had other names | Jättebacken, Pelikanen, Bergs backe and the lift Jätteliften; every level is the same or harder | row 1402 |
| Niederalpl (`niederalpl`) | a run had the name of a lift | 90674468 is Rennstrecke; every level is the same or harder | row 1403 |
| Schwarzsee (`schwarzsee`) | nothing | every level is the same or harder | row 1404 |
| Fjätervålen (`fjatervalen`) | two names at the small lift were swapped | Pingvinen and Hackspetten are the right way round; both are green, no level changes | row 1405 |
| Macugnaga Belvedere (`macugnaga-belvedere`) | nothing | every level is the same or harder | - |
| Orava Snow (`orava-snow`) | nothing | every level is the same or harder | - |
| Queyras - Arvieux (`queyras-arvieux`) | nothing | every level is the same | row 1406 |

**Easier, so merge before the map is pushed:** L'Épervier at Le Revard (727050388), red to blue. It was red as a guess and had no name. The resort's map prints the name on the line, in blue; it leaves Le Lièvre and runs between it and the Tesson lift, the only line there. Both readers say the same. Steepest 30 m: 17 degrees.

**Drawn by hand, so merge before the map is pushed:** the last 235 m of Coquelet at Les Monts d'Olmes, black, down to the foot of the Cadène lift. It drops 48 m, climbs 0 m, and its steepest 30 m are 18 degrees. The resort's map draws the black run down to that lift, and the second reader sees it reach the lift's bottom station.
The 190 m above it (hidden until now because they stopped in nowhere) are shown again. `tools/add_piece.py` refuses black; this one place is an exception agreed with the controller, and the tool is unchanged.

Nothing is harder, nothing is hidden.

Could only be done in part: Spitzingsee and Niederau (list read, map closed to us) and Verena 2000 (words only). Not possible: Glungezer (its robots.txt refuses us) and Grövelfjäll (its site cannot be reached).

## Rescue numbers

Read on 2026-12-26 (UTC):

- Zuoz, 20:13, front page of www.zuozski.ch: "SOS am Berg: +41 81 854 15 53".
- Le Revard, 20:15, Plan-des-pistes-Alpin-Le-Revard.pdf (December 2024) on www.chamberymontagnes.com: "SECOURS 04 79 70 29 98 de 9h à 17h ou 112".

No number found for the others.

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-26. `check_lost_runs` on every copy: 0 lost, 0 with no way off. The other six mountains needed no copy.

| Mountain | Copy | Trips lost | Trips (today / v1.3.0) | Less ground above the level | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- | --- |
| Le Revard | `preview/saved/le-revard-chk/` | 0 | 180 / 180 | none | none | none |
| Zuoz | `preview/saved/zuoz-chk/` | 0 | 364 / 364 | none | none | none |
| Isaberg | `preview/saved/isaberg-hestra-chk/` | 0 | 364 / 364 | none | none | none |
| Niederalpl | `preview/saved/niederalpl-chk/` | 0 | 180 / 180 | none | none | none |
| Vall de Núria | `preview/saved/estacio-de-muntanya-vall-de-nuria-chk/` | 0 | 364 / 364 | none | none | none |
| Fjätervålen | `preview/saved/fjatervalen-chk/` | 0 | 112 / 112 | none | none | none |
| Les Monts d'Olmes | `preview/saved/les-monts-d-olmes-chk/` | 0 | 1104 / 1104 | none | none | none |
