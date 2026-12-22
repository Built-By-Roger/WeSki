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
| La Plagne | 2026-12-20, tests pass; map not yet live | the resort's openings feed (139 runs with colours) used as a typed list: 16 runs added, three OpenStreetMap names corrected (Tetras, Rossa, Mouflon), Rossa's lower part blue as listed, four off-piste freeride lines hidden; 2026-12-21 approximate-line pass: Croes named, Sapins, Jarsey and Roc drawn by hand from the resort map, 0 listed runs missing, tests pass on the new and the live map |
| Les Arcs | 2026-12-20, tests pass; map not yet live | the resort's live run list (115 runs with colours) used as a typed list: 8 runs added, Ninja hidden, OpenStreetMap's Pré named Lys as on the map, Lonzagne gondola now Télévillage; 2026-12-21: Vallée de l'Arc 3 and 4 named as the map numbers them, tests pass on the new and the live map |
| Alpe d'Huez | 2026-12-20, tests pass; map not yet live | checked against the resort's 2026-27 map: all stored colours match; Ecureuils made green (second reading), Chez Roger added green from the resort's fun-run page, two off-piste routes hidden (Combe du Loup, Château Noir) |
| Val Gardena | 2026-12-20, tests pass; map not yet live | the resort's live slope list (189 slopes with difficulty) read again: unchanged, every stored rating matches; 18 short listed connections OpenStreetMap does not draw separately are noted (the trail map does not name runs) |
| Alta Badia | 2026-12-20, tests pass; map not yet live | the resort's slope table (101 slopes with colours) used as a typed list: 70 names added under OpenStreetMap's spelling; numbers 5A and 32 corrected to red (OpenStreetMap already red); Doninz, Frara, Bamby left on the harder side |
| Sölden | 2026-12-20, tests pass; map not yet live | the resort's Intermaps data read again: unchanged; 19a now drawn from OpenStreetMap's new ref 19a ways; 5a and ski routes 60, 63, 80 still not drawn (closed today, not in OpenStreetMap) |
| Mt. Hood Meadows | 2026-12-20, tests pass; map not yet live | checked against the resort's 2026-27 map: 8 listed runs drawn by hand (approximate), Outrigger and Lower Outrigger named on OpenStreetMap's Park Place and Boardwalk, 2 Nordic trails taken off the list; 0 different, 0 missing |
| Whitefish Mountain | 2026-12-20, tests pass; map not yet live | checked against the resort's three 2026-27 maps: 6 listed glades drawn by hand (approximate), Big Twig named on an unnamed OpenStreetMap black piece; 0 different, 0 missing |
| Powder Mountain | 2026-12-20, tests pass; map not yet live | checked against the resort's 2026-27 map and its status list: DMI and James Peak runs added, 4 runs made harder, Dead Horse and Lower Sanctuary made easier with a second reader, 2 runs drawn by hand (approximate), Saddle Horn, Joan's Run and Down the Line hidden; 0 different, 0 missing |
| Espace Diamant | 2026-12-20, tests pass; map not yet live | checked against the resort's Lumiplan bulletin and its 2026-27 map: colour-split runs rated as the map draws them, 2 links made harder, Mans and Petite Caste named, Montagnette and Piste de l'Enfant added, 8 old runs and Les Prés hidden, 4 kept harder; 0 missing, 2 differences are the intended per-way ratings (Gueux, Plans) |
| GrandValira | 2026-12-20, tests pass; map not yet live (index lifts 74 at the push) | checked against the resort's Lumiplan bulletin and its 2025-26 map: Miquel Baró, Pinet and Os part alta named, Os part alta red from the list, 3 runs kept harder than the bulletin; 0 different, 0 missing beyond the unplaced beginner areas |
| Les Sybelles | 2026-12-20, tests pass; map not yet live | checked against the resort's Lumiplan bulletins (Sybelles and Saint-Colomban) and its 2026-27 map: 16 runs set from the bulletin, 4 kept harder, 4 off-piste routes hidden, 61 listed lifts all on the map; 0 different, 0 missing; 2026-12-21: Les Deux Croix named (blue), the other list-only names explained |
| Le Grand Massif | 2026-12-20, tests pass; map not yet live | checked against the resort's Lumiplan bulletin and its 2026-27 map: the Les Carroz Chamois red and the Samoëns one black, Combe and Urban'Z blue, 11 runs added, Sarbotte footpath and 2 old or unrated pieces hidden; 0 different, 13 listed runs not placed yet (approximate-line pass); 2026-12-21: Chemin à Moccand, Pré carré and Stade Soleil named from the map, the other list-only names explained |
| Serre-Chevalier | 2026-12-20, tests pass; map not yet live | checked by eye against the resort's 2026-27 map (no typed list): all named colours match, Pas de l'Âne top piece blue, 2 spellings fixed, doubled Cibouït lines and the freeride Bois left out, lower traflèche drawn red, Cabane du Berger left out; approximate-line pass placed Arthur Bauchet, Michel Canac, Chambran, Traverse Mioumiou (blue, second reader); 0 different, every listed run on the map |
| Arosa Lenzerheide | 2026-12-20, tests pass; map not yet live | checked against the resort's typed Intermaps list and its 2026-27 panorama map: all 235 colours match, 5 unnamed off-map lines left out, 47 lifts listed; 0 different, 2 listed runs drawn nowhere (left off) |
| Le Grand Domaine | 2026-12-20, tests pass; map not yet live | first ratings file: Saint-François-Longchamp from its Lumiplan bulletin, Valmorel read by eye from its 2026-27 map: La Cornue blue, Le Loup and Woualand Cross black, 4 blue end pieces red (second reader), 1 rename; 6 listed runs not placed yet (approximate-line pass); index `checked` to set when live; 2026-12-21: La Longchamp named, Le Soleil blue as the map draws it (harder than the bulletin's green, second reader), the other list-only names explained |
| Serfaus Fiss Ladis | 2026-12-21, tests pass; map not yet live | checked against the resort's live status page (every piste, ski route and lift with its difficulty) and its 2026-27 map (made 2026-10-12): 0 listed runs missing, 0 different; Skiweg Laustal red as listed (drawn blue: the harder red kept), Genussabfahrt black as drawn (listed red: the harder black kept), 110 Kerbabfahrt black as listed over its whole length, Frommes Extrem, Verbindungstrecke Plazör and a black link of Schönjochabfahrt West named from OpenStreetMap ways; 22 OpenStreetMap freeride variants and the Fidriol lift and run hidden (on neither the map nor the list, two sources each); lift list added (Kleinlift Laustal is not in OpenStreetMap); aerial check done, no shift |
| Zillertal Arena | 2026-12-21, tests pass; map not yet live | the resort's interactive map data read again (it now numbers the Gerlos runs and lists the Gerlossteinwand): the Gerlossteinwand above Hainzenberg (4 lifts, 2 carpets, runs 1, 1a, 2, 3, 4) was missing and is now drawn from OpenStreetMap with the listed colours; two pieces named only 10 now black as listed; the two Sportabfahrt runs (18 Zell, 41 Gerlos) marked checked; a former mid-station run hidden; lift list added; 6 listed entries with no position left for the approximate-line pass; aerial check done, no shift |
| Perisher | 2026-12-22, tests pass; map not yet live | checked against the resort's trail status & grooming report (every run with its colour, 2026 season) and its maps (2026 web map, 2025 A0 main, Guthega and Double Trouble maps): 0 different after the rules; The Screw black and Kamikaze double black as listed (harder than the map), the list's double blues stored blue-black; Telemark, Smiggins Escape and Link 1 keep the map's blue (list green); five runs green as listed (Interceptor Access Trail, Goat's Gully, Discovery Trails, Boot Hill, CV Duplex Slope, were blue from OpenStreetMap); Guthega Home Trail named and blue; 45 lifts as listed; 24 listed runs with no line left for the approximate-line pass; no aerial photo source for Australia |
| Estació d'Esquí Baqueira-Beret | 2026-12-22, tests pass; map not yet live | first rating check: the resort's 2026-27 piste map (skimap.org 49637; baqueira.es refuses automated clients) read by two independent readers who agreed on 102 runs, 13 more placed by two further readers; 115 rated names, 0 listed runs missing, 0 different; Pales der Arias 2 black, Orqueta 1 red, Lebre and Dera Reina 2 blue as the map draws them (eye, second read); Shivau, Ta Dossau and Glacièr named from OpenStreetMap ways; the bridge shared by Arríu dera Serra and the Barlongueta itinerary kept blue; TQ Pla de Beret is OpenStreetMap's Telesquí Beret, CT Pastors and TCD Saboredo are not in OpenStreetMap; no aerial photo source for Spain |
| Mayrhofen Hippach | 2026-12-22, tests pass; map not yet live | the resort's interactive map data read again (updated 2026-12-21, no rating changes) with the 2026-27 panorama: 0 different; OpenStreetMap's Penken KarlKraxler Tour is the red 25 Albert's Penken Tour; the Eggalm runs now rated: Verbindung Eggalm as the red 75, Talabfahrt as the blue 77 valley run, and the two-colour runs 78 and 33 piece by piece as the data and panorama draw them; lift list added (60, map spellings; 4er Rastkogel and 11 carpets not named in OpenStreetMap); 7 listed entries with no line of their own (four are numbers drawn under their numbered names) left for the approximate-line pass; aerial check done, no shift |
| La Clusaz | 2026-12-22, tests pass; map not yet live | the La Clusaz and Manigod piste bulletins read again (Le Dahu now red: taken; Ephémère now blue: the harder red kept) with the resort's 2026-27 map, two readers: OpenStreetMap's Petit Chamois is the red Airelles, choucas - chamois the blue Liaison Grand Chamois, chevreuil - croix fry the blue upper Gentianes; Grand Choucas blue as drawn (eye, second read); five unlabelled links rated as drawn, Tête Blanche kept red where the readers differed; Sapins hidden (not on the map, not listed); Flocons and Mélèzes lifts are not in OpenStreetMap; one line redrawn in OpenStreetMap kept (the photo cut supports it); aerial check done, no shift |
| Snow Space Salzburg | 2026-12-22, tests pass; map not yet live | the resort's interactive map data read again (updated 2026-12-21: some runs renamed and renumbered, no colour changed) with its 2026-27 panorama (snow-space.com): Hahnbaum and 11 Rote 8er Talabfahrt blue as listed, two Grafenberg pieces red as listed for number 22; Übungshang Hahnbaum kept blue (it had picked up Flachau's red number 6) and the freeride Familienabfahrt at Hahnbaum no longer matched to Flachau's 5 Familien-Abfahrt; Panorama Link and the Flachauwinkl–Kleinarl lifts lie outside the map's box (not added); aerial check done (no shift) |
| Forêt Blanche (Vars/Risoul) | 2026-12-22, tests pass; map not yet live | both Lumiplan bulletins (Vars and Risoul) with the 2026-27 map: Risoul's Ecureuil blue (it had Vars's black), Route des Florins blue; Eskimos, Valbelle and Route vers Col Valbelle named as on the map; the couloirs L'entonnoir and La Banane hidden (not on the map); lifts matched; aerial check done (no shift) |
| Les Deux Alpes | 2026-12-22, tests pass; map not yet live | the Lumiplan bulletin with the 2026-27 map: every drawn run's colour agrees; freeride routes kept as routes; lifts matched; aerial check done (no shift) |
| Lindvallen | 2026-12-22, tests pass; map not yet live | SkiStar's own slope lists for Lindvallen and Högfjället: Oskar blue as listed, every other drawn run agrees; Lelle not drawn in OpenStreetMap; Kaninen lift not mapped; Per redrawn shorter in OpenStreetMap (kept); no aerial source for Sweden |
| Val Cenis | 2026-12-22, tests pass; map not yet live | The resort's 2026-27 plan des pistes (PDF from valcenis.com): Sangliers blue (eye, second read), Le lac route hidden (not on the map), Grand Coin kept red (unclear label); IGN aerial check: median 5.1 m off, nothing moved |
| Cerro Catedral | 2026-12-22, tests pass; map not yet live | The resort's 2026 winter piste map (skimap 42882): 27 pieces made one colour easier to match the map (eye, second read), training and event areas and unclear labels kept |
| Mount Buller | 2026-12-22, tests pass; map not yet live | The resort's 2026 trail map (skimap 42489): Hangmans Drop double black (Expert Only zone; eye, second read), Canyon Trail, Canyons and Lydia's Access added, Happy Feet Carpet not on the map (kept, owner to decide) |
| Bukowina | 2026-12-22, tests pass; map not yet live | Bukovel's own status feed (first resort list): every numbered run matches OpenStreetMap, E made red; the name Bukowina is wrong for Bukovel (owner to decide) |
| Mount Hotham | 2026-12-22, tests pass; map not yet live | Niehues 2025 map: Drift Return made green; Golden Point not on the map (owner to decide); Playground Trail kept red |
| Branäs | 2026-12-22, tests pass; map not yet live | 2026-27 map legend: every run matches; Nötåsen renamed Nötbacken; four two-colour runs keep the harder colour |
| Roccaraso - Rivisondoli | 2026-12-22, tests pass; map not yet live | 2025 and 2021 lists: V.d.G. Costa Fredda and Tornante Raccordo made red; Heidi lift with Peter and Furetto hidden (on neither map) |
| Great Divide | 2026-12-22, checked, no change | 2024-27 map still newest: every rating matches; aerial check done, nothing moved |
| Bogus Basin | 2026-12-22, checked, rebuilt | 2026-27 map: ratings match, Sourdough added; aerial check done, nothing moved |
| Peyragudes | 2026-12-22, checked, rebuilt | 2025-26 map: Dos du Géant blue to red (2021-22 map); four runs not on the 2025-26 map kept for the owner; aerial check done |
| Zieleniec | 2026-12-22, checked, rebuilt | 2026 map: all 42 runs listed, ratings match or harder; Czech Šerlich lift hidden; G1 Prawa 2 for the owner |
| Thredbo | 2026-12-22, checked, rebuilt | 2026 map: all 54 runs listed, ratings match or harder; Upper Traverse, Old High Noon and Racecourse not on the map, for the owner |
| Zao Onsen | 2026-12-22, checked, rebuilt | 2026-27 map agrees with the list; build bug that renamed Japanese runs fixed; aerial gsi 5.4 m, no shift |
| Orcières Merlette | 2026-12-22, checked, rebuilt | 2026-27 map agrees with the list (Montagnou added); rebuild identical to live; aerial ign, no shift |
| Folgarida-Marilleva | 2026-12-22, checked, rebuilt | new list from the 2026-27 runs table; 2 runs harder, Belvedere foot blue; run "15" left for the owner; no aerial source |
| Jasna Low Tatras | 2026-12-22, checked, rebuilt | 2026-27 runs table agrees with the list; lifts match; no aerial source |
| Idre Fjäll | 2026-12-22, checked, rebuilt | printed slope list agrees; rebuild identical; beginner-lift names left for the owner |
| Stevens Pass | 2026-12-22, checked, rebuilt | 2024-25 map read again; Lower Terminal black (was double black); aerial naip, no shift |
| Lutsen Mountains | 2026-12-22, checked, rebuilt | 2025 maps read again, all agree; aerial naip, no shift |
| Whitewater | 2026-12-22, checked, rebuilt | 2026-27 map lists read again, all agree; no aerial source |
| Alyeska | 2026-12-22, checked, rebuilt | 2024 Niehues map read again, all agree; aerial naip, no shift |
| Font-Romeu Pyrénées 2000 | 2026-12-22, checked, rebuilt | 2025-26 map read, all agree; Carlit Express replaces Calme Nord; aerial ign, no shift |
| Obergurgl-Hochgurgl | 2026-12-22, checked, rebuilt | 2025/26 map numbers read; piste 14 now a ski route (was black); aerial at, no shift |
| Rukatunturi | 2026-12-22, checked, rebuilt | resort slope list read again; Front Slope no. 2 lower piece red (was black); no aerial source |
| Le Lioran | 2026-12-22, checked, rebuilt | bulletin and 2025 map read; 3 off-piste lines and the touring route Georges Bouvet hidden |
| Marmot Basin | 2026-12-22, checked, rebuilt | 2025 map read again; Wallow Traverse green (was blue); S-Turns blue on a stretch shared with Basin Run |
| Kläppen | 2026-12-22, checked, rebuilt | resort piste list and map read, all agree; no aerial source |
| Les Orres | 2026-12-22, checked, rebuilt | 2026-27 map read, all agree; aerial ign, no shift; Blanchon line to look at |
| Loveland Basin | 2026-12-22, checked, rebuilt | 2025 and 2022 maps read again, all agree; aerial naip, no shift |
| Le Sauze 1400 / Le Super-Sauze 1700 | 2026-12-22, checked, rebuilt | bulletin and 11/2024 map read, all agree; four off-piste routes hidden; aerial ign, no shift |
| Les Angles, Els Angles | 2026-12-22, checked, rebuilt | bulletin and 2025 map read, all agree; Aigle Royal spelling fixed; aerial ign, no shift |
| Beidahu Ski Resort | 2026-12-22, checked, rebuilt | map and run table read again; D24 green; D23 (being built) hidden; no aerial source |
| La Parva | 2026-12-22, checked, rebuilt | first rating file from the resort's list and 2026 map; El Descenso black, Camino Fabres Valle Amarillo red; no aerial source |
| Sundance | 2026-12-22, checked, rebuilt | 2026-27 map read; five runs harder (The Sting, Tango, Jaime's, DiamondBack, Honey Butter); aerial naip, no shift, four lines to look at again |
| Großarltal-Dorfgastein | 2026-12-22, checked, rebuilt | resort's 2023 piste map read by number, all agree; aerial at, no shift |
| Snowshoe | 2026-12-22, checked, rebuilt | feed and 2025-26 map read, all agree but one (harder kept); aerial naip, no shift; Spur to look at again |
| Auron | 2026-12-22, checked, rebuilt | 2026-27 map read, 37 of 38 agree, Baudric added; aerial ign, no shift |
| Dodge Ridge | 2026-12-22, checked, rebuilt | 2025-26 map read again, all agree; aerial naip, median 4 m, no shift |
| Ski Santa Fe, Santa Fe, Q38555 | 2026-12-22, checked, rebuilt | 2025 map read again, all agree; aerial naip, median 2 m, no shift |
| San Martino di Castrozza - Passo Rolle | 2026-12-22, checked, rebuilt | 2025 map legend, new rating file; no aerial (Italy) |
| Afton Alps | 2026-12-22, checked, rebuilt | 2025 map read again, 31 of 32 agree; aerial naip, median 8 m, no shift |
| Mount Rose Ski Tahoe | 2026-12-22, checked, rebuilt | 2025 maps read again, 63 agree, 6 symbol runs added; aerial naip, median 3 m, no shift |
| Bridger Bowl | 2026-12-22, checked, rebuilt | 2025 map and Ridge guide read again, all agree; aerial naip, median 6 m, no shift |
| Brundage Mountain | 2026-12-22, checked, rebuilt | 2025-26 map read again, all agree; aerial naip, median 6 m, no shift |
| Ski Juwel Alpbachtal-Wildschönau | 2026-12-22, checked, rebuilt | resort piste list, new rating file; aerial basemap.at, shifted 9 m west |
| Mt. Hood Skibowl | 2026-12-22, checked, rebuilt | 2026-27 map read again, 69 of 73 agree, rest kept; aerial naip, median 7 m, no shift |
| Brian Head | 2026-12-22, checked, rebuilt | 2026 map read again, 69 of 71 agree, Pathfinder now blue; aerial naip, median 7 m, no shift |
| Silver Mountain | 2026-12-22, checked, rebuilt | 2026 map read again, 71 of 72 agree, rest kept; aerial naip, median 4 m, no shift |
| Cypress Mountain | 2026-12-22, checked, rebuilt | 2026 and 2024-27 maps read again, all 63 agree; no aerial source for Canada |
| Hundfjället | 2026-12-22, checked, rebuilt | 2025 map read, all 21 agree; Väggen stays a freeride route; no aerial source for Sweden |
| Tänndalen | 2026-12-22, checked, rebuilt | 2025 piste map read again, all 45 agree; no aerial source for Sweden |
| Homewood | 2026-12-22, checked, rebuilt | 2026-27 map read again, all 63 agree; aerial naip, median 4 m, no shift |
| Wildkogel | 2026-12-22, checked, rebuilt | 2025 map read again; Pfeifferköpfl shared stretch black; aerial at, shift 3 m W 9 m N to build |
| Riserva Bianca | 2026-12-22, checked, rebuilt | new official json by run number from the 2024 map (two readers); two pieces made harder; no aerial source for Italy |
| Hirmentaz - Les Habères | 2026-12-22, checked, rebuilt | new official json from the 2024-25 map (two readers), all agree; aerial ign, evidence thin, no shift |
| Ylläs Ski Resort, Äkäslompolo | 2026-12-22, checked, rebuilt offline | new official json from the 2026 map (two readers, by run number), all agree; no aerial source |
| Hemu (Jikepulin) | 2026-12-22, rating file only | official json from the 2025 map (two readers), all agree; not rebuilt (OpenStreetMap redraw and renames held for the owner) |
| Arêches Beaufort | 2026-12-22, checked, rebuilt offline | official json updated from the 2026 map (two readers), all agree; aerial ign, no shift |
| Bormio Ski | 2026-12-22, checked, rebuilt offline | official json updated (list and 2025 map); two rating changes, both harder; OpenStreetMap restructure taken, ten moved lines held on live |
| Sunrise Park | 2026-12-22, rating file only | nine runs added from the 2024-25 map; Thunder to double black at the next build |
| Buttermilk | 2026-12-22, rating file only | 2026-27 map read, all agree; five spellings matched |
| Perfect North Slopes | 2026-12-22, rating file only | 2026-27 map read, all agree; Audition listed |
| Brigels-Waltensburg-Andiast, Brigels-Waltenburg-Andiast, Breil-Vuorz-Andiast | 2026-12-22, rating file only | new official json from the piste report; Parli to red at the next build |
| Estació d'esquí Port del Comte | 2026-12-22, rating file only | 2026-27 map read; Debutants 2 to green at the next build (easier, beginners' area) |
| Grouse Mountain | 2026-12-22, rating file only | resort's run status list, all 33 agree; Upper Blazes added |
| Skigebiet Heuberg Arena/Walmendingerhorn | 2026-12-22, rating file only | new official json from the operator's list; two changes at the next build (one harder, one easier) |
| Whitecap Mountain | 2026-12-22, rating file only | 2022 map still newest; five glades listed double black; four spellings matched |
| Borovets | 2026-12-22, rating file only | 2026 map read again, all agree; three runs noted |
| Lookout Pass | 2026-12-22, rating file only | current map read again, all agree; Buffalo Gulch Glades listed; lifts matched |
| Fulong | 2026-12-22, rating file only | 2025 map read by two readers; ten runs harder or drawn in a harder colour, A5 to green (easier, resort's printed list) at the next build |
| Bolshoy Vudyavr | 2026-12-22, rating file only | 2026-27 list read by two readers, all agree; 19 to blue at the next build (easier, resort's list); new run 33 not in OpenStreetMap |
| Tahko | 2026-12-22, rating file only | resort's slope table read, all agree; Lännen Kierros to red at the next build (easier, resort's table and feed) |
| Bonneval-sur-Arc | 2026-12-22, rating file only | bulletin read, all agree; Langopède kept red (the bulletin's Lagopède is blue, place not confirmed) |
| Cerro Castor | 2026-12-22, rating file only | first rating file from the resort's list and map; many runs harder, Gaviota Austral black to red |
| Hemavan | 2026-12-22, rating file only | new 2026 map read twice, 40 runs; Viktoriafallet route to red (easier), Hotellstråket blue to green |
| Järvsöbacken | 2026-12-22, rating file only | resort's page and 2027 map read, all 25 agree |
| Kissing Bridge | 2026-12-22, rating file only | slope report and map read; Twister blue to black at the next build |
| Melchsee-Frutt | 2026-12-22, rating file only | resort's piste report read, all 17 agree |
| Kals-Matrei | 2026-12-22, rating file only | resort's own map, 15 numbers added, one piece harder, none easier |

Being checked now on `claude/hand-check-ne1` (PR #613, now PR #641), claimed 2026-12-20, one at a time in this order: Ischgl – Samnaun, Niseko United, Arapahoe Basin, Crested Butte, Sun Valley, Snowbasin, Solitude, Brighton, Crystal Mountain, Mt. Bachelor. Keystone (number 4) is left out: it was hand-checked on 2026-12-15 with Vail, Breckenridge and Park City (see `hand-check-method.md`) and has no row above yet. Next on the same branch, claimed 2026-12-20, in this order: Taos Ski Valley, Lake Louise, Revelstoke Mountain, Big White, Sun Peaks, Kicking Horse, Fernie Alpine, Northstar at Tahoe, Kirkwood Mountain, Sugar Bowl (Mont Tremblant, number 47, is in PR #615). Then, claimed 2026-12-20, in this order: Aspen Mountain, Aspen Highlands, Saalbach Hinterglemm, SkiWelt, La Plagne, Les Arcs, Alpe d'Huez, Val Gardena, Alta Badia, Sölden (Whiteface, Gore, Hunter and Windham, numbers 57 to 60, are in PR #618). Then, claimed 2026-12-20, in this order: Mt. Hood Meadows, Whitefish Mountain, Powder Mountain, Espace Diamant, GrandValira, Les Sybelles, Le Grand Massif, Serre-Chevalier, Arosa Lenzerheide, Le Grand Domaine (Bretton Woods, Cannon, Smugglers' Notch and Waterville Valley are in PR #615, Jay Peak in PR #614). Then, claimed 2026-12-21, in this order: Serfaus Fiss Ladis, Zillertal Arena, Perisher, Baqueira-Beret, La Clusaz, Mayrhofen Hippach, Snow Space Salzburg, Forêt Blanche (Vars/Risoul), Les Deux Alpes, Lindvallen (numbers 86 to 95). Then, claimed 2026-12-22, in this order: Val Cenis, Cerro Catedral, Mount Buller, Bukowina, Mount Hotham, Branäs, Roccaraso - Rivisondoli, Bromont Montagne d'Expérience, Great Divide, Bogus Basin Mountain Recreation Area (numbers 106 to 115; 96 to 105 are on `claude/hand-check-aerial`). Bromont (113) is left out of that list: it had its full check on 2026-12-20. Then, claimed 2026-12-22, in this order (numbers 146 to 155 by size, runs + 3 x lifts, ties by id, after `claude/hand-check-aerial`'s 136 to 145): Peyragudes (`peyragudes`), Zieleniec (`zieleniec`), Thredbo (`thredbo`), Zao Onsen (`zao-onsen`), Orcières Merlette (`orcieres-merlette`), Folgarida-Marilleva (`folgarida-marilleva`), Jasna Low Tatras (`jasna-low-tatras`), Stevens Pass (`stevens-pass`), Idre Fjäll (`idre-fjall`), Alyeska (`alyeska`). Then, claimed 2026-12-22, in this order (the next ten by size after `claude/hand-check-ny`'s 156 to 165; Holiday Valley is left out, it had its full check already): Lutsen Mountains (`lutsen-mountains`), Whitewater (`whitewater`), Font-Romeu Pyrénées 2000 (`font-romeu-pyrenees-2000-font-romeu`), Obergurgl-Hochgurgl (`obergurgl-hochgurgl`), Rukatunturi (`rukatunturi-ruka`), Le Lioran (`le-lioran`), Marmot Basin (`marmot-basin`), Kläppen (`klappen`), Les Orres (`les-orres`), Loveland Basin (`loveland-basin`). Then, claimed 2026-12-22, in this order (numbers 183 to 192 by size, runs + 3 x lifts, ties by id, on `main`'s index of 2026-12-22, after `claude/hand-check-ne2`'s 166 to 175 ending with Tandådalen; Mount Sunapee and others with a hand-check row are skipped): Le Sauze (`le-sauze-1400-le-super-sauze-1700`), Les Angles (`les-angles-els-angles`), Snowshoe (`snowshoe`), Auron (`auron`), Sundance (`sundance`), Beidahu (`beidahu`), Dodge Ridge (`dodge-ridge`), La Parva (`la-parva`), Ski Santa Fe (`santa-fe-santa-fe-q38555`), Großarltal-Dorfgastein (`groarltal-dorfgastein`). Then, claimed 2026-12-22, in this order (numbers 193 to 207 by size, runs + 3 x lifts, ties by id, on `main`'s index of 2026-12-22; Attitash, Hunter, Bolton Valley, Mont-Sainte-Anne and Waterville Valley are skipped, they have a hand-check row or a claim): Mount Rose Ski Tahoe (`mount-rose-tahoe`), San Martino di Castrozza - Passo Rolle (`san-martino-di-castrozza-passo-rolle`), Brian Head (`brian-head`), Ski Juwel Alpbachtal-Wildschönau (`juwel-alpbachtal-wildschonau`), Afton Alps (`afton-alps`), Bridger Bowl (`bridger-bowl`), Brundage Mountain (`brundage`), Mt. Hood Skibowl (`mt-hood-skibowl`), Wildkogel (`wildkogel`), Silver Mountain (`silver-mountain`). Then, claimed 2026-12-22, in this order (numbers 240 to 254 by size, runs + 3 x lifts, ties by id, on `main`'s index of 2026-12-22, after `claude/hand-check-ne2`'s 228 to 237 ending with Kaprun; Brighton, Mont Sutton, Belleayre, Le Massif and Windham are skipped, they have a hand-check row): Cypress Mountain (`cypress-mountain`), Riserva Bianca (`riserva-bianca`), Hirmentaz - Les Habères (`hirmentaz-les-haberes`), Homewood (`homewood`), Arêches Beaufort (`areches-beaufort`), Hundfjället (`hundfjallet`), Hemu (Jikepulin) (`resort-xinjiang-uyghur-6230ab`), Ylläs Ski Resort, Äkäslompolo (`yllas-akaslompolo`), Bormio Ski (`bormio`), Tänndalen (`tanndalen`). Then, claimed 2026-12-22, in this order (numbers 324 and 359 to 369 by size, runs + 3 x lifts, ties by id, on `main`'s index of 2026-12-22, after `claude/hand-check-ny`'s 283 to 293; checked free against every branch's claims, rows and official files; Wolf Creek stays left out; numbers 325 to 358 and 366 have a row or a claim elsewhere): Sunrise Park (`sunrise-park`), Buttermilk (`buttermilk`), Perfect North Slopes (`perfect-north-slopes`), Brigels-Waltensburg-Andiast (`brigels-waltensburg-andiast-brigels-walt`), Port del Comte (`estacio-d-esqui-port-del-comte`), Grouse Mountain (`grouse-mountain`), Heuberg Arena / Walmendingerhorn (`heuberg-arena-walmendingerhorn`), Whitecap Mountain (`whitecap-mountain`), Borovets (`borovets`), Lookout Pass (`lookout-pass`). Then, claimed 2026-12-22 (list given by the controller, ratings files only while OpenStreetMap downloads are paused), in this order: Fulong (`resort-hebei-958659`), Bolshoy Vudyavr (`resort-murmansk`), Tahko (`tahko`), Bonneval-sur-Arc (`bonneval-sur-arc`), Cerro Castor (`cerro-castor`), Hemavan (`hemavan`), Järvsöbacken (`jarvsobacken`), Kals-Matrei (`kals-matrei`), Kissing Bridge (`kissing-bridge`), Melchsee-Frutt (`melchsee-frutt`).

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
