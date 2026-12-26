# Full hand checks, thirty-fifth part: Europe, fourteenth group (#837)

Twelve more mountains of the second list in `europe-to-check.md`, and La Norma, which could only be done in part before: its neighbour Valfréjus has its piste map. Names, levels, lifts and hidden runs were compared with the resort's own map and list.
Where a run was to change or be hidden, or a lift renamed or hidden, a second reader read the map without seeing our names or levels. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Queyras - Molines/Saint-Véran (`queyras-molines-saint-veran`) | nothing | every level is the same or harder | row 1338 |
| Aprica (`aprica`) | nothing | every level is the same or harder | row 1339 |
| Le Collet d'Allevard (`le-collet-d-allevard`) | five pieces had names the plan does not know | Les Goutianes, Goulet and Gentiane; every level is the same; the number of the piste service | row 1340 |
| Valfréjus (`valfrejus`) | a ski route the resort does not show | 1343101070 is hidden; Stade du Col has its name; every level is the same | row 1341 |
| Guzet-Neige (`guzet-neige`) | the two Souleillous were the other way round, three names were misspelt | the names; every level is the same or harder | row 1342 |
| Montagnes de Lans (`montagnes-de-lans`) | nothing | every level is the same; the number of the piste service | row 1343 |
| Gréolières-Les-Neiges (`greolieres-les-neiges`) | Promenade was one red piece; the end of Bergerie was blue; a run the resort does not show | upper part Biches, red; lower part Promenade, blue (EASIER); the end of Bergerie red; Gréo Parc hidden | row 1344 |
| Roc d'Enfer (`roc-d-enfer`) | three red pieces the resort does not show; nine without its name | 1081722240, 288894865 and 818692406 are hidden; Le Grand Souvroz has its name; every level is the same; the rescue number | row 1345 |
| Corvatsch-Furtschellas (`corvatsch-furtschellas`) | two pieces the resort does not show | 158374688 and 55888125 are hidden; the end of 20 is Muntanella; every level is the same or harder | row 1346 |
| Ordino-Arcalis (`ordino-arcalis`) | the way from La Basera to the base was red | it is green, through Els Planells and El Pont (EASIER); Creussans, Feixans and Els Marrecs have their names; the ski route 52099062 is hidden | row 1347 |
| Glencoe Mountain (`glencoe-mountain`) | three pieces the resort does not show; the Rannoch chair was two-way | 23016354 and 23016355 are hidden; 847122056 stays shown as a guess (see below); the Rannoch chair goes up only; every level is the same or harder | row 1348 |
| Hovden Alpinsenter (`hovden-alpinsenter`) | a lift the resort does not have; two lifts with other names | Vestheisen is hidden; T-trekket and Hovdenut-trekket; four runs have their names; every level is the same or harder | row 1349 |
| La Norma (`la-norma`) | six ski routes the resort does not show | they are hidden; Stade Fontaine, Fontaine aux oiseaux and Route de la Repose have their names; every level is the same or harder | row 1328 |

Easier (merge first, then push). Each time both readers found the colour on the resort's map, the name stands on that line, and the resort's list has the same colour:

- Ordino-Arcalis: 20371470860, the way from La Basera through Els Planells and El Pont to L'Hortell (870 m), from red to green; steepest 30 m 17 degrees. The map prints El Pont on it, the list has La Basera and El Pont green. The red La Portella del Mig ends where La Basera comes in.
- Gréolières: 20030070616, Promenade below the Belette (671 m), from red to blue; steepest 30 m 18 degrees. The name stands on the same blue line just before the junction. The part above is Biches and stays red.

Harder:

- Gréolières: 802121551, 802121546 and 802121545 (298 m), the end of Bergerie at the foot of the Jas lift, from blue to red.

What it means at Ordino: a green skier now has a green way down to the base. 126 trips have less ground above the level. Two are 5 and 6 minutes longer, from the top of the Feixans lift to La Coma and to Creussans, because the directions take the
green way down and the gondola instead of walking uphill: 86 m on foot instead of 675 and 740 m.

What it means at Roc d'Enfer: without the loop below Graydon a green skier who has to cross to the Torchon side gets 90 or 91 m more red on 135 trips (for instance 4,079 m instead of 3,989 m); none is more than 5 minutes longer.

What it means at Hovden: only trips that start or end at the hidden Vestheisen lift change; between the lifts the resort has, nothing does.

At Glencoe the Rannoch chair goes up only: the resort's page offers the way back down for the chair from the car park only. No trip changes.

Corrected later on 2026-12-26: the first Glencoe copy also hid 847122056 (Sunset - Route to Black Run). That is the only way onto the black itinerary run 847122048, which the resort's map has, so the copy lost that run. The controller found it before the copy went live. 847122056 is shown again, red as before, with a guess mark. The count had missed it because only the trips between lifts were compared; `tools/check_lost_runs.mjs` was then run over all 50 maps corrected in groups seven to fourteen and found no other.

Rescue numbers, read on 2026-12-26 (UTC), each printed on the resort's own plan:

- Le Collet d'Allevard, 17:17, documentation-PLANPISTE-FR.pdf on reservation.lecollet.com, page 1: "Secours, Service des pistes n°+33 (0)4 76 45 05 65".
- Montagnes de Lans, 17:11, REML_PlAN_DES_PISTES_web.pdf on skipass.lansenvercors.com, both sides: "SECOURS 04 76 95 43 04".
- Roc d'Enfer, 17:12, PDS_PLAN-HIVER-2026-27_ROC-DENFER.pdf on www.portesdusoleil.com: "N° DES SECOURS +33 4 50 79 61 24 ou 112 en dehors des horaires d'ouverture"; the list on it: "Service des pistes joignable de 9h à 17h".
- Abondance, 17:12, the list "INFORMATION SLOPES & RESCUE" on the same plan: "Abondance +33 (0)4 50 73 10 62", "Service des pistes joignable de 9h à 17h".

No number found for Queyras, Aprica, Valfréjus, La Norma, Guzet, Gréolières, Ordino-Arcalis, Glencoe and Hovden. Corvatsch has one already.

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-26. Queyras, Aprica and Montagnes de Lans needed no copy.

| Mountain | Copy | Runs lost | Trips (today / v1.3.0) | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- |
| Le Collet d'Allevard | `preview/saved/le-collet-d-allevard-chk/` | 0 | 760 / 760 | none | none |
| Valfréjus | `preview/saved/valfrejus-chk/` | 0 | 760 / 760 | none | none |
| Guzet-Neige | `preview/saved/guzet-neige-chk/` | 0 | 1512 / 1512 | none | none |
| Gréolières-Les-Neiges | `preview/saved/greolieres-les-neiges-chk/` | 0 | 612 / 612 | none | none |
| Roc d'Enfer | `preview/saved/roc-d-enfer-chk/` | 0 | 1984 / 1984 | 135 / 135 trips, at most 90 / 90 m one level (see above) | none |
| Corvatsch-Furtschellas | `preview/saved/corvatsch-furtschellas-chk/` | 0 | 1740 / 1740 | none | none |
| Ordino-Arcalis | `preview/saved/ordino-arcalis-chk/` | 0 | 924 / 924 | none | 2 / 2 (see above) |
| Glencoe Mountain | `preview/saved/glencoe-mountain-chk/` | 0 | 612 / 612 | none | none |
| Hovden Alpinsenter | `preview/saved/hovden-alpinsenter-chk/` | 0 | 612 / 612 | 16 / 16 trips, at most 414 / 414 m one level, 414 / 414 m two levels (see above) | 7 / 7 (see above) |
| La Norma | `preview/saved/la-norma-chk/` | 0 | 1740 / 1740 | none | none |
