# Full hand checks, thirty-seventh part: Europe, sixteenth group (#837)

Twelve more mountains of the second list in `europe-to-check.md`. Names, levels, lifts and hidden runs were compared with the resort's own map and list.
Where a run was to change or be hidden, or a lift renamed or hidden, a second reader read the map without seeing our names or levels. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Klövsjö - Storhogna (`klovsjo-storhogna`) | nothing | every level is the same or harder | row 1361 |
| Sinaia (`sinaia`) | nothing | every level is the same; the number of the mountain rescue | - |
| Plose (`brixen-plose-plose-di-bressanone-brixen`) | a black run under the CAI lift that the resort does not show | 48468607 (Trainingspiste - CAI) is hidden; every level is the same or harder; the resort's emergency number | - |
| Espot (`espot`) | a chairlift the resort does not have | la Bassa is hidden; every level is the same; the rescue number | - |
| Savognin (`savognin`) | a winter walk was shown as a red run; the blue run from Radons to Tigignas had a hole of 410 m | 3 Parsonz-Riom (902107486 and 1040574151) is hidden; the missing piece of Tigia is drawn; every level is the same or harder | - |
| Balderschwang (`balderschwang-hochschelpen-riedberger-ho`) | nothing | every level is the same or harder | - |
| Le Semnoz (`le-semnoz`) | nothing | every level is the same | row 1362 |
| Aillon-Margériaz (`aillon-margeriaz`) | 784 m of a panoramic footpath were the blue run L'Échappade; its lower part had the wrong name | the footpath part of 99621238 is hidden; the rest and 907549765 are Le Chamois; 907549764 is no guess any more; every level is the same | row 1363 |
| Hochzeiger (`hochzeiger`) | nothing | every level is the same or harder | - |
| Airolo Pesciüm (`airolo-pescium`) | nothing | every level is the same; the number of the piste service | row 1364 |
| Vallter (`estacio-d-esqui-i-muntanya-vallter-2000`) | the red 14 bore the name of the blue Jordi Pujol; ten more runs without the resort's name | Pala del Clot, La Ronda, Barquins, Enllaç Barquins, Tub de Barquins, Pala dels Bumps and Enllaç Morens; every level is the same | row 1365 |
| Trillevallen (`trillevallen`) | a short lift by the hotel that the resort does not show | 1044772373 is hidden; every level is the same | row 1366 |

Drawn piece (merge first, then push):

- Savognin: 410 m of Tigia, the blue run Radons - Tigignas, across a hole in OpenStreetMap at Malmigiucr. 31 m down, no climb, steepest 30 m 6.5 degrees. The leaflet draws the run as one blue line; the second reader, who did not know our line, saw one blue piste there and nothing joining it.
  Traced on the road that both parts of the run follow, on the aerial photo (swisstopo SWISSIMAGE).

Hidden, each found by neither reader and in no list of the resort:

- Plose: 48468607. Espot: the chairlift la Bassa. Trillevallen: the short lift by the hotel.
- Savognin: 902107486 and 1040574151. The leaflet has them as winter walk 3, "Tigignas – Parsonz – Riom".
- Aillon-Margériaz: 784 m of 99621238, from the top of Le Golet to the top of Le Roc de Balme. The plan draws the footpath "Sentier panoramique" there and no piste.

What it means for the trips, level by level:

- Savognin: 30 trips of a green skier have up to 390 m less red, and 120 trips are more than 5 minutes shorter (from the top of Radons I to the bottom of the gondola 18 minutes instead of 32), because the directions can follow the blue run through.
  8 trips of a green skier have 41 m more red: they follow Lass itself instead of cutting across it on the walk. The same ground, 17 m less on foot, a little faster.
- Aillon-Margériaz: 10 trips of a green skier from the top of Le Golet have 360 or 402 m of red, before none: Mur du Golet, the only piste the resort draws from there (steepest 30 m 23 degrees). Before, they were sent along the footpath. 6 trips for red and up are over 5 minutes longer
  (from Le Golet to the top of La Bergerie 27 minutes instead of 21, with 100 m on foot instead of 110).
  The resort itself offers no green or blue way down from the top of Le Golet: only the red Mur du Golet starts there.
- Plose, Espot, Vallter and Trillevallen: no trip changes.

Rescue numbers, read on 2026-12-26 (UTC):

- Airolo, 18:22, www.airolo.ch/regolamento-utilizzo-impianti.php: "In caso di incidente, contattare il servizio piste e soccorso al numero +41 91 873 80 45 oppure la Rega al numero 1414."
- Plose, 18:20, winterkarte_de.pdf on plose.org: "EURO EMERGENCY CALL 112", under it "Plose +39 0472 208 588".
- Espot, 18:25, planol_hivern_Espot_2027_AAFF.pdf on pirineu365.cat: "SOS 973 624 058".
- Sinaia, 18:20, harta-domeniul-schiabil_s-scaled.jpg on sinaiago.ro: "112", under it "0-SALVAMONT (0725 826 668)", the mountain rescue.

No number of their own found for the other eight: Balderschwang prints 112, Savognin shows its SOS posts without a number, the others nothing.

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-26. `check_lost_runs` on every copy: 0 lost, 0 with no way off. The other six mountains needed no copy.

| Mountain | Copy | Runs lost | Trips (today / v1.3.0) | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- |
| Plose | `preview/saved/brixen-plose-plose-di-bressanone-brixen-chk/` | 0 | 480 / 480 | none | none |
| Espot | `preview/saved/espot-chk/` | 0 | 264 / 264 | none | none |
| Savognin | `preview/saved/savognin-chk/` | 0 | 1104 / 1104 | 8 / 8 trips, at most 41 / 41 m one level (see above) | none |
| Aillon-Margériaz | `preview/saved/aillon-margeriaz-chk/` | 0 | 760 / 760 | 10 / 10 trips, at most 402 / 402 m one level (see above) | 6 / 6 (see above) |
| Vallter | `preview/saved/estacio-d-esqui-i-muntanya-vallter-2000-chk/` | 0 | 612 / 612 | none | none |
| Trillevallen | `preview/saved/trillevallen-chk/` | 0 | 612 / 612 | none | none |
