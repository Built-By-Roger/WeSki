# Full hand checks, ninth part (#837)

Twelve more North American mountains, after `full-checks-h.md`. Every run on the live map was compared with our stored list of the resort's levels: no difference
at any of the twelve before the corrections below. For eleven of them a second reader read the trail map from the resort's own site without seeing our list or our
map; Pomerelle's map sits on a server that refuses us, so its typed run list was read again instead. Then: joins and climbs (`check_connections.py`,
`whole_check.py`), lifts, and the ski patrol's number from the resort's own pages. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing
here was tried on a real phone. Snowy Range was left out: its robots.txt closes the site to us. Morin-Heights took its place.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Pine Mountain (`pine-mountain-hill`) | the ski jump, named Bulldozer Hill, was a double black run | hidden: the resort's own site calls it a jumping hill and its map shows no such run | Here to There is green on the map, blue kept. Not on ours under those names: Cub's Corner, Cut Across. No patrol number on the pages read |
| Morin-Heights (`morin-heights`) | nothing | nothing | not on ours: the glade Sous-Bois Baldy, the two snow parks, the small slope Skiwi. No patrol number on the pages read |
| Olympia (`sommet-olympia`) | nothing | nothing | the glade Atashtatuk has no level sign on the map, only its name in green; green in the resort's list, so it stays green (steepest 30 m: 21%). No patrol number on the pages read |
| Swain (`swain-snowboard`) | nothing | nothing | no patrol number on the pages read |
| Le Valinouët (`le-valinouet`) | nothing | nothing | La Tremblay is blue on the drawing and black in the key: black kept. La Maltais and La Gauthier stay double black (reasons in the ratings file). Not drawn: La Dany, La Yéti, La Sans-Nom, La Machette, Le Bras Louis, La So-So, La Okami, La Trail à Théo, Secteur Crook. No patrol number on the pages read |
| Showdown (`showdown`) | nothing | nothing | by position three of our names are not the resort's: Erisco is Frisco, Compromise Pass is Pinski Pass, Roundhouse is Dicks Ditch. Forest Service Road 834 (three pieces, 2.9 km) is not on the resort's map and one loop looks outside its boundary; hiding it needs a second resort source. Not drawn or without a name: Muley, Yogo, Molly, Sour Dough Hill, Bovey Headwall. No patrol number on the pages read |
| Snow King (`snow-king-mountain`) | no patrol number | 307-733-7348, printed on the resort's winter trail map | Cougar, Towers and Lower Elk are blue on the map and black in the list: black kept. Cats is green in the list and blue on the map: blue kept. Bear Cat is double black above and single black below; ours is one level, double black |
| Willamette Pass (`willamette-pass`) | four runs the resort does not show (SDN, Backside trees, Bermuda triangle, Dragon's Back); the Eagle Peak Accelerator took 11.5 minutes | the four hidden; the chair takes 4.8 minutes: the resort calls it its high speed detachable chairlift | no patrol number on the pages read |
| Crabbe Mountain (`crabbe-mountain`) | nothing | nothing | the snow cross course is blue on the drawing and black in the list; ours is double black and stays so, like the two snow parks, which have no level. No patrol number on the pages read |
| Pomerelle (`pomerelle-mountain`) | nothing | nothing | the map could not be read. No patrol number on the pages read |
| Le Relais (`centre-de-le-relais`) | no patrol number; L'Hexago took 6 minutes | 418-849-1851, extension 3425, from the resort's code of conduct page; the chair takes 2.8 minutes: the resort calls it "débrayable" | Le Quattro is "débrayable" too, but at its real speed two blue trips get 38 m more black: queue row 995. The map prints numbers only, no names |
| Jackson Creek Summit (`jackson-creek-summit`) | Elkhorn was a double black guess | blue: the resort's mountain report lists it "Intermediate" and its map has a blue square | Flow Park has no name or level on the map. Not drawn: Supercell and the glades listed in the ratings file. No patrol number on the pages read |

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0, the same result in both; the copies are made from the live maps of 2026-12-26.

| Mountain | Copy | Runs lost | Trips lost | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- |
| Pine Mountain | `preview/saved/pine-mountain-hill-chk/` | 0, the ski jump hidden | 0 of 112 | none | none |
| Willamette Pass | `preview/saved/willamette-pass-chk2/` | 0, four hidden | 0 of 264 | 21 green trips to or from the Peak 2 Lift, at most 41 m one level above: they stay on the blue runs Boundary Pass and Southbound, where they used to cut across beside a hidden run | none |
| Le Relais | `preview/saved/centre-de-le-relais-chk/` | 0 | 0 of 364 | none | 3, each 6 minutes, with no extra walking: B-Téléski simple (top) to E-Téléski simple for blue, black and expert |
| Jackson Creek Summit | `preview/saved/jackson-creek-summit-chk2/` | 0 | 0 of 264 | none | none |

No row in `docs/MOUNTAIN_CHECKLIST.md`: `pine-mountain-hill`, `morin-heights`, `sommet-olympia`, `swain-snowboard`, `showdown`, `snow-king-mountain`, `willamette-pass`, `crabbe-mountain`, `pomerelle-mountain`, `centre-de-le-relais`, `jackson-creek-summit`; their check is recorded in `tools/freshness/` only.
