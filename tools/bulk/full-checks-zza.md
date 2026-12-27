# Full hand checks, fifty-third part: Europe, thirty-second group (#837)

Twelve more mountains of the second list in `europe-to-check.md`, most of them with a source that is open to programs in place of a copy or a closed page. For six of them only a list or a small picture could be read (Sonnenkopf, Zauchensee, Gargellen, Feldberg, Vent, Font d'Urle).
A second reader read three of the maps without seeing our names or levels (Bláfjöll, Hochkössen, Lermoos). Brandnertal, Raurisertal and Pamporovo were read that way on 2026-12-22 on the same maps. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Brandnertal (`brandnertal-brand-burserberg`) | nothing | every level is the same or harder. Rescue number added | - |
| Sonnenkopf (`sonnenkopf`) | nothing | all 22 runs have the resort's number, name and level | - |
| Zauchensee-Flachauwinkl (`zauchensee-flachauwinkl`) | nothing | every level is the same or harder | row 1501 |
| Gargellen (`gargellen`) | nothing | the 21 numbers and names are the resort's | row 1502 |
| Feldberg (`feldberg`) | nothing that could be seen | nothing | row 1503 |
| Bláfjöll (`blafjoll`) | **a red run that is no longer one** (Gamla parkið, the old park) | **it is hidden**; every level is the same or harder | row 1504 |
| Hochkössen - Unterberghorn (`hochkossen-unterberghorn`) | nothing | every level is the same or harder | row 1505 |
| Raurisertal (`raurisertal`) | nothing | nothing: read against the resort's own winter folder on 2026-12-22 | - |
| Pamporovo (`pamporovo`) | Snezhanka 4a had the level and name of 4, black | **4a is red**, as read on 2026-12-22; until now it had not reached the live map | rows 69 and 175 |
| Lermoos Grubigstein (`lermoos-grubigstein`) | **a black piste that is an ungroomed ski route** (Untere Sportabfahrt); 10 Hochmoostalabfahrt was red | **it is ski route 13 Brotzeitbodenroute**; 10 is blue. Rescue number added | row 1506 |
| Vent (`vent`) | nothing | the status page still counts eight slopes, as our list | - |
| Font d'Urle (`font-d-urle-chaud-clapier`) | nothing | every level is the same or harder | - |

Easier (**merge first, then push**):

- Lermoos: 204049920, 1,144 m, red to blue. It is 10 Hochmoostalabfahrt. First source: the resort's current list (snow report of 20.12.2026 on the same page) says "10 Hochmoostalabfahrt (Piste leicht)". Second: the resort's map, linked now from its page of piste maps, has the number twice on this line, drawn blue; the picture prints no season, its file was made in June 2024, so it is the plan of winter 2024-25. The second reader is sure. Steepest 30 m: 21 degrees. The other Hochmoostalabfahrt, 7, stays red.
- Pamporovo: 694499488, 1,034 m, black to red: Snezhanka 4a. The resort's list names it with its level (Advanced), and the second reader of 2026-12-22 found it on the resort's winter 2026 map. The record is on `main` since then, so this copy can be pushed at once. Steepest 30 m: 21 degrees. Snezhanka 4 stays black.

Harder:

- Lermoos: 151643474, 582 m, black with a guess mark to ski route: 13 Brotzeitbodenroute, "Skiroute (unpräpariert, keine Aussage über Schwierigkeitsgrad)". The second reader is sure.

Hidden:

- Bláfjöll: Gamla parkið (1034551343, red, 337 m). The resort's map has no colour there, its list does not name it, and the second reader finds nothing (probable). It is not the only way anywhere.

Nineteen mountains of the list are not possible for now; `europe-to-check.md` gives the reason for each.

## Rescue numbers

- Brandnertal, read 2026-12-27, 01:28 UTC, https://www.vorarlberg-alpenregion.at/PDFs/Brandnertal/Winterfolder/2026-27/ARB-Bergbahnenfolder-Winter-2026-Panorama_PDF_Web.pdf: "Notruf – Pistenrettung Brandnertal T +43 55 59 224-144".
- Lermoos and Biberwier, read 2026-12-27, 01:46 UTC, https://www.bergbahnen-langes.at/media/lermoos_pistenplan_071124-25_web.pdf: "Notrufnummern. Unfälle bitte an der nächsten Liftstation melden! Talstation Lermoos: +43(0)5673-2323-112, Talstation Biberwier: +43(0)5673-2111-250, Außerhalb der Betriebszeiten: Alpin-Notrufnummer 140 wählen!" The leaflet is for winter 2024-25, two winters old. Both base numbers stand on the company's current contact page (https://www.bergbahnen-langes.at/kontakt/, read 01:59 UTC): "Bergbahnen ... Lermoos/Tirol Tel +43 5673 2323" and "Marienbergbahn Biberwier + Sommerrodelbahn ... Tel.: +43 5673 2111". They are labelled as the lift stations.

No number found for the others.

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-27. `check_lost_runs` on all three copies: 0 lost, 0 with no way off. The other nine needed no copy.

| Mountain | Copy | Trips lost | Trips (today / v1.3.0) | Less ground above the level | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- | --- |
| Bláfjöll | `preview/saved/blafjoll-chk/` | 0 | 1300 / 1300 | none | none | none |
| Lermoos Grubigstein | `preview/saved/lermoos-grubigstein-chk/` | 0 | 760 / 760 | none; up to 732 m less on foot on 28 trips for a blue skier (27 with v1.3.0), to the foot of the Hochmoos-Express | none; up to 144 m more on foot on 5 trips for a red or black skier, up to 83 m on 7 for a blue one | none |
| Pamporovo | `preview/saved/pamporovo-chk2/` | 0 | 1300 / 1300 | none | none; up to 15 m more on foot on 11 trips for a red skier, up to 59 m on 2 for a black one | none |
