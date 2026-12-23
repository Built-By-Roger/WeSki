# Runs on the resort's list that our maps do not show

Why this list: at Sunrise Park the green "Apache Pass" was really the blue Power Line, and at Mt. Baldy the blue
"Bifurcate" was really the black Sugarpine. OpenStreetMap had the wrong name on the line. Both names are on the resort's
list with the colour we showed, so the check, which compares names and colours but not places, passed them.

`tools/bulk/missing_runs.py` looks for the same elsewhere: listed runs we do not show, against runs of ours that are
rated easier but are as steep as this mountain's runs of the missing rating. **These are hints, not mistakes.** Many
runs really are steep for their colour, and many missing runs are glades or chutes OpenStreetMap does not have. Only the
resort's own map settles it, by place: which name is printed where our line lies?

Made 2026-12-23 from the live maps of all 938 rating-checked mountains: 387 miss at least one listed run, 315 one
that is rated above easy, and 168 of those have a suspect. On 106 of them a suspect is shown as easy (green
circle, green or blue piste).

Looked at on the resort's own map so far: 27. Wrong: Sunrise Park (how this began) and Mt. Baldy, both corrected, and Vars. Right: 24,
marked below; only the runs named there were compared.
A stricter sign (steep over the whole length) was tried and dropped: it would have missed Mt. Baldy.

Busiest mountains first. The percentage is the steepest of the whole run and its pieces of 80 m or more between two
junctions. Lines without a listed name are left out here; the script prints them too.

`missing_runs.py --swapped` looks for the other way round: two listed runs, both on our map and side by side (150 m or
less), where the one rated easier is at least 1.4 times as steep. 173 such pairs on 109 mountains. Also only hints, for
the maps that are opened anyway: most are a real piste beside a flat traverse or ski route.

| Mountain | On the resort's list, not shown by us | Ours, steep for the rating | On the resort's map |
| --- | --- | --- | --- |
| Palisades Tahoe (`palisades-tahoe`) | Grouse Rock (double black), Grouse Saddle (double black), Hanging Gardens (double black), Kima's Paw (double black), Medusa (double black) and 29 more | Shooting Star (easy, 29%), Wolverine (blue, 44%), Powder Horn (black, 81%), Three Sisters (black, 75%), Summer Road Pockets (black, 71%) and 10 more |  |
| Big Sky (`big-sky`) | Launcher Road (black), Ore Cart (blue) | Mr. Ed (easy, 28%), White Wing (easy, 27%), Mr. K (easy, 27%), Ski time (blue, 38%), Congo (blue, 38%) and 9 more | Not possible: the site refuses us |
| Aspen Snowmass (`aspen-snowmass`) | Burn Cliffs (double black), Hang On Halvin's (double black), Sunkiss (double black), West Garrett (double black), Free Fall Glades (black) and 1 more | Scooper (Lower) (easy, 26%), Ute Chute (blue, 42%), Pipeline (blue, 35%), Moonshine (blue, 34%), Lower Banzai (blue, 33%) and 3 more | Right: Scooper (Lower) (2026-27 map, aspensnowmass.com) |
| Beaver Creek (Arrowhead Mountain) (`beaver-creek-arrowhead-mountain`) | Gallagher Glade (blue) | Intertwine (easy, 31%), Bedstraw (easy, 27%), Cabin Fever (easy, 27%), Little Brave (easy, 26%), Sawbuck (easy, 25%) and 1 more | Not possible: the site refuses us |
| Telluride (`telluride`) | Heritage Trail (blue), Nastar (blue) | Village Bypass (easy, 31%) |  |
| Zermatt – Cervinia (`zermatt`) | Mittelritz (red), Paradise (red), Platte (red), Pre de Veau-Pirovano (red) | Standard (easy, 38%), Gornergrat (easy, 27%), Standard (easy, 23%), Gornergrat (easy, 23%) |  |
| Verbier – 4 Vallées (`4-vallees-verbier-la-tzoumaz-nendaz-veys`) | Cabane (red), Compétition (red), Etablons (red), Gentianes téléski (red), Grenier (red) and 13 more | Fontanet (easy, 35%), Alpage (easy, 33%), Trabanta (easy, 30%), Trabanta (easy, 29%), Alpage (easy, 28%) and 3 more |  |
| Arapahoe Basin (`arapahoe-basin`) | Black Forest (double black), Davo (double black), Willy's Wide (double black), Gentlings -Meadow (blue), Gentlings-Fingers (blue) and 4 more | Thick & Thin (black, 55%) |  |
| Crested Butte Mountain (`crested-butte-mountain`) | Cat Road to Paradise Bowl (double black), Roosters (double black), Ptarmigan (black), North Star (blue) | Mineral Point (easy, 24%), Roller Coaster (easy, 23%), Lower Twister (easy, 22%), Upper Park (blue, 37%), Ruby Steep (blue, 37%) and 3 more | Not possible: the site refuses us |
| Snowbasin (`snowbasin`) | Needles Cirque (double black) | Ellison's (black, 61%), Deane's (black, 61%), The Burn (black, 60%), No Name (black, 56%), Shooting Star (black, 55%) and 3 more |  |
| Taos Ski Valley (`taos-valley`) | Winston (double black) | Longhorn (black, 74%), Al's Run (black, 61%) |  |
| Lake Louise (`lake-louise`) | Lake Lindsey Way (black), Pikaboo (blue) | Deer Run (easy, 32%), Upper Wiwaxy (easy, 31%), Bald Eagle (easy, 28%), Skyline (blue, 43%), Grizzly Gully (blue, 41%) | Not possible: the map is only inside a web app |
| Kicking Horse (`kicking-horse`) | 'Stache (double black), 7:1 (double black), All Aboard (double black), Bareback (double black), Bear Chute (double black) and 63 more | Blaster (easy, 30%), Buffalo Jump (blue, 48%), Grizzly Paw (blue, 42%), Wiley Coyote (blue, 41%), Golden Delicious (black, 70%) |  |
| Fernie Alpine (`fernie-alpine`) | Fly Line (double black), Hot Spot (double black), Nice Dish (double black), Up Right (double black), Wilsons Roll (double black) and 3 more | Dipsy (easy, 34%), Tower 6 Trail (easy, 33%), Gilmar Trail (blue, 57%), Cedar Glades (blue, 52%), Easter Bowl (black, 93%) and 2 more |  |
| SkiWelt (`skiwelt`) | 31a Kraftalm - Kasbichl (red) | 87a Umfahrung Seppenbauer (easy, 44%), Holzalm Abfahrt (easy, 38%), 25a Foischingabfahrt (easy, 36%), Neuhögen Abfahrt (easy, 32%), Skiabfahrt Windau (easy, 32%) and 1 more |  |
| Val Gardena (`val-gardena-groden-gherdeina`) | Speedtrap Goldknopf (black), Bamby - Laurin (red), Ciampinoi 5 - variant (red), Connection Freina - Costabella (red), Connection Saslong - Sochers (red) and 5 more | Furdenan 1 (easy, 25%), Al Sole (easy, 24%), Furdenan 2 (easy, 23%), Funivia Ortisei - Mezdí (easy, 23%), Collegamento Furdenan - Cabinovia Ortisei (easy, 22%) and 10 more |  |
| Sölden (`solden`) | 60 (double black), 63 (double black), 5a (red) | Skitunnel (easy, 58%), 33 (easy, 36%), 33 (easy, 34%), 33 (easy, 34%), 34 (easy, 34%) and 13 more |  |
| GrandValira (`grandvalira`) | Eslàlom (black), Falcó (black), Jordi Anglès (black), Mufló (black), Trencalós (black) and 12 more | Guineu (easy, 36%), Tubs (easy, 28%), Gall de Bosc (easy, 27%), Obac Solana (easy, 27%), Esquirol (easy, 26%) and 5 more | Right: Guineu, Tubs, Gall de Bosc, Obac Solana, Esquirol (map of November 2026, grandvalira.com) |
| Arosa Lenzerheide (`arosa-lenzerheide`) | Carmenna Berg (black), Die Schwarze (black), 12a Tomelitäli (red), Tomelitäli (red), Weisshornmulde (red) | Grünbühl (easy, 35%), Täli (easy, 34%), Cumascheals blau (easy, 33%), Netzpiste (easy, 32%), Cumascheals Alter Rennhang (easy, 32%) and 25 more |  |
| Zillertal Arena (`zillertal-arena`) | Skiroute Kreuzwiese (double black), 41 (black) | 52a (red, 45%), 54 (red, 43%), 54 (red, 42%), 31 (red, 39%), 52b (red, 38%) and 1 more |  |
| Perisher (`perisher`) | Nth Perisher (black), Podium (black), Show Boat (black), Side Hill (black), Blanchy's (blue) and 6 more | Wood Run (easy, 27%), Excelerator (blue, 39%), Legends (blue, 35%), Woodpecker (blue, 33%), Wylie's (blue, 33%) and 3 more | Not possible: the site refuses us |
| La Clusaz (`la-clusaz`) | Candide Thovex (black), Choucas (black), Le Mur Edgar (black), Mur à Jules (black), Andran (red) and 12 more | Balme (easy, 37%), Bérgerie (easy, 36%), Jument 2000 (easy, 35%), Le Merle (easy, 33%), Roualle (red, 51%) |  |
| Forêt Blanche : Vars/Risoul (`foret-blanche-vars-risoul`) | Epervier (black), LES ECUREUILS (black), STADE DE VITESSE (black), Aigles (red), BERARDIE (red) and 18 more | Peynier (easy, 41%), Les Sagnes (easy, 33%), Bouisset (easy, 31%), Petit Ubac (easy, 29%), Combe de la Mayt (easy, 29%) and 3 more | **Wrong, copy on the preview:** the lower part of "Peynier" is the red Eyrette. Right: Les Sagnes, Bouisset, Petit Ubac, Combe de la Mayt (2026-27 map, vars.com) |
| Les Deux Alpes (`les-deux-alpes`) | BELLECOMBE 5 (black), COTE BOREL (black), DIABLE 2 (black), THUIT 4 (black), AIGUILLES ROUGES (red) and 11 more | Sagnes (easy, 40%), Bellecombe (easy, 38%), Petit Diable (easy, 38%), Thuit (easy, 35%), Muzelle (easy, 35%) and 11 more | Not possible: robots.txt closes the pages of les2alpes.com |
| Panorama Mountain (`panorama-mountain`) | Funnel (double black), Sidebocks (double black), Pod's (black), Grice Paddy (blue), Skyway (blue) | Out Rider (easy, 40%), Silky (easy, 33%), Horseshoe (easy, 30%), Picture Perfect (blue, 54%), World Cup Way (blue, 44%) and 1 more | Right: Out Rider, Silky, Horseshoe (What's Open map of 2026-12-22, panoramaresort.com) |
| Val Cenis (`val-cenis`) | Aigle (black), Stade (black) | Familiale (easy, 39%), Familiale (easy, 35%), Familiale (easy, 35%), Les Cupules (red, 44%), Solert (red, 40%) | Right: Familiale, all three pieces (2026-27 map, linked from valcenis.com) |
| Bromont Montagne d'Expérience (`bromont-montagne-d-experience`) | Napa (double black), Santa Monica (double black), Sonoma (double black), Fulford (black), Knowlford (black) and 8 more | Toronto (easy, 25%), Santa Cruz (easy, 24%), Petawawa (blue, 38%), New York (blue, 34%), Bromont (blue, 32%) and 3 more |  |
| Great Divide (`great-divide`) | Pluto (double black), Bucket Drop (black), Eldorado Headwall (black), Kinnickinnick (black), Little's (black) and 5 more | Zees (blue, 46%), Surprise (blue, 41%), Pit Parks (blue, 41%), Corkscrew (blue, 37%), Belmont Bowl (blue, 36%) and 4 more |  |
| Whistler Blackcomb (`whistler-blackcomb`) | Spanky's Ladder (double black), Stefan's Chute (double black), Sylvain (double black), West Cirque (double black), Camel Humps (black) and 7 more | Bear Cub - Lower (easy, 30%), Peak to Creek - Upper (blue, 44%), Stoker (blue, 43%), Hugh's Heaven (blue, 42%), White Light (blue, 40%) and 7 more | Not possible: the site refuses us |
| Banff Sunshine Village (`banff-sunshine-village`) | Paris Basin (black), Showboat (black), Yellowhead North (blue) | Raptor (blue, 42%), Scapegoat (blue, 36%), Eagle (blue, 36%) |  |
| Роза Хутор, Rosa Khutor (`rosa-khutor`) | Незабудка (black), Роза Стар выше 1170 (red) | Vancouver 10 (easy, 36%), Panorama (easy, 33%), Nagano (easy, 33%), Chamonix 24 (easy, 32%), Yavor (easy, 30%) and 13 more |  |
| Mount Bohemia (`mount-bohemia`) | Bony Skeleton (double black), Cobweb (double black), Crypt (double black), Dundee (double black), Goblin (double black) and 10 more | Prospector (blue, 36%), Mine Shaft (black, 43%), Claim Jumper (black, 43%) |  |
| Aramón Cerler (`aramon-cerler`) | Cibollés (double black), Snowpark (red) | Labert (easy, 35%), Ampriu (easy, 35%), La Liebre (easy, 29%) | Right: Labert, Ampriu, La Liebre (map on aramon.com) |
| Three Summits (`three-summits`) | Monster Alley (black), New Cut (black), Skiboggan (black), Canyon Road (blue), Easy Rider (blue) and 6 more | Gallery (easy, 27%) |  |
| Le Grand-Bornand (`le-grand-bornand`) | Les Languières (red), Stade de Prarian (red) | La Duche (easy, 35%), l'Abondance (easy, 34%), Les Chanterelles (easy, 34%), l'abondance (easy, 31%) |  |
| Planai & Hochwurzen (`planai-hochwurzen`) | 6 Jagerabfahrt (black), 1a WM Startstrecke (red), 33 Waldfriedenhang (red), 7 Märchenwieseabfahrt (red) | Weitmoosabfahrt (easy, 22%), Weitmoosmittelabfahrt (easy, 20%), WM Damenstrecke unten (red, 42%), Streicherabfahrt (red, 36%), Burgstallalmabfahrt (red, 36%) |  |
| Red Mountain (`red-mountain`) | Pale Face (double black), Roots Meadows (double black) | Corduroy (blue, 52%), Juiced (blue, 46%), Papoose Bowl (black, 58%) | right: Corduroy, Juiced |
| Bad Kleinkirchheim (`bad-kleinkirchheim`) | Verbindung Kaiserburgabfahrt (double black), Verbindung Langalmabfahrt (double black), Verbindung Rosennockabfahrt (double black), 16/a Priedröfabfahrt (red), Sonnwiesen II (red) and 1 more | Lernhang Kaiserburg (easy, 16%), Brunnachabfahrt (red, 42%), Brunnachabfahrt (red, 39%), Strohsackabfahrt (red, 36%), Mallnockabfahrt (red, 36%) and 2 more |  |
| Adelboden - Lenk (`adelboden-lenk`) | 54 Wolfspiste (black), 28 Metschstand - Bergstation Brenggen (red), 53 Tanzboden (red), 56 Murbipiste (red), 65 Seelipiste (red) | Sonnenhang (easy, 35%), Chuenis - Bode (easy, 33%), Metschmaad - Metsch (easy, 32%), Sillerenbühl - Geils (easy, 30%), Laveygrat Bühlberg (easy, 30%) and 14 more |  |
| Schweitzer Mountain (`schweitzer-mountain`) | Dogleg (double black), F Chute (double black), G Chute (double black), North Bowl Chutes (double black), Britt's Bowl (black) and 16 more | Toomey's Trail (black, 57%), Blue Grass (black, 56%) |  |
| Angel Fire (`angel-fire`) | Kofler's Run (blue) | Hallelujah (easy, 29%), Angel Food (easy, 23%) |  |
| Praz de Lys Sommand (`praz-de-lys-sommand`) | Accès Mouflons (red), Les Munes (red) | Piste du Lac (easy, 33%), Les Granges (easy, 32%) |  |
| Peyragudes (`peyragudes`) | Lumière basse (red), Lumière haute (red) | Perdrix (easy, 36%), Val des Agudes (easy, 35%), Traverse vive (easy, 33%) |  |
| La Molina (`la-molina`) | Isards (black) | Comella II (red, 43%) |  |
| Alyeska (`alyeska`) | Alyeska Chute (double black), Far Meadows (double black), High Silver (double black), High Sun Spots (double black), Hourglass (double black) and 18 more | Christmas (easy, 30%), Cabbage Patch (blue, 44%), Trapline (blue, 43%), Mambo (blue, 43%), Denali (blue, 41%) and 1 more | Right: Christmas (map on alyeskaresort.com) |
| Latemar Dolomites (`latemar-dolomites`) | 20 Pala di Santa - Plateau (black), 15 Nightpark (red), 28b Raccordo Agnello Tresca (red) | Campanil 2 (easy, 27%), Oberholz (red, 41%), Cinque Nazioni (red, 36%) |  |
| Saas Fee (`saas-fee`) | Moräne (red) | Gletschergrotte (easy, 32%), Egginer (easy, 30%), Wang (easy, 22%) |  |
| Grand Targhee (`grand-targhee`) | Blackfoot Traverse Trees (black), Mary's Nipple (black) | Floyd's Fantasy (blue, 49%) |  |
| Hochoetz-Kühtai (`hochoetz-kuhtai`) | Skiroute 1 (double black), Skiroute 1 Gaiskogel (double black), Skiroute 2 (double black), Skiroute 2 Hohe Mut (double black), Mohrenkopf (black) and 6 more | StartBahn-Übungshang Ost (easy, 35%), StartBahn-Übungshang West (easy, 30%), Sonnenlift Übungshang (easy, 26%), Hoch Alter (red, 45%), Hoch Alter (red, 42%) and 9 more |  |
| La Thuile ski (`la-thuile`) | Touriasse Alta (black), Touriasse Bassa (black), Eaux Rousses (red), Fourclaz Bassa (red), La Nouva Bassa (red) and 7 more | Golette (easy, 29%), Belvedere-Fourdaz (easy, 26%), Terre Noire (easy, 25%), Terre Noire (easy, 24%), Piloni (easy, 24%) and 2 more |  |
| Les 7 Laux (`les-7-laux`) | Jasse (black), Pouta supérieure (black), Armillaire inférieure (red), Armillaire supérieure (red), Chamois Supérieure (red) and 11 more | Chamois (red, 47%), Girolle (red, 45%), Bolet (red, 39%) |  |
| Skiregion Dachstein West (`skiregion-dachstein-west`) | Steilhang Bockleit'n (black), 18b Marcel Hirscher Rennstrecke (red), 19b Jagaschuss Speed Check (red), 1f Hausleit n (red), 8 Skiweg Breining (red) and 6 more | Talabfahrt Zwieselalm (easy, 40%), Talabfahrt Rußbach (easy, 24%) |  |
| Chamrousse (`chamrousse-isere-13e89a`) | Mur du Téléski (black) | Olympique Dames (red, 45%), Casserousse (red, 39%), Gaboureaux (red, 38%) |  |
| Sestriere (`sestriere`) | Racc Uovo d'Oro (black), Alpina (red), ST Baby (red), Variante Edoardo (red) | Bimbo alta (easy, 23%), Principi DX (easy, 23%), 63 (red, 38%), 62 (red, 36%), 61 (red, 35%) and 1 more |  |
| Whitewater (`whitewater`) | Air Puppy (double black), Black Dog (double black), Gnarl Factor (double black), Gus Bus Gully (double black), Pipeline (double black) and 13 more | Golddigger (blue, 46%), Nickel & Dime (blue, 45%), Canadian Belle (blue, 44%), Goat Trees (black, 72%), Booster (black, 62%) and 4 more |  |
| 49° North Mountain (`49-north-mountain`) | Sara's Lane (blue) | Bishop (easy, 33%) | Right: Bishop is green there (2026-27 map, ski49n.com) |
| Rukatunturi, Ruka (`rukatunturi-ruka`) | Kelo unmaintained (black), Vuosseli FreeRide (black) | Front Slope no. 1 (red, 32%) |  |
| Marmot Basin (`marmot-basin`) | South Glades (double black), Diamond Glades (black), Grizzly Glades (black), Headwall (black), Little Chicago (black) and 4 more | Easy Street (easy, 30%), Easy Street (easy, 28%), Knob Traverse (blue, 43%), Tres Hombres (black, 68%), Holy Guacamole (black, 61%) and 5 more |  |
| Le Lioran (`le-lioran`) | AIGUILLON (black), LES CRETES (black), MICHEL DUJON N°6 (black), DUJON N°5 (red) | Marmottes (red, 41%) |  |
| Loveland Basin (`loveland-basin`) | Tunnel Face (double black), Switchback (blue), Twist (blue) | Scrub (blue, 45%), Tomahawk (blue, 44%), North Chutes (blue, 39%), South Chutes (blue, 38%), North Chutes (blue, 38%) and 5 more |  |
| Le Sauze 1400 / Le Super-Sauze 1700 (`le-sauze-1400-le-super-sauze-1700`) | La Ricco (black), B (red), Bas de B (red), Haut de Rente (red), Retour Rente (red) and 2 more | Grande C (easy, 38%), Piste des Amoureux (easy, 34%), De Baume (easy, 31%) |  |
| Sundance (`sundance`) | Black Forest (double black), Pipeline Cat Track (black) | Grizzly Bowl (black, 64%) |  |
| Dodge Ridge (`dodge-ridge`) | Fast Eddies (double black), Morningside (blue) | Ry's Run (blue, 36%), Granite Bowl (black, 40%) |  |
| La Parva (`la-parva`) | Camino La Muela (double black), Estadio Quebrada Verde (double black), Estadio Vegas Norte (double black), Estadio Vegas Sur (double black), Estadio Nevada (black) and 2 more | Piuquenes (blue, 34%), Franciscano (blue, 29%), Franciscano (blue, 28%), Estadio Flores (black, 38%), Agua Viva (black, 38%) |  |
| Mount Rose Ski Tahoe (`mount-rose-tahoe`) | Ore Cart (black) | Silver Dollar (blue, 47%), Big Bonanza (blue, 45%), Bruce's (blue, 42%) |  |
| Brian Head (`brian-head`) | Double Yumps (black), Giant Steps 1 (black), Giant Steps 2 (black), Yard Sale (black), Giant Steps 3 (blue) and 6 more | Hard Times (blue, 33%), Day Break (blue, 33%) |  |
| Ski Juwel Alpbachtal-Wildschönau (`juwel-alpbachtal-wildschonau`) | 25 (double black), 26 (double black), 66 (double black), Skiroute Baumgarten (double black), Skiroute Sixtwiese (double black) and 63 more | 58 (easy, 25%), Baumgarten (red, 46%), Baumgarten (red, 45%), 43 (red, 38%), Baumgarten (red, 38%) and 1 more |  |
| Afton Alps (`afton-alps`) | Tucker's Trench (black) | Belinda's Bowl (blue, 28%) |  |
| Bridger Bowl (`bridger-bowl`) | Exit Chute (double black), High Traverse (double black), Lower Nose (double black), The Nose (double black), Zits (double black) and 10 more | Easy Money (blue, 49%), Freedom (blue, 44%), Upper Sluice Box (black, 63%) |  |
| Mt. Hood Skibowl (`mt-hood-skibowl`) | Banfield (double black), Five Lakes Basin (double black), Cliffhanger (black) | Scotty's Way (black, 58%), Pizzaz (black, 58%), Jane's (black, 51%) |  |
| Mt Norquay (`mt-norquay`) | Boundary Line (black), Corvid's (black), Hide Away (black), Roger's Shot (black), Waterfall (black) and 1 more | Zoomer (easy, 39%) | Right: Zoomer (2025-26 map and own run data, banffnorquay.com) |
| 白馬八方尾根, Hakuba Happo One (`hakuba-happo-one`) | 展望コース (black) | スカイラインコース (red, 46%) |  |
| Hintertuxer Gletscher (`hintertuxer-gletscher`) | Buggelpiste (black), Durchstich (black), Kaserer 1 (red), Olperer innen (red) | Höllscharte (easy, 36%), Höllscharte (easy, 30%), Höllscharte (easy, 30%), Gefrorene Wand (red, 39%), Gefrorene Wand (red, 38%) and 2 more |  |
| Lost Trail (`lost-trail`) | Cork Screw (black) | Lewis and Clark (blue, 37%), Two Dot (blue, 37%), Wapiti (blue, 35%), Southern Comfort (blue, 34%), Lightning (blue, 33%) |  |
| Boyne Mountain (`boyne-mountain`) | Dave's Glade (black), Patty Lane (blue) | Ramshead (easy, 23%), Victor (blue, 28%) | Right: Ramshead green, Victor blue (map on boynemountain.com) |
| Saint-Luc - Chandolin (`saint-luc-chandolin`) | Itinéraire La Caille (double black), Rouge de l'Epaule (red) | Panorama (easy, 26%), Observatoire (easy, 25%), Ombrintzes (easy, 24%), Championnats Suisse (red, 39%), Col (red, 35%) and 5 more |  |
| White Pass (`white-pass`) | PCT (blue), Rib Eye (blue) | Near Side (easy, 26%), Far Side (easy, 25%), Basin Boulevard (easy, 25%) | Not possible: the host of the map file refuses robots.txt |
| Eldora (`eldora`) | Mary's Way (black) | La Belle Dame (blue, 37%) |  |
| Ski Area San Pellegrino - Falcade (`san-pellegrino-falcade`) | Falcade X-Cross (red), Raccordo Monzoni (red), Raccordo Zingari - Lago Cavia (red), Skicross Monzoni (red) | Campo Scuola Le Buse (easy, 24%) |  |
| Mt. Spokane (`mt-spokane`) | Kevin's Cut (black) | Caren's Colors (blue, 42%), Allison's Way (blue, 40%), Secret Squirrel (blue, 40%) |  |
| Cypress Mountain (`cypress-mountain`) | Detention Glades (double black), Cascade (blue), Fork (blue), Lower Fork (blue), PGS (blue) | Bowen Face (black, 56%), Moons (black, 50%) |  |
| Mont Sutton (`mont-sutton`) | Sous-bois IV B (black) | Youppe-Youppe (blue, 37%) |  |
| Hirmentaz - Les Habères (`hirmentaz-les-haberes`) | Les Fontaines (black), La 1964 (red), La Combe (red), Le Replan (red), Les Alpages (red) and 1 more | Le Darandet (easy, 28%), Les Incarnes (easy, 25%) |  |
| Homewood (`homewood`) | Wash Pan (blue) | Upper Homeward Bound (easy, 26%) | Right: Upper Homeward Bound is green there (2026-27 map, skihomewood.com) |
| Le Massif (`le-massif`) | La Pellerin (blue) | La Marée (easy, 32%) | Right: La Marée (2024 map, lemassif.com) |
| 野沢温泉スキー場, Nozawa Onsen (`nozawa-onsen`) | Yunomine (black), Utopia B (red) | Hikage A (easy, 24%), Hikage B (red, 35%), Challenge (red, 34%) |  |
| Blue Mountain (`blue-mountain-ontario`) | Going South Glades (double black), Lower Orchard Glades (double black), North Glades (double black), Old South Glades (double black), Showcase Glades (double black) and 2 more | L-Hill (blue, 34%) |  |
| Arabba (`arabba`) | Finau (black), Bellunese (red), Cherz 2 (red) | Belvedere I (red, 48%), Salere (red, 44%), Bec de Roces (red, 37%), Ornella (red, 35%) |  |
| Bydalsfjällen (`bydalsfjallen`) | Fäbobacken (red) | Sneseglaren (easy, 24%), Nya Backen (easy, 22%), Västra leden (easy, 22%) |  |
| Mont Orford (`mont-orford`) | Petite Ourse (blue) | Belette (easy, 32%) | right: Belette |
| Mürren/Schilthorn (`murren-schilthorn`) | 3 Lauterbrunnen (red) | Maulerhubel (easy, 33%), None (easy, 33%) |  |
| Turracher Höhe (`turracher-hohe`) | Eisenhutabfahrt (red), Engländerabfahrt (red), FIS - Abfahrt (red), Hirschkogelabfahrt (red), Pauliabfahrt (red) and 3 more | 18 - Märchenwald (easy, 31%), 1- Kornock (easy, 25%), 26 - Wildkopf (easy, 25%) |  |
| Feldberg (`feldberg`) | Skitour Hinterwaldabfahrt (double black), Fahler-Loch-Slalom (black), Fahler-Loch (red), Seebuck Rennhang (red) | Wiesenquelle-Abfahrt (easy, 29%) |  |
| Kayseri-Erciyes (`kayseri-erciyes`) | 15b (red), 15c (red), 1a (red), 1b (red), 3a (red) and 1 more | 7 (easy, 29%) |  |
| Pizol (`pizol`) | See Egg - Tritt (red), Tritt - Zanuz (red) | Gaffia-Furt (easy, 33%), See-Egg (easy, 30%), See-Egg (easy, 29%) |  |
| Black Mountain (`black-mountain`) | Black Hole (double black), The Goose (double black), Dire Gamble (black), Vaboom (black) | Valley View (easy, 33%), Sun Valley (blue, 34%) | Not possible: the map is only on a host that refuses robots.txt |
| Mission Ridge (`mission-ridge`) | Hour Glass (double black), Squirrel Chute (double black), Upper Upper Toke (double black), Bathtub (black), Bear Scat (black) and 12 more | Tumwater (blue, 39%), Tumwater (blue, 39%), Bomber Bowl (blue, 38%), North Bomber (blue, 37%), Queens (black, 54%) and 2 more |  |
| Anzère (`anzere`) | La Kunz (double black), Les Ecluses (double black), Les Pralans / Les Reines (double black), La Plaque à Willy (black), La route du Col (red) and 3 more | Village (easy, 31%), Grillesses bleu (easy, 25%), Goulet des Pâtres (red, 41%), Gouelet des Pâtres (red, 40%), Les Grillesse rouge (red, 36%) |  |
| Cranmore Mountain (`cranmore-mountain`) | Redline Glade (black), Stemboggen Glades (black), Blue Branch (blue), Quick Way (blue), Southway (blue) | Arlberg (blue, 37%), Schneider (blue, 35%), Lower Hurricane (blue, 34%) |  |
| Red Lodge Mountain (`red-lodge-mountain`) | Big Bear Gulch (double black), Black Powder (double black), East Side Mine (double black), Palisades Park Glade Area (double black), West Side Mine (double black) and 4 more | Turnpike (easy, 29%) | right: Turnpike |
| Welch Village (`welch-village`) | Cannon Ball (black), Jon Jon (black), Ski Bob (blue) | Mary Jane (easy, 23%), Lookout (blue, 27%) | Right: Mary Jane green, Lookout blue (map on welchvillage.com) |
| Crystal Mountain (`crystal-mountain-michigan`) | Basin Street (black), Ridge Glades (black), Shelburg's Chute (blue), Short Cut (blue) | The Ridge (blue, 28%) |  |
| Kimberley Alpine (`kimberley-alpine`) | Jack the Bear (double black), Robinson's Ridge (double black), White Pine (double black), All Over Glades (black), Angus Glades (black) and 9 more | Caper (easy, 33%) | Not possible: the site refuses us |
| L'Alpe du Grand Serre (`l-alpe-du-grand-serre`) | Cytrières (red) | Gentianes (easy, 41%), Jean Morel (easy, 32%), 45e parallèle (easy, 31%), Bergers (easy, 31%), Samby (easy, 30%) |  |
| Apex Mountain (`apex-mountain`) | Mini-Colorado (double black), Sweet Sue (double black), Tooth/Tusk (double black), Any Which Way Glades (black), Crusher (black) and 11 more | Whipsaw (easy, 30%), Juniper (blue, 44%) |  |
| Arizona Snowbowl (`arizona-snowbowl`) | Larry's Line (double black), Mo's Bowl (double black), Frontier (black), North Rim Glades (black), Fort Valley Glades (blue) and 2 more | Volcano (blue, 43%), Volcano (blue, 39%) |  |
| Bardonecchia (`bardonecchia`) | Beauvoir (black), Belcotte (red), Belvedere (red), Challier (red), Gialla (red) and 8 more | Planà (easy, 31%) |  |
| Gérardmer (`gerardmer`) | Le Cabri (red) | Les Chevreuils (easy, 31%), Le Lièvre (easy, 24%) |  |
| Hafjell (`hafjell`) | Bukkespranget (red), Lystraversen (red) | Bøygen (easy, 36%) |  |
| Chapelco (`chapelco`) | Basaltos (black), Las Tablas (black), Travesía Alta (black), 27 Curvas (blue) | Pradera (blue, 27%) |  |
| Las Leñas (`las-lenas`) | Itinerario Collar (double black), Itinerario Juno (double black), Itinerario Mercurio (double black), La Cascada (double black), Camino de verano (black) and 5 more | Minerva I (blue, 29%) |  |
| Sunrise Park (`sunrise-park`) | Cartwheel Hill (black), Shorty (black), Sidewinder Glade (black), Eagle Feather (blue), No Name (blue) and 1 more | Maverick (blue, 36%), Crown Dancer (blue, 33%), Rustler (blue, 33%), Nastar (blue, 33%) |  |
| Boí Taüll (`boi-taull`) | Snow Park (red) | Regalèssia (easy, 34%) |  |
| Wisp (`wisp`) | Central Park (black) | Whip Saw (blue, 28%) |  |
| Grindelwald First (`grindelwald-first`) | 4 Tirrli (red), 7 Faxhubel Ost (red) | 3 Berme (easy, 28%) |  |
| Jakobshorn (`jakobshorn`) | Bräma Abfahrt (double black), Jatz Abfahrt (double black) | Waldabfahrt (easy, 36%), Jakobshorn Standard (easy, 35%), Traverse (easy, 31%) |  |
| Bergbahnen Disentis (`bergbahnen-disentis`) | 38 Calmut (black), 6 Glatt Plätz (black), Gletscherabfahrt / Bernhard Russi Run (black), Gletscherchele (black), Grind (black) and 36 more | La Paliu (easy, 37%), Gendusas (easy, 32%), Panorama (easy, 23%), Scursanida (easy, 22%), Panorama (easy, 22%) and 1 more |  |
| Buttermilk (`buttermilk`) | Alex's Alley (black), Klaus' Way (black), Little Teaser (black) | Big Face Hallow (blue, 30%), Ptarmigan (blue, 30%) |  |
| Ramundberget (`ramundberget`) | Fallet (double black), Guldgruvan (double black), Predikstolen (black), Sörsvängen (black), Drömlandet (red) | Kvarnbäcksleden (easy, 27%), Myhrsvängen (red, 35%), Harsprånget (red, 35%), Slalombacken (red, 32%), Skaftet (black, 43%) and 1 more |  |
| Lookout Pass (`lookout-pass`) | Bigfoot Glades (black), Parachute (black), Silver & Gold Glades (black), Thunder Glades (black), Dilly Dally Alley (blue) and 2 more | Red Dog (blue, 41%), Eldorado (blue, 36%), Eagle's Flight (blue, 36%) |  |
| Montagnes de Lans (`montagnes-de-lans`) | LES TETRAS (black), L'OURS (red), L'OURSONNE (red), LES GENTIANES (red), LES GENTIANES MILIEU (red) and 2 more | Combe Fangeat (easy, 31%), Belvédère (easy, 31%) |  |
| Powderhorn (`powderhorn`) | Way Out (black), Kiddie Keg (blue), Midway Traverse (blue) | Upper Peacemaker (easy, 25%) | right: Upper Peacemaker |
| Snow King Mountain (`snow-king-mountain`) | Wolverine (double black), Cut Off (black), Trapper Trail (black), Fox (blue), Fox Trot (blue) and 3 more | Old Man's Flats (blue, 43%) |  |
| Sudelfeld - Bayrischzell (`sudelfeld-bayrischzell`) | 1b (black), 8 (black), 10 (red), 15a (red), 3 (red) and 2 more | Schönauer (red, 41%) |  |
| Pajarito Mountain (`pajarito-mountain`) | Bob's Bowl (black), Oops (black), Porcupine Park (black), Three Fingers (black), Milt's Meadow (blue) | Bonanza (easy, 38%), Lone Spruce (easy, 37%) | right: Bonanza, Lone Spruce |
| Большой Вудъявр, Bolshoy Vudyavr (`resort-murmansk`) | 33 (black) | 20 (red, 33%) |  |
| Stoneham (`touristique-stoneham`) | La Pic-Bois (black) | Les Cantons (blue, 36%), La Gonnet (blue, 33%) |  |
| Cerro Castor (`cerro-castor`) | Chimango (double black), Halcón Peregrino II (double black), Castor Cross (black), Liquen II (black) | Aguila Mora (blue, 28%) |  |
| Deer Mountain Village (`deer-mountain-village`) | Golden Pond (blue), Lazy J Way (blue), Nite Life (blue), Pump House (blue), Tower View (blue) | Snow Bowl (easy, 26%) | Right: Snow Bowl (map of May 2023, deermountainvillage.com) |
| Le Collet d'Allevard (`le-collet-d-allevard`) | Plagne (black) | Marmotte (easy, 31%), Rhodo (red, 39%) |  |
| Valfréjus (`valfrejus`) | Banked Slalom (red) | Col (easy, 29%), Dolce Vita (easy, 27%), Gentiane (easy, 25%) |  |
| Nordic Valley (Wolf Mountain) (`nordic-valley-wolf-mountain`) | Black Max (double black), Gayles Glades (black), Berserker (blue) | TBS (black, 47%) |  |
| Şahdağ Xizək Kompleksi, قريه شاهداغ الثلجية, Shahdag Mountain Resort, Горнолыжный курорт Шахдаг (`sahdag-xizk-kompleksi-shahdag-mountain`) | 10B (black), 14B (black), Merker 1 (black), Merker 2 (black), 10C (red) and 3 more | Yamani 5 (easy, 27%), 10A (easy, 26%) |  |
| Aussois (`aussois`) | La Roche (black), Bellecote (red), La Choulliére (red), La Cochette (red) | Paerot (easy, 36%), ortet (easy, 35%) |  |
| Schnalstal (`schnalstal`) | Teufelsegg 3 (black), Teufelsegg 1 (red) | F1 (easy, 32%) |  |
| キロロリゾート, Kiroro (`kiroro`) | Center C (black) | Asari Dynamic (red, 34%), Nagamine Course 2-A (red, 33%) |  |
| Lachtal (`lachtal`) | Skiroute Großlachtal (double black), Grossa Abfahrt (black), 2b Skiweg Kleinhebert (red), Skiweg Kleinhebert (red) | Kircherlhang (easy, 30%), Paulipiste (easy, 30%), Kircherlhang (easy, 25%), Kamelbuckel (red, 38%) |  |
| Owl's Head (`owl-s-head`) | Abîme (double black), Falaise (double black), Falaise du Nord (double black), Falaise du Sud (double black), L'Urubu (double black) and 11 more | Centennial (blue, 35%), Standard (black, 41%) |  |
| Hudson Bay Mountain (`hudson-bay-mountain`) | Bob's Your Uncle (black), Seven Sisters Glades (black), Smoke Chaser (black), Whitefang (black), Twinkle Bowl (blue) | Nancy Greene (easy, 29%), Cabin Runs (easy, 25%), Lower Prairie Road (easy, 24%), Marmot Hollow (easy, 24%), Panorama (easy, 24%) | Right: Nancy Greene, Cabin Runs, Lower Prairie Road, Marmot Hollow, Panorama (map of December 2025, hudsonbaymountain.com) |
| Lélex (`lelex`) | Perillat (black), Ancienne Bleue (red), Bruyeres (red), Oeillets (red) | Myosotis (easy, 29%), Gentianes (easy, 28%) |  |
| Manning Park (`manning-park`) | Apple Bowl Hike (black), Sun Step Traverse (black) | Race Course (blue, 47%) |  |
| Jackson Creek Summit (`jackson-creek-summit`) | Supercell (black) | Voyageur's Highway (easy, 22%) |  |
| June Mountain (`june-mountain`) | IQ (double black), Gull Ridge (black), Slalom (black), The Wall (black), Bunker Hill (blue) and 3 more | Sunset (black, 47%), Deer Bowl (black, 44%) |  |
| Marble Mountain (`marble-mountain`) | Tuckamore Tangle (black) | Marble Chute (blue, 44%), Ho Chi Minh (blue, 36%), Chilliwack (blue, 35%), Steinbergs (blue, 35%) |  |
| 雪如意滑雪场 (`resort-hebei-504760`) | A2 (blue) | B2 (easy, 27%) |  |
| Antelope Butte (`antelope-butte`) | Gardner's Glory (black) | Last Tango (blue, 36%) |  |
| Ski Montcalm (`montcalm`) | Cachette (black), Pitch Bas (black), Tornade (black), Zip-Zap (black), Forêt Enchantée (blue) and 2 more | 10. Promenade (easy, 25%) | Right: Promenade (2024 map, skimontcalm.com) |
| Boreal Mountain (`boreal-mountain`) | Blizzard Ridge (black), Granite Falls (black), Kangaroo Cornice (black), Klondike (black), Mogul Rock (black) and 4 more | Prospector (blue, 30%), Ptarmigan (blue, 30%) |  |
| Estació d'esquí de Port-Ainé (`estacio-d-esqui-de-port-aine`) | El Bosc (double black), Riu Sec (double black), El Tub de l'Olla (black) | Variant Pic de l'Orri - l'Olla (easy, 26%), Pic de l'Orri - L'Olla (easy, 26%), Enllaç de l'Olla (red, 43%) |  |
| Estació d'esquí i muntanya Vallter 2000 (`estacio-d-esqui-i-muntanya-vallter-2000`) | El Bosquet (double black), Tartera-Puig dels Lladres (double black), Pala del Clot (red) | El Xalet (easy, 27%), Jordi Pujol (easy, 27%), Pista de l'Estadi (red, 35%) |  |
| Pine Mountain Ski Hill (`pine-mountain-hill`) | Bonzai (double black), C'est La Vie (double black), Ricochet (double black) | Nirvana (easy, 20%), Middle Slope (blue, 21%), East Glade (blue, 21%) | Right: Nirvana green, Middle Slope and East Glade blue (map of December 2025). The "missing" runs are ours under another spelling |
| Camp Fortune (`camp-fortune`) | Alexander (blue), McDonald (blue), Monkey Trail (blue) | Marshall (easy, 24%) | Right: Marshall (trail sign of November 2025, campfortune.com) |
| Blue Knob (`blue-knob`) | Stembogan Field (black), Burma (blue), Road (blue) | Lower Expressway (blue, 35%), Deer Run (blue, 34%), Triple Glades (blue, 33%) |  |
| Queyras - Haut-Guil (Abriès) (`queyras-haut-guil-abries`) | Brune (black), Colette (red), Draye (red), La Rousine (red), Raccord bas (red) and 4 more | Tempanel 1 (easy, 29%) |  |
| Beaver Valley (`beaver-valley`) | Hutchinson Highway (blue), Long John (blue), Paradise (blue) | Ridge Run (easy, 24%) | Right: Ridge Run (2026 map, beavervalley.ca) |
| Elm (`elm`) | Talabfahrt Steinibach;Talabfahrt Berg (black) | Piste Bischof (easy, 34%), Piste Rietboden (easy, 34%), Piste Rietboden (easy, 34%), Piste Rietboden (easy, 26%), Piste Bischof (easy, 24%) and 6 more |  |
| Sainte-Foy Tarentaise (`sainte-foy-tarentaise`) | Natur Shappers Paradise (black), Aiguille (red), Arpettaz (red), Camp Filluel (red), Combes des Veaux (red) and 4 more | Les Charmettes (easy, 29%), Liaison Plan des Veaux (red, 42%), L'Aiguille (red, 40%) |  |
| Skigebiet Spitzingsee - Tegernsee (`spitzingsee-tegernsee`) | FIS Rennstrecke (black) | Stümpfling-Talabfahrt (red, 31%) |  |
| Riesneralm - Donnersbachwald (`riesneralm-donnersbachwald`) | 7 Buckelpiste (black), Buckelpiste (black), CROSS RIDE TRACK (red), Die Rennpiste (red) | Panoramaabfahrt (easy, 36%) |  |
| Ski Garceau (`garceau`) | La Chouette (black), La Tucker's Pass (black), La Ruelle (blue) | Le Boulevard (easy, 31%) | Right: Le Boulevard (2024-25 map, skigarceau.com) |
| Mont Ste. Marie (`mont-ste-marie`) | Carroll-Ann (black), Carroussel Bas (blue), Carroussel Haut (blue) | Caroline Calvé (blue, 30%), Tornade Bas (blue, 26%) |  |
| Val d'Allos - Le Seignus (`val-d-allos-le-seignus`) | ABREUVOIR (black), CLAPPE (black), LIAISON (red), PERCE-NEIGE (red), PRE LONG (red) and 2 more | Dahut (easy, 31%), Les Vallons (red, 40%) |  |
| Station de ski Mont-Édouard (`de-mont-edouard`) | La Janel (double black), La Koala (double black), La Mycelium (double black), La Robin des Bois (double black), La Windigo (double black) and 10 more | La Falaise (blue, 33%), La Delinquante (black, 48%), LA Trinite (black, 44%) |  |
| Blacktail Mountain (`blacktail-mountain`) | Little Salmon (black), Luna Bowl (black), Pochelon's Powder (black), The Glades (black), Brady's Ridge (blue) and 1 more | Snowslip (blue, 37%) |  |
| Mijoux - La Faucille (`mijoux-la-faucille`) | Coucou (black), Stade (red) | Les Mélèzes (easy, 26%) |  |
| Sillian - Hochpustertal (`sillian-hochpustertal`) | 7 (double black), 1b Abfahrt Mittelstation (red), 2 (red) | 3 (easy, 36%), 3 (easy, 27%) |  |
| Jaun-Gastlosen Bergbahnen (`jaun-gastlosen-bergbahnen`) | Abfahrtsroute 1 (double black), Abfahrtsroute 2 (double black), Schwarze Piste (black), Hess (red), Ober Moos (red) and 1 more | Pilarda (easy, 23%), Pilarda (easy, 23%) |  |
