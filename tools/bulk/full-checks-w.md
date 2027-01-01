# Full hand checks, twenty-third part: Europe, second group (#837)

The next twelve mountains of `europe-to-check.md`. Levels, names and lifts were compared with the resort's own current map and its list of pistes. A second reader read each map without seeing
our names or levels. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Ascou (`ascou`) | the last 132 m of the green Ruisseau, to the Orri chair, are drawn red on the map; Variante and École had no name; the levels rested on a map from 2014 | that piece is red and is called Orri; Variante, École; every other level is the same on the map of 2026-27 | row 1194 |
| Säfsen (`safsen`) | Virvelvinden and the second start of Specialen had no name | both named; every level is the same | row 1195 |
| Mijoux - La Faucille (`mijoux-la-faucille`) | Valmijoux counted as a way down; Le Lynx (black) was shown and is on neither map nor bulletin; Les Egravines was red and is blue on both; the beginners' run Myrtilles was a guess | Le Lynx hidden; Egravines is blue; Myrtilles is green and named; Valmijoux only goes up; Mont-Rond, with cabins, stays two-way, as the price list for people on foot says; every other level is the same | row 1196 |
| Hiihtokeskus Ukkohalla (`hiihtokeskus-ukkohalla`) | nine lines had old names or none; the start of the way down from the left lift was blue and is red; Kuura was red and is black on the list; Vauhti was black and is red on map and list | Lötkönpötkö, Lepposa, Jyrkkä, Napakka, Revontuli, Kuura, Vauhti, Nallenmäki; the four levels corrected | row 1197 |
| Edsåsdalen (`edsasdalen`) | a line without a name (786587513, 457 m) was shown and is on neither map nor list; Ravinbanan was marked as not on the list | the line is hidden; Ravinbanan; every level is the same | row 1198 |
| La Fouly (`la-fouly`) | one run was drawn twice (Le Chemin du Loup); four pieces of La Route had no name | the copy is hidden; La Route is named to the base of Arpalle 2; the chair stays two-way, as the price list says; every named level is the same | row 1199 |

Easier, both one level and each on two sources of the resort, by name, with both readers: Egravines at Mijoux, red to blue (map and bulletin; steepest 30 m 20 degrees); Vauhti at Ukkohalla with
its lower branch, black to red (map and slope list; steepest 30 m 19 degrees).

Harder: the end of Ruisseau at Ascou, green to red; Kuura at Ukkohalla, red to black; the start of Jyrkkä at Ukkohalla, blue to red.

Storklinten: read by two readers on 2026-12-24 against its own map; read again and nothing new. Its levels, names and lifts are the same; Stugbacken (blue) and Parkatjakka are drawn there and not on ours.

Şureanu, only in part: its list of pistes agrees with ours; its map stands on a host that is closed to us, so lines and missing runs were not compared.

Could not be checked, their levels stay as they are: Colere (the certificate of its site fails), Funäsdalen (its map stands on a host without a readable robots.txt), Kolašin 1450 (its operator's
site shows only Kolašin 1600), Agnäsbacken (no page of its own was found).

None of the pages read gives a patrol number.

A sign that was left behind: at Arolla the end of Guitza became the red run L'Alpe in the last group, but the line kept the yellow sign and the freeride pattern of a ski route. The directions already
used red. The new copy gives it the red sign. A full
rebuild keeps it: the cut piece has its own number, which OpenStreetMap's freeride tag does not reach (`tools/build_zones.py`). The other maps corrected by hand in this check were searched for the same and have none.

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-26.

| Mountain | Copy | Runs lost | Trips (today / v1.3.0) | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- |
| Ascou | `preview/saved/ascou-chk/` | 0, one run cut in two | 364 / 364 | none | none |
| Säfsen | `preview/saved/safsen-chk/` | 0 | 364 / 364 | none | none |
| Mijoux - La Faucille | `preview/saved/mijoux-la-faucille-chk/` | 0 | 264 / 264 | none | none |
| Hiihtokeskus Ukkohalla | `preview/saved/hiihtokeskus-ukkohalla-chk/` | 0, one run cut in two | 180 / 180 | none | none |
| Edsåsdalen | `preview/saved/edsasdalen-chk/` | 0 | 180 / 180 | none | none |
| La Fouly | `preview/saved/la-fouly-chk/` | 0 | 112 / 112 | none (7 / 0 trips have less) | none |
| Arolla | `preview/saved/arolla-chk/` | 0 | 264 / 264 | none | none |
