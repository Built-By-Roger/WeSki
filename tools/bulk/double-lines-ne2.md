# Two lines on each other with different levels (2026-12-23)

Why: at Anzère a red line without a name lay exactly on a black run, so directions could send a red skier down the black.
All live maps were searched by script for two shown lines within 9 m of each other for 40 m or more, both downhill the same way, with different levels: 1,071 pairs on 494 mountains. Most are junctions, where two runs meet or part. The 42 maps waiting on the preview were searched the same way.

## Corrected: the easier line is a copy of the harder run

Each lies on the harder run for its whole length, within about 4 m unless the last column says otherwise. Harder only. Each copy on the preview is the live map with nothing but these ratings changed.

| mountain | line | length | was | now | the run it copies | what decides it |
| --- | --- | --- | --- | --- | --- | --- |
| anzere | 1027640246 | 133 m | red | black | Les Masques supérieur 1130588557 | the resort's piste report (infosnow.ch, 2026-12-22): black |
| planai-hochwurzen | 172672379 | 249 m | blue | black | Skiweg zur Jagerabfahrt 1583795215 | black in the ratings file; the line starts and ends only on this run |
| planai-hochwurzen | 1009649559 | 61 m | blue | black | the same run | the same |
| rifflsee | 133135169 | 133 m | blue | red | Rifflsee Talabfahrt 712552152 | the resort's status report: red |
| skilift-altenberg | 470848538 | 369 m | green | red, marked as a guess | unnamed 153915909 and 243815312 | no resort list; the two red lines cover it from top to bottom |
| whistler-blackcomb | Zurdell's Glades 1314954226 | 528 m | blue (guess) | black (guess) | Zudrell's 1170354184 | the same glade by name, about 12 m apart; not on the resort's list |
| whistler-blackcomb | Wolverine Trees Glades 1314954228 | 475 m | blue (guess) | black (guess) | Wolverine Trees 1283358048 | the same, about 8 m |
| whistler-blackcomb | Coyote Trees Glades Area 1319372385 | 258 m | blue (guess) | black (guess) | Coyote Trees 1171599257 | the same, about 9 m |

The three at Whistler came from the review of the 150 busiest mountains. The first search left them out because directions
count a guess one level harder. A second search took in guesses, and runs of the same name up to 25 m apart: nothing more.

Two others from that review are not copies. Adelboden: "Chatzenhubel - Bergläger" only meets "Sillerenbühl - Bergläger" at
its foot. Le Grand Domaine: "Pierrafort" (1463898332, green, 243 m, not listed) runs mostly 9 to 25 m beside the foot of the red
Combe du Mottet; look at the resort's map at the rebuild.

So that a rebuild keeps them: anzere in its ratings file; planai-hochwurzen, rifflsee and whistler-blackcomb are written by `do_merge.py`, because other branches changed those files; skilift-altenberg has no ratings file, so its config leaves the green copy out at the next rebuild (look at the join between the two red lines then).

## Partly on a harder run: raised

Unnamed, not on the resort's list, more than a third of the way on a red run: the whole line is red now, marked as a guess.

| mountain | line | length | shared | on | was | now |
| --- | --- | --- | --- | --- | --- | --- |
| mayrhofen-hippach | 829729693 | 383 m | 175 m | Penken Standard (331853332) | blue | red (guess) |
| les-marecottes | 465038002 | 305 m | 120 m | Le Vélard (465038003) | blue | red (guess) |

Hakuba Cortina's 1453336419 stays red although 285 of its 659 m lie on the black Warabidaira Course: red is the level the resort's own map gives it.

## Partly on a harder run: to cut at the next rebuild

Not changed; they wait in the rebuild queue. Until then directions can use the easier line on the shared part.

| mountain | line | its level | length | shared | on | its level |
| --- | --- | --- | --- | --- | --- | --- |
| whistler-blackcomb | Pony Trail - Upper (48083145) | green | 1099 m | 305 m | Little Red Run (48083089) | blue |
| saalbach | unnamed 29831452 | blue | 2198 m | 140 m | unnamed 1422714336 | red |
| deer-valley | unnamed 10160059 | green | 997 m | 285 m | Solace (261447174) | blue |
| 4-vallees-verbier-la-tzoumaz-nendaz-veys | Moneyeu (130309764) | blue | 2218 m | 215 m | Pissevache (256810884) | red |
| le-grand-domaine | Passage de la Cascade (662888687) | blue | 629 m | 175 m | Lanchettes (1221952337) | red |
| mammoth | Saint Moritz (87096639) | green | 737 m | 225 m | Mambo (87096658) | blue |
| roccaraso-rivisondoli | unnamed 767912672 | blue | 1231 m | 215 m | Paradiso (776931422) | red |
| three-summits | Wildside Cat Track (1357899169) | blue | 941 m | 255 m | Central to West Upper Crossover (391450591) | black |
| three-summits | Wildside Cat Track (1357899169) | blue | 941 m | 80 m | unnamed 1464263524 | black |
| anzere | unnamed 1027700518 | blue | 66 m | 45 m | Audey (1027700522) | black |
| hafjell (waiting rebuild) | unnamed 1249512781 | green | 61 m | 50 m | unnamed 264023309 | red |
| kals-matrei (waiting rebuild) | 12a (1576745449) | red | 396 m | 45 m | unnamed 31185494 | black |
| brandnertal-brand-burserberg (waiting rebuild) | unnamed 47460764 | blue | 1846 m | 285 m | unnamed 31693250 | red |
| riesneralm-donnersbachwald | unnamed 398009943 | blue | 5424 m | 300 m | Familienschuss (100071738) | red |
| kreischberg | unnamed 404709495 | blue | 1101 m | 380 m | unnamed 404709535 | red |
| nax-mont-noble | Baby Dzorniva (918328530) | blue | 202 m | 90 m | La Pastorale (524504409) | red |

## Left as they are: two named runs that share a stretch

100 m or more together. Both levels are noted for the rebuild. Most of these runs are on the resorts' lists with the levels shown; the shared stretch itself was not looked up on each resort's map.

| mountain | easier run | level | harder run | level | together |
| --- | --- | --- | --- | --- | --- |
| whistler-blackcomb | Bear Cub - Lower | green | Dave Murray Downhill - Upper | black | 100 m |
| whistler-blackcomb | Catskinner Traverse | green | Stoker Bumps | black | 105 m |
| whistler-blackcomb | Franz's | blue | Dave Murray Downhill - Lower | black | 205 m |
| courchevel-meribel | Plan Fontaine | green | Murettes | red | 140 m |
| park-city | Alpenglow | blue | Specter | black | 140 m |
| park-city | Apex Ridge | blue | Rendezvous Bowl | black | 100 m |
| val-gardena-groden-gherdeina | Leo Demetz - Sanon | blue | Leo Demetz - Mezdí | red | 135 m |
| espace-diamant | Chapelle | blue | Sangliers | red | 115 m |
| espace-diamant | La Criée | blue | Ballevard | red | 180 m |
| palisades-tahoe | Sunnyside | blue | The Slot | double black | 115 m |
| alta-snowbird | Bananas | blue | Gadzooks | black | 205 m |
| saalbach | Zehner-Standardabfahrt | blue | Seekar Abfahrt bis Zehnerlift | red | 100 m |
| deer-valley | Green Monster | green | Age of Reason | blue | 190 m |
| deer-valley | Green Monster | green | Carbenite | blue | 320 m |
| serre-chevalier | Marteau | blue | Casse du Boeuf | black | 360 m |
| 4-vallees-verbier-la-tzoumaz-nendaz-veys | Greppon Blanc 1&2 inf. | red | Greppon Blanc 3 | black | 110 m |
| kitzski | Kaser | blue | Ochsalm | black | 135 m |
| kitzski | Pass Thurn Direktabfahrt | blue | Hartkaser mittel | red | 140 m |
| beaver-creek-arrowhead-mountain | Cinch | green | Gold Rush | blue | 110 m |
| beaver-creek-arrowhead-mountain | Intertwine | green | President Ford's | black | 170 m |
| estacio-d-esqui-baqueira-beret | Eth Coret | red | Deth Lac de Baciver | ski route | 115 m |
| st-anton-st-christoph-stuben | Hopplweg | blue | Grün - St. Anton | red | 115 m |
| st-anton-st-christoph-stuben | Skiweg Tanzböden | blue | Steissbachtal Arlenrain | red | 130 m |
| heavenly | Maggie's | green | Ridge Run | blue | 130 m |
| sugarloaf | Whiffletree Egress | black | Burnt Mountain | double black | 100 m |
| telluride | Village Bypass | green | Misty Maiden | blue | 220 m; right: both cross one wide open slope there (photo, 2026-12-24) |
| galibier-thabor | Violettes | blue | Lys | red | 100 m |
| sugarbush | Troll Road | blue | Middle Earth | black | 145 m |
| silver-star-mountain | Comet Trail | green | Big Dipper | blue | 130 m |
| silver-star-mountain | Milky Way | blue | Show Off | black | 120 m |
| super-besse | Bois Joli | green | René Chibret | red | 105 m |
| campiglio-dolomiti-di-brenta | Spinale diretta | red | Nube d'oro | black | 120 m |
| campiglio-dolomiti-di-brenta | Zeledria | blue | Genziana bassa | red | 190 m |
| solden | 3b | blue | 3 | black | 125 m |
| whitefish-mountain | Lacy Lane | blue | Glory Hole | black | 150 m |
| stowe | Switchback | blue | Whitewater Glades | black | 110 m |
| panorama-mountain | Strobl Strasse | blue | Mcintosh Way | black | 170 m |
| purgatory | Hermosa Parkway | green | Deadspike | blue | 100 m |
| mount-snow | Long John | green | Low Traverse | blue | 145 m |
| roccaraso-rivisondoli | Variante Lago D'Avoli | red | Lago D'avoli | black | 300 m |
| bogus-basin-mountain-recreation | Shaker Ridge | blue | Main Park | double black | 730 m |
| civetta | Forcella Pecol | blue | 21: Salere | red | 110 m |
| damuls-mellau | Rotenberg | blue | Wildgunten | red | 320 m |
| damuls-mellau | Seele | black | Skiroute Hochegg Mellau | ski route | 120 m |
| damuls-mellau | Spitzgrätli | red | Skiroute Hasenbühel | ski route | 545 m |
| le-grand-bornand | La Serpentine | green | La Noire du Lachat | black | 105 m |
| le-grand-bornand | La Serpentine | green | Les Lanches | red | 100 m |
| la-thuile | Primavera | red | Belvedere Bassa | black | 115 m |
| chamrousse-isere-13e89a | Olympique Dames | red | Olympique Hommes | black | 120 m |
| 49-north-mountain | Angel Heart | blue | Tailings | black | 115 m |
| 49-north-mountain | Sabre | blue | Valhalla | black | 115 m |
| 49-north-mountain | Silver King | blue | Alpine Steel | black | 195 m |
| font-romeu-pyrenees-2000-font-romeu | Primevères | blue | Bouton d'Or | black | 140 m |
| font-romeu-pyrenees-2000-font-romeu | Retour Airelles | green | Stade de Slalom | red | 110 m |
| obergurgl-hochgurgl | 4 | blue | 3 | red | 120 m |
| holiday-valley | Bear Cub | green | Wall Bottom | double black | 115 m |
| holiday-valley | Snowledge | green | Maple Leaf | black | 115 m |
| les-angles-els-angles | Bigorre Verte | green | Mermet | red | 260 m |
| beidahu | D13闪电道 | green | D14青云大道 | blue | 155 m |
| beidahu | H10追风大道 | blue | 凌云大道 | black | 100 m |
| revelstoke-mountain | Sally Alley | green | Burn Down | blue | 160 m |
| revelstoke-mountain | Sunshine | green | Devil's Club | black | 400 m |
| blue-mountain-ontario | Burner | black | Willy's | double black | 120 m |
| bormio | Variante Praimont 1 | blue | (unnamed 393006384) | red | 260 m |
| tanndalen | Svanslöparen | blue | Fjällhanget | red | 120 m |
| bydalsfjallen | Hovdesvängen | blue | Fäbodbacken | red | 275 m |
| turracher-hohe | 1- Kornock | blue | 2 - Hirschkogel | red | 190 m |
| kayseri-erciyes | 18a | red | 8 | black | 130 m |
| china-peak-mountain | Dynamite | black | Buckhorn | double black | 175 m |
| hinterstoder | Familienabfahrt | blue | Carvingpiste | red | 165 m |
| gerardmer (waiting rebuild) | La Souris | green | Le Lynx | red | 190 m |
| holimont | Slow Poke Extension | green | Slowpoke Glades | black | 140 m |
| holimont | West Connection | green | Sunset Glades | black | 100 m |
| espace-cambre-d-aze (waiting rebuild) | Le Château d'Eau | green | Roc Long | red | 120 m |
| artesina | 23 Canalone | red | 22 Libera Fis | black | 160 m |
| bergbahnen-disentis | Cungieri | blue | Cungieri | ski route | 110 m |
| whitecap-mountain | Hintertux | green | Bad Gastein | blue | 155 m |
| lookout-pass | Bigfoot Skiway | blue | Thunderbird | black | 110 m |
| montagnes-de-lans | Hirondelles | blue | Ours | red | 150 m |
| buffaure-ciampac | Buffaure Panorama | red | Vulcano | black | 110 m |
| diedamskopf | Boarderpark | blue | Steilhang | black | 155 m |
| krvavec | Poligon Triglav: FIS race course | red | INTERSPORT proga | black | 140 m |
| kaunertaler-gletscher | Murmel | blue | Kanonenrohr | red | 1735 m |
| yunding-secret-garden | 8C Sunflower | red | 8D Palisades Tahoe | black | 170 m |
| centre-de-le-relais | Dorothée | green | Jean-Claude Tremblay | blue | 125 m |
| sinaia | Furnica | red | Carp | black | 105 m |
| sinaia | Valea Soarelui 2 | blue | Lăptici 1 | red | 195 m |
| shuttleberg-flachauwinkl-kleinarl | Family Run Sunshine | blue | Sunshine Piste | red | 155 m |
| domobianca | Selva Grande | red | (unnamed 466394761) | black | 125 m |
| buchensteinwand-pillersee | Familienabfahrt | blue | Abfahrt Kammbergalpe | red | 760 m |
| resort-bogovinje-municipality | Srt Jelak | red | Ceripashina - FIS | black | 185 m |
| bjorkliden | Himlabacken | blue | Lilla Björn | ski route | 195 m |
| ofterschwang-gunzesried | Familienabfahrt | red | Weltcup-Piste | black | 170 m |
| fageralm | Skiweg Talabfahrt | blue | Talabfahrt Forstau | red | 165 m |
| kubinska-hola | 3a | blue | Pretekárska | black | 115 m |
| crevoux | La Méale | blue | Cimbros | red | 130 m |
| mijoux-la-faucille | Liaison Mijoux | blue | Le Lynx | black | 165 m |
| funasdalen | Tvären | blue | Crossen | red | 105 m |
| hiihtokeskus-ukkohalla | Luppokaarre | blue | Hallapark | black | 180 m |
| hiihtokeskus-ukkohalla | Lupsakka | blue | Ukonkurvi | red | 115 m |
| sorochany | 8 | blue | 7 | red | 100 m |
| vals | 5 | red | 6 | black | 200 m |
| hahnenkamm | 1 - Muldenabfahrt | red | (unnamed 403100184) | ski route | 105 m |
