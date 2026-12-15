# Ratings shard Nordic-1 (from 2026-12-15)

Instructions: "Instructions for every shard" in `tools/bulk/ratings-shards.md`. Issue #498.
Colour scheme everywhere (green, blue, red, black, ski route). Sources: the resort's own piste list first.

| Mountain | Source | Result |
| --- | --- | --- |
| klappen | klappen.se piste status list (number, name, colour) and the piste map PDF's printed list (ski routes SR1, SR2) | 5 harder: Älgstråket and Familjebacken pieces (green to red), Lostupet piece (green to black), Vargtjutet and Varglyan (black to ski route, "off pist" on the map). Grävlingsgrytet read green, map has a blue piece: kept. OSM spelling Ålgstråket renamed. Parks and Trollslope left unrated |
| idre-himmelfjall | idrehimmelfjall.se piste status list (number, name, colour) | Torsfallet piece harder (green to red: listed red and green, harder taken), Långstigen blue (listed green and blue). Vajbranten, Baldersbacken, Skogsstråket read easier, kept. 3 OSM spellings renamed |
| tanndalen | the resort's 2025 piste map PDF (funasfjallen.s3.amazonaws.com), read by hand at 400 dpi | 1 harder (Svarte Svan, red to black); 45 runs rated, none read easier. Pelikanen, Vigelsvängen, Örnsvängen, Familjebacken, Svanslöparen not found on the map: left unrated. Parks, kids' areas and Freeride Paradise unrated |
| hundfjallet | SkiStar's own slope list (skistar.com Sälen, Hundfjället) | 3 harder (Långbacken 2, 3, 4: blue to red); Väggen listed black, map has it as a ski route: kept. Transport links left unrated |
| borgafjallbackarna | the piste map's printed run list (letters with colour symbols; skimap.org 22424, 2020, same on 16023, 2018) | DECISION 2026-12-15: the list is a third-party copy of an old map (2018 and 2020), not shown to be the resort's own current published list, and it reads one level EASIER than OpenStreetMap on 12 runs (Mårdsvängen, Björnryggen, Harhoppet, Vargstupet, Rävsmygen, Älgpasset, Logången, Äventyrspist, Minkspåret, Renvägen, Vargungen, Barnbacke). The harder OSM ratings are kept; only entries equal to the map are recorded. Familjespåret spelling fixed. The nine orange skiroutes are not on our map. Nothing is easier |
| beitostlen-skisenter | the resort's own piste map (beito.com, nedfartskart 2022), read by hand | 3 harder (Bekkefaret, Stolheisbakken, Stikkløypa: green to red); Nordre Knauseløypa read green, kept. Olabakken, Interskibakken, Kulebakken not named on the map: unrated. Raudalen's runs (Direkten, Henget, Turisten) are not on our map |
| safsen | Säfsen's own piste status list (safsen.se/vara-oppna-pister) | no change; 5 listed runs not on our map |
| skimore-oslo | Skimore Oslo's own status list (skimore.no/oslo/status) | 6 pieces harder (Vestkleiva, Hyttlibakken, Murstadbakken: blue to red); 1 unnamed piece hidden; Heimdal and Revekneika spellings fixed |
| tahko | Tahko's own slope feed behind its interactive map (panoraama.com/tahko: number, name, colour, label point) | 4 harder (Vauhtirinne, Tahko World Cup, Hallelujah: red to black; Hevonkorpi: blue to red). The feed's label points showed OSM's "Pollenpotku" line is Länsiväylä (blue, 7 m) and the unnamed black line beside it is Pollenpotku (4 m): `way_names` fixed. Lännen Kierros read red, kept black. Aurinkolasku renamed Auringonlasku |
| vuokatinrinteet | the resort's own piste map PDF (vuokatti.fi rinnekartta.pdf, numbered slope list), read by hand | Alakatti harder (blue to red); 2 unnamed pieces hidden; parks and Maxin Lumimaailma unrated |
| nybroberget | the resort's own piste map (borlangealpin.com Pistkarta2025), read directly | applied, tested 2026-12-15: Offpist made a ski route (was black); Arenan (probably Tävlingsbacken) left unrated |
| troms-alpinpark | Tromsø Alpinpark's own status list (tromsoalpinpark.no/en/status) | applied, tested 2026-12-15: Bamseløypa green to blue; 1 unnamed 32 m piece hidden |
| narvikfjellet | the piste map's printed slope list (reintzmap, skimap.org 38258) | applied, tested 2026-12-15: only Holstkleiva matched by name (one piece blue to black); most runs are unnamed in OSM and still need matching by position |

Map pushes: the live push (`node tools/maps_r2.mjs push`) was refused by the session's permission check on 2026-12-15
(twice, also in the resume session). The earlier session's edited maps were lost with it, so the 13 maps above were
pulled again, re-applied from the committed `tools/official/<id>.json` files (no run got easier, tests/resorts,
connections and cards pass) and are checked but NOT live. To make them live: `node tools/maps_r2.mjs push <ids>`.

| rukatunturi-ruka | Ruka's own slope list (ruka.fi/en/slopes; page shows levels, not colours: mapped Very easy green, Easy blue, Intermediate red, Challenging black; slope-map legend not checked) | 6 pieces harder (Pessari steep x2, Vuosseli x2, Masto II x2). Front Slope no. 2 listed red, map has a black piece: kept black. Treeride areas, parks and pipe left unrated. 11 unnamed pieces hidden. Tests pass; NOT live (push refused) |
| klovsjo-storhogna | SkiStar's Klövsjö slope list (skistar.com; categories mapped to colours, not read from a legend) | no change; 20 runs listed all match. Valles skogsbrant and Parken listed without a category: unrated. Tests pass; NOT live (push refused) |
| nalovardo | the resort's own 2026/27 piste map image (nalovardo.se, legend read) | HELD, no change: the map numbers its runs (1-14, A-C) and names none, while our map has zodiac names from OpenStreetMap; no run can be matched with certainty by name, and a position match was not sure enough to record |
