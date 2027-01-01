# Ratings shard Nordic-1 (from 2026-12-15)

**Live check, 2026-12-19.** 18 of 41 maps in Nordic-1 have a published ratings source matching the
resort file in `tools/official`. The other 23 remain unchecked. Earlier upload notes below are historical.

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
| funasdalen | Funäsdalsberget's own 2026 piste map PDF (funasfjallen.s3.amazonaws.com), legend symbols read by the reader | 1 piece harder (Crossen). Lövhusbacken and Novan read easier than one piece of the map: kept. Gamla backen, Tuffingen, Brännan, Funäsparken, Byslingan not matched to our map (Bybacken, Lilltrôt maybe): unrated. Wallstambacken matched to our spelling Wallstamsbacken. Tests pass; NOT live (push refused) |
| hiihtokeskus-ukkohalla | Ukkohalla's own slope list (ukkohalla.fi/hiihtokeskus/rinteet, colour dots read from the page) | no change; the 6 runs that match by name agree. 11 listed runs are not on our map by name (Lötkönpötkö, Lepposa, Jyrkkä, Napakka, Revontuli, Perherinne, Kuura, Nallenmäki, Vauhti, Taikametsä, Putikka); our names Hallankurvi, Akan kiusaus, Vortikka, Ypykkä, Kuru, Setti not matched, left as they are. Tests pass; NOT live (push refused) |
| al-skisenter | aalski.no (the resort's own site) | HELD, no change: the site gives only counts per colour (3 green, 7 blue, 3 red, 4 black), no run names or map image; not on skimap.org. Read 2026-12-27 on the resort's own 3D winter map (aalski.no/loypekart); Fnugg is not to be used |
| edsasdalen | Edsåsdalen's own piste status table (edsasdalen.se; Swedish grades mapped to colours, not read from a legend) | no change; all 13 listed runs match our map. Tests pass; NOT live (push refused) |
| peuramaa | the resort's own slope and area map (peuramaa.fi/rinteet; skimap.org 48250) | HELD, no change: the map marks all 13 slopes with identical numbered dots and gives no difficulty colours, so there is no official rating |
| vallasen-hallandsas | the resort's own piste map (skivallasen.se pistkarta 2025; skimap.org 31204), legend read | HELD, no change: the map numbers its runs (green 9, blue 8) and names none; our nine runs have town names. No red or black runs on the resort map |
| levin-hiihtokeskus-levi | the resort's own slope map 2026-27 (skiresort.levi.fi PDF; 54 numbered runs with colours, no names) | HELD, no change: runs are numbered only and nearly all 160 trails on our map are unnamed. This belongs to the numbered-runs session. The resort's status API was not used |
| gausta-skisenter | the resort's own 2025-26 piste map (skimap.org 47932; 37 named runs, colours read by pixel) | HELD, no change: only Telemarksvingen of the 37 names is on our map, the rest of our trails have no name, so nothing can be matched by name. The list is kept in the session notes only; a position match against the map is the next step |
| adneram-skitrekk | not read | HELD, no change: our map has almost no run names (42 pieces, 1 named), so a resort list cannot be matched by name; needs a position match against the resort's map first |
| turufjell-skisenter | not read | HELD, no change: our map has almost no run names (9 pieces, 1 named), so a resort list cannot be matched by name; needs a position match against the resort's map first |
| budor-skitrekk | not read | HELD, no change: our map has almost no run names (10 pieces, none named), so a resort list cannot be matched by name; needs a position match against the resort's map first |
| gautefall-skisenter | not read | HELD, no change: our map has almost no run names (17 pieces, none named), so a resort list cannot be matched by name; needs a position match against the resort's map first |
| hallingskarvet-skisenter | not read | HELD, no change: our map has almost no run names (14, none named), so a resort list cannot be matched by name; needs a position match against the resort's map first |
| iso-syote | not read | HELD, no change: our map has almost no run names (16, none named), so a resort list cannot be matched by name; needs a position match against the resort's map first |
| ljosland-skisenter | not read | HELD, no change: our map has almost no run names (10, none named), so a resort list cannot be matched by name; needs a position match against the resort's map first |
| norefjell | not read | HELD, no change: our map has almost no run names (58, none named), so a resort list cannot be matched by name; needs a position match against the resort's map first |
| rros-alpinsenter-hummelfjell | not read | HELD, no change: our map has almost no run names (12, none named), so a resort list cannot be matched by name; needs a position match against the resort's map first |
| siglufjordur | not read | HELD, no change: our map has almost no run names (13, none named), so a resort list cannot be matched by name; needs a position match against the resort's map first |
| skagahgdi-skisenter | not read | HELD, no change: our map has almost no run names (25, none named), so a resort list cannot be matched by name; needs a position match against the resort's map first |
| skeikampen | not read | HELD, no change: our map has almost no run names (62, none named), so a resort list cannot be matched by name; needs a position match against the resort's map first |
| solheisen | not read | HELD, no change: our map has almost no run names (13, none named), so a resort list cannot be matched by name; needs a position match against the resort's map first |
| stavtjorn-alpin-aksjeselskap | not read | HELD, no change: our map has almost no run names (14, none named), so a resort list cannot be matched by name; needs a position match against the resort's map first |
| stryn-vinterski | not read | HELD, no change: our map has almost no run names (15, none named), so a resort list cannot be matched by name; needs a position match against the resort's map first |
| volda-skisenter | not read | HELD, no change: our map has almost no run names (9, none named), so a resort list cannot be matched by name; needs a position match against the resort's map first |
| paljakan-matkailu-ja-hiihtokeskus | not read | HELD, no change: our map has almost no run names (9 pieces, 1 named), so a resort list cannot be matched by name; needs a position match against the resort's map first |

## Central-1 (named-trail counts checked on the pulled maps first; maps with fewer than 7 named trails are held for that reason)

| Mountain | Source | Result |
| --- | --- | --- |
| bukowina | bialkatatrzanska.pl (Kotelnica Białczańska) and skimap.org 1867, 1869 | HELD, no change: no run list with difficulty could be read (the site loads its run table from a private feed, not used); our names are codes (12C, 16A, ...). Bukovina Resort, Jurgów and Jaworki not checked |
| fellhorn-kanzelwand | OK Bergbahnen slope status page (ok-bergbahnen.com; leicht, mittel, schwer mapped to blue, red, black, not read from a legend) | 6 pieces harder (Schwandlift-Piste x4: blue to red; Schlappold-Abfahrt: blue to red; Route Katzenkopf: black to ski route). Möserroute, Route Stieralp, Buckelpiste Haushang not matched; Zwerenalp-Piste kept blue. Spellings Damenabfahrt, Kanzelwand Talabfahrt matched. Tests pass; NOT live (push refused) |
| sudelfeld-bayrischzell | the resort's own piste plan (sudelfeld.de, Aug 2024 image), colours read | HELD, no change: the plan labels pistes by number only (1a to 19) and our map's names (Herrenabfahrt, Hotelhang, ...) carry no refs, so none can be matched without guessing from geometry. Colours as read for later: black 1a, 1b, 2, 13, 14; red 3, 5, 9, 9a, 10, 12, 15, 15a, 16, 16a, 17, 17a, 17b; blue 4, 6, 7, 7a, 11, 11a, 18, 19 |
| spitzingsee-tegernsee | Alpenbahnen Spitzingsee Pistenplan 2026/27 (skimap.org 49479), legend read | 1 piece harder (Roßkopf-Abfahrt red to black). The other 9 listed runs match. FIS Rennstrecke not on our map by name; Wallberg not covered. Tests pass; NOT live (push refused) |
| todtnauberg | Skilifte Todtnauberg's own Pistenplan (skilifte-todtnauberg.de/pistenplan; map dated Dec 2023), legend read | 5 pieces made ski routes (Radschert-Skiroute x2, Bergerhöh-Skiroute x2, Tiefschnee-Abfahrt; the resort draws them as red-diamond ski routes, our map had them red); 1 unnamed piece hidden. Hauptabfahrt, Parsen-Abfahrt, Free-Ride Hang, Kapellen-Skiroute not on our map. Tests pass; NOT live (push refused) |
| kompleks-pilsko-jontek | pilsko.org's 2026 piste map (mapapilsko_2026.jpg, colours read; runs are numbered and our map uses the same numbers as names) | no change; 1, 1a, 5, 5a red and 4 green match. Run 3 reads green but our map has red: kept red. Run 2, 6 and Dinbo have no colour on the map. Tests pass; NOT live (push refused) |
| sollereck | OK Bergbahnen Pistenplan Söllereck 2026/27 (colours read) with the names from the status list | no change; 9 runs match. Söllis Winterwelt drawn blue, ours green (a children's area; not changed by the matcher). Familienabfahrt, Himmelfahrt, Höllenritt not on our map by name (Söllereck, Höllwies maybe). Tests pass; NOT live (push refused) |
| kubinska-hola | the resort's 2025 piste map legend (skimap.org 43912; kubinskahola.sk unreachable), dots read | 8 pieces harder (Pretekárska Super G x6 and Pretekárska x2 to the next level; the legend lists black and red together, the harder is taken, the pieces' exact level on the resort's own page was not seen). Turistická not changed (I is blue and II red on the legend, our names do not tell them apart). Cvičná, Detská match. Tests pass; NOT live (push refused) |
| hochficht-bohmerwald | Hochficht's official Pistenplan (skisport.com/hochficht, line colours read; numbers matched to our names that begin with the run number) | 1 piece harder (7 Zwieselbergabfahrt FIS, blue to red). 13 runs listed match. 10 Krumauer-Skiroute drawn blue, ours red: kept. Runs 2b, 6a, 12 not on our map. Tests pass; NOT live (push refused) |
| vernar-studnicky | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| thaler-hohe | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| stacja-narciarska-mae-ciche | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| soszow | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| skilift-altenberg | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| skiareal-olesnice-v-orlickych-horach | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| resort-lviv | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| mlade-buky | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| makov | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| liftanlagen-oberwilhams | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| kliny | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| javorovy-vrch | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| jasenska-dolina | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| hohenbogen | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| hochfelln | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| eschenlohe-auf-der-rieder | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| centrum-kozinec | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| bankut-siklub | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| zacler-arrakis | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| nesselwang-alpspitzbahnen | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |
| skiareal-strazne | not read | HELD, no change: fewer than 3 named trails on our map, so a resort list cannot be matched by name; needs a position match against the resort's map first |

| kasprowy-wierch | not read | HELD, no change: one distinct name (Nartostrada Goryczkowa) among 21 trails; the rest are unnamed |
| winterwelt-rehefeld | not read | HELD, no change: 3 distinct names (Fleischerhang, Friedhofshang, Sachsenabfahrt) among 8 trails; too few to match a list |
| mitterdorf | not read | HELD, no change: 4 distinct names among 13 trails (Abfahrt beim Babylift, Förderband, JuniorSkiZirkus, Kißlinger Hang); too few to match a list |
| karpacz-arena | not read | HELD, no change: 4 distinct names (Euro, Jan, Kopa, Łącznik do Jana) among 18 trails; too few to match a list |
| fajtuv-kopec | not read | HELD, no change: 3 distinct names (Sjezdovka dětská, hlavní, tréninková) among 8 trails; they name the run type, not a rating source, and no list was read |

## Summary (2026-12-15)

Central-1 and Nordic-1 are both worked through. Maps are re-applied and tested but NOT live: the live push was refused in this session and the controller uploads them (ids = the `tools/official/<id>.json` files added on this branch).
