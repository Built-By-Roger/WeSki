# Full hand checks, forty-sixth part: Europe, twenty-fifth group (#837)

Twelve more mountains of the second list in `europe-to-check.md`. Names, levels, lifts and hidden runs were compared with the resort's own map and list.
At all but Antagnod and Opalisko, which have only a list to read, a second reader read the map without seeing our names or levels. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Šachty (`sachty`) | the last 121 m of Turistická were blue; two runs and two lifts had no name | red, with Nová; 7, 8, Šachty Double Max and Šachty Poma | row 1433 |
| Antagnod (`antagnod`) | nothing | every level is the same | - |
| Serlesbahnen (`serlesbahnen`) | runs 1, 2 and 6 had old numbers or names | 1 Waldrasteck, 2 Talabfahrt and 6 Lärchenschuss; every level is the same | row 1434 |
| Harghita (`harghita`) | Kossuth 5 was red as a guess; the Kossuth runs had other numbers than at the resort | **blue**; Kossuth 3, 4 and 5 | row 1435 |
| Trafoi (`trafoi`) | the last 225 m of 9 were blue; most numbers were wrong | red; eight of the plan's names | row 1436 |
| Kreischberg (`kreischberg`) | the first 346 m of 10 from the Rosenkranz lift were red; no run had its number | black, they are 11; 24 numbers of the resort | row 1437 |
| Golm (`golm`) | two links of 182 m and 104 m were blue; blue 1 was a guess; no run had its number | red; 1 is blue for sure; 1, 3, 4, 5, 6 and 7. Rescue number added | row 1438 |
| Horní Domky - Lysá hora (`skiareal-horni-domky-lysa-hora`) | 4 and 5 had no name | 4 and 5; every level is the same. Rescue number added | row 1439 |
| Biberwier (`biberwier-marienberg`) | the ski route 10 beside the Almlift was a blue run; 14 pieces had no name | ski route; Standardabfahrt, Knäbleslochabfahrt and Talabfahrt | - |
| Kiental (`kiental`) | 3 had no name | 3; every level is the same | row 1440 |
| Fendels (`fendels`) | four pieces had no name; two had other names than in the folder | Plangger Nord, Sattelboden, Kanonenrohr, Hammer 2 and Nordabfahrt; every level is the same (row 163) | row 1441 |
| Opalisko (`zavazna-poruba-opalisko`) | Kücbiel was called Žuvačka | Kücbiel; every level is the same | - |

**After the merge only: Harghita (one run gets easier), Šachty and Kreischberg (their lists in `tests/fixtures/connections` change).**

**One run gets easier (merge first, then push):**

- Harghita: Kossuth 5 (52086706, 544 m), red as a guess to blue. The number 5 stands on the line, the list has a blue Kossuth, both readings are sure, and the steepest 30 m are 21 degrees.

Harder:

- Biberwier: 331407124 (681 m), blue to ski route. The plan draws the blue 6 Almliftabfahrt on one side of the Almlift only; on the other side is the dashed ski route 10 Almliftroute, which the list calls not prepared. The blue run stays the way down from the lift.
- Kreischberg: the first 346 m from the top of the Rosenkranz lift (61732909), red to black: run 11. Run 10 begins at the branch at 2,037 m and is still reached by the red link 404770772. Row 178 is closed. Row 93 too: 61732908 has no number and could not be placed, so it stays black all the way and the cut prepared for it is dropped.
- Trafoi: the last 225 m of 9 Panorama (20244924533), blue to red.
- Golm: the link 1456124802 (182 m) from 3 to 7, and 98515459 (104 m), the end of 6 at the foot of lift 85, blue to red. The second is partly behind a label on the map.
- Šachty: the last 121 m of Turistická (21041258425), blue to red. The map draws only the red 2 there, so a blue skier has no blue last piece to the lift; the resort has none either.

Kept red although the resort draws them blue: 2 Talabfahrt and 5 Panada Abfahrt at Trafoi. Their steepest 30 m are 31 and 32 degrees, over the limit of 25 for a blue. That red is ours, not the resort's, so both keep the guess mark. Row 894 is closed.

## Rescue numbers

Read on 2026-12-26 (UTC):

- Golm, 21:46, https://www.golm.at/gsl/pdfs/gsl/prospekte/golm-winter.pdf, page 2: "PISTENRETTUNG GOLM T. +43 5556 701 84534".
- Horní Domky - Lysá hora, 21:56, https://www.horskasluzba.cz/cz/oblasti/krkonose, linked from the resort's page: "T: dispečer: +420 602 448 338". The station in Rokytnice nad Jizerou has +420 481 523 781 and +420 602 167 470; the app dials the dispatcher.

No number found for the others.

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-26. `check_lost_runs` on every copy: 0 lost, 0 with no way off. Antagnod needed no copy.

| Mountain | Copy | Trips lost | Trips (today / v1.3.0) | Less ground above the level | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- | --- |
| Šachty | `preview/saved/sachty-chk/` | 0 | 180 / 180 | none | 9 trips for a green skier, 121 m at one level: the same slope, now counted as red; no metre more on foot | none |
| Serlesbahnen | `preview/saved/serlesbahnen-chk/` | 0 | 112 / 112 | none | none | none |
| Harghita | `preview/saved/harghita-chk/` | 0 | 60 / 60 | none | 2.3 minutes quicker and 62 m less on foot; 1 trip for a green skier, 14 m at one level, on the link to Kossuth 5 (v1.3.0: none) | none |
| Golm | `preview/saved/golm-chk/` | 0 | 612 / 612 | 11 / 5 trips for a green skier, up to 297 / 382 m less; up to 1,400 m less on foot | none | none |
| Trafoi | `preview/saved/trafoi-chk/` | 0 | 60 / 60 | 12 trips, up to 830 m (green) and 552 m (blue): 7 is red on the plan itself and no longer a guess | none | none |
| Kreischberg | `preview/saved/kreischberg-chk/` | 0 | 760 / 924 | none | none | none |
| Horní Domky - Lysá hora | `preview/saved/skiareal-horni-domky-lysa-hora-chk/` | 0 | 480 / 480 | none | none | none |
| Biberwier | `preview/saved/biberwier-marienberg-chk/` | 0 | 264 / 264 | none | none | none |
| Kiental | `preview/saved/kiental-chk/` | 0 | 24 / 24 | none | none | none |
| Fendels | `preview/saved/fendels-chk/` | 0 | 264 / 264 | none | none | none |
| Opalisko | `preview/saved/zavazna-poruba-opalisko-chk/` | 0 | 180 / 180 | none | none | none |
