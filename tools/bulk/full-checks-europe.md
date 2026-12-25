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
| 6 | Ruka (`rukatunturi-ruka`) | slope list of 2026-12-25, 2024-25 map (the one the resort links), safety page, sightseeing page | no patrol number; gondola and Village Express ran up only; lower part of slope 2 red from the list alone, black on the map | 040 481 8900; both ride down; the lower part of slope 2 black: list and map disagree, the harder one counts | row 1022: the gondola's middle station |
| 7 | La Rosière (`la-rosiere`) | 2026-27 map and openings page of 2026-12-25 | Liaison red as a guess; four pieces of route that the resort does not show; no patrol number | Liaison blue (map, list and a second AI reader; steepest 26°); the four pieces left out; 04 79 40 12 02 from the safety page | Cabri (green) not placed |
| 8 | Ski Civetta (`civetta`) | piste and lift list of 2026-12-25; the 2026-27 map as read on 2026-12-22 (its file is on a host whose robots.txt cannot be read, so it was not opened again) | lower part of 2000 blue, although the list says red | lower part of 2000 red | the joining run Lendina to Casot di Pecol (red, 282 m) could not be placed |
| 9 | Folgaria (`folgaria-sciistica-folgaria`) | piste list of 2026-12-25 (65 pistes) and the resort's 2026 map | lower part of 9 Panoramica without a name and blue; the names Larici and Fiorentini swapped | Panoramica red all the way (the list says red, the map draws blue: the harder one); both names right | 1c Mora-Ortesino is green on the map, blue on the list: blue kept. No patrol number found |
| 10 | Tandådalen (`tandadalen`) | SkiStar's 2026-27 map | nothing | nothing; no copy made | no patrol number found on the map page |
| 11 | Aramón Cerler (`aramon-cerler`) | snow report of 2026-12-25 (75 pistes, 19 lifts), the resort's map, its fact sheet, price and help pages | nothing on the runs or lifts | nothing; no copy made | the link above Abedules (1512201170) stays red: the resort's map does not draw it. 1581608279 (212 m by Nou Fonts, red, no name) not identified. The base shows 1128 m, the foot of the Benasque gondola that is hidden until it opens (2027-01-18); the resort says 1500 m. No patrol number found |
| 12 | La Molina (`la-molina`) | 2026-27 map (PDF made 2026-11-02), live bulletin of 2026-12-25 | Comabella red all the way; the end of Volta Muntanya Sagrada blue; six pieces and a chair without their names; no patrol number | Comabella below the top of the El Llac chair blue and the end of Volta Muntanya Sagrada green, as the map draws them (second AI reader agrees; steepest 18° and 11°); names; +34 972 14 50 87 from the map | row 1023: Isards, La Connexió, El Llac, Slàlom and the top of Olímpica are not drawn. No page found that says people ride the gondola down |
| 13 | Engelberg-Titlis (`engelberg-titlis`) | piste and lift list of 2026-12-25 with its colour icons, winter price page and opening times; the 2026-27 map as read on 2026-12-22 (not on a page we may open) | Titlis Rotair, Titlis Connect, Älplerseil and Engstlensee - Jochpass ran up only; one name cut short | all four ride down (returns are sold, last ride down given for the winter); two names; every level agrees | no patrol number found; the winter dates on the opening-times page are of earlier winters |

## The corrected copies

In R2 under `preview/saved/<id>-eu/`. Each passes tests/resorts, tests/connections and tests/run-ends. "Trips" are the same with today's
directions and with v.1.3.0 unless two numbers are given.

| Mountain | Live map it was made from | Copy | Trips | Lost | More ground above the skier's level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- | --- |
| `foret-blanche-vars-risoul` | 21193510fe68 | 8bebca75bd33 (live since 2026-12-25) | 11400 | 0 | 0 | 0 |
| `nassfeld-mokrine` | d980cf5d8652 | 80ddb10b3ac8 (live since 2026-12-25) | 6160 | 0 | 0 | 0 |
| `pal-arinsal` | 412f9896ff79 | 632331090165 (live since 2026-12-25) | 7080 | 0 | 0 (520 have less) | 0 |
| `courmayeur` | 1a1ce41e0dd7 | 99ef0882bd78 (live since 2026-12-25) | 4512 | 0 | 0 (93 have less) | 1 |
| `rukatunturi-ruka` | 8d9358259e79 | 804ce824bf6a (live since 2026-12-25) | 4512 | 0 | 0 | 0 |
| `rukatunturi-ruka`, guess mark off: **not used**, the mark stays | 804ce824bf6a | 3e1bc764389b | 4512 | 0 | 0 | 0 |
| `la-rosiere` | 9a50aa04584b | 2fd3419d5bf6 | 6612 | 0 | 0 | 104, expert only, at most 9.7 minutes: every one used a freeride route that is now left out |
| `civetta` | 4f6442e88bb5 | 7f21e51ad490 | 6160 | 0 | 436: the same ground as before, now called red (at most 185 m one level); 0 on any other run | 0 |
| `folgaria-sciistica-folgaria` | 19f6640c8840 | 8feb3c935a77 | 8064 | 0 | 338: nearly all the same ground, now called red (at most 609 m one level); 32 green trips get 40 m more on another blue run | 0 |
| `la-molina` | 9404ad2a8312 | be98935a7956 | 2244 | 0 | 0 (166 have less) | 61, all for a green or blue skier, at most 35.2 minutes: 1569 m of red Olímpica falls away, but the new way has a 2.5 km footpath (36 minutes on foot, not uphill) |
| `engelberg-titlis` | 040d3df9da5a | bbb8cb77834c | 3444 | 0 | 0 (242 have less) | 115 (v.1.3.0: 114), each with less hard ground or less climbing |
| `hochficht-bohmerwald` | 5517044d132e | fece0fe66a03 | 612 | 0 | 0 | 0 |
| `hochlitten-riefensberg` | a75ffc113033 | fbe019013de5 | 112 | 0 | 0 | 0 |
| `ifen` | 207864037e05 | 885cd007983a | 112 | 0 | 0 | 0 |
| `kaunertaler-gletscher` | 5432e4deb005 | 11de01b97971 | 612 | 0 | 0 | 0 |
| `riksgransen` | 72510e2fd8a2 | 9dd1fa1519ea | 264 | 0 | 0 | 0 |
| `soszow` | ebad753ac36e | bcb3dce60770 | 180 | 0 | 0 | 0 |
| `zadni-telnice` | 83851ac07452 | e504858c5dd9 | 264 | 0 | 0 | 0 |
| `zinkenlifte-durrnberg-hallein` | 1da3b5fa5e8e | 951a1aa26889 | 60 | 0 | 0 | 0 |

## Found along the way

- Nine border mountains had the wrong country, and so the wrong emergency numbers: Hochficht, Hochlitten, Ifen, Kaunertaler Gletscher,
  Nassfeld, Riksgränsen, Soszów, Zadní Telnice and Zinkenlifte. Corrected in `src/emergency.json`, the configs and the mountain list; it
  reaches skiers with the next release. The other eight copies in the table change only the region text of the map. At Steinplatte
  only the region text was wrong.
- `one_way_lifts` in a resort config is new: it takes away a ride down that OpenStreetMap gives and the resort does not (`docs/MAP_CONFIG.md`).
- The country of all 1,346 mountains was then tested: summit and base against three sets of country borders (country-coder, Natural
  Earth 10m, and geo-maps' OpenStreetMap-derived borders at 100 m). No wrong country is left. It tests points, not every run.
- A guess mark (`u`) makes directions count a run one level harder. Where a current resort source itself prints the harder colour, no mark is
  set: with one, Civetta sent 869 trips over other ground, without it 436 trips keep their ground and only the colour changed.
