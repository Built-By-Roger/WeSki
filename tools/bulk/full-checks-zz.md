# Full hand checks, fifty-second part: Europe, thirty-first group (#837)

Twelve more mountains of the second list in `europe-to-check.md`. Names, levels, lifts and hidden runs were compared with the resort's own map and list. For six of them only a list could be read (Gérardmer, Monte Pora, Rifflsee, Lélex, Feuerkogel, Kappl).
A second reader read five of the maps without seeing our names or levels (Carì, Marmolada, Söllereck, Grindelwald First, Pejo). OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Gérardmer (`gerardmer`) | nothing | every level is the same or harder | row 1483 |
| Pejo 3000 (`pejo-3000`) | nothing | every level is the same or harder | row 1484 |
| Carì (`cari`) | Stabbio carried the names of summer paths; Bosco had a name on one part only | Stabbio and Bosco; every level is the same or harder | row 1485 |
| Grindelwald First (`grindelwald-first`) | **4 Tirrli was blue and called 3 Berme**; runs called 53 and 55 (numbers of winter walks) | **4 Tirrli is red**; 3 Berme, 3a Berme, 6 Schreckfeld-Egg, 7 Faxhubel Ost, 22 Grindel. Rescue number added | row 1486 |
| Chamois (`chamois`) | nothing | every level is the same or harder | - |
| Monte Pora (`monte-pora`) | nothing | every level is the same or harder | row 1487 |
| Marmolada (`marmolada`) | 65 had another name (Sass del Mul) | Finau, Padon; every level is the same or harder | row 1488 |
| Rifflsee (`rifflsee`) | nothing | every level is the same or harder | - |
| Söllereck (`sollereck`) | four runs called Söllereck or Höllwies like others | Familienabfahrt, Höllenritt, Himmelfahrt, Zauberwald, Söllis Home-Run; every level is the same | - |
| Lélex (`lelex`) | nothing | every level is the same or harder | row 1489 |
| Feuerkogel (`feuerkogel`) | **a red line that is a snowshoe trail** (Hinteres Edltal) | **it is hidden**; every level is the same or harder | row 1490 |
| Kappl (`kappl`) | nothing | every level is the same or harder | row 1491 |

No run gets easier and no piece is drawn, so no map has to wait for the merge.

Harder:

- Grindelwald First: the first 497 m of 31342277, blue 3 Berme to red 4 Tirrli. The resort's map draws 4 Tirrli there, red, from below First to the top of the Grindel lift. The second reader found the red run on this line but could not read its label ("probably"). The last 151 m, beyond the lift top, are 3a Berme and stay blue.

Hidden:

- Feuerkogel: Hinteres Edltal (779884374, red, 613 m, a dead end). It is not in the resort's list of pistes, and the resort's snowshoe page describes it: "TRAIL 3: HINTERES EDELTAL ... Markierter Schneeschuh-Trail". Two pages of the resort, but no blind reading, because no map could be read.

Not hidden: Serrai di Sottoguda (Marmolada). The part of the map that was read ends just below Malga Ciapela.

Gérardmer: the site's robots.txt closes the folder with its maps. Names and levels were compared with its live list only.

## Rescue numbers

- Feuerkogel, read 2026-12-27, 00:19 UTC, https://www.feuerkogel.info/de/winter/schneeschuhwandern: "Speichert Euch für Notfälle die Tel.Nr. der Liftgesellschaft +43 50 140 und der Bergrettung (140) am Handy." **Not in the app yet:** the number is one digit shorter than `tests/emergency.test.js` accepts (row 1490).
- Grindelwald First, read 2026-12-27, 00:20 UTC, https://maps.jungfrau.ch/winter/grindelwald-first: "SOS Point - First", +41 33 828 77 33, a point of the kind "sos" on the resort's map.

No number found for the others.

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-27. `check_lost_runs` on every copy: 0 lost, 0 with no way off. The other seven needed no copy.

| Mountain | Copy | Trips lost | Trips (today / v1.3.0) | Less ground above the level | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- | --- |
| Grindelwald First | `preview/saved/grindelwald-first-chk/` | 0 | 1300 / 1300 | 16 trips for a green skier, up to 45 m less (v1.3.0 none) | today none; v1.3.0: 16 trips for a green skier, up to 146 m of red: the same ground, now counted red. Up to 66 m more on foot (53 with v1.3.0) | none |
| Söllereck | `preview/saved/sollereck-chk/` | 0 | 924 / 924 | none | none | none |
| Carì | `preview/saved/cari-chk/` | 0 | 112 / 112 | none | none | none |
| Marmolada | `preview/saved/marmolada-chk/` | 0 | 180 / 180 | none | none | none |
| Feuerkogel | `preview/saved/feuerkogel-chk/` | 0 | 612 / 612 | none | none | none |
