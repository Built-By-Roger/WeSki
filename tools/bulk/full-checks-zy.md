# Full hand checks, fifty-first part: Europe, thirtieth group (#837)

Ten more mountains of the second list in `europe-to-check.md`. Names, levels, lifts and hidden runs were compared with the resort's own map and list.
A second reader read six of the maps without seeing our names or levels (Amden, Hummelfjell, Saas Grund and Stryn: one reading more, nothing changed). OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Saas Grund (`saas-grund`) | nothing | every level is the same or harder | - |
| Sörenberg (`sorenberg`) | **the lower 473 m of 11c were blue; they are run 11, red**; 12 lines without their number and a lift called 'Lift' | **the line is cut where 10 comes in, and below it is red 11**; 1, 2, 4, 4b, 5, 8, 9, 18, 19, 22; the lift Steinetli. Rescue number added | row 1475 |
| Rehefeld (`winterwelt-rehefeld`) | a black line along the chairlift that the ski area does not have; the drag lift and its run had an old name | **the black line is hidden**; Donnerberg for the run and the drag lift; the resort's own blue Fleischerhang is no longer marked as a guess | row 1476 |
| Małe Ciche (`stacja-narciarska-mae-ciche`) | no run had its number | 1 to 6; every level is the same | - |
| Oberiberg (`skilift-oberiberg`) | the long run right of the Roggen lift was red all the way; the lift had another name | **its top and its lower part are blue, only the middle is red**; Skilift Roggen. Rescue number added | row 1477 |
| Amden Arvenbüel (`amden-arvenbuel`) | nothing | every level is the same or harder | - |
| Kozinec (`centrum-kozinec`) | nothing | every level is the same or harder | row 1478 |
| Hallingskarvet (`hallingskarvet-skisenter`) | no run had a name | Nonstølløypa, St. Johan, Super-G and Begynnerområdet; every level is the same or harder | row 1479 |
| Hummelfjell (`rros-alpinsenter-hummelfjell`) | nothing | every level is the same or harder | row 1480 |
| Stryn (`stryn-vinterski`) | nothing | every level is the same or harder | row 1481 |

**After the merge only: Oberiberg** (a run that gets easier).

Harder:

- Sörenberg: the lower 473 m of 462788336, blue to red. The plan prints 11c, blue, down to where run 10 comes in, and 11, red, below it; both readings are sure.

Easier:

- Oberiberg: the top 472 m (46869242) and the lower 604 m (40046869242) of the long run, red to blue. Both are the blue main run on the panorama, both readings are sure, and the resort's piste report has every run at Oberiberg blue. Steepest 30 m: 15 and 19 degrees. The 544 m between them stay red.

Hidden:

- Rehefeld: the black line along the chairlift (30090892, 401 m). It is neither on the ski area's map nor in its list, and the second reader did not find it.

Not hidden: Rehefeld's red cut 206530241, because the map draws only one line where we have two and does not tell which.

## Rescue numbers

- Oberiberg, read 2026-12-26, 23:51 UTC, https://www.hoch-ybrig.ch/winter/kontakt/rettungsdienst/: "Rettungsdienst SOS Telefonnummer +41 55 414 60 84". The panorama, which shows both lifts at Oberiberg, prints the same number.
- Sörenberg, read 2026-12-26, 23:47 UTC, https://www.soerenberg.ch/fileadmin/Mediendatenbank/Soerenberg/PDF/Bergbahnen/Pistenplaene/Pistenplan_Soerenberg_2026-27_komprimiert.pdf: "SOS Rettungsdienst +41 41 488 21 21".

No number found for the others.

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-26. `check_lost_runs` on every copy: 0 lost, 0 with no way off. Amden, Hummelfjell, Kozinec, Saas Grund and Stryn needed no copy.

| Mountain | Copy | Trips lost | Trips (today / v1.3.0) | Less ground above the level | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- | --- |
| Małe Ciche | `preview/saved/stacja-narciarska-mae-ciche-chk/` | 0 | 264 / 264 | none | none | none |
| Oberiberg | `preview/saved/skilift-oberiberg-chk/` | 0 | 112 / 112 | 4 trips for a green skier, up to 565 m less; up to 125 m less on foot (93 with v1.3.0) | none | none |
| Rehefeld | `preview/saved/winterwelt-rehefeld-chk/` | 0 | 24 / 24 | 2 trips for a green skier, up to 542 m less; up to 92 m less on foot | none | none |
| Hallingskarvet | `preview/saved/hallingskarvet-skisenter-chk/` | 0 | 60 / 60 | none | none | none |
| Sörenberg | `preview/saved/sorenberg-chk/` | 0 | 1984 / 1984 | none | none | 4, green, to the foot of the Ochsenweid lift, 14 to 15 minutes, 989 m more on foot: they no longer go down 473 m of red |
