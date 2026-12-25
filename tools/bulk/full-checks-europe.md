# Full hand checks, Europe (#837)

The 30 biggest and most visited live mountains in Europe that had no full check. Full means the same as in `full-checks-b.md`: every
run's rating, part by part where the map changes colour; existence; joins; missing and doubled runs; lifts; what the app shows; each
against the resort's own current map and own list. OpenStreetMap was not opened (paused). Corrections were made on a copy of the live
map of the day. Nothing here was tried on a real phone.

## Results

| # | Mountain | Checked against | Wrong before | Corrected | Still open |
| --- | --- | --- | --- | --- | --- |
| 1 | Vars / Risoul (`foret-blanche-vars-risoul`) | 2026-27 map (made 2026-10-20), both resorts' bulletins of 2026-12-25, the 2026-27 lift table for people on foot | green Chemin des Ecureuils shown black under another run's name; nine lifts shown riding down that do not take people down; Homme de Pierre was missing that | Ecureuils green (second AI reader agrees, steepest 14°); rides down as in the table | Mélèzes, Chemin des Cassettes, the branch of Clos Chardon to Saluces and the end of Olympique stay at the harder colour. Not drawn: Sagnettes, Bouquetins, Bérardie/Blanchons, R18, Hysope. No patrol number printed |
| 2 | Nassfeld (`nassfeld-mokrine`) | piste and lift list of 2026-12-25, ski panorama 2025-26, safety and price pages | shown as Udine, Italy, with Italian emergency numbers | Carinthia, Austria, with 140, 144 and 112 | row 488: Kuhalm-Abfahrt 52. Gartnerkofelbahn rides down on ours without a resort page that says so: left |
| 3 | Pal Arinsal (`pal-arinsal`) | 2026-27 map and status page of 2026-12-25 | Coll de la Botella red all the way; Port Vell's lower piece green | its outer branch blue (second AI reader agrees, steepest 23°), the short inner one red; Setúria and Cubil named; Port Vell blue | row 1021. The free phone numbers on the map are not called rescue numbers |
| 4 | Damüls-Mellau (`damuls-mellau`) | **not a full check**: the resort's status pages only frame Intermaps and its site has no map file | nothing found on the pages we may open | nothing; no copy made | colours could not be read again; guess marks 49289156, 1575153022, 488859970 |
| 5 | Courmayeur (`courmayeur`) | 2026-27 map, technical sheet, price page, regulations, 2026-12-25 | Youla and Arp cable cars ran up only; nine names | both ride down (return ticket for people on foot); names as on the map | no rescue number printed; the top height 3410 comes from the hidden Toula route, the highest piste starts at 2755 |
| 6 | Ruka (`rukatunturi-ruka`) | slope list of 2026-12-25, 2024-25 map (the one the resort links), safety page, sightseeing page | no patrol number; gondola and Village Express ran up only; lower part of slope 2 red from the list alone, black on the map | 040 481 8900; both ride down; the lower part of slope 2 black, as a guess, because list and map disagree | row 1022: the gondola's middle station |
| 7 | La Rosière (`la-rosiere`) | 2026-27 map and openings page of 2026-12-25 | Liaison red as a guess; four pieces of route that the resort does not show; no patrol number | Liaison blue (map, list and a second AI reader; steepest 26°); the four pieces left out; 04 79 40 12 02 from the safety page | Cabri (green) not placed |
| 8 | Ski Civetta (`civetta`) | piste and lift list of 2026-12-25; the 2026-27 map as read on 2026-12-22 (its file is on a host whose robots.txt cannot be read, so it was not opened again) | lower part of 2000 blue, although the list says red | lower part of 2000 red, as a guess | the joining run Lendina to Casot di Pecol (red, 282 m) could not be placed |

## The corrected copies

In R2 under `preview/saved/<id>-eu/`. Each passes tests/resorts, tests/connections and tests/run-ends. "Trips" are the same with today's
directions and with v.1.3.0 unless two numbers are given.

| Mountain | Live map it was made from | Copy | Trips | Lost | More ground above the skier's level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- | --- |
| `foret-blanche-vars-risoul` | 21193510fe68 | 8bebca75bd33 | 11400 | 0 | 0 | 0 |
| `nassfeld-mokrine` | d980cf5d8652 | 80ddb10b3ac8 | 6160 | 0 | 0 | 0 |
| `pal-arinsal` | 412f9896ff79 | 632331090165 | 7080 | 0 | 0 (520 have less) | 0 |
| `courmayeur` | 1a1ce41e0dd7 | 99ef0882bd78 | 4512 | 0 | 0 (93 have less) | 1 |
| `rukatunturi-ruka` | 8d9358259e79 | 804ce824bf6a | 4512 | 0 | 0 | 0 |
| `la-rosiere` | 9a50aa04584b | 2fd3419d5bf6 | 6612 | 0 | 0 | 104, expert only: they used the freeride routes that are now left out |
| `civetta` | 4f6442e88bb5 | 8747d3d7cf90 | 6160 | 0 | 869: the same ground as before, now called red (at most 153 m one level, 113 m two levels) | 0 |

## Found along the way

- Nine border mountains had the wrong country, and so the wrong emergency numbers: Hochficht, Hochlitten, Ifen, Kaunertaler Gletscher,
  Nassfeld, Riksgränsen, Soszów, Zadní Telnice and Zinkenlifte. Corrected in `src/emergency.json`, the configs and the mountain list; it
  reaches skiers with the next release. The map files still carry the old region text (Nassfeld's copy has the new one). At Steinplatte
  only the region text was wrong.
- `one_way_lifts` in a resort config is new: it takes away a ride down that OpenStreetMap gives and the resort does not (`docs/MAP_CONFIG.md`).
