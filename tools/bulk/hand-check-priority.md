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
| Vail | 2026-12-15, tests pass; live (checked 2026-12-20); aerial check 2026-12-20, tests pass; live (checked 2026-12-21: the live map matches it) | 'BC' lines hidden, lower Vail Village Catwalk named, an information board dropped; BC's Way and Ramshorn Road (new OpenStreetMap lines, not on the resort's map) hidden; aerial photos: none moved |
| Breckenridge | 2026-12-15, tests pass; live (checked 2026-12-19); aerial check 2026-12-19, tests pass, live (checked 2026-12-20) | Freeway park kept, two restaurant names spelled right, lift buildings dropped as places; Daydream moved onto its cut (aerial photo) |
| Park City | 2026-12-15, tests pass; live (checked 2026-12-20); aerial check 2026-12-20, tests pass; live (checked 2026-12-21: the live map matches it) | map unchanged; mountain card brought up to date; Specter, Silverado, Eagle, Echo and Hurricane Alley moved onto their cuts (aerial photo) |
| Keystone | 2026-12-21, tests pass, aerial check done; on the preview, not yet live | checked against the 2026-27 trail map: Lower Prospector green as the resort rates it; Bullet, Bullet Glades and Black Hawk added to the resort's list (black); kids' adventure zones named as the map spells them; 8 OpenStreetMap-only names hidden; Oh, Bob keeps its lower piece; no line moved on the photos |
| Palisades Tahoe | 2026-12-15, tests pass; map not yet live; rebuilt 2026-12-20 with today's OpenStreetMap, aerial check done, tests pass; live (checked 2026-12-21: the live map matches it) | 20 lift-building and staff-only places dropped; 29 runs the resort does not list gone with OpenStreetMap; Big Bend Bowl and SP Bowl reached along the ridge; Lower 40 Gullies lead to Subway; nothing moved on the photos (35 feed-only runs stay untraced) |
| Mammoth Mountain | 2026-12-15, tests pass; live (checked 2026-12-19) | Hemlock Bowl no longer climbs; one lift building dropped as a place (aerial check done 2026-12-19, nothing moved; Hackett's Highway checked 2026-12-20: on its own narrow cut, stays) |
| Heavenly | 2026-12-15, tests pass; live (checked 2026-12-19); aerial check 2026-12-19, tests pass, live (checked 2026-12-20) | two lift-house places dropped; Sky Chute (traced) climb noted; Poma Trail moved onto its cut (aerial photo) |
| Killington | 2026-12-15, tests pass; live (checked 2026-12-19) | one maintenance building dropped as a place; map otherwise unchanged (aerial check done 2026-12-19, nothing moved; Hackett's Highway checked 2026-12-20: on its own narrow cut, stays) |
| Steamboat | 2026-12-15, tests pass; live (checked 2026-12-19); aerial check 2026-12-19, tests pass, live (checked 2026-12-20) | numbered townhome buildings dropped as places; Concentration moved onto its cut (aerial photo) |
| Winter Park | 2026-12-15, tests pass; live (checked 2026-12-20); aerial check 2026-12-20, tests pass, live (checked 2026-12-20: the live map matches it) | Cirque Sled explained, Admin Building dropped; some lines re-drawn from OpenStreetMap; Lower Hughes, Over'N'Underwood and Coupler moved onto their cuts (aerial photo) |
| Copper Mountain | 2026-12-15, tests pass; map unchanged; full check and aerial check 2026-12-21, tests pass; on the preview, not yet live | five non-place buildings dropped; Indian Ridge name kept (OpenStreetMap rename would have dropped Spillway); Ore-Deal and Endeavor moved onto their cuts (aerial photo) |
| Jackson Hole | 2026-12-15, tests pass; full check and aerial check 2026-12-21, tests pass; on the preview, not yet live | condo blocks and facility buildings dropped as places; Teewinot Face added; U.P. Connection kept apart from Tram Line as the trail map shows; Eagle's Rest and Wide Open moved onto their cuts (aerial photo) |
| Big Sky | 2026-12-15, tests pass; full check and aerial check 2026-12-22, tests pass; on the preview, not yet live | private Yellowstone Club runs and three lifts no longer drawn; four residences dropped; Class 5, Class 6, Final Final, Half Moon and Oxbow added; Beargrass rated; Mule Skinner moved onto its cut (aerial photo) |
| Alta – Snowbird | 2026-12-15, tests pass; map unchanged; full check and aerial check 2026-12-22, tests pass; on the preview, not yet live | four non-place buildings dropped; Baldy Chutes and High Greeley climbs noted; Alta's 2026-27 map matches the one read; Lower Bassackwards, Chip's Bypass and Strawberry moved onto their cuts (aerial photo) |
| Deer Valley | 2026-12-15, tests pass; full check and aerial check 2026-12-22, tests pass; on the preview, not yet live | Georgeanna, Flat Iron, Molly's are Park City terrain (stay hidden); nine advanced-intermediate runs marked blue-black; Viola renamed Pirate King; American Flag and its platter hidden (not the resort's); Birdseye moved onto its cut (aerial photo) |
| Aspen Snowmass | 2026-12-15, tests pass; full check and aerial check 2026-12-22, tests pass; on the preview, not yet live | Grinder and Cookies black as the resort rates them; Cassidy's named; Pines platters hidden (not the resort's); two condo blocks dropped, place names spelled as the map |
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
| Estación de Esquí y Montaña de Sierra Nevada | 2026-12-22, tests pass; on the preview, not yet live (aerial check not possible: no photo source for Spain) | first ratings file from the resort's interactive map: Villén and Edelweiss red, Ribera del Genil blue; 36 runs redrawn in OpenStreetMap from the resort's 2026-27 map taken as mapped; Diagonal Stadium added; the sledging area's conveyor hidden |
| Trysil | 2026-12-22, tests pass; on the preview, not yet live (aerial check not possible: no photo source for Norway) | ratings read again from SkiStar's list: Fun Ride 20 black kept (the list now files it under Other, with no grade), the park line black, OpenStreetMap's Fun Ride is 81 (blue); 17, 25, 26, 14, 36, 39 named from OpenStreetMap's numbers; resort lift list added; 20 cabin and board places dropped |
| Aletsch Arena | 2026-12-22, tests pass; on the preview, not yet live (aerial check with swisstopo: no tree cuts, no lines moved) | numbers table from the resort's numbering: 88 runs rated from the list (was 60); 74 now blue, the Fiesch valley route a ski route; Blätz and the Schräglift added; three former-piste lines hidden; 637 chalet places dropped (new building_places key) Updated 2026-12-22 (second pass): run 79 (Abfahrtsroute Lax ab Galvera Tal) now a ski route, drawn yellow on the resort's 2026-27 Winterplan and on skimap.org 45265 (Intermaps lists red); OpenStreetMap's '31' (way 1157639423) is the middle of red 54 (Aletsch 2) and named so. |
| Galibier-Thabor | 2026-12-22, tests pass; on the preview, not yet live (aerial check with IGN: no tree cuts, no lines moved) | ratings read again from the Lumiplan bulletin and checked on the resort's 2026-27 map: Moraine red throughout, Primevère green, Chamois and Edelweiss red added; 12 names matched; lift spellings fixed (30 of 30); 662 chalet places and 139 walking signs dropped (building_places, new info_places key) |
| Pra-Loup 1600 | 2026-12-22, tests pass; on the preview, not yet live (aerial check with IGN: no tree cuts, no lines moved) | first official list (50 runs, from the resort's 2026-27 plan): colours agree with the plan everywhere, no colour changed; 113 off-piste lines hidden (on neither resort map); La Foux's Pouret and Ubaguets chairs added so Seregnier is reached; Molanès gondola rides both ways; places 185 → 119; Coqs not drawn |
| Silver Star Mountain | 2026-12-22, tests pass; on the preview, not yet live (aerial check not possible: no photo source for Canada) | checked against the 2025-26 trail map and the resort's own trail feed: 0 ratings different, no listed run missing; Bronco's Pitch and Jimmie's Home Run named, Campbell's Loop explained; Dandy Glades and Cloud 9 rated blue from the feed; 9 more lines on neither source hidden, every hide with two sources; Attridge Run Out joined across an 80 m gap |
| Super Besse | 2026-12-22, tests pass; on the preview, not yet live (aerial check with IGN: no tree cuts, no lines moved) | first official list (63 runs from the 2025-26 Super-Besse plan and the 2026 Le Mont-Dore plan): 0 ratings different, no colour changed; Le redon named, La Vallée drawn by hand; Rocher, Madalet and Les Gaulois hidden; the rating check now honours `way_ratings` (two runs share the name Lys martagon) |
| Castle Mountain | 2026-12-22, tests pass; on the preview, not yet live (aerial check not possible: no photo source for Canada) | checked against the 25-26 maps and the resort's run list: 0 ratings different; Goat Glades double black, Cinch Traverse and Easy Ramp blue, Off Ramp black, Skyline Traverse North blue and South black (all harder, from the resort's list); 13 lines on neither source hidden; three OpenStreetMap pieces renamed to the runs they belong to |
| Madonna di Campiglio – Pinzolo | 2026-12-22, tests pass; on the preview, not yet live (aerial check not possible: no photo source for Italy) | live list read again: 0 ratings different; Tulot now Tulot A and Tulot B (both black); resort lift list added (34 of 34); Antica discesa a valle Pinzolo and a 77 m drag lift on neither source hidden; Fevri and Carlo Magno named |
| Panorama Mountain | 2026-12-22, tests pass; on the preview, not yet live (aerial check not possible: no photo source for Canada) | ratings now from the resort's daily trail report (143 runs), checked with the 2026-27 What's Open map: Cauldron double black, Heaven Can Wait and Little Dipper black (harder, from the report), Detour blue (report and 2026-27 map); Liftline drawn, Sundog named; Funnel, Skyway, Grice Paddy, Pod's and Sidebocks explained, not drawn |
| Ponte di Legno - Passo Tonale | 2026-12-22, tests pass; on the preview, not yet live (aerial check not possible: no photo source for Italy) | new ratings file from the resort's live list, checked with the 2026-27 map: Corno d'Aola black and both Vittoria runs red (sources disagree, harder kept); misspelt names fixed; lifts named as the resort's list (29 of 29); one unlisted carpet hidden; Serodine Gara, Presanella I and San Bartolomeo explained, not drawn |
| Adelboden - Lenk | 2026-12-22, tests pass; on the preview, not yet live (aerial check run, swiss) | new ratings file from the resort's own map and live report, checked with the 2026-27 brochure: several runs made harder (Guetfläck, Metschberg, 41 black on both Metschstand lines, 63b black, two ski routes), none easier; 20 of 20 lifts; 6 listed runs explained |
| Ski Center Kopaonik | 2026-12-22, tests pass; on the preview, not yet live (aerial check not possible, no photo source for Serbia) | new ratings file from the resort's live list (49 numbered pistes) and trail map: refs 12, 13, 13a, 13f and 19c made harder, none easier; 23 of 23 lifts, in Latin; build fix for Cyrillic names |
| Montgenèvre | 2026-12-22, tests pass; on the preview, not yet live (aerial check run, ign) | ratings file re-read against the live list and 2025-26 map: 0 different, Col added; resort lift list added; a Chaberton overlap piece dropped so Ch. du Rocher Rouge stays blue |
| Rosa Khutor | 2026-12-22, tests pass; on the preview, not yet live (aerial check not possible, no photo source for Russia) | new ratings file from the resort's live lists and interactive map, checked with the 2024-25 map: Альпика and three Olympic pieces harder, the groomed expert pieces black and Virazh red (all sources agree), ungroomed runs kept ski routes; Роза Долина area and Oryel added; Mogul and Хаф-пайп hidden; 29 of 29 lifts; 5 listed runs explained |
| Bear Valley | 2026-12-22, tests pass; on the preview, not yet live (aerial check done, NAIP) | ratings checked against the trail map and the live status page: East Ridge kept black where they disagree; Hank's, Australia St, Cliff Run, Goat Trails and Grizzly Road drawn as approximate lines; 3 listed runs explained; 9 of 9 lifts |
| Hemsedal skisenter | 2026-12-22, tests pass; on the preview, not yet live (aerial check not possible, no photo source for Norway) | ratings from the live slope list and the 2026-27 map: Tiurløypa red and Kuleløypa ski route (harder kept where they differ); lift names fixed (Valle 1/2, Fjellnest 1/2), doubled Gaupa drawn once, Totteskogheisen drawn approximately; 22 of 22 lifts |
| Praz de Lys Sommand | 2026-12-22, tests pass; on the preview, not yet live (aerial check done, IGN) | Les Mottes blue, Planey and Le Haut Fleury black (four resort sources agree); 12 listed names tied to map runs, 16 bulletin-only names explained; lifts explained; three OpenStreetMap trims accepted |
| Schweitzer Mountain | 2026-12-22, tests pass; on the preview, not yet live (aerial check done, NAIP) | 0 ratings different (feed and printed maps agree; D Chute kept double black); Misfortune and North Ridge drawn approximately; 21 listed runs explained; 10 of 10 lifts |
| Angel Fire | 2026-12-22, tests pass; on the preview, not yet live (aerial check done, NAIP) | 0 ratings different (Bominable kept blue); 7 runs drawn approximately or on their OpenStreetMap stretch; Angel Food and lower Ridge Run named; Lift #2 hidden with two resort sources; Kofler's Run explained; 8 of 8 lifts |
| Tamarack | 2026-12-22, tests pass; on the preview, not yet live (aerial check done, NAIP) | 0 ratings different; Mid Mountain Way and Groomer Trail made harder from the status list; En Fuego, Next Up and lower Lower Bliss named; Calle Ocho and Grand Finale drawn approximately; 7 backcountry runs hidden with two resort sources; 7 of 7 lifts |
| Whakapapa | 2026-12-22, tests pass; on the preview, not yet live (aerial check not possible, no photo source for New Zealand) | 0 ratings different; 12 runs made harder where the resort's report list is harder than its 2026 map (Far West T-bar area expert); First Waterfall, Chute and Chimney drawn approximately; Haensli Face spelling; 12 of 12 lifts |
| Belvedere - Col Rodella - Passo Pordoi | 2026-12-22, tests pass; on the preview, not yet live (aerial check not possible, no photo source for Italy) | new ratings file from three resort sources, now rating-checked; 3-Tre's black piece red and Raccordo 1 blue (agreeing resort sources); Variante Gare and Col de Lin drawn approximately, Col de Lin drag added; Avisio Fraina named; 22 of 22 lifts |
| Cardrona Alpine | 2026-12-22, tests pass; on the preview, not yet live; blind second reading of the 26 eye-read changes agrees (aerial check not possible, no photo source for New Zealand) | new ratings file from the resort's 2026 and 2025 maps and beginners' guide, now rating-checked; 26 runs harder, none easier (red read as black); doubled unnamed lead-in dropped; 10 of 10 lifts |

Being checked now on `claude/hand-check-ne1` (PR #613), claimed 2026-12-20, one at a time in this order: Ischgl – Samnaun, Niseko United, Arapahoe Basin, Crested Butte, Sun Valley, Snowbasin, Solitude, Brighton, Crystal Mountain, Mt. Bachelor. Keystone (number 4) is left out: it was hand-checked on 2026-12-15 with Vail, Breckenridge and Park City (see `hand-check-method.md`) and has no row above yet. Next on the same branch, claimed 2026-12-20, in this order: Taos Ski Valley, Lake Louise, Revelstoke Mountain, Big White, Sun Peaks, Kicking Horse, Fernie Alpine, Northstar at Tahoe, Kirkwood Mountain, Sugar Bowl (Mont Tremblant, number 47, is in PR #615). Then, claimed 2026-12-20, in this order: Aspen Mountain, Aspen Highlands, Saalbach Hinterglemm, SkiWelt, La Plagne, Les Arcs, Alpe d'Huez, Val Gardena, Alta Badia, Sölden (Whiteface, Gore, Hunter and Windham, numbers 57 to 60, are in PR #618). Then, claimed 2026-12-20, in this order: Mt. Hood Meadows, Whitefish Mountain, Powder Mountain, Espace Diamant, GrandValira, Les Sybelles, Le Grand Massif, Serre-Chevalier, Arosa Lenzerheide, Le Grand Domaine (Bretton Woods, Cannon, Smugglers' Notch and Waterville Valley are in PR #615, Jay Peak in PR #614). Then on `claude/hand-check-aerial` (PR #617), claimed 2026-12-22, one at a time in this order: Estación de Esquí y Montaña de Sierra Nevada, Trysil, Aletsch Arena, Galibier-Thabor, Pra-Loup 1600, Silver Star Mountain, Super Besse, Castle Mountain, Madonna di Campiglio – Pinzolo, Panorama Mountain (numbers 96 to 105; 86 to 95 are on `claude/hand-check-ne1`). Next on the same branch, claimed 2026-12-22, in this order (numbers 136 to 145, following the table by size, runs + 3 x lifts, ties by id, after `claude/hand-check-ny`'s 126 to 135; Whistler Blackcomb, Banff Sunshine and Wolf Creek stay left out as above): Ponte di Legno - Passo Tonale (`ponte-di-legno-passo-tonale`), Adelboden - Lenk (`adelboden-lenk`), Ski Center Kopaonik (`center-kopaonik`), Montgenèvre (`montgenevre`), Rosa Khutor (`rosa-khutor`), Bear Valley (`bear-valley`), Hemsedal skisenter (`hemsedal-skisenter`), Praz de Lys Sommand (`praz-de-lys-sommand`), Schweitzer Mountain (`schweitzer-mountain`), Angel Fire (`angel-fire`). Next on the same branch, claimed 2026-12-22, in this order (numbers 208 to 217 by size, runs + 3 x lifts, ties by id, on `main`'s index of 2026-12-22, after `claude/hand-check-ne1`'s 193 to 207 ending with Silver Mountain; mountains with a hand-check row or a claim are skipped): Tamarack (`tamarack`), Whakapapa (`whakapapa`), Belvedere - Col Rodella - Passo Pordoi (`belvedere-col-rodella-passo-pordoi`), Cardrona Alpine (`cardrona-alpine`), Mt Norquay (`mt-norquay`), Engelberg Titlis (`engelberg-titlis`), Hakuba Happo One (`hakuba-happo-one`), Songhua Lake (`songhua-lake`), Hintertuxer Gletscher (`hintertuxer-gletscher`), Lost Trail (`lost-trail`). Next on the same branch, claimed 2026-12-22, in this order (ratings files only while OpenStreetMap downloads are paused): Buffaure - Ciampac (`buffaure-ciampac`), Chabanon (`chabanon`), Diedamskopf (`diedamskopf`), Ishiuchi Maruyama (`ishiuchi-maruyama`), Krvavec (`krvavec`), Pajarito Mountain (`pajarito-mountain`), Pebble Creek (`pebble-creek`), Pralognan-la-Vanoise (`pralognan-la-vanoise`) (all eight done 2026-12-22). Then, also claimed 2026-12-22, ratings files only, in this order: Muju Deogyusan Resort (`muju-deogyusan-muju-deogyusan`), Nordic Valley (Wolf Mountain) (`nordic-valley-wolf-mountain`), Shahdag Mountain Resort (`sahdag-xizk-kompleksi-shahdag-mountain`), Savognin (`savognin`), Brentonico (`brentonico`), Piani di Bobbio - Valtorta Skiarea (`piani-di-bobbio-valtorta-skiarea`), Ratschings-Jaufen (`ratschings-jaufen`), Aussois (`aussois`), Peek'n Peak (`peek-n-peak`), Schnalstal (`schnalstal`) (all ten done 2026-12-22). Then ten more, claimed 2026-12-22, ratings files only, in this order: Thaiwoo (太舞滑雪场) (`resort-hebei-10ae86`), Sinaia (`sinaia`), Skiareál Benecko (`skiareal-benecko`), Vercorin (`vercorin`), Willamette Pass (`willamette-pass`), Buck Hill (`buck-hill`), Changbaishan International (`changbaishan-international`), Dombay (`dombay`), Elk Mountain (`elk-mountain`), Hidden Valley, Pennsylvania (`hidden-valley-pennsylvania`) (all ten done 2026-12-22). Then ten more, claimed 2026-12-22, ratings files only, in this order: Lélex (`lelex`), Manning Park (`manning-park`), Pamporovo (`pamporovo`), Wintergreen (`wintergreen`), Gargellen (`gargellen`), Jackson Creek Summit (`jackson-creek-summit`), June Mountain (`june-mountain`), Madrisa (`madrisa`), Marble Mountain (`marble-mountain`), Mt. Baldy Family (`mt-baldy-family`) (all ten done 2026-12-22). Then ten more, claimed 2026-12-22, ratings files only, in this order: Mad River Mountain (`mad-river-mountain`), Ski Morin Heights (`morin-heights`), Mount Hutt (`mount-hutt`), Myrkdalen (`myrkdalen`), Pine Mountain Ski Hill (`pine-mountain-hill`), Sahoro (`sahoro`), Teton Pass (`teton-pass`), Trillevallen (`trillevallen`), Bittersweet (`bittersweet`), Camp Fortune (`camp-fortune`) (all ten done 2026-12-22; Teton Pass stays unchecked, no map newer than 2010).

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
| 96 | Estación de Esquí y Montaña de Sierra Nevada (`estacion-de-esqui-y-montana-de-sierra-ne`) | size | 130 | 25 | yes |
| 97 | Trysil (`trysil`) | size | 80 | 39 | yes |
| 98 | Aletsch Arena (`aletsch-arena`) | size | 74 | 40 | yes |
| 99 | Galibier-Thabor (`galibier-thabor`) | size | 90 | 34 | yes |
| 100 | Pra-Loup 1600 (`pra-loup-1600`) | size | 121 | 21 | yes |
| 101 | Silver Star Mountain (`silver-star-mountain`) | size | 148 | 11 | yes |
| 102 | Super Besse (`super-besse`) | size | 67 | 37 | yes |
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
