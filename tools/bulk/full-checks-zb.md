# Full hand checks, twenty-eighth part: Europe, seventh group (#837)

The next twelve mountains of `europe-to-check.md`. Levels, names and lifts were compared with the resort's own map and its list of runs. A second reader read six of the maps without seeing our names or
levels; the other six have no map we can read. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Ulricehamn Skicenter (`ulricehamn-skicenter`) | not known | nothing | row 1245 |
| Bublava (`bublava`) | no ratings file; three runs and three lifts had other names | the names Velký, Střední and Malý Bleiberg for runs and lifts; every level is the same | row 1246 |
| Nara (`nara`) | two short pieces above Cancorì were the wrong way round: the inner bend was red and is part of the blue 6, the outer fork was blue and is part of the red 3; the runs had only numbers | both; the names of 2 to 7 | row 1247 |
| Ski Čertov Javorníky (`certov-javorniky`) | nothing | nothing to correct | row 1248 |
| Hoch-Imst (`hoch-imst`) | not known | nothing | row 1249 |
| Ski areál Kyčerka (`areal-kycerka`) | nothing | nothing to correct | row 1250 |
| Rinerhorn (`rinerhorn`) | 17 lines had no name; no patrol number | the numbers and names of the map's list; every level is the same; the patrol number | row 1251 |
| Sillian - Hochpustertal (`sillian-hochpustertal`) | not known | nothing | row 1252 |
| Jochgrimm (`jochgrimm-passo-oclini`) | not known | nothing | row 1253 |
| Ski Králičák (`kralicak`) | nine lines had no name | Stříbrnická objízdná, Stříbrnická FIS, Magistrála and Spojka by number; every level is the same | row 1254 |
| Skizentrum Pfronten (`skizentrum-pfronten`) | the link from the Ideallift run towards the Wedellifte (74 m) was blue and is red; Heuriesel-Abfahrt was spelled in one word | both | row 1255 |
| Figura Praděd (`figura-praded`) | not known | nothing | row 1256 |

Harder: Nara 553338319 (201 m, blue to red, the second fork at the end of 3) and Pfronten 1013525198 (74 m, blue to red), both on the map by their place, both readers.

Easier: Nara 386226304 (104 m, red to blue, steepest 30 m 21 degrees). The map draws one unbroken blue line between two pieces that are surely 6; both readers see it blue, the second calls the number
"probable". The red fork beside it is the piece that was blue on ours, so the two are changed together.

Rinerhorn: 4 Spina (red) and 4b Spina (yellow, not groomed), 9 Nülli and 9b Nülli differ only in a letter that the name match does not see. Their levels are therefore given line by line in the ratings file.

Nara's site: robots.txt could not be read before; on 2026-12-26 it could, is open and asks for 10 seconds between requests. The drawing is of 2022-23, but it is the one linked from the page with the lifts
and runs (state of winter 2025/26).

Patrol numbers, read on 2026-12-26 at 14:39 UTC on page 2 of the Davos Klosters piste map 2026/27 (Pistenplan-DKM.pdf, davos.ch), under "SOS TELEFON SOS PHONE": "Rinerhorn +41 (0)81 417 00 44",
"Jakobshorn +41 (0)81 417 62 80", "Madrisa +41 (0)81 410 21 83". The other maps give none of their own (Pfronten: "Rettungsnummer Bergwacht 112").

The notes under the patrol numbers in `src/emergency.json` are read by skiers. Eight of them held web addresses or how the number was found; that text is in `source_note` now, which the app does not show.
For Mont-Saxonnex: the number is on the piste map of 2025/26, still linked from the tourist office's 2026/27 page (www.cluses-montagnes-tourisme.com, read 2026-12-26). No number changed.

No complete check: Kyčerka only in part, Ulricehamn, Hoch-Imst, Sillian, Jochgrimm and Figura Praděd not at all.

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-26. The seven mountains without a line here have no copy: nothing changes on their maps.

| Mountain | Copy | Runs lost | Trips (today / v1.3.0) | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- |
| Bublava | `preview/saved/bublava-chk/` | 0 | 364 / 364 | none | none |
| Nara | `preview/saved/nara-chk/` | 0 | 364 / 364 | none (17 / 17 trips have less) | none |
| Rinerhorn | `preview/saved/rinerhorn-chk/` | 0 | 364 / 364 | none | none |
| Ski Králičák | `preview/saved/kralicak-chk/` | 0 | 112 / 112 | none | none |
| Skizentrum Pfronten | `preview/saved/skizentrum-pfronten-chk/` | 0 | 264 / 264 | none | none |
