# Full hand checks, forty-third part: Europe, twenty-second group (#837)

Fourteen more mountains of the second list in `europe-to-check.md`. Names, levels, lifts and hidden runs were compared with the resort's own map and list.
At the eight mountains with a corrected map a second reader read the map without seeing our names or levels; the others had one reader. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Mont Serein (`mont-serein`) | two blue runs were green; La Loubatière was black to the bottom | La Source and the link from the Lisière lift to the Piste en V are blue; the lower part of La Loubatière is red; the name La Source | row 1407 |
| Skiarena Karlov (`skiarena-karlov`) | two runs had names the resort does not use | 11a Vyhlídková and 7 Slunečná; every level is the same or harder | row 1408 |
| Engstingen (`engstingen`) | a ski tour was a red run; three runs and two lifts had no name or another one | TSV Route (669090167) is a ski route; the names of the resort's map | - |
| Martinské Hole (`martinske-hole-zilina-065bb4`) | three link runs had no name | Javorina - Ratračka and Rotunda - Javorina; no level changes; the rescue number | row 1409 |
| Paseky nad Jizerou (`paseky-nad-jizerou`) | nothing | every level is the same; the rescue number | row 1410 |
| Bachledova dolina (`bachledova-dolina`) | a red run was blue, four runs and three lifts had other names, an old lift was shown | the middle of Majstrák II (400788146) is red; the resort's names; the old Franková chairlift is hidden | row 1411 |
| Liepkalnis (`liepkalnis-lipowka`) | nothing | every level is the same | row 1412 |
| Geißkopf (`geikopf`) | nothing | every level is the same | - |
| Schetteregg (`schetteregg`) | nothing | every level is the same or harder | - |
| Rangger Köpfl (`rangger-kopfl`) | the two ski routes to the valley were a red and a black run | 576920078, 576920080 and 1409254896 are ski routes | row 1413 |
| San Vito di Cadore (`san-vito-di-cadore`) | nothing | every level is the same | row 1414 |
| Anilio-Metsovo (`anilio-metsovo`) | the beginners' lift was called L4 | it is L6; every level is the same or harder | row 1415 |
| Himos (`hiihtokeskus-himosvuori`) | five runs had no name, one had another | Himmin, Hiskin, Torvinokan and Edwardin rinne, MC-rinne Mukkeli and West Park; every level is the same or harder | row 1416 |
| Rucaski (`rucaski`) | nothing | every level is the same | row 856 |

**Easier, so merge before the map is pushed:** the lower part of La Loubatière at Mont Serein (262364793, the last 570 m), black to red. The name is printed on the line; the resort's map draws it black above and red below, and two readings agree. Steepest 30 m of that part: 21 degrees. The upper 902 m stay black. This closes row 99.

Harder:

- Mont Serein: La Source (262397964) and the link from the Lisière lift (262392234), green to blue.
- Engstingen: TSV Route (669090167), red to ski route. The map draws it dashed and its key says "Ski-Tour".
- Bachledova dolina: the middle of Majstrák II (400788146), blue to red.
- Rangger Köpfl: the two ways from Egghof to the valley (576920078, red; 576920080 and 1409254896, black) to ski route. The map draws them dashed with a red diamond. Its key does not explain the diamond, so this is our reading, and it only makes them harder.

Hidden: one lift, the old Franková chairlift at Bachledova dolina (400788148). The resort's map and its list have one lift there, the six-seater, which stays.

Himos, Länsiväylä (31743766): the note in `tests/fixtures/connections/hiihtokeskus-himosvuori.json` now gives the real reason why no way leads to its top: it starts at lifts 5 and 6 on the north side, which our map does not have yet (row 699). Nothing changes on the map; directions say there is no way to it, as before.

## Rescue numbers

Read on 2026-12-26 (UTC):

- Martinské Hole, 20:36, foot of the page www.martinky.com: "TIESŇOVÉ VOLANIE HZS (Horská záchranná služba) 18 300".
- Paseky, 20:38, the piste map on www.skipaseky.cz: "HS +420 1210" beside a red cross. The app dials 1210, the short number of the Czech mountain rescue.

San Vito's map gives only the general number 118. No number found for the others.

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-26. `check_lost_runs` on every copy: 0 lost, 0 with no way off. The other six mountains needed no copy.

| Mountain | Copy | Trips lost | Trips (today / v1.3.0) | Less ground above the level | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- | --- |
| Mont Serein | `preview/saved/mont-serein-chk/` | 0 | 480 / 480 | none | 2 trips for a green skier, 11 m more on a blue run (today only) | none |
| Skiarena Karlov | `preview/saved/skiarena-karlov-chk/` | 0 | 364 / 364 | none | none | none |
| Engstingen | `preview/saved/engstingen-chk/` | 0 | 264 / 264 | none | none | 4 trips (blue and black skiers, from the top of the Kohltal and Gipfel lifts to the foot of the TSV Übungslift): 5.4 minutes, 20 m more on foot, because the ski tour is no longer used |
| Martinské Hole | `preview/saved/martinske-hole-zilina-065bb4-chk/` | 0 | 264 / 264 | none | none | none |
| Bachledova dolina | `preview/saved/bachledova-dolina-chk/` | 0 | 924 / 924 | none | 44 trips for a green skier, at most 239 m (v1.3.0: 186 m), one level, none two levels: mostly the same slope, now counted as red; from the top of the old Franková lift another way that is 2 minutes shorter | none |
| Rangger Köpfl | `preview/saved/rangger-kopfl-chk2/` | 0 | 180 / 180 | none | none | none |
| Anilio-Metsovo | `preview/saved/anilio-metsovo-chk/` | 0 | 112 / 112 | none | none | none |
| Himos | `preview/saved/hiihtokeskus-himosvuori-chk/` | 0 | 924 / 924 | none | none | none |
