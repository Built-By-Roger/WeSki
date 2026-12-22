# Hand check: which mountains first

Started 2026-12-15 (issue #487, branch `claude/hand-check`). The full hand check is sections 3 (ratings), 3b (does it
exist?) and 4 (map accuracy) of `docs/MOUNTAIN_CHECKLIST.md`. A mountain is done when its row in "Where each mountain
stands" there says "full check" with the date. How to do it: `tools/bulk/hand-check-method.md`.

## Checks recorded so far

The table records work done on each date. Some entries still need aerial checks. For the full result see
the mountain's row in `docs/MOUNTAIN_CHECKLIST.md`. The ratings column in the priority list below is
independent of those checks. It records whether the published map has a resort rating source.

| Mountain | Full check | What was fixed |
| --- | --- | --- |
| Vail | 2026-12-15, tests pass; live (checked 2026-12-20); aerial check 2026-12-20, tests pass; on the preview, not yet live | 'BC' lines hidden, lower Vail Village Catwalk named, an information board dropped; BC's Way and Ramshorn Road (new OpenStreetMap lines, not on the resort's map) hidden; aerial photos: none moved |
| Breckenridge | 2026-12-15, tests pass; live (checked 2026-12-19); aerial check 2026-12-19, tests pass, live (checked 2026-12-20) | Freeway park kept, two restaurant names spelled right, lift buildings dropped as places; Daydream moved onto its cut (aerial photo) |
| Park City | 2026-12-15, tests pass; live (checked 2026-12-20); aerial check 2026-12-20, tests pass; on the preview, not yet live | map unchanged; mountain card brought up to date; Specter, Silverado, Eagle, Echo and Hurricane Alley moved onto their cuts (aerial photo) |
| Palisades Tahoe | 2026-12-15, tests pass; map not yet live; rebuilt 2026-12-20 with today's OpenStreetMap, aerial check done, tests pass, on the preview, not yet live | 20 lift-building and staff-only places dropped; 29 runs the resort does not list gone with OpenStreetMap; Big Bend Bowl and SP Bowl reached along the ridge; Lower 40 Gullies lead to Subway; nothing moved on the photos (35 feed-only runs stay untraced) |
| Mammoth Mountain | 2026-12-15, tests pass; live (checked 2026-12-19) | Hemlock Bowl no longer climbs; one lift building dropped as a place (aerial check done 2026-12-19, nothing moved; Hackett's Highway checked 2026-12-20: on its own narrow cut, stays) |
| Heavenly | 2026-12-15, tests pass; live (checked 2026-12-19); aerial check 2026-12-19, tests pass, live (checked 2026-12-20) | two lift-house places dropped; Sky Chute (traced) climb noted; Poma Trail moved onto its cut (aerial photo) |
| Killington | 2026-12-15, tests pass; live (checked 2026-12-19) | one maintenance building dropped as a place; map otherwise unchanged (aerial check done 2026-12-19, nothing moved; Hackett's Highway checked 2026-12-20: on its own narrow cut, stays) |
| Steamboat | 2026-12-15, tests pass; live (checked 2026-12-19); aerial check 2026-12-19, tests pass, live (checked 2026-12-20) | numbered townhome buildings dropped as places; Concentration moved onto its cut (aerial photo) |
| Winter Park | 2026-12-15, tests pass; live (checked 2026-12-20); aerial check 2026-12-20, tests pass, live (checked 2026-12-20: the live map matches it) | Cirque Sled explained, Admin Building dropped; some lines re-drawn from OpenStreetMap; Lower Hughes, Over'N'Underwood and Coupler moved onto their cuts (aerial photo) |
| Copper Mountain | 2026-12-15, tests pass; map unchanged | five non-place buildings dropped; Indian Ridge name kept (OpenStreetMap rename would have dropped Spillway) |
| Jackson Hole | 2026-12-15, tests pass; map not yet live | condo blocks and facility buildings dropped as places; runs unchanged |
| Big Sky | 2026-12-15, tests pass; map not yet live | private Yellowstone Club runs and three lifts no longer drawn; four residences dropped |
| Alta – Snowbird | 2026-12-15, tests pass; map unchanged | four non-place buildings dropped; Baldy Chutes and High Greeley climbs noted |
| Deer Valley | 2026-12-15, tests pass; map not yet live | Georgeanna, Flat Iron, Molly's no longer drawn (not on the resort list; owner to look); Lady Morgan Bowl no longer climbs |
| Aspen Snowmass | 2026-12-15, tests pass; map not yet live | Trestle no longer climbs; four non-place buildings dropped |
| Beaver Creek (Arrowhead Mountain) | 2026-12-15; aerial check 2026-12-20, tests pass, live (checked 2026-12-20: the live map matches it) | 13 numbered building or sign places dropped; the Anderson Alley and Lamplighter terrain fits sent back (no visible cut; their climbs noted); no run, lift or rating changed |
| Telluride | 2026-12-15, tests pass; live (checked 2026-12-20); aerial check 2026-12-20, tests pass, live (checked 2026-12-20: the live map matches it) | Andy's Gold and See Forever no longer climb; Wildcat climb noted; a public-works building and a lift house dropped as places; no rating changed; Henry's North and Lower Boomerang moved onto their cuts (aerial photo) |
| Stowe | 2026-12-15, tests pass; live (checked 2026-12-19) | map refreshed from OpenStreetMap: Stowe Derby Trail now continues to the base, Home Run shorter; no rating changed (aerial check done 2026-12-19, nothing moved; Hackett's Highway checked 2026-12-20: on its own narrow cut, stays) |
| Zermatt – Cervinia | 2026-12-15, tests pass; map not yet live | Sunnegga funicular named as in OpenStreetMap; 5 climbing runs re-fitted; 13 numbered and information-board places dropped; no rating changed (aerial check still to do) |
| Courchevel – Méribel | 2026-12-15, tests pass; map not yet live | 35 run pieces that OpenStreetMap's new Châtelet lift tag had cut off kept on the map; four technical buildings dropped as places; no rating changed (aerial check still to do) |
| Val Thorens | 2026-12-15, tests pass; map not yet live | Boulevard Cumin kept in full after an OpenStreetMap lift change; Peyron rated as the resort's list says; Caron-Lac du Lou no longer climbs; 22 building and technical places dropped (aerial check still to do) |
| Tignes – Val d'Isère | 2026-12-15, tests pass; map not yet live | Termignon summer-only lifts and runs hidden; four closed runs gone; Épena spelled as OpenStreetMap does; Coupe du Monde cut back where it lies on Diebold; Kadjar hidden in full afterwards (not on the resort's interactive map, owner 2026-12-15); 17 board and station places dropped; no listed run changed; 3 runs still climb (aerial check done, nothing moved) |
| St. Anton am Arlberg | 2026-12-15, tests pass; map not yet live | map unchanged; 23 staff-housing, plant and sign places dropped; Lech-Zürs-Warth side not on this map by design (aerial check done, nothing moved) |
| Verbier – 4 Vallées | 2026-12-15, tests pass; map not yet live | an old speed-ski course hidden (three '(abandonné)' pieces of La Meina, Les Chottes and Greppon Blanc 3 drawn again afterwards: closed runs on the resort's interactive map, owner 2026-12-15); 23 lift-house and plant places dropped; no rating changed (aerial check done, nothing moved; Fontanet a candidate) |
| Chamonix: Brévent-Flégère | 2026-12-15, tests pass; map not yet live | map unchanged; five non-places dropped (aerial check done, nothing moved) |
| Chamonix: Grands Montets | 2026-12-15, tests pass; map not yet live | map unchanged; two private crèche places dropped; whole_check no longer flags the lift under construction (aerial check done, nothing moved) |
| Kitzbühel (KitzSki) | 2026-12-15, tests pass; map not yet live | map unchanged; 12 technical and sign places dropped; 14 listed runs still not in OpenStreetMap (aerial check not finished: photo server too slow, still to do) |
| Stratton | 2026-12-19, tests pass; map on the preview, not yet live | 43 lift-terminal, valve-house and staff buildings dropped as places; no run, rating or lift changed; Tyro Tube named as the resort spells it (aerial check done, nothing moved) |
| Mount Snow | 2026-12-19, tests pass; map on the preview, not yet live | Pat's Pitch drawn on its own again (an earlier photo fix had laid it on Upper Exhibition, which is now blue all the way, as the resort lists it); 13 lift-hut and staff buildings dropped as places (aerial check done, nothing moved) |
| Loon Mountain | 2026-12-19, tests pass; map on the preview, not yet live | map unchanged apart from OpenStreetMap splitting Flying Fox; no rating, lift or place changed; ratings checked against the 2026 winter map (aerial check done, nothing moved) |
| Jay Peak | 2026-12-19, tests pass; map in git (changes with the merge) | map refreshed from OpenStreetMap, no run, rating or lift changed; a utility building dropped as a place (aerial check done, nothing moved) |
| Bromley Mountain | 2026-12-20, tests pass; map on the preview, not yet live | Finish Line (green) drawn on its slope; the lower part of Lower East Meadow drawn beside the East Meadow chair, as the 2026-27 map shows (aerial check done) |
| Magic Mountain | 2026-12-19, tests pass; map on the preview, not yet live (the OpenStreetMap redraws the moved-line check flags were looked at on photos and kept) | Green Line drawn 81 m further down; three building places dropped; no rating or lift changed (aerial check done, nothing moved) |
| Pico Mountain | 2026-12-19, tests pass; map on the preview, not yet live | Outlaw glade drawn; Upper K.A. Glades drawn by hand; Bonanza carpets named and drawn as carpets; disused Outpost Double explained; no rating changed (aerial check done, nothing moved) |
| Whiteface | 2026-12-19, tests pass; map not yet live | Lower Excelsior back on the map; OpenStreetMap's new lines for Ausable Run, Slide View Glades, Wildway and Yellow Dot replace our hand-drawn ones; three signposts dropped as places; Glen keeps its old line (the redraw ran across the slope); no rating changed |
| Gore Mountain | 2026-12-19, tests pass; map not yet live | Pipeline now on the map (end of Pipeline Traverse); Straight Brook Quad spelled right; two non-places dropped; no rating changed (aerial check done, nothing moved) |
| Hunter Mountain | 2026-12-19, tests pass; map not yet live | map unchanged; two non-places dropped; no rating changed (aerial check done, nothing moved) |
| Belleayre | 2026-12-19, tests pass; map not yet live | map unchanged; three non-places dropped; old Highmount runs stay hidden with their sources written out; no rating changed (aerial check done, nothing moved) |
| Windham Mountain | 2026-12-19, tests pass; map not yet live | map unchanged; carpet name fixed; two non-places dropped; no rating changed (aerial check done, nothing moved) |
| Holiday Valley | 2026-12-19, tests pass; map not yet live | Moonshadow and Fiddler's Elbow added with the resort's ratings; 11 runs moved onto their cuts on the aerial photos; resort label dropped; no rating changed |
| Bretton Woods | 2026-12-20, tests pass; map not yet live | Little Tuckerman checked as black from the resort's map; Lower Chute hidden (not on the resort's map, no cut on the aerial photo); a realty office dropped as a place; no rating changed (aerial check done, nothing moved) |
| Cannon Mountain | 2026-12-19, tests pass; map not yet live | map unchanged; the ski-area outline label and a summer boat launch dropped as places (aerial check done, nothing moved) |
| Smugglers' Notch | 2026-12-19, tests pass; map not yet live | eight condo blocks and a community centre dropped as places; Black Snake 30 m longer at its foot (OpenStreetMap); no rating changed (aerial check done, nothing moved) |
| Waterville Valley | 2026-12-19, tests pass; map not yet live | the two base beginner lifts drawn as carpets, as the resort's map lists them; a trailhead and a hikers' parking lot dropped as places; no run or rating changed (aerial check done, nothing moved) |
| Wildcat Mountain | 2026-12-20, tests pass; map not yet live | Tomcat (shown as black 'Top-Cat'), Ocelot Way, Copy Cat and Cat & Mouse now on the map with the resort's ratings (the last two drawn by hand, approximate); whole map moved 9 m onto the cut runs of the aerial photo; a 'Gondola Building' label dropped as a place |
| Attitash Mountain | 2026-12-20, tests pass; map not yet live | whole map moved 15 m east onto the cut runs on aerial photos; 25 condo and pool buildings dropped as places; Snowbelt slope drawn as approximate; Bumper not drawn (no cut on the photo where the trail maps put it); no rating changed (aerial check done) |
| Mont Tremblant | 2026-12-20, tests pass; map not yet live | new Orée learning run and carpet drawn; seven signposts and service buildings dropped as places; Johannsen now blue as the resort rates the downhill run (the double black in the feed is the touring path); no rating changed (no aerial photos for Canada) |
| Cranmore Mountain | 2026-12-20, tests pass; map not yet live | the tubing-park carpet no longer shown as a ski lift; two bike-trail sign places dropped; 7 listed runs still not in OpenStreetMap (aerial check done: a whole-map shift was tried and taken back, nothing moved) |
| Gunstock | 2026-12-20, tests pass; map not yet live | map unchanged; nine summer-park, campground and staff places dropped; Penny's Playground still not in OpenStreetMap (aerial check done, nothing moved) |
| Ragged | 2026-12-20, tests pass; map not yet live | an unnamed run through the forest beside Blueberry Patch no longer shown (not on the resort's map, no cut on the aerial photo); nothing else changed (aerial check done) |
| Black Mountain | 2026-12-20, tests pass; map not yet live | runs renamed to the 2026 trail map's names (Eno's Tail, Farmer-A, Black Hole, The Goose, Playgrounds, Juniper, Handle Tow); The Goose and Black Hole now double black; Really Flat, Kinda Flat and Fluffy Cow drawn as approximate; Dire Gamble and Vaboom not drawn (tree runs, no cut on the photo) (aerial check done) |
| Bromont | 2026-12-20, tests pass; map not yet live | Black Lake and Drummondville no longer shown (on neither the resort's map nor its current list); Kananaskis kept as an unnamed link; 20 listed runs not in OpenStreetMap still not drawn (no aerial photos for Quebec); no rating changed (no aerial photos) |
| Mont Orford | 2026-12-20, tests pass; map not yet live | L'Initiation now shown (OpenStreetMap's Initiation, on the foot of La 4 km); Mini-Passe and Petite Ourse not drawn (no aerial photos for Quebec); no rating changed (no aerial photos) |
| Mont Sutton | 2026-12-20, tests pass; map not yet live | map unchanged; Sous-bois IV B not drawn (no aerial photos for Quebec); no rating changed (no aerial photos) |
| Le Massif | 2026-12-20, tests pass; map not yet live | lift list added from the resort's status page (8 of 8); five beginner lifts renamed as the resort names them; La Pellerin not drawn (no aerial photos for Quebec); no rating changed (no aerial photos) |
| Mont-Sainte-Anne | 2026-12-20, tests pass; map not yet live | ratings checked from the resort's own two maps (South 2026-12 list, North/West 2024-01 symbols): 72 runs, 9 lifts; La Crête, La Montmorency and La Beaupré pieces harder, L'Archipel blue (clear blue square); eight names spelled as the resort does; L'Envolée and La Passe à Alex not drawn (no aerial photos for Quebec) |
| Sunday River | 2026-12-19, tests pass; map not yet live | Gould Academy lift spelled right; Brilliant and Merrill Hill II hidden on two sources; condo blocks and lift buildings dropped as places; no run or rating changed |
| Sugarloaf | 2026-12-19, tests pass; map not yet live | Double Runner West spelled right; two non-place buildings dropped; Snubber Egress kept after an OpenStreetMap outline change (owner to decide on it and Eastern Territory); no rating changed |
| Okemo | 2026-12-19, tests pass; map not yet live | OpenStreetMap redraw taken (Upper Chief longer and black to Chute, Turkey Shoot / Challenger split moved); three new unlisted kids' trails hidden; A Quad and B Quad named; 46 numbered condo buildings dropped as places |
| Sugarbush | 2026-12-19, tests pass; map not yet live | 20 glades confirmed from the resort's feed (no longer labelled linking pieces or faded); two missing lifts explained; three non-place markers dropped; no line or rating changed |
| Saddleback | 2026-12-19, tests pass; map not yet live | Casablanca Glades named as the resort does; resort-name marker dropped as a place; list checked against the 2025 map; no line or rating changed |
| Mount Sunapee | 2026-12-19, tests pass; map unchanged | ratings and runs checked against the 2025-26 map; no change; two small learning-area lifts not on the resort's map left for the owner |
| Mad River Glen | 2026-12-19, tests pass; map not yet live | three chairs named as the resort names them; no run, line or rating changed; three listed runs not in OpenStreetMap |
| Bolton Valley | 2026-12-19, tests pass; map not yet live | five runs the map draws no longer labelled linking pieces; lifts named as the resort names them; no line or rating changed |
| Burke Mountain | 2026-12-19, tests pass; map not yet live | Learning Area rated green from the map (was a guess); Lew's Leap and Condo Connector confirmed from the map; no rating made easier |
| Jiminy Peak | 2026-12-19, tests pass; map not yet live | Widow White's Quad spelled right; ratings agree with the map's numbered list; three listed runs not in OpenStreetMap left |
| Berkshire East | 2026-12-19, tests pass; map not yet live | two lifts named as the resort names them; two non-place markers dropped; no run, line or rating changed |
| Wachusett | 2026-12-19, tests pass; map not yet live | hiking-trail signs dropped as places; lodge spelled right; ratings agree with the map; one carpet not on the resort's map left for the owner |
| Mohawk Mountain | 2026-12-19, tests pass; map not yet live | four chairs named as the map names them; every rating agrees with the map; no run or line changed |
| Ski Sundown | 2026-12-19, tests pass; map unchanged | every rating and lift agrees with the 2024-25 map; no change |
| Mount Abram | 2026-12-20, tests pass; map not yet live | runs and lifts named as the 2025 map names them; six pieces the map does not show hidden; The Zone and Lower Zephyr rated one diamond, Wassomatta U black its whole length (second read); Snidely's Woods drawn |
| Pleasant Mountain | 2026-12-20, tests pass; map not yet live | every run the map rates now on the list (24 to 43); Jack Spratt and East Slope blue, The Gut one diamond (read twice); Chicken and T-Line hidden; Moonshot and Li'l Pine drawn; lifts named as the map names them |
| Big Rock Mountain | 2026-12-20, tests pass; map not yet live | runs and lifts carry the resort's 2026-27 names (25 rated trails from its site); Uncle Bud's blue throughout; North Star Double and Free Bird hidden; Don't Panic drawn |
| Camden Snow Bowl | 2026-12-20, tests pass; map not yet live | the site's 29 rated runs and glades; Foxy and Mussel Ridge split as listed (Lower Foxy green, Upper Mussel Ridge black); misspellings fixed; tubing carpet hidden; Downeast Glade and Slipway drawn |
| Bousquet Mountain | 2026-12-20, tests pass; map not yet live | the map's 20 rated runs plus Cindy's Way; Louise's Folly, Roberto's Chute and Icicles shown, double black; Yokun Slope is Easy Rider; Main Street split; Tube Town hidden; Upper and Lower West Grand and Cindy's Way drawn |
| Mount Southington | 2026-12-20, tests pass; map not yet live | the site's list matches the stored one; Whoopee Handle Tow named as the site names it; aerial check: every line on its cut |
| Powder Ridge | 2026-12-20, tests pass; map not yet live | Upper and Lower Middlefield blue (the resort's trail report); Viper hidden; Sculpted Learning Area drawn; tubing lifts named as the map; Upper 747 Trail onto its cut |
| Ski Butternut | 2026-12-20, tests pass; map not yet live | ratings match the site; Paddy's shown (green); lifts named as the site; whole map shifted 12 m west onto the cuts (`shift_m`) |
| Otis Ridge | 2026-12-20, tests pass; map not yet live | 15 runs from the 2026 map (was 6); John's Cliff kept double black (map symbol not unambiguous); three runs drawn by hand; Lift Line, Glade and J-Bar Line hidden |
| Black Mountain of Maine | 2026-12-20, tests pass; listed 2026-12-21 (owner), map in R2, shows from the next release | 39 runs from the resort's trail report; 9 drawn by hand; backcountry joined by a walk up Moxie; new connections fixture |
| Ischgl – Samnaun | 2026-12-20, tests pass; map not yet live | two run 1 pieces kept black as OpenStreetMap and the live map have them (the resort rates the whole run red; not made easier on an unclear reading); Übungspisten Mathon drawn; 19 non-places dropped; lists unchanged; aerial check: nothing to move |
| Niseko United | 2026-12-20, tests pass; map not yet live | Shin Mori-no Gondola replaces the Mori-no Chair as on the 2026-27 map; Stomping Ground drawn; four non-places dropped; ratings unchanged (24 read again, all agree); aerial check: nothing to move |
| Arapahoe Basin | 2026-12-20, tests pass; map not yet live | 12 East Wall chutes named only in OpenStreetMap hidden (not on the 2025-26 map or the feed); hike links to Snorkel Nose, Corner Chute and the Y chutes as the map draws them; Lower East Wall and East Wall Traverse confirmed; Willy's Wide not drawn (which chute it is is not settled); ratings unchanged; aerial check: nothing to move |
| Crested Butte | 2026-12-20, tests pass; map not yet live | Windy Gap named on its OpenStreetMap piece; 7 listed names explained (other names, areas, the Teocalli gate); 9 short or area-only runs left untraced with reasons; ratings unchanged; aerial check: nothing to move |
| Sun Valley | 2026-12-20, tests pass; map not yet live | Cozy and Hemingway made blue below their black upper sections, as the 2026 map shows (two readers); Lookout Lane named; 6 section names explained; 7 map-only areas left untraced with reasons; aerial check: nothing to move |
| Snowbasin | 2026-12-20, tests pass; map not yet live | Now rating-checked from the resort's typed trail list (118 runs); 5 ratings changed to the resort's (3 harder, 119 and Lower Moose Mound blue as the resort lists them); 10 misspellings fixed; Upper and Mid Main Street named; 14 OpenStreetMap-only chutes hidden; 4 map-drawn blacks confirmed; aerial check: nothing to move |
| Solitude | 2026-12-20, tests pass; map not yet live | Ratings unchanged (feed read again); four Brighton runs no longer drawn on Solitude's map; Cathedral Cirque's stretch beside the 2026 map's permanent area closure cut and hidden, the runs below reached by a walk along the ridge; aerial check: nothing to move |
| Brighton | 2026-12-20, tests pass; map not yet live | Ratings from the resort's typed trail list; 5 made easier by that list; the 30 listed runs OSM lacked are now on the map (16 drawn by hand as approximate lines, 14 matched to unnamed or longer OSM ways); Diagonal Chute 2→3 and Slalom Hill 0→1 (harder reading of the 2025-26 map); aerial check: nothing to move |
| Crystal Mountain | 2026-12-20, tests pass; map not yet live | 22 map-only runs rated from the 2026-27 trail map (Easy Street easier, K2 Face harder, both read twice); 4 runs on neither list nor map hidden; 4 lines put back after an unsupported OpenStreetMap edit; aerial check: nothing to move; connections fixture changed |
| Mt. Bachelor | 2026-12-20, tests pass; map not yet live | Ratings from the resort's typed trail list (hardest section for split runs); Downunder easier by that list, Serengeti Plains and The Moraine harder; 9 names on neither list nor map hidden; 4 listed runs not in OSM left untraced; aerial check: nothing to move |
| Taos Ski Valley | 2026-12-20, tests pass; map not yet live | 12 of 13 missing listed runs added (6 named on unnamed ways, Snakedance and Showdown split, 5 drawn by hand); Winston left off (no room between Castor and Reforma); 16 OpenStreetMap-only runs hidden (not on the 2026-27 or 2026 map); ratings 0 different; aerial check: nothing to move |
| Lake Louise | 2026-12-20, tests pass; map not yet live | 17 of 19 missing listed runs added (spellings, Saddleback named, two splits, 7 drawn by hand); Lake Lindsey Way and Pikaboo left off (cannot be placed without photos); 3 OpenStreetMap-only runs hidden; ratings 0 different; three small OpenStreetMap end moves left for a person; no aerial check possible (Canada) |
| Revelstoke Mountain | 2026-12-20, tests pass; map not yet live | read again from the 2026-27 map: two renamed runs (Coursier Way, Gunnarsen Trail), 3 Bears and Tasty Glades drawn by hand, Metal Health black as the resort shows it, South Bowl named; unrated tree areas not drawn; ratings 0 different; no aerial check possible (Canada) |
| Big White | 2026-12-20, tests pass; map not yet live | read again from the 2026-27 map and the grooming page: 17 rated glades and areas added, four runs drawn by hand, Never Never Glades black and Sun Rype Bowl blue as the resort rates them, beginner carpets matched; ratings 0 different; no aerial check possible (Canada) |
| Sun Peaks | 2026-12-20, tests pass; map not yet live | checked against the resort's 2026-27 map and its typed run list: 0 different; seven missing listed runs named from OSM pieces (Chute Upper and Lower, Connector, Downtown, Freddy's, Skunk, Chikamichi); 12 unrated glades confirmed with OSM black, five unlisted OSM glades hidden; Expo's top kept double black; no aerial check possible (Canada) |
| Kicking Horse | 2026-12-20, tests pass; map not yet live | checked against the resort's 2026-27 map: 0 different; Showcase Showdown one run; Downshift, Gentle Ben, Punter, Glory now shown and Sliver Lining drawn approximately; 79 expert-zone and unpinned runs left untraced with reasons; Pioneer Express (opens 2027) left off; no aerial check possible (Canada) |
| Fernie Alpine | 2026-12-20, tests pass; map not yet live | checked against the resort's map of 2025-12-10 (its newest): 0 different; Trent's named from OSM's Shale Slope by position; Big Bang, Mitchy Chutes, Deep Space and Bear Cub drawn approximately; Snake Ridge kept as a black guess (named, unrated by the resort); 10 runs left untraced with reasons; no aerial check possible (Canada) |
| Northstar at Tahoe | 2026-12-20, tests pass; map not yet live | checked against the resort's 2025-26 map (its newest): 0 different, 0 missing; Bearly, Why Not and Wood Cutter added; White Rabbit hidden; OSM end redraws left for a person |
| Kirkwood | 2026-12-20, tests pass; map not yet live | checked against the resort's 2025-26 map (its newest): Devil's Draw now blue (two readers), 8 missing runs drawn, Shaffers Chute unnamed; 0 different, 0 missing |
| Sugar Bowl | 2026-12-20, tests pass; map not yet live | checked against the resort's 2026-27 map: 4 new listed runs added, Hannes Schroll and The Palisades named, 4 OSM-only runs hidden, Crow's Peak runs joined; 0 different, 0 missing |
| Aspen Mountain | 2026-12-20, tests pass; map not yet live | checked against the 2026-27 map and the resort's typed grooming list: 7 ratings set from the list (4 harder, 3 easier where list and map agree), Norway added, Tower 7 Road and Beattie Way drawn, Strawpile shown again, 2 OSM-only runs hidden; 0 different, 0 missing |
| Aspen Highlands | 2026-12-20, tests pass; map not yet live | checked against the 2026-27 map and the resort's typed grooming list: 4 ratings set (3 easier where list and map agree), 2 kept harder, 5 listed Highland Bowl lines added, Log Jam Gully drawn; 0 different, 0 missing; approximate-line pass 2026-12-21: the list-only lines (A+, Child's Play, G-Zero side zones, catwalks and others) are named nowhere on the 2026-27 map or its insets, so they stay off with a note |
| Saalbach Hinterglemm | 2026-12-20, tests pass; map not yet live | the resort's Intermaps data read again: numbers unchanged; four numbered ski routes now shown, Skiroute Leogang drawn as a ski route, six joining pieces kept; harder OSM ratings kept |
| SkiWelt | 2026-12-20, tests pass; map not yet live | the resort's Intermaps data (updated 2026-12-11) read again: unchanged; rebuild differs from live only by small OpenStreetMap edits; harder OSM ratings kept |
| La Plagne | 2026-12-20, tests pass; map not yet live | the resort's openings feed (139 runs with colours) used as a typed list: 16 runs added, three OpenStreetMap names corrected (Tetras, Rossa, Mouflon), Rossa's lower part blue as listed, four off-piste freeride lines hidden |
| Les Arcs | 2026-12-20, tests pass; map not yet live | the resort's live run list (115 runs with colours) used as a typed list: 8 runs added, Ninja hidden, OpenStreetMap's Pré named Lys as on the map, Lonzagne gondola now Télévillage |
| Alpe d'Huez | 2026-12-20, tests pass; map not yet live | checked against the resort's 2026-27 map: all stored colours match; Ecureuils made green (second reading), Chez Roger added green from the resort's fun-run page, two off-piste routes hidden (Combe du Loup, Château Noir) |
| Val Gardena | 2026-12-20, tests pass; map not yet live | the resort's live slope list (189 slopes with difficulty) read again: unchanged, every stored rating matches; 18 short listed connections OpenStreetMap does not draw separately are noted (the trail map does not name runs) |
| Alta Badia | 2026-12-20, tests pass; map not yet live | the resort's slope table (101 slopes with colours) used as a typed list: 70 names added under OpenStreetMap's spelling; numbers 5A and 32 corrected to red (OpenStreetMap already red); Doninz, Frara, Bamby left on the harder side |
| Sölden | 2026-12-20, tests pass; map not yet live | the resort's Intermaps data read again: unchanged; 19a now drawn from OpenStreetMap's new ref 19a ways; 5a and ski routes 60, 63, 80 still not drawn (closed today, not in OpenStreetMap) |
| Mt. Hood Meadows | 2026-12-20, tests pass; map not yet live | checked against the resort's 2026-27 map: 8 listed runs drawn by hand (approximate), Outrigger and Lower Outrigger named on OpenStreetMap's Park Place and Boardwalk, 2 Nordic trails taken off the list; 0 different, 0 missing |
| Whitefish Mountain | 2026-12-20, tests pass; map not yet live | checked against the resort's three 2026-27 maps: 6 listed glades drawn by hand (approximate), Big Twig named on an unnamed OpenStreetMap black piece; 0 different, 0 missing |
| Powder Mountain | 2026-12-20, tests pass; map not yet live | checked against the resort's 2026-27 map and its status list: DMI and James Peak runs added, 4 runs made harder, Dead Horse and Lower Sanctuary made easier with a second reader, 2 runs drawn by hand (approximate), Saddle Horn, Joan's Run and Down the Line hidden; 0 different, 0 missing |
| Espace Diamant | 2026-12-20, tests pass; map not yet live | checked against the resort's Lumiplan bulletin and its 2026-27 map: colour-split runs rated as the map draws them, 2 links made harder, Mans and Petite Caste named, Montagnette and Piste de l'Enfant added, 8 old runs and Les Prés hidden, 4 kept harder; 0 missing, 2 differences are the intended per-way ratings (Gueux, Plans) |
| GrandValira | 2026-12-20, tests pass; map not yet live (index lifts 74 at the push) | checked against the resort's Lumiplan bulletin and its 2025-26 map: Miquel Baró, Pinet and Os part alta named, Os part alta red from the list, 3 runs kept harder than the bulletin; 0 different, 0 missing beyond the unplaced beginner areas |
| Les Sybelles | 2026-12-20, tests pass; map not yet live | checked against the resort's Lumiplan bulletins (Sybelles and Saint-Colomban) and its 2026-27 map: 16 runs set from the bulletin, 4 kept harder, 4 off-piste routes hidden, 61 listed lifts all on the map; 0 different, 0 missing |
| Le Grand Massif | 2026-12-20, tests pass; map not yet live | checked against the resort's Lumiplan bulletin and its 2026-27 map: the Les Carroz Chamois red and the Samoëns one black, Combe and Urban'Z blue, 11 runs added, Sarbotte footpath and 2 old or unrated pieces hidden; 0 different, 13 listed runs not placed yet (approximate-line pass) |
| Serre-Chevalier | 2026-12-20, tests pass; map not yet live | checked by eye against the resort's 2026-27 map (no typed list): all named colours match, Pas de l'Âne top piece blue, 2 spellings fixed, doubled Cibouït lines and the freeride Bois left out, lower traflèche drawn red, Cabane du Berger left out; approximate-line pass placed Arthur Bauchet, Michel Canac, Chambran, Traverse Mioumiou (blue, second reader); 0 different, every listed run on the map |
| Arosa Lenzerheide | 2026-12-20, tests pass; map not yet live | checked against the resort's typed Intermaps list and its 2026-27 panorama map: all 235 colours match, 5 unnamed off-map lines left out, 47 lifts listed; 0 different, 2 listed runs drawn nowhere (left off) |
| Le Grand Domaine | 2026-12-20, tests pass; map not yet live | first ratings file: Saint-François-Longchamp from its Lumiplan bulletin, Valmorel read by eye from its 2026-27 map: La Cornue blue, Le Loup and Woualand Cross black, 4 blue end pieces red (second reader), 1 rename; 6 listed runs not placed yet (approximate-line pass); index `checked` to set when live |
| Bristol Mountain | 2026-12-22, tests pass; map unchanged (nothing to push) | map unchanged; second beginner carpet explained; no rating changed (aerial check done, nothing moved) |
| Greek Peak Mountain | 2026-12-22, tests pass; ready to go live | Al's Way and Lower Zeus named as the resort names them; East Meadow, Upper Pollux and Middle Pollux added (approximate); two bike trails hidden; five runs moved onto their cuts on the aerial photo; no rating changed |
| HoliMont | 2026-12-22, tests pass; ready to go live | 13 runs from the 2025 map and slope report added (approximate, 7 glades); Upper Goat Path now green as the resort rates it; Grasshopper rated green; three runs moved onto their cuts |
| Plattekill Mountain | 2026-12-22, tests pass; ready to go live | Drop In, Rocket, Whiskey's Way and Rascal's Flats added (approximate); Shredded Mozzarella spelled as the resort spells it; no rating changed (aerial check done, nothing moved) |
| Titus Mountain | 2026-12-22, tests pass; ready to go live | six runs named as the trail map names them (Meadow Run no longer missing); Force Five and Hells Kitchen added (approximate); no rating changed (aerial check done, nothing moved) |
| West Mountain | 2026-12-22, tests pass; ready to go live | ratings for all 32 runs from the resort's trail list: Holy Mackerel, Chute, Turtle Back and Race Face green, Gnar Wall blue, The Cure black, Bannister kept double black (only the list says green); North Face, Shortcut and five glades added (approximate) (aerial check done, nothing moved) |
| Mountain Creek | 2026-12-22, tests pass; ready to go live | South Peak's park runs listed as parks from the 2026-27 map; Al's Alley, Wacky Way, Halley's Comet, Lift Line, Buddy's Way, Drivet's Drop and the Arena named as the resort names them; tubing carpet and a lift the resort does not show hidden; no rating changed (aerial check done, Khyber Pass moved onto its strip) |
| Camelback Mountain | 2026-12-22, tests pass; ready to go live | all eight missing listed runs added (Trails End, Kartrite's Connection and Home Again cut from longer runs; five drawn by hand, approximate); park runs rated as the snow report rates them and three more drawn; Home Again green (was the blue lower part of Lower Cleopatra); Marc Antony and Cleopatra chairs hidden (not on the map or the lift status) (aerial check done, nothing moved) |
| Blue Mountain (PA) | 2026-12-22, tests pass; ready to go live | ratings checked against the 2025 map (all match); eight listed runs and parks added or named and the Blue Baumer and Sleepy Hollow glades drawn by hand (approximate); Scoliogeddon, Shot 720 and an unlisted carpet hidden; Razorback not drawn (no rating on the map, owner item); unnamed ridge link's last 50 m now drawn only as the runs it lies on (aerial check done, nothing moved) |
| Seven Springs | 2026-12-22, tests pass; ready to go live | ratings checked against the 2025-26 map (all match); Village Trail kept green (a stub had made it double black in the rebuild); Alpine Meadows Glades drawn again; Helen's Trail drawn by hand (approximate); Southwind lift spelled right; Gunnar Chair Line Slope moved onto its cleared strip (aerial check done) |
| Nassfeld | 2026-12-22, tests pass; HELD until the owner decides about Intermaps data | ratings checked against the resort's current map data (all match); five listed runs added or named (Zweikofel-Abfahrt, BOBO-Skiweg Lärchenboden, Kuhalm-Abfahrt, Übungsgelände Tröpolach, Trainingsstrecke) and three renamed as the resort names them; a piece of Zweikofel-Abfahrt kept black and one of Lärchenboden kept red (Intermaps alone rates them easier); Slalom 1, a Carnia bypass and a former red run hidden; lift list added, lifts named as the resort names them; aerial check done, nothing moved |
| Valberg | 2026-12-22, tests pass; ready to go live | ratings checked against the resort's piste bulletin again (all match); Alouettes added as listed (green); the bulletin's spellings of ten runs and three lifts matched to the map's; aerial check done, nothing moved |
| Kronplatz | 2026-12-22, tests pass; ready to go live | ratings checked against the resort's current map data; blue pieces of Ried and Pre da Peres 32 now red as the resort rates them (one black variant of each kept black); Sonne and Rara runs named by number; runs 51 to 59 recorded as separate areas; lift list added; no aerial source for Italy |
| Three Summits | 2026-12-22, tests pass; ready to go live | official list rewritten from the resort's new 2026 trail maps; Triple 60 Face black and Triple 60 blue (they were swapped), Silver Fir blue, Julie's green with Racer's Row named, Central to West Upper Crossover black; Sarrah's, Lower Sarrah's, Reggie's named; 13 names new on the 2026 maps not drawn yet (owner item); aerial check done, nothing moved |
| Mount Washington Alpine | 2026-12-22, tests pass; ready to go live | the Outback's 15 runs added from the trail map (four black, not double black as OpenStreetMap had them); Upper and Lower parts of Rick's Ride, Schum's Delight and Exhibition named; Sun Road and Lower West Bull named; Boom Front and Easy Acres not drawn yet; lines kept as on the live map (built from OpenStreetMap as of 2026-11-23; two short connectors differ slightly at one end) |
| Red Mountain | 2026-12-22, tests pass; ready to go live | ratings checked against the 2025/26 map (all match); T-Bar Slope drawn approximately; Huckleberry Flats, Pale Face and Roots Meadows not drawn yet (owner item); no aerial source for Canada |
| Planai-Hochwurzen | 2026-12-22, tests pass; HELD until the owner decides about Intermaps data | official list narrowed to Planai and Hochwurzen from the resort's current map data (38 runs, 22 lifts); Golden Line blue as listed, its red piece kept red; Skiroute 43 a ski route as listed; seven names put to the resort's spelling; 33 Waldfriedenhang not drawn yet (not in OpenStreetMap); aerial looked at, nothing moved |
| Le Grand-Bornand | 2026-12-22, tests pass; ready to go live | colours checked against the resort's piste bulletin (all match); lines kept as on the live map (built from OpenStreetMap as of 2026-12-13, without this week's Chinaillon remap); La Pitchoune, Les Languières, Stade de Prarian and Espace débutants Le Castor left untraced until the remap is checked; Chatillon and Cote lifts still missing |
| Bad Kleinkirchheim | 2026-12-22, tests pass; ready to go live | ratings match the resort's current data; lift list added (23 of 23); two rating questions kept harder for the owner (Muldenabfahrt piece 2, Priedröfabfahrt 16/a); Priedröfabfahrt and Hirschsprungabfahrt lines off on the photo, too far to move by the rules; 15 m whole-map shift not set |
| Les Contamines | 2026-12-22, tests pass; ready to go live | checked against the 2026-27 map and the live piste list; Hauteluce's Col now blue as both show (the Roselette Col stays red); Dahu listed; renamed runs matched; La Ruelle and Ludopark not drawn as runs; aerial looked at, nothing moved |
| Latemar | 2026-12-22, tests pass; ready to go live | checked against the resort's piste list (all match but one); the Pala di Santa way under the Plateau drag lift now black as listed; Variante Bosco kept black (listed red, not made easier); Nightpark and Raccordo Agnello Tresca not drawn yet (owner item); 8 short unnamed side copies left out by today's build; no aerial source for Italy |
| Obertauern | 2026-12-22, tests pass; ready to go live | ratings checked number by number against the resort's own 2026-27 piste map (all match); source changed from the interactive map to the resort's map; lift list added (26 of 26); Skischule Koch lift not on the resort's lists but drawn on its panorama (kept); aerial looked at, one short unnamed piece moved onto its cut |
| Saas-Fee | 2026-12-22, tests pass; ready to go live | checked against the resort's own piste list and map; Plattjen now a ski route as the resort shows; Felskinn kept red and shown (on the resort's current list as a piste; the 2023-24 map says ski route); Gletscherschuss now black as OpenStreetMap has it (no resort source); lifts all on the map or explained; aerial looked at, nothing moved |
| Falls Creek | 2026-12-22, tests pass; ready to go live | checked against the resort's own trail map (was skimap.org); Big Dipper black to blue and Ory's green to blue, each read twice; lift list added; six runs not on the resort's map still shown (owner item); no aerial source for Australia |
| Grand Targhee | 2026-12-22, tests pass; ready to go live | checked against the resort's own trail report and 2026-27 map (all match; was skimap.org); Screaming Cheetah kept black (report says blue, map black: owner item); three listed runs not drawn yet (owner item); aerial looked at, nothing moved (Rainbow Road and Middle Earth look off by up to 86 m, but the photo shows no clear cut to move them onto: left, 2026-12-22) |
| Hochoetz-Kühtai | 2026-12-22, tests pass; ready to go live | checked against the resorts' own piste lists (all named runs match; was the interactive map); seven pieces matched by piste number to the resort's ski routes are now ski routes, and two short pieces red: all harder; 12 Wetterkreuz not drawn yet and two belts missing (owner items); aerial looked at, nothing moved |
| La Thuile | 2026-12-22, tests pass; ready to go live | checked against the resort's own piste report (all match); San Bernardo's two blue pieces now red as listed, harder pieces kept; six listed pistes not matched to a line yet (owner item); the pass-road pieces are now San Bernardo, as the resort's piste map draws them; no aerial source for Italy |
| Les 7 Laux | 2026-12-22, tests pass; ready to go live | checked against the resort's piste status page and Lumiplan bulletin (all match, no rating changed); Freeski runs, Oursière and lifts added; Chanterelle's long green track shown red and six small runs not drawn (owner items); aerial (IGN) no shift |
| Dachstein West | 2026-12-22, tests pass; ready to go live | source now the resort's own page and winter folder (was Intermaps); Rock'n Roll red to ski route; Wilde Hilde no longer listed (held at ski route, owner item); small parks and race runs not drawn; aerial (Austria) no shift |
| Chamrousse | 2026-12-22, tests pass; ready to go live | first resort list, from the resort's own 2026-27 piste map; Bascule red to black; Éterlou's short blue piece held blue; Lac and Mur du Téléski not tied to a line (owner items); aerial (IGN) no shift |
| Nakiska | 2026-12-22, tests pass; ready to go live | source now the resort's own 2026 trail map and reports (was skimap.org); Lower Homesteader green to blue; three listed runs with no line in OpenStreetMap (owner item); no aerial source for Canada |
| Nanshan | 2026-12-22, tests pass; ready to go live | source now the resort's own 2026-27 trail map on its site (was skimap.org); every rating matches, none changed; X-Chute kept double black; no aerial source for China |
| Pila | 2026-12-22, tests pass; ready to go live | source now the resort's own piste report and maps (was skimap.org); no rating changed; Plan de l'Eyvie and Grimod's top piece held red until a second read; Half Pipe hidden (not on the resort's lists or map); no aerial source for Italy |
| Boyne Mountain | 2026-12-22, tests pass; ready to go live | source now the resort's own trail map on its site (was skimap.org); every rating matches, none changed; Dave's Glade and Patty Lane have no line in OpenStreetMap (owner item); aerial (NAIP) no shift |

Being checked now on `claude/hand-check-ne1` (PR #613), claimed 2026-12-20, one at a time in this order: Ischgl – Samnaun, Niseko United, Arapahoe Basin, Crested Butte, Sun Valley, Snowbasin, Solitude, Brighton, Crystal Mountain, Mt. Bachelor. Keystone (number 4) is left out: it was hand-checked on 2026-12-15 with Vail, Breckenridge and Park City (see `hand-check-method.md`) and has no row above yet. Next on the same branch, claimed 2026-12-20, in this order: Taos Ski Valley, Lake Louise, Revelstoke Mountain, Big White, Sun Peaks, Kicking Horse, Fernie Alpine, Northstar at Tahoe, Kirkwood Mountain, Sugar Bowl (Mont Tremblant, number 47, is in PR #615). Then, claimed 2026-12-20, in this order: Aspen Mountain, Aspen Highlands, Saalbach Hinterglemm, SkiWelt, La Plagne, Les Arcs, Alpe d'Huez, Val Gardena, Alta Badia, Sölden (Whiteface, Gore, Hunter and Windham, numbers 57 to 60, are in PR #618). Then, claimed 2026-12-20, in this order: Mt. Hood Meadows, Whitefish Mountain, Powder Mountain, Espace Diamant, GrandValira, Les Sybelles, Le Grand Massif, Serre-Chevalier, Arosa Lenzerheide, Le Grand Domaine (Bretton Woods, Cannon, Smugglers' Notch and Waterville Valley are in PR #615, Jay Peak in PR #614).

Held out of #642 (2026-12-22): Nassfeld (its check waits for the resort's own ratings) and Planai & Hochwurzen (taken over by another session, from the resort's own 2026/27 map); both stay as the live maps are.

Being checked now on `claude/hand-check-ny` (PR #642), claimed 2026-12-22, one at a time in this order (numbers 126 to 135, following the table by size, runs + 3 x lifts, ties by id, after `claude/hand-check-ne2`'s 116 to 125): Nassfeld (`nassfeld-mokrine`), Three Summits (`three-summits`), Valberg (`valberg`), Kronplatz (`kronplatz-plan-de-corones-kronplatz-plan`), Planai & Hochwurzen (`planai-hochwurzen`), Mount Washington Alpine (`mount-washington-alpine`), Red Mountain (`red-mountain`), Bad Kleinkirchheim (`bad-kleinkirchheim`), Le Grand-Bornand (`le-grand-bornand`), Les Contamines (`les-contamines`). Then, claimed 2026-12-22, in this order (numbers 156 to 165 by size, runs + 3 x lifts, ties by id, after `claude/hand-check-ne1`'s 146 to 155; Whistler Blackcomb, Banff Sunshine and Wolf Creek stay left out): Latemar Dolomites (`latemar-dolomites`), Obertauern (`obertauern`), Saas-Fee (`saas-fee`), Falls Creek (`falls-creek`), Grand Targhee (`grand-targhee`), Hochoetz-Kühtai (`hochoetz-kuhtai`), La Thuile (`la-thuile`), Les 7 Laux (`les-7-laux`), Skiregion Dachstein West (`skiregion-dachstein-west`), Chamrousse (`chamrousse-isere-13e89a`). Then, claimed 2026-12-22, in this order (numbers 218 to 227 by size, runs + 3 x lifts, ties by id, on `main`'s index of 2026-12-22, after `claude/hand-check-aerial`'s 208 to 217 ending with Lost Trail; mountains with a hand-check row or a claim are skipped): Nakiska (`nakiska`), Nanshan (`nanshan`), Pila (`pila`), Boyne Mountain (`boyne-mountain`), Saint-Luc - Chandolin (`saint-luc-chandolin`), Timberline Lodge (`timberline-lodge`), White Pass (`white-pass`), Eldora (`eldora`), Katschberg-Aineck (`katschberg-aineck`), Ski Area San Pellegrino - Falcade (`san-pellegrino-falcade`). Then numbers 238 to 247, claimed 2026-12-22 (by size on `main`'s index of 2026-12-22, after `claude/hand-check-ne2`'s 228 to 237 ending with Kaprun; mountains with a hand-check row or a claim on `main` or any hand-check branch are skipped): Zoncolan, Çoncolan (`zoncolan-concolan`), Arabba (`arabba`), Bydalsfjällen (`bydalsfjallen`), Mürren/Schilthorn (`murren-schilthorn`), Park snow Donovaly (`park-snow-donovaly`), Turracher Höhe (`turracher-hohe`), Feldberg (`feldberg`), Kayseri-Erciyes (`kayseri-erciyes`), Pizol (`pizol`), Cascade Mountain (`cascade-mountain`). Until an OpenStreetMap extract source is settled these get official-list drafts only, committed as "maps not rebuilt yet". Then the next ten unclaimed, claimed 2026-12-22 (ten mountains between numbers 270 and 282 by size on `main`'s index of 2026-12-22; the other three there, Cranmore, Blue Mountain (PA) and Pico, already have a hand-check row), official-list drafts only for now: Granite Peak (`granite-peak`), Mission Ridge (`mission-ridge`), Tarvisio (`tarvisio-tarvis`), Anzère (`anzere`), La Bresse - Hohneck (`la-bresse-hohneck`), Superbagnères (`superbagneres`), China Peak (`china-peak-mountain`), Montana Snowbowl (`montana-snowbowl`), Red Lodge Mountain (`red-lodge-mountain`), Welch Village (`welch-village`). Then ten more, claimed 2026-12-22 (numbers 283 to 293 by size on `main`'s index of 2026-12-22; Crystal Mountain, number 284, is claimed elsewhere), official-list drafts only for now: Ski Cooper (`cooper`), Hinterstoder (`hinterstoder`), Kimberley Alpine (`kimberley-alpine`), Kvitfjell (`kvitfjell`), Sandia Peak (`sandia-peak`), L'Alpe du Grand Serre (`l-alpe-du-grand-serre`), La Norma (`la-norma`), Schlick 2000 (`schlick-2000`), Klínovec (`skiareal-klinovec`), Apex Mountain (`apex-mountain`). Then ten more, claimed 2026-12-22 (numbers 307 to 318 by size on `main`'s index of 2026-12-22 14:00 UTC, after `claude/hand-check-ne2`'s 295 to 306; Kicking Horse, 309, and Titus Mountain, 314, already have hand-check rows), official-list drafts only for now: Big Powderhorn Mountain (`big-powderhorn-mountain`), Garmisch-Classic (`garmisch-classic`), Klövsjö / Storhogna (`klovsjo-storhogna`), Mountain High (`mountain-high`), Oppdal Skisenter (`oppdal-skisenter`), St Johann in Tirol (`st-johann-in-tirol`), Carezza (`carezza`), Chapelco (`chapelco`), Las Leñas (`las-lenas`), Ski Apache (`apache`). Then ten more, claimed 2026-12-22 (numbers 338 to 347 by size on `main`'s index of 2026-12-22 14:20 UTC, after `claude/hand-check-ne2`'s 319 to 337), official-list drafts only for now: Fellhorn/Kanzelwand (`fellhorn-kanzelwand`), Janské Lázně (`janske-lazne-cerna-hora`), Les Karellis (`les-karellis`), Métabief (`metabief-mont-d-or`), Schönried - Saanenmöser - Zweisimmen - St. Stephan (`schonried-saanenmoser-zweisimmen-st-step`), Scuol (`scuol-motta-naluns`), Vemdalsskalet (`vemdalsskalet`), Wisp (`wisp`), Zauchensee-Flachauwinkl (`zauchensee-flachauwinkl`), Artesina (`artesina`). Then eight more, claimed 2026-12-22 (the controller's list), official-list drafts only for now: Mount Ashland (`mount-ashland`), Pats Peak (`pats-peak`), Catamount (`catamount`), Ramundberget (`ramundberget`), Sansicario (`sansicario`), Tenney Mountain (`tenney-mountain`), Björnrike (`bjornrike`), Ski Mont Blanc (`mont-blanc`). Ragged and Gunstock were on the same list but already have hand-check rows of 2026-12-20. In their place, claimed 2026-12-22: Schuss Mountain (`schuss-mountain`), Stoneham (`touristique-stoneham`). Then ten more, claimed 2026-12-22 (the controller's list), official-list drafts only for now: Deer Mountain Village (`deer-mountain-village`), Mt. Holly Ski & Snowboard (`mt-holly-snowboard`), Mt Seymour (`mt-seymour`), Ordino-Arcalis (`ordino-arcalis`), Sonnenkopf (`sonnenkopf`), Alpental (`alpental`), Bear Mountain (`bear-mountain`), Canaan Valley (`canaan-valley-west-virginia-231b2f`), Furano ski resort (`furano`), Hoodoo (`hoodoo`). Then ten more, claimed 2026-12-22 (the controller's list), official-list drafts only for now: Sulden (`sulden`), Trollhaugen (`trollhaugen`), Aillon-Margériaz (`aillon-margeriaz`), Ski Brule (`brule`), Centre de Ski Le Relais (`centre-de-le-relais`), Cherry Peak (`cherry-peak`), Elsigenalp (`elsigenalp`), Glencoe Mountain (`glencoe-mountain`), Hovden Alpinsenter (`hovden-alpinsenter`), Lachtal (`lachtal`).

## How the order was chosen

We wanted to start with the mountains skiers open most. The server keeps a few anonymous totals per mountain (how many
ski days helped the map, how many map mistakes were reported, lift-wait counts), never anything about a person. On
2026-12-15 all three were zero for every mountain on the live site (map help is opt-in and the paid launch is still ahead). So
the order falls back to fame and size: first the best-known destination resorts, North American ones first because the
app launches there (roughly by how many skier visits each gets a year), then well-known regional and Alpine resorts,
then everything else from biggest to smallest (number of runs plus three times the number of lifts). Whistler
Blackcomb, Banff Sunshine and Wolf Creek are left out here because another session is fixing them. Once the app has
real use, the totals from `/api/heat/<id>` and `/api/reports/<id>` should reorder what is left.

## The order (first 120 of 1,340)

The rest follow by size: sort `public/data/index.json` by runs + 3 x lifts. "famous" and "well known" are a hand-made
list; "size" is the fallback.

| # | Mountain | Why here | Runs | Lifts | Ratings checked |
| --- | --- | --- | --- | --- | --- |
| 1 | Vail (`vail`) | famous | 212 | 32 | yes |
| 2 | Breckenridge (`breckenridge`) | famous | 213 | 35 | yes |
| 3 | Park City (`park-city`) | famous | 350 | 42 | yes |
| 4 | Keystone (`keystone`) | famous | 154 | 20 | yes |
| 5 | Palisades Tahoe (`palisades-tahoe`) | famous | 296 | 44 | yes |
| 6 | Mammoth Mountain (`mammoth`) | famous | 170 | 28 | yes |
| 7 | Heavenly (`heavenly`) | famous | 132 | 24 | yes |
| 8 | Killington (`killington`) | famous | 161 | 22 | yes |
| 9 | Steamboat (`steamboat`) | famous | 195 | 23 | yes |
| 10 | Winter Park (`winter-park`) | famous | 185 | 25 | yes |
| 11 | Copper Mountain (`copper-mountain`) | famous | 149 | 23 | yes |
| 12 | Jackson Hole (`jackson-hole`) | famous | 143 | 17 | yes |
| 13 | Big Sky (`big-sky`) | famous | 340 | 43 | yes |
| 14 | Alta – Snowbird (`alta-snowbird`) | famous | 310 | 25 | yes |
| 15 | Deer Valley (`deer-valley`) | famous | 236 | 34 | yes |
| 16 | Aspen Snowmass (`aspen-snowmass`) | famous | 129 | 18 | yes |
| 17 | Beaver Creek (Arrowhead Mountain) (`beaver-creek-arrowhead-mountain`) | famous | 163 | 25 | yes |
| 18 | Telluride (`telluride`) | famous | 139 | 19 | yes |
| 19 | Stowe (`stowe`) | famous | 129 | 12 | yes |
| 20 | Zermatt – Cervinia (`zermatt`) | famous | 149 | 66 | yes |
| 21 | Courchevel – Méribel (`courchevel-meribel`) | famous | 202 | 102 | yes |
| 22 | Val Thorens (`val-thorens`) | famous | 103 | 34 | yes |
| 23 | Tignes – Val d'Isère (`tignes-val-disere`) | famous | 182 | 80 | yes |
| 24 | St. Anton am Arlberg (`st-anton-st-christoph-stuben`) | famous | 112 | 40 | yes |
| 25 | Verbier – 4 Vallées (`4-vallees-verbier-la-tzoumaz-nendaz-veys`) | famous | 96 | 75 | yes |
| 26 | Chamonix: Brévent-Flégère (`brevent-flegere-chamonix`) | famous | 36 | 18 | yes |
| 27 | Chamonix: Grands Montets (`les-grands-montets`) | famous | 26 | 9 | yes |
| 28 | Kitzbühel (KitzSki) (`kitzski`) | famous | 97 | 63 | yes |
| 29 | Ischgl – Samnaun (Silvretta Arena) (`silvretta-arena-ischgl-samnaun`) | famous | 85 | 47 | yes |
| 30 | Niseko United (`niseko-united`) | famous | 79 | 29 | yes |
| 31 | Sunday River (`sunday-river`) | well known | 137 | 20 | yes |
| 32 | Sugarloaf (`sugarloaf`) | well known | 154 | 15 | yes |
| 33 | Okemo (`okemo`) | well known | 125 | 21 | yes |
| 34 | Sugarbush (`sugarbush`) | well known | 132 | 18 | yes |
| 35 | Stratton (`stratton`) | well known | 117 | 17 | yes |
| 36 | Mount Snow (`mount-snow`) | well known | 89 | 19 | yes |
| 37 | Loon Mountain (`loon`) | well known | 76 | 12 | yes |
| 38 | Arapahoe Basin (`arapahoe-basin`) | well known | 169 | 9 | yes |
| 39 | Crested Butte Mountain (`crested-butte-mountain`) | well known | 243 | 15 | yes |
| 40 | Sun Valley - Bald Mountain (`sun-valley-bald-mountain`) | well known | 101 | 12 | yes |
| 41 | Snowbasin (`snowbasin`) | well known | 137 | 13 | no |
| 42 | Solitude (`solitude`) | well known | 87 | 9 | yes |
| 43 | Brighton (`brighton`) | well known | 63 | 8 | yes |
| 44 | Crystal Mountain (`crystal-mountain`) | well known | 139 | 11 | yes |
| 45 | Mt. Bachelor (`mt-bachelor`) | well known | 106 | 15 | yes |
| 46 | Taos Ski Valley (`taos-valley`) | well known | 111 | 14 | yes |
| 47 | Mont Tremblant (`mont-tremblant-mont-tremblant`) | well known | 114 | 16 | yes |
| 48 | Lake Louise (`lake-louise`) | well known | 161 | 13 | yes |
| 49 | Revelstoke Mountain (`revelstoke-mountain`) | well known | 71 | 7 | yes |
| 50 | Big White (`big-white`) | well known | 106 | 16 | yes |
| 51 | Sun Peaks (`sun-peaks`) | well known | 174 | 13 | yes |
| 52 | Kicking Horse (`kicking-horse`) | well known | 58 | 5 | yes |
| 53 | Fernie Alpine (`fernie-alpine`) | well known | 133 | 10 | yes |
| 54 | Northstar at Tahoe (`northstar-at-tahoe`) | well known | 92 | 20 | yes |
| 55 | Kirkwood Mountain (`kirkwood-mountain`) | well known | 74 | 13 | yes |
| 56 | Sugar Bowl (`sugar-bowl`) | well known | 114 | 13 | yes |
| 57 | Whiteface (`whiteface`) | well known | 100 | 11 | yes |
| 58 | Gore Mountain (`gore-mountain`) | well known | 111 | 14 | yes |
| 59 | Hunter Mountain (`hunter-mountain`) | well known | 65 | 11 | yes |
| 60 | Windham Mountain (`windham-mountain`) | well known | 56 | 10 | yes |
| 61 | Aspen Mountain (`aspen-mountain`) | well known | 143 | 6 | yes |
| 62 | Aspen Highlands (`aspen-highlands`) | well known | 111 | 6 | yes |
| 63 | Saalbach Hinterglemm (`saalbach`) | well known | 100 | 82 | yes |
| 64 | SkiWelt (`skiwelt`) | well known | 169 | 80 | yes |
| 65 | La Plagne (`la-plagne`) | well known | 158 | 87 | yes |
| 66 | Les Arcs (`les-arcs`) | well known | 128 | 78 | yes |
| 67 | Alpe d'Huez (`alpe-d-huez-grand-domaine`) | well known | 135 | 80 | yes |
| 68 | Val Gardena (`val-gardena-groden-gherdeina`) | well known | 169 | 84 | yes |
| 69 | Alta Badia (`alta-badia`) | well known | 92 | 58 | yes |
| 70 | Sölden (`solden`) | well known | 61 | 37 | yes |
| 71 | Mt. Hood Meadows (`mt-hood-meadows`) | well known | 126 | 11 | yes |
| 72 | Whitefish Mountain (`whitefish-mountain`) | well known | 113 | 16 | yes |
| 73 | Powder Mountain (`powder-mountain`) | well known | 205 | 14 | yes |
| 74 | Bretton Woods (`bretton-woods`) | well known | 105 | 9 | yes |
| 75 | Cannon Mountain (`cannon-mountain`) | well known | 101 | 9 | yes |
| 76 | Jay Peak (`jay-peak`) | well known | 91 | 9 | yes |
| 77 | Smugglers' Notch (`smugglers-notch`) | well known | 83 | 9 | yes |
| 78 | Waterville Valley (`waterville-valley`) | well known | 67 | 10 | yes |
| 79 | Espace Diamant (`espace-diamant`) | size | 156 | 85 | yes |
| 80 | GrandValira (`grandvalira`) | size | 137 | 73 | yes |
| 81 | Les Sybelles (`les-sybelles`) | size | 132 | 73 | yes |
| 82 | Le Grand Massif (`le-grand-massif`) | size | 136 | 69 | yes |
| 83 | Serre-Chevalier (`serre-chevalier`) | size | 113 | 70 | yes |
| 84 | Arosa Lenzerheide (`arosa-lenzerheide`) | size | 146 | 48 | yes |
| 85 | Le Grand Domaine (`le-grand-domaine`) | size | 111 | 56 | no |
| 86 | Serfaus Fiss Ladis (`serfaus-fiss-ladis`) | size | 124 | 48 | yes |
| 87 | Zillertal Arena (`zillertal-arena`) | size | 82 | 55 | yes |
| 88 | Perisher (`perisher`) | size | 106 | 45 | yes |
| 89 | Estació d'Esquí Baqueira-Beret (`estacio-d-esqui-baqueira-beret`) | size | 130 | 36 | no |
| 90 | La Clusaz (`la-clusaz`) | size | 78 | 51 | yes |
| 91 | Mayrhofen Hippach (`mayrhofen-hippach`) | size | 64 | 54 | yes |
| 92 | Snow Space Salzburg (`snow-space-salzburg`) | size | 76 | 49 | yes |
| 93 | Forêt Blanche : Vars/Risoul (`foret-blanche-vars-risoul`) | size | 102 | 38 | yes |
| 94 | Les Deux Alpes (`les-deux-alpes`) | size | 84 | 43 | yes |
| 95 | Lindvallen (`lindvallen`) | size | 45 | 54 | yes |
| 96 | Estación de Esquí y Montaña de Sierra Nevada (`estacion-de-esqui-y-montana-de-sierra-ne`) | size | 130 | 25 | no |
| 97 | Trysil (`trysil`) | size | 80 | 39 | yes |
| 98 | Aletsch Arena (`aletsch-arena`) | size | 74 | 40 | yes |
| 99 | Galibier-Thabor (`galibier-thabor`) | size | 90 | 34 | yes |
| 100 | Pra-Loup 1600 (`pra-loup-1600`) | size | 121 | 21 | no |
| 101 | Silver Star Mountain (`silver-star-mountain`) | size | 148 | 11 | yes |
| 102 | Super Besse (`super-besse`) | size | 67 | 37 | no |
| 103 | Castle Mountain (`castle-mountain`) | size | 151 | 7 | yes |
| 104 | Madonna di Campiglio – Pinzolo (`campiglio-dolomiti-di-brenta`) | size | 64 | 34 | yes |
| 105 | Panorama Mountain (`panorama-mountain`) | size | 132 | 10 | yes |
| 106 | Val Cenis (`val-cenis`) | size | 63 | 32 | yes |
| 107 | Cerro Catedral (`cerro-catedral`) | size | 53 | 33 | yes |
| 108 | Mount Buller (`mount-buller`) | size | 89 | 21 | yes |
| 109 | Bukowina (`bukowina`) | size | 69 | 27 | no |
| 110 | Mount Hotham (`mount-hotham`) | size | 105 | 14 | yes |
| 111 | Branäs (`branas`) | size | 46 | 33 | yes |
| 112 | Roccaraso - Rivisondoli (`roccaraso-rivisondoli`) | size | 55 | 30 | yes |
| 113 | Bromont Montagne d'Expérience (`bromont-montagne-d-experience`) | size | 110 | 11 | yes |
| 114 | Great Divide (`great-divide`) | size | 125 | 6 | yes |
| 115 | Bogus Basin Mountain Recreation Area (`bogus-basin-mountain-recreation`) | size | 106 | 11 | yes |
| 116 | Purgatory (`purgatory`) | size | 103 | 12 | yes |
| 117 | Stöten i Sälen (`stoten-i-salen`) | size | 55 | 27 | yes |
| 118 | Ski Civetta (`civetta`) | size | 51 | 28 | yes |
| 119 | Folgaria, Area sciistica Folgaria (`folgaria-sciistica-folgaria`) | size | 39 | 32 | yes |
| 120 | La Rosière (`la-rosiere`) | size | 48 | 29 | yes |
