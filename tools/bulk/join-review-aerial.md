# Where runs join: place 451 to the end of the list

Checked 2026-12-23 from the live maps, offline: the known problems in `tests/fixtures/connections/<id>.json` of the last 896 mountains. No map and no known-problems file was changed. Nothing was compared with an aerial photo or a resort map, and nothing was tried on a real phone.

**Order and classes** as in `join-review-ne2.md` (places 151 to 450): runs + 3 x lifts, ties by id. The list has moved by one since: Meiringen-Hasliberg is in both parts, and Lofsdalen (450, no entries) is in this one.

**How it was checked:** `tools/check_connections.py` on the 109 mountains that have entries; ne1's `join_review.mjs` for the way in and out of each run; for each dead end the nearest place that leads to a lift, with the climb and the slope between; for doubled runs the distance between the lines, their direction, their ratings and what else joins them. The other 787 mountains have no entries, and the test fails on any new one, so their maps were not opened.

**Left out:** long made-up joins (ne1's code change settles them), and runs that go on a little past their last junction, which no test guards.

## Totals

| Kind | led wrong A | led wrong B | seen wrong | harmless | gone | all |
| --- | --- | --- | --- | --- | --- | --- |
| doubled | 0 | 0 | 11 | 53 | 2 | 66 |
| unreachable | 0 | 0 | 0 | 11 | 1 | 12 |
| dead end | 0 | 6 | 6 | 22 | 3 | 37 |
| lift end | 0 | 0 | 0 | 19 | 0 | 19 |
| **all** | 0 | 6 | 17 | 105 | 6 | 134 |

**Nothing here looks easier than it is because of a second line or a join,** so no live map needs a correction. Pairs with different ratings are two real runs side by side, practice slopes beside their own lift, or a short flat stretch that two runs share. ne2's search of all maps (`double-lines-ne2.md`, lines within 9 m) had already corrected Altenberg and Rifflsee. That search did not cover lines 9 to 20 m apart; these are looked at here.

## What a skier meets, and what to do

| Place | Mountain | Entry | Class | What a skier meets | What to do |
| --- | --- | --- | --- | --- | --- |
| 537 | estacio-d-esqui-i-muntanya-vallter-2000 | El Xalet | led wrong B | Listed run, blue with a red foot, in seven pieces. Its end is 157 m from a path that leads back to the lifts, 7 m higher. | a walk from its foot; the path is only in the extract |
| 565 | leukerbad-torrent | Feuillerette | led wrong B | Black run home to Leukerbad. It ends at 1,432 m, 145 m from a path that leads to the lifts, all downhill, but is not joined to it. | join its foot to the path; the path is only in the extract |
| 614 | monte-pora | Raccordo Cima Pora - Vareno | led wrong B | Listed blue link to Vareno. It ends 123 m from a path that leads on, 12 m lower, but is not joined to it. | join its foot to the path; the path is only in the extract |
| 689 | dundret-gallivare | Soldalen | led wrong B | Blue, then red. It ends at 476 m, 400 m of almost level ground from Stugbacken, with no way on. | the resort's map: where the run goes on |
| 791 | galtur | Ballunspitze | led wrong B | Listed ski route from the Ballunspitzbahn. It ends 232 m from a path that leads to the lift, 26 m lower, but is not joined to it. | join its foot to the path; the path is only in the extract |
| 854 | scopello-alpe-di-mera | Rientro Capricorno | led wrong B | Green return run that ends 377 m of almost level ground from the Mera-Scopello run, with no way on. | the resort's map: the missing piece |
| 483 | lelex | Rhodos ~ Rodhos | seen wrong | The red Rhodos drawn twice, about 6 m apart, once with a spelling mistake. | config: `way_names` 1579893415 Rhodos. Leaving one line out needs a look: only 87 % lies within 20 m |
| 506 | balme-vallorcine | Caisets ~ Les Caisets | seen wrong | One red run, it seems, drawn as two lines with two names; 77 % within 20 m. | the resort's map: one run or two? |
| 518 | szczyrk-mountain | Zbójnicka | seen wrong | Blue 3c on the resort's map; the line stops at 1,142 m, 347 m from Kopa. | the resort's map: where it goes on |
| 520 | ancelle | (unnamed run 57) ~ Goulet | seen wrong | An unnamed red line on the whole of the red Goulet, 3 m away on average. | config: `drop_ways` 229596718 |
| 520 | ancelle | (unnamed run 58) ~ Sapet | seen wrong | An unnamed red line on the whole of the red Sapet, 3 m away on average. | config: `drop_ways` 251498001 |
| 539 | kittelfjall | Konsumravinen | seen wrong | Listed ski route that stops on the slope at 583 m; the lifts start at 538 m, 0.9 km away. | the resort's map |
| 609 | hiihtokeskus-himosvuori | Luoteisväylä | seen wrong | Listed red run that stops at 97 m, 0.7 km from the nearest path to a lift. | the resort's map: a missing lift or run? |
| 655 | feuerkogel | Hinteres Edltal | seen wrong | Red line of 613 m, not on the list, that stops 111 m below the nearest run. | hide only with two resort sources |
| 720 | kubinska-hola | 3a ~ Turistická | seen wrong | Turistická (two pieces, 1.2 km, blue) lies along the blue 3a, 4 to 6 m away. The name means "tourist": perhaps the way up on foot. | the resort's map |
| 728 | passo-stelvio-stilfserjoch | (unnamed run 19) | seen wrong | Green line on the glacier that stops 76 m below the way back. | the resort's map. Nobody has checked these ratings with the resort |
| 753 | queyras-ceillac | Chaurionde | seen wrong | Listed red run that stops on the slope at 1,945 m, about 250 m above the valley lifts. | the resort's map |
| 823 | mount-hermon-centro-de-esqui-monte-hermo | (unnamed run 10) ~ (unnamed run 8) | seen wrong | The first 533 m of a red run drawn twice on the same points; both ratings are guesses. | config: `drop_ways` 161222658 |
| 846 | platak | (unnamed run 23) ~ (unnamed run 34) | seen wrong | The lower part of an easy run drawn twice, 5 m apart. | config: `drop_ways` 1349813326 |
| 952 | la-fouly | (unnamed run 0) ~ Le Chemin du Loup | seen wrong | The upper 411 m of the blue run drawn twice on the same points, once without a name. | config: `drop_ways` 267085679 |
| 952 | la-fouly | (unnamed run 12) ~ La Route | seen wrong | The blue La Route drawn twice, 2 m apart. | config: `drop_ways` 267085694 |
| 1148 | skilift-altenberg | (unnamed run 0) ~ (unnamed run 2) | seen wrong | One slope drawn twice, both red on the live map since the correction. | `drop_ways` 470848538, written on ne2's branch |
| 1296 | javorovy-vrch | (unnamed run 0) ~ (unnamed run 6) | seen wrong | 288 m of an easy run drawn twice, 4 m apart. | not left out: the base of LV300 sits on the second line; look at the rebuild |

The clear ones are in the rebuild queue (`rebuild-queue.md`, section 6) with a check.

## Harmless, or gone

| Place | Mountain | Kind | Entry | Why |
| --- | --- | --- | --- | --- |
| 451 | meiringen-hasliberg | dead end | (unnamed run 0) | ends in a valley, a village or a car park, away from every lift; the app gives no way back from its end; also in ne2's part |
| 452 | sulden | dead end | 11 Marlet | ends in a valley, a village or a car park, away from every lift; the app gives no way back from its end |
| 456 | centre-de-le-relais | unreachable | Docteur Pouliot | no longer on the live map |
| 457 | cherry-peak | unreachable | Half the Work | starts above or away from the lifts: reached on foot or through a gate; the app says it finds no way, which is on the safe side |
| 457 | cherry-peak | unreachable | Worth the Work | starts above or away from the lifts: reached on foot or through a gate; the app says it finds no way, which is on the safe side |
| 462 | les-grands-montets | dead end | Couloir de Poubelle | freeride line; also in ne1's part |
| 462 | les-grands-montets | dead end | Italian Bowl | freeride line; also in ne1's part |
| 466 | schwarzenlifte-eschach | doubled | Großer Rodelhang ~ Kinderland III | no longer on the live map |
| 466 | schwarzenlifte-eschach | doubled | Abfahrt Kombiteppich ~ Kinderland III | two practice slopes side by side |
| 469 | alpe-lusia | dead end | skiweg Moena | ends in a valley, a village or a car park, away from every lift; the app gives no way back from its end |
| 471 | gala-yuzawa-snow | doubled | (unnamed run 18) ~ Edelweiss | no longer on the live map |
| 472 | hudson-bay-mountain | dead end | Rotary Trail to Town | ends in a valley, a village or a car park, away from every lift; the app gives no way back from its end |
| 474 | sinaia | doubled | (unnamed run 19) ~ Drumul de Vară | two lines side by side on one slope or meeting at a junction, with the same rating |
| 479 | changbaishan-international | doubled | 初级训练道 ~ 绅士（F1） | beginner slope beside its magic carpet, along the foot of the listed blue run |
| 495 | mt-baldy-family | dead end | Lower Cabin Trail | access to the cabins, outside the area boundary on the resort's map |
| 498 | snow-ridge | doubled | Little Glade ~ Little Lumi Land | two lines side by side on one slope or meeting at a junction, with the same rating |
| 513 | portillo | unreachable | Super C | starts above or away from the lifts: reached on foot or through a gate; the app says it finds no way, which is on the safe side |
| 518 | szczyrk-mountain | unreachable | Kopa | the checker finds no way in to one piece; the app's directions do reach it |
| 552 | horseshoe-valley | doubled | Flying Mare ~ Race Hill | two listed runs side by side (blue and black), about 12 m apart |
| 581 | kappl | dead end | Oberhaus Hof | ends in a valley, a village or a car park, away from every lift; the app gives no way back from its end |
| 584 | sainte-foy-tarentaise | doubled | Natur'Renard ~ Plan Bois | two lines side by side on one slope or meeting at a junction, with the same rating |
| 593 | hassela | lift end | Transportliften (base) | transport lift |
| 593 | hassela | doubled | Andrébacken ~ Luråsknallen | two listed runs side by side (red and blue), about 10 m apart, each with its own top |
| 595 | niederau-wildschonau | doubled | (unnamed run 18) ~ (unnamed run 29) | two lines side by side on one slope or meeting at a junction, with the same rating |
| 598 | spieljoch-fugen | doubled | (unnamed run 14) ~ (unnamed run 9) | two short links (red and blue) that part and meet again; at most 26 m apart |
| 606 | crabbe-mountain | doubled | Dave's Dream ~ Dave's Jib Park | terrain park on the listed run: the harder sign is on the park |
| 609 | hiihtokeskus-himosvuori | unreachable | Länsiväylä | not on the list; starts 740 m from the nearest lift top; the app finds no way |
| 616 | wildhaus | dead end | Galferroute | ends in a valley, a village or a car park, away from every lift; the app gives no way back from its end |
| 616 | wildhaus | doubled | (unnamed run 45) ~ (unnamed run 47) | a flat link drawn once for each direction: both lines are needed |
| 619 | caberfae-peaks | doubled | BB Boulevarde ~ Bubble Gum | two lines side by side on one slope or meeting at a junction, with the same rating |
| 623 | lagazuoi-5-torri | dead end | Armentarola | the long run down to Armentarola, on the Alta Badia side; this map has no lift there |
| 632 | champorcher | doubled | (unnamed run 8) ~ Rientro | two lines side by side on one slope or meeting at a junction, with the same rating |
| 635 | mont-gabriel | doubled | La Caribou ~ Sous-bois La Caribou | two lines side by side on one slope or meeting at a junction, with the same rating |
| 637 | resort-bogovinje-municipality | doubled | Ceripashina - FIS ~ Pola Ceripasina | two listed runs side by side (black and red), about 10 m apart |
| 653 | dagmar | doubled | Impound ~ Impound Jumpline | two lines side by side on one slope or meeting at a junction, with the same rating |
| 653 | dagmar | doubled | Dog Pound ~ Puppy Pound | two lines side by side on one slope or meeting at a junction, with the same rating |
| 656 | garceau | doubled | Goéland ~ Marcel-Gauthier | the listed green run comes out on the last part of the listed black one |
| 658 | kreischberg | doubled | (unnamed run 12) ~ (unnamed run 14) | two lines side by side on one slope or meeting at a junction, with the same rating |
| 662 | porters | unreachable | Dome Face | starts above or away from the lifts: reached on foot or through a gate; the app says it finds no way, which is on the safe side |
| 677 | mont-ste-marie | dead end | Sudermann Ridge | expert line not on the list that leaves the lift area |
| 678 | splugen-tambo | doubled | (unnamed run 17) ~ Tamboalp | practice slope (9 % steep) between a lift top and the magic carpet, 11 m beside the listed blue run |
| 685 | bergbahnen-werfenweng | dead end | (unnamed run 29) | no longer on the live map |
| 688 | buena-vista | doubled | Beaver Dam ~ Ranch View | two lines side by side on one slope or meeting at a junction, with the same rating |
| 697 | siarena-vibe-park | doubled | 1B ~ 6-os | a red and a blue run leave the same top; the red line is on the red ground |
| 718 | kongsberg | lift end | Magic carpet (base) | magic carpet away from the runs |
| 722 | laajavuori | doubled | Auriksen Ränni ~ Auris/Pateri | blue slope of 9 % beside a red one, about 10 m apart |
| 728 | passo-stelvio-stilfserjoch | dead end | Skiroute 9 \| fuori pista primaverile | marked off-piste in its name; it ends on the open slope |
| 728 | passo-stelvio-stilfserjoch | doubled | (unnamed run 29) ~ Geister 2 | two lines side by side on one slope or meeting at a junction, with the same rating |
| 730 | rabbit-hill-snow | doubled | Cross Track ~ Easter Bowl | two lines side by side on one slope or meeting at a junction, with the same rating |
| 731 | rifflsee | doubled | (unnamed run 4) ~ Rifflsee Talabfahrt | short link on the red valley run, now red too on the live map; the second branch of the run starts on it |
| 745 | brunni-holzegg-rotenflue | unreachable | (unnamed run 5) | blue line that starts 0.8 km from the nearest lift; the app finds no way |
| 758 | shiga-kogen-yokoteyama | unreachable | Kumanoyu - Yokoteyama Connection Course | comes over from Kumanoyu, which is another map; the app finds no way to its start |
| 760 | skeikampen | doubled | (unnamed run 3) ~ (unnamed run 4) | two lines side by side on one slope or meeting at a junction, with the same rating |
| 765 | crevoux | dead end | (unnamed run 21) | no longer on the live map |
| 770 | golm | dead end | Skiroute 23 - Latschau-Tschagguns | ends in a valley, a village or a car park, away from every lift; the app gives no way back from its end |
| 784 | vallee-bleue | doubled | Forêt des Marmottes ~ Route 42 | a glade beside the green road |
| 788 | belle-neige | doubled | (unnamed run 14) ~ Sentier des Toutous | two lines side by side on one slope or meeting at a junction, with the same rating |
| 800 | mystery-mountain-winter-park | doubled | (unnamed run 4) ~ Raven's Run | the slope of the beginner tow, from its top to its base; the black run comes out beside it |
| 803 | poiana-brasov | doubled | (unnamed run 8) ~ Drumul Roșu | the second line is the harder one: nothing looks easier than it is |
| 807 | saas-grund | dead end | Heimfahrtpiste Saas-Balen | ends in a valley, a village or a car park, away from every lift; the app gives no way back from its end |
| 820 | huff-hills | doubled | Northwest Face ~ Snowshoe | two lines side by side on one slope or meeting at a junction, with the same rating |
| 823 | mount-hermon-centro-de-esqui-monte-hermo | doubled | (unnamed run 16) ~ (unnamed run 4) | a red run comes out on the last 152 m of a green one; a green run leads in and another leads on. Nobody has checked these ratings with the resort |
| 831 | tschiertschen | dead end | Freeride Praden | ends in a valley, a village or a car park, away from every lift; the app gives no way back from its end |
| 831 | tschiertschen | doubled | (unnamed run 53) ~ Furgglis | two lines side by side on one slope or meeting at a junction, with the same rating |
| 851 | saariselka-laskuttelukeskus-sport-saaris | dead end | (unnamed run 4) | no longer on the live map |
| 873 | hochkossen-unterberghorn | doubled | (unnamed run 6) ~ (unnamed run 7) | two lines side by side on one slope or meeting at a junction, with the same rating |
| 891 | arai-snow | lift end | Arai Gondola (base) | no run is drawn down to its base |
| 891 | arai-snow | lift end | Sanroku 1st Lift (base) | no run is drawn down to its base |
| 895 | crystal-ridge-rock-snowpark | doubled | Freestyle Terrain ~ Ridge Runner | terrain park on the listed run: the harder sign is on the park |
| 920 | didveli | unreachable | Panorama 1 | starts above or away from the lifts: reached on foot or through a gate; the app says it finds no way, which is on the safe side |
| 921 | galsterberg | dead end | Talabfahrt nach Pruggern | ends in a valley, a village or a car park, away from every lift; the app gives no way back from its end |
| 930 | mount-pleasant-of-edinboro | doubled | Concord Glade ~ Revere's Ride | two lines side by side on one slope or meeting at a junction, with the same rating |
| 940 | unterberg | dead end | Talabfahrt | ends in a valley, a village or a car park, away from every lift; the app gives no way back from its end |
| 953 | mount-gull | doubled | Bunny Hill ~ Quarterback | two listed runs side by side (green and blue) |
| 956 | otis-ridge | doubled | John's Cliff ~ Ridge Run | two listed runs that come together; each shows its own rating |
| 981 | kralicak | unreachable | Freeride Sušina | starts above or away from the lifts: reached on foot or through a gate; the app says it finds no way, which is on the safe side |
| 984 | macugnaga-moro | lift end | Funivia Macugnaga-Alpe Bill (base) | cable car from the village |
| 986 | marmolada | dead end | Serrai di Sottoguda | ski route through the gorge to Sottoguda village, in twelve pieces; the app gives no way back from its end |
| 986 | marmolada | lift end | Coston d’Antermoja - Serauta (base) | cable car sections: the next one starts there |
| 986 | marmolada | lift end | Malga Ciapela-Coston d’Antermoja (top) | cable car sections: the next one starts there |
| 991 | skizentrum-pfronten | doubled | (unnamed run 2) ~ Familienlift-Abfahrt | two lines side by side on one slope or meeting at a junction, with the same rating |
| 997 | brunnalm-st-jakob | doubled | (unnamed run 12) ~ 2 | flat 135 m (7 % steep) that the blue run 2 and a red run share |
| 1001 | hida-nagareha | doubled | (unnamed run 10) ~ (unnamed run 9) | a flat link drawn once for each direction: both lines are needed |
| 1005 | kolasin-1600 | dead end | (unnamed run 18) | a guessed blue line of 2.7 km that leaves the resort; probably towards Kolašin 1450, which has its own map |
| 1022 | fairmont-hot-springs | dead end | Ski Out | ends in a valley, a village or a car park, away from every lift; the app gives no way back from its end |
| 1064 | sachty | doubled | (unnamed run 2) ~ Turistická | two lines side by side on one slope or meeting at a junction, with the same rating |
| 1074 | anilio-metsovo | doubled | P1 ~ P4 | two lines side by side on one slope or meeting at a junction, with the same rating |
| 1083 | severni-svahy | lift end | Doppelmayr I. (base) | no run is drawn down to its base |
| 1085 | utah-olympic-park | lift end | Nordic Chairlift (base) | not a lift for the runs, by its name (ski jumps, cross-country) |
| 1085 | utah-olympic-park | lift end | Freestyle Chairlift (base) | not a lift for the runs, by its name (ski jumps, cross-country) |
| 1133 | kampenwand | lift end | Steinlinglift (top) | small tow with no run drawn at its top |
| 1134 | kandersteg | doubled | (unnamed run 10) ~ (unnamed run 24) | two lines side by side on one slope or meeting at a junction, with the same rating |
| 1168 | kasprowy-wierch | lift end | Kasprowy Wierch Cable Car - section 2 (base) | middle station of the cable car |
| 1168 | kasprowy-wierch | lift end | Kasprowy Wierch Cable Car - section 1 (top) | middle station of the cable car |
| 1179 | adatara-kogen | doubled | (unnamed run 5) ~ (unnamed run 6) | two lines side by side on one slope or meeting at a junction, with the same rating |
| 1181 | centar-ravna-planina-pale-center-ravna-p | doubled | 1, 2 ~ 1a | the second line is the harder one: nothing looks easier than it is |
| 1186 | hochfelln | lift end | Poschleitnlift (top) | small tow with no run drawn |
| 1186 | hochfelln | lift end | Poschleitnlift (base) | small tow with no run drawn |
| 1194 | malenovice | doubled | Dětská ~ Turistická+Kombinovaná | two lines side by side on one slope or meeting at a junction, with the same rating |
| 1197 | nasfjallet | dead end | Skidväg till Lekåsen | link to Lekåsen, not on the list; the directions do get out |
| 1197 | nasfjallet | doubled | Läppen ~ Pannan | two listed runs side by side (blue and red), about 12 m apart where they come together |
| 1206 | stacja-narciarska-laskowa-kamionna | doubled | (unnamed run 1) ~ (unnamed run 7) | slope of the small Polsport tow beside a red run, about 10 m apart. Nobody has checked these ratings with the resort |
| 1209 | tylicz | doubled | (unnamed run 10) ~ (unnamed run 4) | two lines side by side on one slope or meeting at a junction, with the same rating |
| 1229 | aeschiallmend | doubled | (unnamed run 11) ~ (unnamed run 12) | two lines side by side on one slope or meeting at a junction, with the same rating |
| 1271 | zinkenlifte-durrnberg-hallein | unreachable | (unnamed run 17) | starts 0.9 km from the nearest lift top; the app finds no way |
| 1271 | zinkenlifte-durrnberg-hallein | dead end | Verbindungspiste Zinken-Mautstelle Roßfeld | link to the toll station of the Rossfeld road |
| 1332 | immenstadt | lift end | Mittagbahn II (top) | mountain railway from the town |
| 1332 | immenstadt | lift end | Mittagbahn II (base) | mountain railway from the town |
| 1332 | immenstadt | lift end | Mittagbahn I (top) | mountain railway from the town |
| 1332 | immenstadt | lift end | Mittagbahn I (base) | mountain railway from the town |
| 1335 | pallas-hiihtokeskus-pallas | doubled | (unnamed run 10) ~ (unnamed run 14) | two lines side by side on one slope or meeting at a junction, with the same rating |
