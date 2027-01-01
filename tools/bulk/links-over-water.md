# Straight links of ours over water, a motorway or a railway

The map builder joins places, lift bottoms and loose run ends with straight lines. Until 2026-12-28 it did not look at what lies
between, and the directions could lead people through a river or a lake. This is the search of every live map outside Austria
(Austria: `ponds-austria.md`), and what was done. The builder now looks first (`tools/barriers.py`, `docs/MAP_CONFIG.md`).

## What was searched, and what cannot be seen

- **France:** the official map, IGN BD TOPO: rivers with their width, lakes, motorways, railways.
- **USA:** the official waters (USGS National Hydrography Dataset), motorways and railways (USGS National Transportation Dataset).
  Rivers drawn as a single line are listed only (row 1553).
- **Everywhere else:** the 10 m land cover ESA WorldCover 2021. **Large water found, narrow rivers not searched:** a river under
  about 10 to 15 m and a pond made after 2021 do not show, nor do railways and motorways.
- Water has to lie flat (less than 5 m of rise across it), or it is shadow. In France land cover alone does not count.

## What stays

- A link beside a run (within 8 m) that crosses the same water: people really cross there. At Val Gardena two links at the
  Saslong bottom lie 5 m beside a mapped footbridge.
- A link that ends in a wet square because the lift, the house or the run end stands on the shore (row 1552).
- A link that is the only way between two lifts and has no dry way round (rows 1548 to 1550).
- Loveland: the join of The Face is a walking tunnel under Interstate 70 (row 1547).

## What was changed

In this order: led along mapped paths over the real bridge or round the water when that is at most twice as long; a place tied to
a path on its own bank that leads to the lifts; otherwise the link is gone, and a place without a way keeps its pin and shows
"No mapped route". At Galibier-Thabor (Verneys, 278 m) and Arêches Beaufort (498 m) the way follows the road and the road bridge
of the IGN map, read 2026-12-28. Only links changed, no run and no level. Every copy was compared with its live map for all
trips, with today's directions and those of release 1.3.0.

| Map | Source | Links gone | Led round or over the bridge | Places tied anew | Places without a way | Which places |
| --- | --- | --- | --- | --- | --- | --- |
| Courchevel – Méribel (`courchevel-meribel`) | IGN | 1 | 2 |  | 2 | Garage des Thermes, Lac de La Rosière |
| Espace Diamant (`espace-diamant`) | IGN |  |  |  | 3 | Les Pratz, La Pechette, Pizza & Vino |
| Alpe d'Huez (`alpe-d-huez-grand-domaine`) | IGN |  |  |  | 1 | J |
| Les Arcs (`les-arcs`) | IGN |  | 1 |  |  |  |
| Le Grand Massif (`le-grand-massif`) | IGN |  |  |  | 2 | Le Pont du Giffre, Les Beules |
| Verbier – 4 Vallées (`4-vallees-verbier-la-tzoumaz-nendaz-veys`) | land cover | 1 |  |  |  |  |
| Serre-Chevalier (`serre-chevalier`) | IGN | 1 | 2 | 3 | 3 | La Pêche à la Truite, Hôtel de Paris, Capricciosa |
| Arosa Lenzerheide (`arosa-lenzerheide`) | land cover |  |  |  | 2 | Wassersportzentrum, Tribüne |
| Mammoth Mountain (`mammoth`) | USGS | 1 |  |  |  |  |
| Aletsch Arena (`aletsch-arena`) | land cover |  |  |  | 1 | Tunetsch |
| Les Deux Alpes (`les-deux-alpes`) | IGN |  |  |  | 1 | La Guinguette |
| Lindvallen (`lindvallen`) | land cover |  | 1 |  |  |  |
| Telluride (`telluride`) | USGS | 2 | 1 | 1 |  |  |
| Galibier-Thabor (`galibier-thabor`) | IGN |  | 1 |  |  |  |
| Val Thorens (`val-thorens`) | IGN | 1 |  |  |  |  |
| Banff Sunshine Village (`banff-sunshine-village`) | land cover |  | 1 |  |  |  |
| Madonna di Campiglio – Pinzolo (`campiglio-dolomiti-di-brenta`) | land cover |  |  |  | 2 | Appartamenti Valrendena - Holidays Dolomiti Apartment Resort, Ristorante Pizzeria All'Antica Segheria |
| Mont Tremblant (`mont-tremblant-mont-tremblant`) | land cover |  |  | 1 |  |  |
| Val Cenis (`val-cenis`) | IGN | 2 |  |  | 1 | Le Merderel |
| Bukowina (`bukowina`) | land cover | 1 | 2 |  |  |  |
| Les Contamines (`les-contamines`) | IGN |  |  | 1 | 3 | Sainte-Chapelle, Sentier du Val Montjoie, Les dômes Nature |
| Montgenèvre (`montgenevre`) | IGN |  | 1 |  |  |  |
| Hemsedal skisenter (`hemsedal-skisenter`) | land cover |  |  |  | 8 | Hemsedal Cafe, Fanitullen, Hovtun kjøpesenter, Peppes Pizza, Wonderpus, Bruøyne Naturqiz Allemannsretten 2, Bruøyne Naturqiz Allemannsretten 3, Helselaben |
| Angel Fire (`angel-fire`) | USGS |  | 1 |  |  |  |
| Chamrousse (`chamrousse-isere-13e89a`) | IGN |  | 1 |  |  |  |
| Belvedere - Col Rodella - Passo Pordoi (`belvedere-col-rodella-passo-pordoi`) | land cover |  | 1 |  | 1 | Hotel Chalet Pineta |
| Silver Mountain (`silver-mountain`) | USGS |  |  |  | 1 | First Baptist Church |
| Nanshan (`nanshan`) | land cover | 3 |  |  |  |  |
| Chamonix: Brévent-Flégère (`brevent-flegere-chamonix`) | IGN |  |  | 7 | 8 | Le Morgane, La Tablée, La Ferme, Embarcadère du Plagnollet, La Poële, Technical Extreme Chamonix, Les bobos de l'aiguille, Berlucoquet |
| Levin hiihtokeskus, Levi (`levin-hiihtokeskus-levi`) | land cover |  | 1 |  |  |  |
| Ylläs Ski Resort, Äkäslompolo (`yllas-akaslompolo`) | land cover |  |  | 1 |  |  |
| Kayseri-Erciyes (`kayseri-erciyes`) | land cover |  | 1 |  |  |  |
| Arêches Beaufort (`areches-beaufort`) | IGN |  | 1 |  | 2 | Prise d'Eau, Lac Brassa |
| Schönried - Saanenmöser - Zweisimmen - St. Stephan (`schonried-saanenmoser-zweisimmen-st-step`) | land cover | 1 |  |  |  |  |
| Skiareál Klínovec (`skiareal-klinovec`) | land cover |  |  |  | 1 | U Janičky |
| Tarvisio, Tarvis (`tarvisio-tarvis`) | land cover |  |  |  | 1 | Al mangart ristorante pizzeria |
| Roc d'Enfer (`roc-d-enfer`) | IGN |  |  |  | 1 | Lake Vallon: A Scheduled End? |
| Corvatsch-Furtschellas (`corvatsch-furtschellas`) | land cover |  |  |  | 1 | Hahnensee / Lej dals Chöds |
| Björnrike (`bjornrike`) | land cover | 1 |  |  |  |  |
| Wilmot Mountain (`wilmot-mountain`) | USGS | 1 |  |  |  |  |
| Berkshire East (`berkshire-east`) | USGS | 2 |  |  |  |  |
| Pralognan-la-Vanoise (`pralognan-la-vanoise`) | IGN |  |  | 2 |  |  |
| Ancelle (`ancelle`) | IGN |  |  |  | 1 | Base de Loisirs |
| Bonneval-sur-Arc (`bonneval-sur-arc`) | IGN | 3 |  |  |  |  |
| Melchsee-Frutt (`melchsee-frutt`) | land cover |  | 2 |  | 1 | Bonihütte |
| Kranjska Gora (`kranjska-gora`) | land cover |  |  | 1 |  |  |
| Dombay (`dombay`) | land cover |  | 1 | 4 | 1 | Белые ночи |
| Chamonix: Balme – Le Tour – Vallorcine (`balme-vallorcine`) | IGN | 1 |  |  | 7 | Le Mollard, La Ferme des 3 Ours, Ferme de Vallorcine, Le Clos, Pont du Tsable de la Cure, Pause Motard, Retour aux sources |
| Chamonix: Grands Montets (`les-grands-montets`) | IGN |  |  |  | 2 | Hôtel-Restaurant Les Randonneurs, Hotel-Restaurant Les randonneurs |
| Horseshoe Valley (`horseshoe-valley`) | land cover |  | 1 |  |  |  |
| Leukerbad (Torrent) (`leukerbad-torrent`) | land cover |  |  | 1 |  |  |
| Skigebiet Spitzingsee - Tegernsee (`spitzingsee-tegernsee`) | land cover |  |  |  | 8 | St. Bernhard von Menthone, Willy-Merkl-Haus, Postgasthof, Seecafe St. Bernhard, Alpenbahnen Spitzingsee  - Das Herz Oberbayerns, Schnapserei Spitzingsee, Spitzingseer Reiseandenken, Unser Hofladen Albert-Link-Hütte |
| Crotched Mountain (`crotched-mountain-ride`) | USGS | 1 | 2 |  |  |  |
| Bear Creek Mountain Resort Ski Slopes (`bear-creek-mountain-slopes`) | USGS | 1 |  |  |  |  |
| Queyras - Haut-Guil (Abriès) (`queyras-haut-guil-abries`) | IGN |  |  | 1 | 10 | Le Villard Di Marco, École primaire, Chapelle Saint-Roch, Pont de Guillestre, Abriès l'Hoche, Abriès, Abriès l'Adroit, Avenue du Bouchet, La Tarte Queyrassine, Ristolas Prés Rond |
| Strandafjellet skisenter (`strandafjellet-skisenter`) | land cover |  | 1 |  |  |  |
| The Mountain Top at Grand Geneva Resort & Spa (`the-mountain-top-at-grand-geneva-spa`) | USGS | 2 |  |  |  |  |
| Milzkalns (`milzkalns`) | land cover |  | 1 |  |  |  |
| Tyrol Basin Ski And Snowboard Area (`tyrol-basin-and-snowboard`) | USGS |  | 5 |  |  |  |
| Le Chazelet (`le-chazelet`) | IGN | 5 |  |  |  |  |
| Mount Peter (`mount-peter`) | USGS |  | 1 |  |  |  |
| Val d'Allos - Le Seignus (`val-d-allos-le-seignus`) | IGN |  |  |  | 1 | Parking du parc de loisirs |
| Chamois (`chamois`) | land cover | 3 |  |  |  |  |
| Salla (`salla`) | land cover |  | 1 | 1 |  |  |
| Vigo di Fassa - Ciampedie (`vigo-di-fassa-ciampedie`) | land cover |  |  |  | 2 | Giornalaio Piccolo Bazar, Macelleria Carpano |
| Roundhill Ski Field (`roundhill-field`) | land cover | 1 |  |  |  |  |
| Dry Hill (`dry-hill`) | USGS |  |  | 1 |  |  |
| Ski centar "Ravna Planina" (`centar-ravna-planina-pale-center-ravna-p`) | land cover |  |  | 1 |  |  |
| La Poya (Chamonix) (`la-poya-chamonix`) | IGN |  |  |  | 1 | Buvette de la Cascade de Bérard |
| Røros Alpinsenter Hummelfjell (`rros-alpinsenter-hummelfjell`) | land cover |  |  |  | 1 | Hummelfjell TOS-arena |

## Runs over water

46 shown runs at 36 maps lie over flat water for 20 m or more. Three were moved. At Solitude the resort's map draws the lake
at the foot of Highway to Heaven, and our hand-drawn line cut 74 m across its west end. It now goes round, at least 10 m off the
shore. The run is 3 m longer and just as steep (36.6 degrees over 30 m), and no trip changes. At Mammoth our own lines of Ricardo
Bluffs and Walter's ran into the reservoir at McCoy Station (row 1556). The others stay as they are,
because the resorts' maps do not show which way round the water the run goes, or because the run crosses the ice with a lift
(Melchsee-Frutt): rows 1554 to 1560 of `rebuild-queue.md`.
