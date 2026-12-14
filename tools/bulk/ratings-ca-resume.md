# Canada ratings (lane B): where it stands

Branch `claude/ratings-ca-1`. Ratings read from each resort's own trail map (method: `docs/ADDING_MOUNTAINS.md`).

Done:
- Whistler Blackcomb: official file only (205 runs). Map not rebuilt here: lane C rebuilds it on `claude/glade-duplicates`. Differences from OpenStreetMap: Surprise (resort black, OSM double), Big Easy (resort blue, OSM green). Not readable, keep OSM: Flute Bowl, North Flute Bowl, Showcase Bowl, School Yard.
- Big White: 94 runs, no differences. Map rebuilt, on the preview.
- Banff Sunshine Village: official file only (128 runs; Lookout, Standish, Goat's Eye maps). A rebuild from fresh OpenStreetMap gave new connection problems (Lower Canyon, B-Line unreachable, Delirium Dive), so the live map was kept; the ratings apply at its next rebuild. One difference: Upper Canyon (resort blue, OSM green). Ecstasy has two parts on the map (black above, blue below); kept black, the harder.
- Lake Louise: official file only (166 runs; 2025 Front Side and Backside maps, low resolution, read at 3x). No rebuild. Differences: Couloir (resort double, OSM black), Saddleback Bowl (resort blue; the map has green, and the resort's green "Saddleback" is the easy way down, so check the name match at the next rebuild). North Cornice read double (agrees with OSM). Spellings for the next rebuild (`map_read.py names lake-louise --write`): Eagles Flight, Lookout, Lower Meadowlark, Maitenance Gully.
- Sun Peaks: official file only (126 runs, 11 connector/ski-out lines put under not_runs; 2026-27 map). No rebuild. Differences: Main Face (resort single black, looked at closely; map and OSM have double), The Spine (resort blue, map black; check at the next rebuild). Printed spellings differ from the map for Chikamichi/Chicamichi, Freddy's/Freddy's Nightmare, Skunk/Skunk Glades, Chute Upper/Lower/Chute (`map_read.py names sun-peaks --write` on rebuild).
- Mount Washington Alpine: official file only (72 runs; skimap's newest map is 2024-25). No rebuild. Differences: Riptide (resort black, looked at closely; OSM and map blue), Access Trail (resort blue; map green; not checked closely). Left out: West Bull (printed blue; the map has Upper/Lower West Bull, not told apart), Wedel's Way and Lower Retirement (no symbol), Terrain Park. Sheet names not printed on the map: Upper/Lower Exhibition, Tyee, Rick's Ride, Schum's Delight, Easy Acres, Sun Road.
- Marmot Basin: official file only (92 runs; 2025 map; double black is a diamond with a chevron beside it). No rebuild. Differences from the map: Tres Hombres (resort single black, looked at closely; map double), Class Is In (resort double; map black), Wallow Traverse (resort blue; map green). Five runs change level part-way (Basin Run, Spillway, Lift Line, Dromedary, Tranquilizer: upper part harder, lower part green); the harder level is kept for the whole run, so check these at the next rebuild. Caribou Knoll Trail has no symbol (put under not_runs).
- Mont-Sainte-Anne: skipped. The only recent skimap map (a 2026 lift replacement plan, 1263 px) shows symbols but no run names; no trail map with names there. Needs the resort's own page (not reachable from here) or another source.
- Kimberley Alpine: official file only (79 runs, read from the numbered key of the 2024 map; double diamonds checked up close: only Jack the Bear, White Pine, Robinson's Ridge). 0 differences from OSM. The built map differs on Anton's (resort black), Buckhorn (blue) and Main (blue), so a rebuild changes those. Spelling: map has "Bradford BVLD", resort "Bradford BLVD".
- Le Massif: official file only (50 runs, 2024 map; French names, partly cut off by snowflake icons, fixed to the sheet's spelling where clear). Not a full read: the helper skipped tiles it judged empty and 51+ runs of the sheet are named, so a second pass over the lower and left tiles could add runs. Uncertain: La Misaine and La Pointue appear in blue and black on the map (harder kept for the whole run), La Combe (a green "La Comb" was dropped), La Racine (read green, OSM blue: left out), La Desjardins (resort blue, map green). Differences from the built map: La Charlevoix (Bas) double.
- Mont Blanc (QC): skipped. Skimap only has a bike park map (Zone MbPark) and an uphill map; no ski trail map.
- Marble Mountain: official file only (41 runs, 2026 map, numbered key; double diamonds checked up close: Hot Dog, MacLeod Nine, Boomerang, Humber View, Autobahn, Ugly Stick). 0 differences from OSM. The resort's 2026 map removes Rogue Wave, which our map still shows (existence rule in `docs/MAP_CONFIG.md`: hide it at the next rebuild). Tuckamore Tangle is not on our map.

Next, biggest first (Canadian mountains still without official files, by run count): Mt Baldy Family, Hudson Bay Mountain, Powder King, then the rest. List: Canadian entries of `public/data/index.json` without `tools/official/<id>.json`, sorted by `trails`.

Notes: read the map's own spelling before renaming (a reader turned "Boutry's Bowl" into "Bounty's"); remove stray held maps from `public/data` before `npm test` (a leftover les-portes-du-soleil made the route speed test fail).

- Hudson Bay Mountain: done (44 runs, resort trail map skimap 45451, 0 differences from OpenStreetMap). Official file only. Lower Gully: resort blue, built map green (fixes itself on the next rebuild). Not on built map: Bob's Your Uncle, Seven Sisters Glades, Smoke Chaser, Trail to Town, Twinkle Bowl, Whitefang. Cabin Runs (no level symbol) and Name That Run left out. Next: Mt Baldy Family, Powder King, Sommet Saint-Sauveur.

- Mt Baldy Family: done (34 runs, 2025 map skimap 49223, 0 differences from OpenStreetMap; no double blacks). Official file only. Spelling to fix on next rebuild: Fairweather, Forney's Glades, Hulton's Hollow, J.J. Short Cut, Southridge Trail. Built map has runs the resort map does not show (Dash, Elevator, Snags, The Chutes, Wizard, Cascade): owner/rebuild decision, not touched. Next: Powder King, Sommet Saint-Sauveur, Sasquatch.

- Powder King: done (37 runs from the numbered key of the 2024 map, skimap 30095, which is clear; resort blue where the built map has green: Around the Horn, I Will Bypass, Roll Over Beethoven (Lower)). Official file only. Map prints "Lower Abbey" (built map "Lower Abbey Road"); Jim's Way and Elevator Shaft are not on the resort map. Next: Sommet Saint-Sauveur, Sasquatch, Manning Park.

- Sommet Saint-Sauveur: done (34 runs, 2026 painted map skimap 42100; 0 differences from OpenStreetMap on the 32 runs OSM rates, reader's first pass only). Official file only. Left out: the three "Transit" connectors (unclear), Sous-bois (glades label), park/tube areas. Kingsbury printed twice (black and blue; renamed from Est/Stadium): harder (black) kept, built map shows blue. Next: Sasquatch, Manning Park, Owl's Head.

- Sasquatch Mountain: done (31 runs, 2025 map skimap 45481, read by line colour and checked at 2x). Resort legend has only beginner/intermediate/expert (no double black), so Angel, Kitchen Wall and The Face (OpenStreetMap double, resort expert) were left out of the file and keep OpenStreetMap's harder level. Coagi's (name unclear) left out. Official file only. Next: Manning Park, Owl's Head, Sommet Olympia.

- Manning Park: done (35 runs from the numbered key of the 2025 map, skimap 40966; 0 differences from OpenStreetMap). Official file only. Built map has a second "Crossover" (blue) beside "Cross Over" (green on the resort map); map prints "Out Apple Bowl" (built: Outer Apple Bowl), Tower Six (built: Tower 6); Six-Inch not on the resort map. Next: Owl's Head, Sommet Olympia, Le Valinouet.

- Owl's Head: done (52 runs from the numbered key of the 2026 map, skimap 48786, key read cleanly). Differs from OpenStreetMap: Fleur de Lys black (OSM blue), La Traverse blue (OSM green), Lake View blue (OSM black), Porc-Épic green (OSM blue). Official file only. 22 runs on the resort map are not on the built map (mostly the new double-black glades: Falaise, Falaise du Sud/Nord, Abîme, Magog, Oz, Rodéo, L'Urubu, Vestibule, Bois du loup, Hou-Hou and others): the mountain needs a rebuild (owner/lane decision). Built map has Cindy's Slip, Home Run, Link, Peak, Kamikaze that the resort map does not list. Next: Sommet Olympia, Le Valinouet, Crabbe Mountain.

- Sommet Olympia: done (35 runs, 2025 painted map skimap 35012; 0 differences from OpenStreetMap on the 32 it rates, so the first reader pass is backed by OSM). Official file only. Built map spells "L'intermediaire" (map: L'Intermédiaire). Next: Le Valinouet, Crabbe Mountain, Centre de ski Le Relais.

- Le Valinouet: done (36 runs from the clear numbered key of the 2026 map, skimap 45253). Differs from OpenStreetMap: La Tremblay black (OSM blue), La Lajoie blue (OSM black), La Fontaine black (OSM double), La Bégin blue (OSM green); built map also has La Blackburn green vs resort blue. Official file only. The built map still carries the old number-prefixed names ("6 - Bosses - La Gagnon", "10 - Jumps - La Turcotte", "04 - La Dufresn" ...) so 20 of the 36 runs only match after a rebuild with those names renamed to the resort's (La Gagnon, La Turcotte, La Dufresne, ...); spelling La Gautier -> La Gauthier, La Ruisseau -> Le Ruisseau. Rebuild/rename not done. Next: Crabbe Mountain, Centre de ski Le Relais, Morin Heights.

- Crabbe Mountain: done (30 runs from the numbered trail guide, skimap 49839; legend zoom-checked). Runs shown with two levels in the key kept at the harder one: Dave's Dream (blue), The Glades (black), Elgee's Bumps (black), Harold's Fun Run (double). Slam Dunk double (OSM black). Snow Cross Course left out (resort black, OSM double: keeps the harder). Official file only. Next: Centre de ski Le Relais, Morin Heights, Mount Timothy.

- Centre de ski Le Relais: skipped. The 2026 map (skimap 45252) only shows run numbers (1, 1A, 2B, 10B ...) with symbols and no names or key to the numbers (names are behind a QR code), so ratings cannot be matched to runs without guessing. Needs a map with names.

- Morin Heights: done (32 runs, 2025 painted map skimap 35787; 0 differences from OpenStreetMap, first pass only). Official file only. Left out: the SNOPRK park trails, Sous-bois Baldy, "Skiwi" (a lift label), La Ruelle's upper duplicate. Next: Mount Timothy, Misery Mountain, De Mont Édouard.

- Mount Timothy: done (32 runs, 2023-26 map skimap 39115; the map has no legend, symbols read as green/blue/black, with the four top runs Gun Barrel, Rodeo Drive, Shotgun, Bull Rider marked with a doubled diamond, matching OpenStreetMap's double). Choker and Sluice Box show a single symbol (OSM double): left out so they keep the harder level. Official file only. Next: Misery Mountain, De Mont Édouard, Garceau.

- Misery Mountain: done (25 runs from the numbered key of the 2023 map, skimap 23638, zoom-checked). Differs from OpenStreetMap: Rogers Pass black (OSM blue), Minor Diversion green (OSM blue); Upper Rotary blue vs built map green. Official file only. Built map has Autum's Gape (map: Autumn's Grace), Always Fresh, Rombough Road and four unnamed numbers the resort does not name. Next: De Mont Édouard, Garceau, Shames Mountain.

- De Mont-Édouard: done (37 runs from the numbered table of the 2025 downhill map, skimap 42029; the first map listed, 46310, is the backcountry sector map). Names written without accents to match the built map's spelling. Runs sold in parts (La Desjardins part 1 double, part 2 black, part 3 blue; La Trinité parts all black): the whole run kept at the harder level (double for La Desjardins). Differs from built map: La Tabatière double (built black). 0 differences from OpenStreetMap. Built map misspells Facine/Joinquerose/Pass de Roches/Suprenante and lacks many runs the resort lists (La Janel, La Windigo, La Koala, La Mycélium, La Robin des Bois, etc.): needs a rebuild. Official file only. Next: Garceau, Shames Mountain, Mont Ste Marie.

- Garceau: done (34 runs from the numbered table of the 2024-26 map, skimap 31711; symbols zoom-checked). IMPORTANT: the built map shows Kamikaze, Les Cimes, Sous-Bois as green, Sortilège as blue, Rapide XL and Marcel-Gauthier as blue/less than the resort's double/single black, so these need the official file applied (a rebuild/preview) soon. Marcel-Gauthier has 3 parts (blue, black, blue): the whole run kept at black; Chiquita 1 written as "Chiquita". Official file only. Next: Shames Mountain, Mont Ste Marie, Touristique du Massif du Sud.

- Shames Mountain: done (28 runs, map skimap 27575, no legend: levels read from line colour green/blue/black, checked at 1.6x; 0 differences from OpenStreetMap apart from Hangover, left out because the map shows single black and OSM says double, so it keeps the harder). Official file only. Built map spells Gully Jumper, Junior's Jungle, Kermodel Kut, Millenium (resort prints Gulley Jumper, Junior's Jingle, Kermodie Kut, Millennium; Boa and Cobra are missing from the built map). Black-text area labels (Deliverance, Billey's Buffet, Play-Dee-Um, The Void) have no line and were left out. Next: Mont Ste Marie, Touristique du Massif du Sud, Beaver Valley.

- Mont Ste Marie: done (19 runs, 2023-26 map skimap 24440, read from the colour of each run's name tag and zoom-checked; 0 differences from OpenStreetMap). Official file only. The map prints "Carroussel" and "Carroll-Ann" (built map: Carrousel, Caroll-Ann): the file keeps the resort's spelling, so these 3 only match after a spelling fix. Left out (purple trekking or unclear): Crescendo, Serpent, Sous-bois, rue Radar, Chemin du Radar, Sudermann Ridge. Next: Touristique du Massif du Sud, Beaver Valley, Camp Fortune.

- Touristique du Massif du Sud: done (26 runs, 2025 map skimap 33979; the map has no legend: name colour matches level, numbered signs are squares/diamonds, and the red "secteur extrême" block with its double-diamond sign holds loin-loin, cachetière, la merveille, la surprenante, la délinquante, le septième ciel, la cathédrale = double, same as OpenStreetMap). Resort blue where OSM says green: La Villageoise, La Mistrale. Left out so OSM's harder level stays: La Cloche (resort black, OSM double) and Forêt du Sasquatch (glade zone, resort blue, OSM black). Official file only. 10 listed runs are not on the built map under those names (La Bipolaire, La Criminelle, La Polaire, La Skinusite, Pow Pow, ...): needs a rebuild check. Next: Beaver Valley, Camp Fortune, Chantecler.

- Beaver Valley: done (27 runs from the printed trail list of the 2026 map, skimap 45563 page 1; list rendered at 300 dpi). Only difference from OpenStreetMap: Eager Beaver green (OSM blue). Official file only. Not on the built map: Hutchinson Highway, Long John, Paradise (new runs). Next: Camp Fortune, Chantecler.

- Camp Fortune: done (25 runs, 2025 map skimap 36686, legend zoom-checked; 0 differences from OpenStreetMap). Official file only. Not on the built map: Alexander, McDonald, Monkey Trail (resort lists them). Next: Chantecler, then the remaining small Canadian mountains from the list.

- Chantecler: done (24 runs from the numbered key of the 2023 map, skimap 28389; double diamonds zoom-checked: Le Sous Bois, La Rebelle, L'À-Pic-Bois, Le Rocher, Alexandre Despatie, L'Extrême, La Villard; Kamikaze and François Jodoin single). 0 differences from OpenStreetMap except La Pratique: the key shows green (58) but OSM says black, two levels apart, so it was left out for a human look (our map keeps black). Official file only. Next, by size: Horseshoe Valley, Mont Gabriel, Pass Powderkeg, Canyon Red Deer, Mont Cascades, Brimacombe.

## Horseshoe Valley: skipped
Both resort maps on skimap (2017 and 2023) show "The Heights" layout with names (Chalet Schuss, Hot Shot, Huronia...). The built map has completely different horse-themed names (Bronco, Canter, Pony Express...), so 0 of 24 runs match. Not safe to guess a link between them. Needs a rebuild from current OSM/resort data first, then rating from the matching map. Next: mont-gabriel.

## Mont Gabriel: done (24 runs, 0 differences with OSM)
Source: Sommet Gabriel 2025 painted map (skimap 35013). Left out: plain "La Caribou" (the map only shows Sous-bois La Caribou) and "La 15" (not on the built map). Next: pass-powderkeg.

## Pass Powderkeg: done (27 runs, 1 difference with OSM: Angel blue per resort, OSM green)
Source: resort map 2023 (skimap 37727), numbered list with colours and double-diamond marks. Peak-A-Boo is not on the built map. Next: canyon-red-deer.

## Canyon Red Deer: done (21 runs)
Source: resort map 2021 (skimap 23102). Holiday, Waskasoo and Dog Leg show both a blue and a black symbol: kept black (harder). Left out: Deerfoot (resort black, OSM green: two levels apart, needs a check), Karl's Mistake (symbol unclear), Springbox (not on the resort map). Wineskin blue (OSM green). Next: mont-cascades.

## Mont Cascades: done (21 runs, 1 difference with OSM: Competition double black per resort)
Source: resort ski map 2025 (skimap 36861; the first map listed, 44366, is the waterpark summer map and has no runs). Upper/Lower Hogan covered by Hogan (not listed separately); "Detour Detour" not on the resort map. Next: brimacombe.

## Brimacombe: skipped
Both resort maps on skimap (2016, 2018) mark runs with numbers only; the key with names is not on the map, so no run can be matched to the built map by name. Needs the resort's own trail list (not found). Next: vallee-bleue.

## Vallée Bleue: done (23 runs)
Source: resort map 2024 (skimap 34858). Left out La Débarque (icon looks wider than the others, OSM double: kept OSM). Forêt des Frimousses is listed twice (18A blue, 18B green): kept blue. Sous-Chaise is not on the built map. Next: montcalm.

## Montcalm: skipped (needs a rebuild first)
The built map names runs with number prefixes ("1. Début", "7. Compétition") and has no OSM ratings, so official names (Début, Compétition...) match none of the 22 runs. Read from the resort ski map 2024-26 (skimap 41677) before dropping: Début, Promenade, Perfection, La traverse, Bonbon Haut/Bas, Cantel, Le passage green; Détour, Olympic, Nancy Greene, Grande-Allée, Tout Croche, L'École, Cat, Sous-Bois XL, Zip-Zap, Mash-Up, Lucky's, Forêt enchantée blue; Short Cut, Mur, Pitch, Compétition, Cachette, Tornade black. Rebuild the map with clean names, then write the official file. Next: calabogie-peaks.

## Calabogie Peaks: done (19 runs, 1 difference with OSM: O'Brien's black per resort map, OSM blue)
Source: resort map 2025 (skimap 37877), colours only (green/blue/black, no double marks; the map image is small). Left out Dilon's Dip (shown in the snow-park colour). Next: dagmar.

## Dagmar: done (14 runs, 0 differences with OSM)
Source: resort map 2024 (skimap 30321). The six runs the resort lists as terrain park (Puppy Pound ... Compound) are left out. Next: mount-cain-alpine-park.

## Mount Cain: done (20 runs, 0 differences with fresh OSM; built map has Kokanee and Ridge easier than the resort)
Source: resort map 2025 (skimap 45480). Ridge shows blue and green, Kokanee green and black: harder kept. "4 x 4" is not on the built map. A rebuild would pick these up. Next: sommet-edelweiss.

## Sommet Edelweiss: done (18 runs, 0 differences with OSM)
Source: resort painted map 2025 (skimap 37157). Left out Top Notch and Transit Sommet (no clear symbol). Next: belle-neige.

## Belle Neige: done (18 runs)
Source: resort map 2025 (skimap 34867; found under area 105). Orignal, Dynamique (built as Dynamite) and Pic-Bois have the wide double-diamond icon. Left out Cocotte (resort green, OSM black: two levels apart, needs a check). Next: centre-vorlage.

## Centre Vorlage: done (18 runs, 1 difference with OSM: Arcade blue per resort, OSM black)
Source: resort map 2025 (skimap 45544, PDF with numbered list). Park/touring/bike runs not rated. Next: du-mont-gleason.

## Mont Gleason: done (15 runs)
Source: resort map 2025-27 (skimap 42103). Several runs are named by number on both the map and the built map (1a, 4, 7, 8...). Resort says Ling, MRC d'Arthabaska, Cascades, Victoriaville and La Côte à Georges are black; OSM and the built map have blue. Left out run "1" (resort blue, built map black: the number could be a different line) and 2b/6a (not on the resort map or the built map). Next: lakeridge.

## Lakeridge: done (17 runs, 1 difference with OSM: Upper Chute blue per resort, OSM black)
Source: resort map 2025 (skimap 36853). Mogul Alley and Rieky's Run have the double-diamond icon. Park/tube runs not rated. Next: madawaska-mountain.

## Madawaska Mountain: done (17 runs, 0 differences with OSM)
Source: resort map from skimap (2015 version, id 10710; newest available). Deer Alley (green) is not on the built map. Next: snow-valley.

## Snow Valley: done (17 runs, 0 differences with OSM)
Source: resort map 2019-24 (skimap 28310). Family Hill/Front Hill/Recken Run are built as Family/Front/Reckon Run. Next: hockley-valley.

## Hockley Valley: done (14 runs, 0 differences with OSM)
Source: resort map 2023-26 (skimap 28237). Nosedive has the double-diamond mark. Magic Carpet/terrain park not rated. Next: mystery-mountain-winter-park.

## Mystery Mountain: done (15 runs, 0 differences with OSM)
Source: resort map (skimap 36887, drawn 2015). Raven's Run shows both green and black marks: kept black. Polar Bear (built as one run, map has Polar Bear 1 blue and 2 black) left out; Halfpipe not on the built map. Next: phoenix-mountain.

## Phoenix Mountain: done (16 runs, 0 differences with OSM)
Source: resort map 2024 (skimap 37356; photo of the trail-map sign, numbered list read at 4x). "Gulch" is the resort's Don's Gultch. Not on the built map: Doumont Alley, Kim's Kitchen, Glenside Trail, Gold Drop. Next: eastlink-park.

## Eastlink Park: done (15 runs, 0 differences with OSM)
Source: resort map 2020 (skimap 20040, PDF with numbered list). JAGway and Over The Edge (black on the resort map) are not named that way on the built map. Next: fairview-hill.

## Fairview Hill: done (12 runs, 2 differences with OSM: Green Island and Scotswood Way black per resort, OSM blue)
Source: resort map (skimap 6247, PDF with a numbered key; the colours of the numbered marks come from the photo map 14307). Golden Meadow and Hines Creek Highway are not on the built map; Bluesky is a terrain park (not rated). Next: glen-eden.

## Glen Eden: done (15 runs, 0 differences with OSM)
Source: resort map 2025/26 (skimap 45547). Quarry Run and Scimitar are terrain park (not rated). Next: harper-mountain.

## Harper Mountain: done (14 runs, 0 differences with fresh OSM; built map has Pioneer blue but resort and OSM say double black)
Source: resort map 2020 (skimap 20370). Cliffhanger and Pioneer have the double-diamond mark; Funpipe/Blowdown not on the built map (Blowdown is double on the resort map). Pioneer needs a rebuild to show correctly. Next: la-tuque.

## La Tuque: done (14 runs, 1 difference with OSM: Latuquoise à bosses black per resort)
Source: resort map 2025 (skimap 44357, PDF with numbered key). Left out Latuquoise (1A, resort blue, but the built map has it black and may be a different line). Promenade and Sapinière are green on the resort map (built map blue). Sous-bois Desjardins black. Next: saint-bruno.

## Saint-Bruno: skipped
The resort's 2023-24 maps on skimap (north and south sides) mark runs with numbers (1, 4a, 9a, 15a...) and no name key, and the built map names runs differently (Bassin, La Couture...). No safe match. Needs the resort's own trail list. Next: chicopee.

## Chicopee: done (13 runs, 0 differences with OSM)
Source: resort maps 2025 (skimap 37413 front, 37414 back). The Park is terrain park (not rated). Next: hidden-valley-highlands.

## Hidden Valley Highlands: done (11 runs, 0 differences with OSM)
Source: resort map 2026 (skimap 44912). Left out Dutchman's Glades (glade marker unclear), Chalet Chute and Pucker Up (not labelled on the map). Next: mont-grand-fonds-quebec-f5eaf0.

## Mont Grand-Fonds: done (13 runs, 0 differences with OSM)
Source: resort map 2026-27 (skimap 49232, numbered key with double-diamond for La Chouenneuse and Nagano). Left out "Tom-Pit-Chevaux" (the resort has Pit-Cheveaux blue and Tom green; the built name merges them). Next: mont-orignal.

## Mont Orignal: skipped
The resort map on skimap (2023, id 30106) numbers every run (2, 4, 9, 16A...) and has no name key; built names are Abénaquis, Beauce, Chaudière... No safe match. Needs the resort's own trail list. Next: fairmont-hot-springs.

## Fairmont Hot Springs: done (12 runs, 0 differences with OSM)
Source: resort map 2024 (skimap 30090, PDF; colours only). Ski Out is a cat track not rated by colour. Next: poley-mountain.

## Poley Mountain: done (13 runs, 0 differences with OSM)
Source: resort map 2025-27 (skimap 49229, PDF with colour-coded lists). Glades listed in the resort's list (Big Bill's, L'Acadienne, Lloyd's, Star) are not rated here. Next: medicine-lodge.

## Medicine Lodge: done (11 runs, 1 difference with OSM: Sidewinder blue per resort, OSM black)
Source: resort map from skimap (id 23426; the scan is rotated sideways). Names use the built spelling (Truck & Go, Maskeptoon, Beddoes Bottom). Short & Sweet, Liftie's Way, Big Easy, Roller Coaster, Far Out are on the resort map but not on the built map. Next: mont-habitant.

## Mont Habitant: skipped
The resort maps on skimap (2023, 2025) mark runs with numbers only (1, 2, 3 ... 10) and have no name key; built names are Bonbon, Caribou, La Cabane... No safe match. Needs the resort's own trail list. Next: sunridge.

- Sir Sam's: done (9 runs, Oct 2022 map skimap 25467). Official file only. Differences from the built map: Birdwatcher (resort black, map blue), Cross Track and Lower's Lane (resort blue, map black). Left out: Dingle Ridge Run (label on the map is cut off), Overpass (not on the map). Next: sunridge, mont-rigaud, winsport, long-lake, de-du-mont-bellevue.

- Sunridge: done (10 runs, 2026-27 map skimap 49219, legend lists colours; 0 differences from the built map). Official file only. Prairie Chicken and Whitetail are not on the resort map (existence question for the owner or next rebuild). Next: mont-rigaud, winsport-canada-olympic-park, long-lake, de-du-mont-bellevue.

- Mont Rigaud: done (7 runs, winter 2026/27 map skimap 43628, numbered legend; 0 differences from the built map). Official file only. The resort also shows Nestlé, Siffleux, Écureuil, Urubu, Pic Bois and learning-zone runs that are not named in the built map. Next: winsport-canada-olympic-park, long-lake, de-du-mont-bellevue.

- WinSport Canada Olympic Park: done, small (2 runs: West Main green, East Main blue; 2025-26 map skimap 49220; 0 differences from the built map). Left out: Alpine Pitch and World Cup Mogul Pitch (black diamonds, but at map size I could not tell which line is which or single from double). Next: long-lake, de-du-mont-bellevue.

- Long Lake: skipped (built map's runs are named only Black, Blue, Green; the newest skimap map is from 2016). De du Mont Bellevue: skipped (one built run, "Piste 1"; nothing to match).

End of the Canadian list: every live Canadian mountain with a built map now has an official file or a recorded reason for skipping (Mont-Sainte-Anne, Mont Blanc, Centre de le Relais, Horseshoe Valley, Brimacombe, Montcalm, Saint-Bruno, Mont Orignal, Mont Habitant, Long Lake, De du Mont Bellevue). Skipped ones need a map with names, or a rebuild with clean names.
