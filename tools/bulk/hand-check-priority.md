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
| Vail | 2026-12-15, tests pass; live (checked 2026-12-20); aerial check 2026-12-20, tests pass; live (checked 2026-12-21: the live map matches it); full check again 2026-12-24 (#815), stored list only, no map change | 'BC' lines hidden, lower Vail Village Catwalk named, an information board dropped; BC's Way and Ramshorn Road (new OpenStreetMap lines, not on the resort's map) hidden; aerial photos: none moved |
| Breckenridge | 2026-12-15, tests pass; live (checked 2026-12-19); aerial check 2026-12-19, tests pass, live (checked 2026-12-20) | Freeway park kept, two restaurant names spelled right, lift buildings dropped as places; Daydream moved onto its cut (aerial photo) |
| Park City | 2026-12-15, tests pass; live (checked 2026-12-20); aerial check 2026-12-20, tests pass; live (checked 2026-12-21: the live map matches it) | map unchanged; mountain card brought up to date; Specter, Silverado, Eagle, Echo and Hurricane Alley moved onto their cuts (aerial photo) |
| Keystone | 2026-12-21, tests pass, aerial check done; on the preview, not yet live | checked against the 2026-27 trail map: Lower Prospector green as the resort rates it; Bullet, Bullet Glades and Black Hawk added to the resort's list (black); kids' adventure zones named as the map spells them; 8 OpenStreetMap-only names hidden; Oh, Bob keeps its lower piece; no line moved on the photos |
| Palisades Tahoe | 2026-12-15, tests pass; map not yet live; rebuilt 2026-12-20 with today's OpenStreetMap, aerial check done, tests pass; live (checked 2026-12-21: the live map matches it); full hand check again 2026-12-24, tests pass; corrected copy on the preview | 20 lift-building and staff-only places dropped; 29 runs the resort does not list gone with OpenStreetMap; Big Bend Bowl and SP Bowl reached along the ridge; Lower 40 Gullies lead to Subway; nothing moved on the photos (35 feed-only runs stay untraced) |
| Mammoth Mountain | 2026-12-15, tests pass; live (checked 2026-12-19); full hand check again 2026-12-24, tests pass; corrected copy on the preview | Hemlock Bowl no longer climbs; one lift building dropped as a place (aerial check done 2026-12-19, nothing moved; Hackett's Highway checked 2026-12-20: on its own narrow cut, stays) |
| Heavenly | 2026-12-15, tests pass; live (checked 2026-12-19); aerial check 2026-12-19, tests pass, live (checked 2026-12-20) | two lift-house places dropped; Sky Chute (traced) climb noted; Poma Trail moved onto its cut (aerial photo) |
| Killington | 2026-12-15, tests pass; live (checked 2026-12-19); full hand check again 2026-12-24, tests pass; live 2026-12-24 | one maintenance building dropped as a place; map otherwise unchanged (aerial check done 2026-12-19, nothing moved; Hackett's Highway checked 2026-12-20: on its own narrow cut, stays) |
| Steamboat | 2026-12-15, tests pass; live (checked 2026-12-19); aerial check 2026-12-19, tests pass, live (checked 2026-12-20); full hand check again 2026-12-24, tests pass; live 2026-12-24 | numbered townhome buildings dropped as places; Concentration moved onto its cut (aerial photo) |
| Winter Park | 2026-12-15, tests pass; live (checked 2026-12-20); aerial check 2026-12-20, tests pass, live (checked 2026-12-20: the live map matches it); full hand check again 2026-12-24, tests pass; live 2026-12-24 | Cirque Sled explained, Admin Building dropped; some lines re-drawn from OpenStreetMap; Lower Hughes, Over'N'Underwood and Coupler moved onto their cuts (aerial photo) |
| Copper Mountain | 2026-12-15, tests pass; map unchanged; full check and aerial check 2026-12-21, tests pass; full hand check again 2026-12-24, tests pass; live 2026-12-24 | five non-place buildings dropped; Indian Ridge name kept (OpenStreetMap rename would have dropped Spillway); Ore-Deal and Endeavor moved onto their cuts (aerial photo) |
| Jackson Hole | 2026-12-15, tests pass; full check and aerial check 2026-12-21, tests pass; live (checked 2026-12-24); full hand check again 2026-12-24 (#809), tests pass; live 2026-12-24 | condo blocks and facility buildings dropped as places; Teewinot Face added; U.P. Connection kept apart from Tram Line as the trail map shows; Eagle's Rest and Wide Open moved onto their cuts (aerial photo); 12-24: double blue runs as the resort lists them, four runs no longer too hard, Lower Gros Ventre, Lower Moran and Lower Sundance as runs of their own, tram and Sweetwater also down, summit height right |
| Big Sky | 2026-12-15, tests pass; full check and aerial check 2026-12-22, tests pass; full hand check again 2026-12-24, tests pass; corrected copy on the preview | private Yellowstone Club runs and three lifts no longer drawn; four residences dropped; Class 5, Class 6, Final Final, Half Moon and Oxbow added; Beargrass rated; Mule Skinner moved onto its cut (aerial photo) |
| Alta – Snowbird | 2026-12-15, tests pass; map unchanged; full check and aerial check 2026-12-22, tests pass; full hand check again 2026-12-24, tests pass; live 2026-12-24 | four non-place buildings dropped; Baldy Chutes and High Greeley climbs noted; Alta's 2026-27 map matches the one read; Lower Bassackwards, Chip's Bypass and Strawberry moved onto their cuts (aerial photo) |
| Deer Valley | 2026-12-15, tests pass; full check and aerial check 2026-12-22, tests pass; on the preview, not yet live; full hand check again 2026-12-24, tests pass; live 2026-12-24 | Georgeanna, Flat Iron, Molly's are Park City terrain (stay hidden); nine advanced-intermediate runs marked blue-black; Viola renamed Pirate King; American Flag and its platter hidden (not the resort's); Birdseye moved onto its cut (aerial photo) |
| Aspen Snowmass | 2026-12-15, tests pass; full check and aerial check 2026-12-22, tests pass; live (checked 2026-12-24); full hand check again 2026-12-24 (#815), tests pass; live (50fdbc5f74b1, 2026-12-24) | Grinder and Cookies black as the resort rates them; Cassidy's named; Pines platters hidden (not the resort's); two condo blocks dropped, place names spelled as the map; 12-24: Elk Camp Meadows drawn (way down from the Meadows chair for beginners), ride times of the Cirque T-Bar and Sky Cab |
| Beaver Creek (Arrowhead Mountain) | 2026-12-15; aerial check 2026-12-20, tests pass, live (checked 2026-12-20: the live map matches it) | 13 numbered building or sign places dropped; the Anderson Alley and Lamplighter terrain fits sent back (no visible cut; their climbs noted); no run, lift or rating changed |
| Telluride | 2026-12-15, tests pass; live (checked 2026-12-20); aerial check 2026-12-20, tests pass, live (checked 2026-12-20: the live map matches it); full hand check again 2026-12-24 (#788), tests pass; live (75d7d95c1e4c, 2026-12-24) | Andy's Gold and See Forever no longer climb; Wildcat climb noted; a public-works building and a lift house dropped as places; no rating changed; Henry's North and Lower Boomerang moved onto their cuts (aerial photo); 12-24: Lower Galloping Goose joined through, hike-to runs with their real ways, gondola both ways |
| Stowe | 2026-12-15, tests pass; live (checked 2026-12-19); full hand check again 2026-12-24, tests pass; live 2026-12-24 | map refreshed from OpenStreetMap: Stowe Derby Trail now continues to the base, Home Run shorter; no rating changed (aerial check done 2026-12-19, nothing moved; Hackett's Highway checked 2026-12-20: on its own narrow cut, stays) |
| Zermatt – Cervinia | 2026-12-15, tests pass; map not yet live | Sunnegga funicular named as in OpenStreetMap; 5 climbing runs re-fitted; 13 numbered and information-board places dropped; no rating changed (aerial check still to do) |
| Courchevel – Méribel | 2026-12-15, tests pass; map not yet live | 35 run pieces that OpenStreetMap's new Châtelet lift tag had cut off kept on the map; four technical buildings dropped as places; no rating changed (aerial check 2026-12-27, nothing moved) |
| Val Thorens | 2026-12-15, tests pass; map not yet live | Boulevard Cumin kept in full after an OpenStreetMap lift change; Peyron rated as the resort's list says; Caron-Lac du Lou no longer climbs; 22 building and technical places dropped (aerial check 2026-12-27, nothing moved) |
| Tignes – Val d'Isère | 2026-12-15, tests pass; map not yet live | Termignon summer-only lifts and runs hidden; four closed runs gone; Épena spelled as OpenStreetMap does; Coupe du Monde cut back where it lies on Diebold; Kadjar hidden in full afterwards (not on the resort's interactive map, owner 2026-12-15); 17 board and station places dropped; no listed run changed; 3 runs still climb (aerial check done, nothing moved) |
| St. Anton am Arlberg | 2026-12-15, tests pass; map not yet live | map unchanged; 23 staff-housing, plant and sign places dropped; Lech-Zürs-Warth side not on this map by design (aerial check done, nothing moved) |
| Verbier – 4 Vallées | 2026-12-15, tests pass; map not yet live | an old speed-ski course hidden (three '(abandonné)' pieces of La Meina, Les Chottes and Greppon Blanc 3 drawn again afterwards: closed runs on the resort's interactive map, owner 2026-12-15); 23 lift-house and plant places dropped; no rating changed (aerial check done, nothing moved; Fontanet a candidate) |
| Chamonix: Brévent-Flégère | 2026-12-15, tests pass; map not yet live | map unchanged; five non-places dropped (aerial check done, nothing moved) |
| Chamonix: Grands Montets | 2026-12-15, tests pass; map not yet live | map unchanged; two private crèche places dropped; whole_check no longer flags the lift under construction (aerial check done, nothing moved) |
| Kitzbühel (KitzSki) | 2026-12-15, tests pass; map not yet live | map unchanged; 12 technical and sign places dropped; 14 listed runs still not in OpenStreetMap (aerial check 2026-12-27, nothing moved) |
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
| Sunday River | 2026-12-19, tests pass; map not yet live; full hand check again 2026-12-24, tests pass; live 2026-12-24 | Gould Academy lift spelled right; Brilliant and Merrill Hill II hidden on two sources; condo blocks and lift buildings dropped as places; no run or rating changed |
| Sugarloaf | 2026-12-19, tests pass; map not yet live; full hand check again 2026-12-24, tests pass; live 2026-12-24 | Double Runner West spelled right; two non-place buildings dropped; Snubber Egress kept after an OpenStreetMap outline change (owner to decide on it and Eastern Territory); no rating changed |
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
| Lake Louise | 2026-12-20, tests pass; full hand check again 2026-12-24, tests pass; corrected copy on the preview | 17 of 19 missing listed runs added (spellings, Saddleback named, two splits, 7 drawn by hand); Lake Lindsey Way and Pikaboo left off (cannot be placed without photos); 3 OpenStreetMap-only runs hidden; ratings 0 different; three small OpenStreetMap end moves left for a person; no aerial check possible (Canada) |
| Revelstoke Mountain | 2026-12-20, tests pass; map not yet live | read again from the 2026-27 map: two renamed runs (Coursier Way, Gunnarsen Trail), 3 Bears and Tasty Glades drawn by hand, Metal Health black as the resort shows it, South Bowl named; unrated tree areas not drawn; ratings 0 different; no aerial check possible (Canada) |
| Big White | 2026-12-20, tests pass; map not yet live | read again from the 2026-27 map and the grooming page: 17 rated glades and areas added, four runs drawn by hand, Never Never Glades black and Sun Rype Bowl blue as the resort rates them, beginner carpets matched; ratings 0 different; no aerial check possible (Canada) |
| Sun Peaks | 2026-12-20, tests pass; map not yet live | checked against the resort's 2026-27 map and its typed run list: 0 different; seven missing listed runs named from OSM pieces (Chute Upper and Lower, Connector, Downtown, Freddy's, Skunk, Chikamichi); 12 unrated glades confirmed with OSM black, five unlisted OSM glades hidden; Expo's top kept double black; no aerial check possible (Canada) |
| Kicking Horse | 2026-12-20, tests pass; map not yet live | checked against the resort's 2026-27 map: 0 different; Showcase Showdown one run; Downshift, Gentle Ben, Punter, Glory now shown and Sliver Lining drawn approximately; 79 expert-zone and unpinned runs left untraced with reasons; Pioneer Express (opens 2027) left off; no aerial check possible (Canada) |
| Fernie Alpine | 2026-12-20, tests pass; map not yet live | checked against the resort's map of 2025-12-10 (its newest): 0 different; Trent's named from OSM's Shale Slope by position; Big Bang, Mitchy Chutes, Deep Space and Bear Cub drawn approximately; Snake Ridge kept as a black guess (named, unrated by the resort); 10 runs left untraced with reasons; no aerial check possible (Canada) |
| Northstar at Tahoe | 2026-12-20, tests pass; map not yet live | checked against the resort's 2025-26 map (its newest): 0 different, 0 missing; Bearly, Why Not and Wood Cutter added; White Rabbit hidden; OSM end redraws left for a person |
| Kirkwood | 2026-12-20, tests pass; map not yet live | checked against the resort's 2025-26 map (its newest): Devil's Draw now blue (two readers), 8 missing runs drawn, Shaffers Chute unnamed; 0 different, 0 missing |
| Sugar Bowl | 2026-12-20, tests pass; map not yet live | checked against the resort's 2026-27 map: 4 new listed runs added, Hannes Schroll and The Palisades named, 4 OSM-only runs hidden, Crow's Peak runs joined; 0 different, 0 missing |
| Aspen Mountain | 2026-12-20, tests pass; live (checked 2026-12-24); full hand check again 2026-12-24 (#815), tests pass; live (b758eda0ae85, 2026-12-24) | checked against the 2026-27 map and the resort's typed grooming list: 7 ratings set from the list (4 harder, 3 easier where list and map agree), Norway added, Tower 7 Road and Beattie Way drawn, Strawpile shown again, 2 OSM-only runs hidden; 0 different, 0 missing; 12-24: Tower 7 Road and Beattie Way named on the road pieces they are, ride times of five lifts as the resort gives them |
| Aspen Highlands | 2026-12-20, tests pass; map not yet live | checked against the 2026-27 map and the resort's typed grooming list: 4 ratings set (3 easier where list and map agree), 2 kept harder, 5 listed Highland Bowl lines added, Log Jam Gully drawn; 0 different, 0 missing; approximate-line pass 2026-12-21: the list-only lines (A+, Child's Play, G-Zero side zones, catwalks and others) are named nowhere on the 2026-27 map or its insets, so they stay off with a note |
| Saalbach Hinterglemm | 2026-12-20, tests pass; map not yet live | the resort's Intermaps data read again: numbers unchanged; four numbered ski routes now shown, Skiroute Leogang drawn as a ski route, six joining pieces kept; harder OSM ratings kept (aerial check 2026-12-27, nothing moved) |
| SkiWelt | 2026-12-20, tests pass; map not yet live | the resort's Intermaps data (updated 2026-12-11) read again: unchanged; rebuild differs from live only by small OpenStreetMap edits; harder OSM ratings kept (aerial check 2026-12-27, nothing moved) |
| La Plagne | 2026-12-20, tests pass; map not yet live | the resort's openings feed (139 runs with colours) used as a typed list: 16 runs added, three OpenStreetMap names corrected (Tetras, Rossa, Mouflon), Rossa's lower part blue as listed, four off-piste freeride lines hidden; 2026-12-21 approximate-line pass: Croes named, Sapins, Jarsey and Roc drawn by hand from the resort map, 0 listed runs missing, tests pass on the new and the live map (aerial check 2026-12-27, nothing moved) |
| Les Arcs | 2026-12-20, tests pass; map not yet live | the resort's live run list (115 runs with colours) used as a typed list: 8 runs added, Ninja hidden, OpenStreetMap's Pré named Lys as on the map, Lonzagne gondola now Télévillage; 2026-12-21: Vallée de l'Arc 3 and 4 named as the map numbers them, tests pass on the new and the live map (aerial check 2026-12-27, nothing moved) |
| Alpe d'Huez | 2026-12-20, tests pass; map not yet live | checked against the resort's 2026-27 map: all stored colours match; Ecureuils made green (second reading), Chez Roger added green from the resort's fun-run page, two off-piste routes hidden (Combe du Loup, Château Noir) (aerial check 2026-12-27, nothing moved) |
| Val Gardena | 2026-12-20, tests pass; map not yet live | the resort's live slope list (189 slopes with difficulty) read again: unchanged, every stored rating matches; 18 short listed connections OpenStreetMap does not draw separately are noted (the trail map does not name runs) |
| Alta Badia | 2026-12-20, tests pass; map not yet live | the resort's slope table (101 slopes with colours) used as a typed list: 70 names added under OpenStreetMap's spelling; numbers 5A and 32 corrected to red (OpenStreetMap already red); Doninz, Frara, Bamby left on the harder side |
| Sölden | 2026-12-20, tests pass; map not yet live | the resort's Intermaps data read again: unchanged; 19a now drawn from OpenStreetMap's new ref 19a ways; 5a and ski routes 60, 63, 80 still not drawn (closed today, not in OpenStreetMap) (aerial check 2026-12-27, nothing moved) |
| Mt. Hood Meadows | 2026-12-20, tests pass; map not yet live | checked against the resort's 2026-27 map: 8 listed runs drawn by hand (approximate), Outrigger and Lower Outrigger named on OpenStreetMap's Park Place and Boardwalk, 2 Nordic trails taken off the list; 0 different, 0 missing |
| Whitefish Mountain | 2026-12-20, tests pass; map not yet live | checked against the resort's three 2026-27 maps: 6 listed glades drawn by hand (approximate), Big Twig named on an unnamed OpenStreetMap black piece; 0 different, 0 missing |
| Powder Mountain | 2026-12-20, tests pass; map not yet live | checked against the resort's 2026-27 map and its status list: DMI and James Peak runs added, 4 runs made harder, Dead Horse and Lower Sanctuary made easier with a second reader, 2 runs drawn by hand (approximate), Saddle Horn, Joan's Run and Down the Line hidden; 0 different, 0 missing |
| Espace Diamant | 2026-12-20, tests pass; map not yet live | checked against the resort's Lumiplan bulletin and its 2026-27 map: colour-split runs rated as the map draws them, 2 links made harder, Mans and Petite Caste named, Montagnette and Piste de l'Enfant added, 8 old runs and Les Prés hidden, 4 kept harder; 0 missing, 2 differences are the intended per-way ratings (Gueux, Plans) (aerial check 2026-12-27, nothing moved) |
| GrandValira | 2026-12-20, tests pass; map not yet live (index lifts 74 at the push) | checked against the resort's Lumiplan bulletin and its 2025-26 map: Miquel Baró, Pinet and Os part alta named, Os part alta red from the list, 3 runs kept harder than the bulletin; 0 different, 0 missing beyond the unplaced beginner areas |
| Les Sybelles | 2026-12-20, tests pass; map not yet live | checked against the resort's Lumiplan bulletins (Sybelles and Saint-Colomban) and its 2026-27 map: 16 runs set from the bulletin, 4 kept harder, 4 off-piste routes hidden, 61 listed lifts all on the map; 0 different, 0 missing; 2026-12-21: Les Deux Croix named (blue), the other list-only names explained (aerial check 2026-12-27, nothing moved) |
| Le Grand Massif | 2026-12-20, tests pass; map not yet live | checked against the resort's Lumiplan bulletin and its 2026-27 map: the Les Carroz Chamois red and the Samoëns one black, Combe and Urban'Z blue, 11 runs added, Sarbotte footpath and 2 old or unrated pieces hidden; 0 different, 13 listed runs not placed yet (approximate-line pass); 2026-12-21: Chemin à Moccand, Pré carré and Stade Soleil named from the map, the other list-only names explained (aerial check 2026-12-27, nothing moved) |
| Serre-Chevalier | 2026-12-20, tests pass; map not yet live | checked by eye against the resort's 2026-27 map (no typed list): all named colours match, Pas de l'Âne top piece blue, 2 spellings fixed, doubled Cibouït lines and the freeride Bois left out, lower traflèche drawn red, Cabane du Berger left out; approximate-line pass placed Arthur Bauchet, Michel Canac, Chambran, Traverse Mioumiou (blue, second reader); 0 different, every listed run on the map. **2026-12-27: no longer counts as a full check**: that map is on a host closed to programs; the names Michel Canac, Chambran and Traverse Mioumiou were taken out again (queue row 1492) (aerial check 2026-12-27, nothing moved) |
| Arosa Lenzerheide | 2026-12-20, tests pass; map not yet live | checked against the resort's typed Intermaps list and its 2026-27 panorama map: all 235 colours match, 5 unnamed off-map lines left out, 47 lifts listed; 0 different, 2 listed runs drawn nowhere (left off) |
| Le Grand Domaine | 2026-12-20, tests pass; map not yet live | first ratings file: Saint-François-Longchamp from its Lumiplan bulletin, Valmorel read by eye from its 2026-27 map: La Cornue blue, Le Loup and Woualand Cross black, 4 blue end pieces red (second reader), 1 rename; 6 listed runs not placed yet (approximate-line pass); index `checked` to set when live; 2026-12-21: La Longchamp named, Le Soleil blue as the map draws it (harder than the bulletin's green, second reader), the other list-only names explained (aerial check 2026-12-27, nothing moved) |
| Purgatory | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's 2026-27 map (same file as the one the ratings came from): all 115 listed runs drawn, 0 different; Upper and Lower BD&M split as the map draws them (the lower part green), Legends Bypass and BC named, the Columbine beginner area, Skiway, Exodus, Nature Trail and Pinkerton Toll Road drawn as approximate lines, Columbine lifts now in directions, carpets named |
| Stöten i Sälen | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's 2026 map and its typed lists: 52 runs, 0 different, Dvärgen drawn (approximate) and rated with Solvägen, 24 lifts listed (Snurris not in OpenStreetMap, explained), Solliften spelled right; no aerial photos for Sweden |
| Ski Civetta | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's live list (updated 2026-12-21) and the 2026-27 trail map: 51 runs, 0 different, 8 unlisted runs rated from the list and the map's numbers (Palma red, 2000 black above and blue below), Rientro's black piece red as both resort sources show, 22 of 22 lifts, 10 non-places dropped; no aerial photos for Italy |
| Folgaria | 2026-12-22, tests pass; map on the preview, not yet live | checked against the 2026 trail map's numbered legend and the Alpe Cimbra lift and piste list: 43 runs, 0 different, 13 runs named from OpenStreetMap's refs (Coston, Val delle Lanze, Rainer, Fondo Piccolo 4...), Panoramica red as the list gives it, one Skiweg stretch blue as all three sources show, Jurassic snowpark hidden (the resort shows none), Mazinga park kept, 26 of 26 lifts; no aerial photos for Italy |
| La Rosière | 2026-12-22, tests pass; map on the preview, not yet live | checked against the lift company's openings page (data of 2026-12-22, every colour unchanged) and the 2026-27 Espace San Bernardo map: 0 different, 20 of 20 French lifts, La Thuile's runs marked as its own map, Clarines and Marmottes Petit-Bois named on OpenStreetMap lines, Cabri not placed (not in OpenStreetMap, not legible on the map); aerial check (ign) no shift |
| Pal-Arinsal | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's piste status page (updated 2026-12-21, 47 pistes with colour, both sectors) and the data behind its interactive piste map (lastUpdate 2025-10-02, 51 pistes, 32 lifts): 0 different, 26 of 26 listed lifts; La Serra inferior and the Pal La Tossa made blue (both resort sources and OpenStreetMap agree), the snow park and an extra carpet neither resort source shows hidden, OpenStreetMap's 6-seat Arinsal chair named Josep Serra; Cubil, Setúria, Jardí and Jardí de neu not placed (no line in OpenStreetMap, no position on the resort's map); no aerial source for Andorra |
| Aramón Cerler | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's snow report (issued 2026-12-21, 75 pistes with colour, 19 lifts by sector) and its trail map (file of 2026-11-12): 0 different, 19 of 19 lifts; La Canal (black) drawn as an approximate line; Infantil, Turberes and Deb. Remáscaro named on OpenStreetMap's beginner lines; the Benasque - Cerler gondola hidden until it opens (OpenStreetMap opening date 2027-01-18, on neither resort source) and the old Telesilla Ampriu hidden (on neither); Funny Track and Bosque Encantado rated from the list (were guesses); Abedules' red top piece kept red; no aerial source for Spain |
| Damüls-Mellau | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's interactive map data (updated 2026-12-22) and its printed trail map 2026/27: 0 different, 28 of 28 lifts (Faschina's four explained as a separate area); Zilla (red) put back on the map (it had been left out); Skiroute Wannenkopf drawn as an approximate line; Dorfabfahrt Mellau (OpenStreetMap's Talabfahrt) and Skiroute Züdmaje changed from black to ski route, as the resort lists them; Giebler Eck rated red from the printed map; the informal Ragazer Blanken freeride line hidden; aerial check against Austria's orthophotos: OpenStreetMap's lines kept (the suggested moves are in open snow or leave the cut) |
| Mount Bohemia | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's 2026 trail maps (the four the site serves, uploaded 2026-06) and its run list by section (last updated 2026-04-30, no ratings): 0 different, 2 of 2 lifts; seven map runs added to the list from the maps' diamonds (all already double black); Widow Maker matched to OpenStreetMap's misspelt Winow Maker; Three Little Bears, Gobi Bear, Martian, Spaceman, Gummy Bear, Fireball and Big Dipper drawn as approximate glades, Vega named on Asteroid's lower part; One Eyed Jack, Sleeping Canary and Smiling Zombie hidden (on neither source); 15 back-side and Outer Limits glades left undrawn (OpenStreetMap's unnamed lines there do not match the map's count); aerial check (NAIP): nothing moved |
| Hochzillertal-Hochfügen | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's own site (hochzillertal.com, runs and lifts page and home page) and its trail map: 0 different; the Goldpiste's lowest piece to Kaltenbach named and made black as the resort rates it (was red, unnamed); OpenStreetMap's Skiroute 17 blau renamed Skiroute Aschau and made a ski route; no lift list (the resort's site gives none); Austrian aerial photos (basemap.at orthophoto): OpenStreetMap's lines follow the cuts, nothing moved. |
| Gerlitzen Alpe | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's own trail map 2026/27 (gerlitzen.com, made 2026-09-02; its legend gives every piste's colour): 0 different; lift list added (18 of 18 on the map); three short runs the map marks green kept blue, the harder of the resort's two sources; unlisted Skiweg pieces kept, drawn on the map as link paths; Austrian aerial photos (basemap.at orthophoto): OpenStreetMap's lines follow the cuts and tracks, nothing moved. |
| Obersaxen | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's own piste and lift list (obersaxen-mundaun.ch, updated 2026-12-22), its infosnow report (2026-12-22) and its trail map 2024/25, the newest published: 0 different; 47 Piz Sezner - Vella made red (the infosnow report says red, the site and the map blue: the harder taken); run 4a named; the closed Sasolas sector's runs and run 44, on none of the resort's sources, hidden; lift list added (17 of 17); Swiss aerial photos (swisstopo SWISSIMAGE): OpenStreetMap's lines kept, nothing moved. |
| Courmayeur | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's own piste and lift bulletin and its trail map 2026/27: 0 different; lift list added (22 of 22); Raccordo 19-20 (red) drawn as an approximate line; the Toula glacier off-piste line, on neither the resort's map nor its bulletin, hidden; no aerial photos for Italy |
| Sestriere | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's trail map 2026/27 (vialattea.it refuses automated clients): 0 different; Kandahar Nasi bis and 62 now red; 8, Baby SX bis and three unnamed links shown harder, as the map draws them; 17 of 17 lifts; Variante Edoardo, Var. Baby SX and Racc Uovo d'Oro not drawn (position not fixed); no aerial photos for Italy |
| Skiarena Andermatt-Sedrun | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's printed piste map 2026/27, by piste number (its website's piste pages could not be read; Intermaps no longer used): 0 different; Vorder Felli (28) now black, a prepared piste, not a ski route; Hinter Bördli kept black (two resort sources disagree); lift list added (11 of 11); aerial photos compared |
| 49° North Mountain | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's 2026-27 trail map and its interactive map: 0 different; Gold Pan Alley now black, Asgard double black, Gambit (blue) split off Portal, Bishop green; Gambler, Tin Star, Gunslinger, Alpine Steel and Double Jack drawn as approximate lines; aerial photos compared |
| Isola 2000 | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's live piste bulletin and its printed map (V10, reprinted in the 2026-27 guide): 0 different; Levant now the green run from the Grande Combe bottom to the Belvédère top, and OpenStreetMap's freeride 'Levant' down the Combe slope hidden; Chapelle kept blue (the harder); 19 of 19 lifts; aerial photos compared |
| La Molina | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's live piste bulletin and its printed 2026-27 map: 67 listed runs, 0 different; five Alp 2500 runs OpenStreetMap had outside its area added (Olímpica, Boulevard, Alpina, La Coma, Dues Estacions); eight short listed runs OpenStreetMap lacks drawn approximately, four not drawn; Comabella and Volta Muntanya Sagrada keep their harder listed rating on their lower parts; 16 of 16 lifts; no aerial source for Spain |
| Monarch Mountain | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's own three trail maps (skimonarch.com, 2025-09, the newest it publishes) and its conditions page: 76 rated runs, 75 agree; Elation Ridge raised from black to double black; Kaleidoscope is the tubing lift, not drawn; 9 of 9 lifts; aerial photos compared, nothing moved |
| Tandådalen | 2026-12-22, tests pass; map on the preview, not yet live | checked against SkiStar's own 2026-27 Tandådalen piste map and its typed piste and lift lists: 25 listed pistes, 24 agree, Snösvängen lowered from red to blue (clear blue badge); Snow Parks 12 and 13 are terrain parks; 22 of 22 lifts; no aerial source for Sweden |
| Blue Mountain | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's trail report feed and its own winter trail map (bluemountain.ca, made 2025-11-24): 0 different; Hell's Half Acre added as blue from the map; Burner (black) drawn approximately; six glade areas and Yahoo Trail are labels only on the map and are not drawn; the North Rope, Road Runner and a second 'Enchanted Forest' carpet that the resort does not show are left out; 11 of 11 lifts; no aerial source for Canada |
| Nozawa Onsen | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's own SKI AREA MAP 2027 (en.nozawaski.com PDF, season 2026-12-12 to 2027-03-28): every course's line, circle and list icon have the same colour, 0 different; 6 printed courses added (Yunomine, Challenge-39°Kabe, Utopia-B, Rinkan, Hikage-B, Nagasaka-Link); Rinkan, Challenge-39°Kabe and Hikage-B named on unnamed OSM pieces from the map; Karasawa and Utopia chairs dropped (not on the 2027 lift list, commented out on the resort's lift-status page); 15 of 15 listed lifts on the map; GSI aerial: nothing off by 15 m. Yunomine, Utopia-B and Nagasaka-Link are drawn as parts of other runs of the same colour. Mizunashi A climbs 24 m near its bottom (the same line as live) |
| Romme Alpin | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's own 2026 piste map (rommealpin.se) and its run and lift status list on the 'Romme idag' page (number, name and difficulty of all 42 runs and 14 lifts): 0 different; runs 1, 2, 15, 20, 28 and 30 change colour on the map as OSM's pieces do (kept); 5 listed runs added (Reyiers Fall and Omvägen were in OSM without numbers); 31 Utsikten (blue) drawn approximately between Calles kurvor and Gläntan; 19 Lätta Vägen and 42 Sandins (short links) noted, not drawn; all 17 OSM lifts are the resort's; no aerial photo source for Sweden |
| Sommet Saint-Sauveur | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's own trail conditions list (sommets.com, 41 trails and 9 lifts) and its trail map PDF (made 2026-11-02): 0 different; Sous-bois (double black), Transit La Plagne and Transit Sommet Saint-Sauveur added; Transit versant Avila kept with OSM's harder lower pieces (the resort calls it green; only the top is drawn green); the nine tube-park lifts left out (not on the ski lift list, no ski run uses them); 9 of 9 listed lifts (La Grosse Corde, a rope tow, not in OSM); four short connectors redrawn in OSM kept (no aerial source for Canada; connections nothing new) |
| Levin hiihtokeskus, Levi | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's own SLOPE MAP 2026-2027 (pocket map PDF, changed 2026-11-20): every numbered slope sign read (19 blue, 21 red, 4 black, as the legend counts) and matched to OpenStreetMap's ref numbers: 0 easier; one 7.3 piece made red, the 1-5 connecting route and one 8.3 piece made blue (OSM had them a colour easier); 7.4 and 9.1 have no ref in OSM and keep OSM's rating; 25 of 25 listed lifts (Utsu pome lift not in OSM); Gondola Magic Carpet at Race Point left out (not on the map or the lift table); no aerial source for Finland |
| Mt. Spokane | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's own 2026-27 trail map (PDF made 2026-11-23, front and backside) and its trail report on mtspokane.com: all 64 listed runs the same colour as before, 0 different; Half Hitch added (green, on the report); Lamonga is the upper label of Lamonga Pass; Sunkid Conveyor added to the lift list (8 of 8 on the map); Kevin's Cut (black, a short cut from Cat Track to Crash & Burn) not drawn: not in OSM and no clear cut on the aerial; NAIP aerial: 6 runs flagged, 3 over 15 m with strong evidence looked at and left (Gates Park is a tree area, the strips for High Five and Upper Siesta lie next to other runs) |
| Red River | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's own snow report (every trail with its difficulty) and its trail map (2025 edition, made 2025-10-21, still the one on its site): all 63 rated trails agree, 0 different; Little Blue, the green run beside the Little Blue carpet, named on OSM's unnamed piece beside it (way 331312352); Purkapiles and Secret Trail are one trail, Purkapiles Secret Trail; 7 of 7 lifts (Rug Rat taken as OSM's Magic carpet); NAIP aerial: nothing off by more than 15 m |
| Sierra-at-Tahoe | 2026-12-22, tests pass; map on the preview, not yet live | checked against the resort's live Lifts, Trails & Grooming page (every trail with its difficulty icon) and its 2025 trail map with the West Bowl close-up (skimap.org 43193 and 36233, the newest): all 50 rated trails agree, 0 different; OSM's Chili magic carpet renamed Fuego Magic Carpet (the map's surface-lift key puts Slider and Fuego end to end at Easy Street), so 13 of 13 lifts; Escape (blue) not drawn, as OSM has no line of its own for it; Upper Castle moved about 14 m onto its cut on the NAIP photo; Pika left as mapped |
| Kaprun - Kitzsteinhorn/Maiskogel | 2026-12-22, tests pass; map on the preview, not yet live | ratings re-read from the resort's own 2026-27 winter panorama map (PDF made 2026-07-15; every piste sign's colour) and its Ski Map & Opening Times page, replacing the earlier Intermaps list: 28 numbered pistes and freeride routes X1 to X5; 3a made red to black, a piece of 11 blue to red and a piece of 34 green to blue; a 51 m magic carpet at 2904 m, not on the resort's lift list or map, dropped; 21 of 21 lifts (Gletschershuttle not in OSM; Lechnerberg lifts and piste 40 are outside the map); rebuilt offline from the local extract; aerial (basemap.at): nothing over 15 m. Abfahrt Gipfel (OSM, black, from Top of Salzburg) hidden: on neither the resort's map nor its live piste status page |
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
| Nassfeld | 2026-12-22, tests pass; HELD until the owner decides about Intermaps data | ratings checked against the resort's current map data (all match); five listed runs added or named (Zweikofel-Abfahrt, BOBO-Skiweg Lärchenboden, Kuhalm-Abfahrt, Übungsgelände Tröpolach, Trainingsstrecke) and three renamed as the resort names them; a piece of Zweikofel-Abfahrt kept black and one of Lärchenboden kept red (Intermaps alone rates them easier); Slalom 1, a Carnia bypass and a former red run hidden; lift list added, lifts named as the resort names them; aerial check done, nothing moved (aerial check 2026-12-27, nothing moved) |
| Valberg | 2026-12-22, tests pass; ready to go live | ratings checked against the resort's piste bulletin again (all match); Alouettes added as listed (green); the bulletin's spellings of ten runs and three lifts matched to the map's; aerial check done, nothing moved (aerial check 2026-12-27, nothing moved) |
| Kronplatz | 2026-12-22, tests pass; ready to go live | ratings checked against the resort's current map data; blue pieces of Ried and Pre da Peres 32 now red as the resort rates them (one black variant of each kept black); Sonne and Rara runs named by number; runs 51 to 59 recorded as separate areas; lift list added; no aerial source for Italy |
| Three Summits | 2026-12-22, tests pass; ready to go live | official list rewritten from the resort's new 2026 trail maps; Triple 60 Face black and Triple 60 blue (they were swapped), Silver Fir blue, Julie's green with Racer's Row named, Central to West Upper Crossover black; Sarrah's, Lower Sarrah's, Reggie's named; 13 names new on the 2026 maps not drawn yet (owner item); aerial check done, nothing moved |
| Mount Washington Alpine | 2026-12-22, tests pass; ready to go live | the Outback's 15 runs added from the trail map (four black, not double black as OpenStreetMap had them); Upper and Lower parts of Rick's Ride, Schum's Delight and Exhibition named; Sun Road and Lower West Bull named; Boom Front and Easy Acres not drawn yet; lines kept as on the live map (built from OpenStreetMap as of 2026-11-23; two short connectors differ slightly at one end) |
| Red Mountain | 2026-12-22, tests pass; ready to go live | ratings checked against the 2025/26 map (all match); T-Bar Slope drawn approximately; Huckleberry Flats, Pale Face and Roots Meadows not drawn yet (owner item); no aerial source for Canada |
| Planai-Hochwurzen | 2026-12-22, tests pass; HELD until the owner decides about Intermaps data | official list narrowed to Planai and Hochwurzen from the resort's current map data (38 runs, 22 lifts); Golden Line blue as listed, its red piece kept red; Skiroute 43 a ski route as listed; seven names put to the resort's spelling; 33 Waldfriedenhang not drawn yet (not in OpenStreetMap); aerial looked at, nothing moved |
| Le Grand-Bornand | 2026-12-22, tests pass; ready to go live | colours checked against the resort's piste bulletin (all match); lines kept as on the live map (built from OpenStreetMap as of 2026-12-13, without this week's Chinaillon remap); La Pitchoune, Les Languières, Stade de Prarian and Espace débutants Le Castor left untraced until the remap is checked; Chatillon and Cote lifts still missing (aerial check 2026-12-27, nothing moved) |
| Bad Kleinkirchheim | 2026-12-22, tests pass; ready to go live | ratings match the resort's current data; lift list added (23 of 23); two rating questions kept harder for the owner (Muldenabfahrt piece 2, Priedröfabfahrt 16/a); Priedröfabfahrt and Hirschsprungabfahrt lines off on the photo, too far to move by the rules; 15 m whole-map shift not set (aerial check 2026-12-27, nothing moved) |
| Les Contamines | 2026-12-22, tests pass; ready to go live | checked against the 2026-27 map and the live piste list; Hauteluce's Col now blue as both show (the Roselette Col stays red); Dahu listed; renamed runs matched; La Ruelle and Ludopark not drawn as runs; aerial looked at, nothing moved |
| Latemar | 2026-12-22, tests pass; ready to go live | checked against the resort's piste list (all match but one); the Pala di Santa way under the Plateau drag lift now black as listed; Variante Bosco kept black (listed red, not made easier); Nightpark and Raccordo Agnello Tresca not drawn yet (owner item); 8 short unnamed side copies left out by today's build; no aerial source for Italy |
| Obertauern | 2026-12-22, tests pass; ready to go live | ratings checked number by number against the resort's own 2026-27 piste map (all match); source changed from the interactive map to the resort's map; lift list added (26 of 26); Skischule Koch lift not on the resort's lists but drawn on its panorama (kept); aerial looked at, one short unnamed piece moved onto its cut |
| Saas-Fee | 2026-12-22, tests pass; ready to go live | checked against the resort's own piste list and map; Plattjen now a ski route as the resort shows; Felskinn kept red and shown (on the resort's current list as a piste; the 2023-24 map says ski route); Gletscherschuss now black as OpenStreetMap has it (no resort source); lifts all on the map or explained; aerial looked at, nothing moved |
| Falls Creek | 2026-12-22, tests pass; ready to go live | checked against the resort's own trail map (was skimap.org); Big Dipper black to blue and Ory's green to blue, each read twice; lift list added; six runs not on the resort's map still shown (owner item); no aerial source for Australia |
| Grand Targhee | 2026-12-22, tests pass; ready to go live | checked against the resort's own trail report and 2026-27 map (all match; was skimap.org); Screaming Cheetah kept black (report says blue, map black: owner item); three listed runs not drawn yet (owner item); aerial looked at, nothing moved (Rainbow Road and Middle Earth look off by up to 86 m, but the photo shows no clear cut to move them onto: left, 2026-12-22) |
| Hochoetz-Kühtai | 2026-12-22, tests pass; ready to go live | checked against the resorts' own piste lists (all named runs match; was the interactive map); seven pieces matched by piste number to the resort's ski routes are now ski routes, and two short pieces red: all harder; 12 Wetterkreuz not drawn yet and two belts missing (owner items); aerial looked at, nothing moved |
| La Thuile | 2026-12-22, tests pass; ready to go live | checked against the resort's own piste report (all match); San Bernardo's two blue pieces now red as listed, harder pieces kept; six listed pistes not matched to a line yet (owner item); the pass-road pieces are now San Bernardo, as the resort's piste map draws them; no aerial source for Italy |
| Les 7 Laux | 2026-12-22, tests pass; ready to go live | checked against the resort's piste status page and Lumiplan bulletin (all match, no rating changed); Freeski runs, Oursière and lifts added; Chanterelle's long green track shown red and six small runs not drawn (owner items); aerial (IGN) no shift (aerial check 2026-12-27, nothing moved) |
| Dachstein West | 2026-12-22, tests pass; ready to go live | source now the resort's own page and winter folder (was Intermaps); Rock'n Roll red to ski route; Wilde Hilde no longer listed (held at ski route, owner item); small parks and race runs not drawn; aerial (Austria) no shift (aerial check 2026-12-27, nothing moved) |
| Chamrousse | 2026-12-22, tests pass; ready to go live | first resort list, from the resort's own 2026-27 piste map; Bascule red to black; Éterlou's short blue piece held blue; Lac and Mur du Téléski not tied to a line (owner items); aerial (IGN) no shift (aerial check 2026-12-27, nothing moved) |
| Nakiska | 2026-12-22, tests pass; ready to go live | source now the resort's own 2026 trail map and reports (was skimap.org); Lower Homesteader green to blue; three listed runs with no line in OpenStreetMap (owner item); no aerial source for Canada |
| Nanshan | 2026-12-22, tests pass; ready to go live | source now the resort's own 2026-27 trail map on its site (was skimap.org); every rating matches, none changed; X-Chute kept double black; no aerial source for China |
| Pila | 2026-12-22, tests pass; ready to go live | source now the resort's own piste report and maps (was skimap.org); no rating changed; Plan de l'Eyvie and Grimod's top piece held red until a second read; Half Pipe hidden (not on the resort's lists or map); no aerial source for Italy |
| Boyne Mountain | 2026-12-22, tests pass; ready to go live | source now the resort's own trail map on its site (was skimap.org); every rating matches, none changed; Dave's Glade and Patty Lane have no line in OpenStreetMap (owner item); aerial (NAIP) no shift |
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
| Le Lioran | 2026-12-22, checked, rebuilt | bulletin and 2025 map read; 3 off-piste lines and the touring route Georges Bouvet hidden (aerial check 2026-12-27, nothing moved) |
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

Being checked now on `claude/hand-check-ne1` (PR #613), claimed 2026-12-20, one at a time in this order: Ischgl – Samnaun, Niseko United, Arapahoe Basin, Crested Butte, Sun Valley, Snowbasin, Solitude, Brighton, Crystal Mountain, Mt. Bachelor. Keystone (number 4) is left out: it was hand-checked on 2026-12-15 with Vail, Breckenridge and Park City (see `hand-check-method.md`) and has no row above yet. Next on the same branch, claimed 2026-12-20, in this order: Taos Ski Valley, Lake Louise, Revelstoke Mountain, Big White, Sun Peaks, Kicking Horse, Fernie Alpine, Northstar at Tahoe, Kirkwood Mountain, Sugar Bowl (Mont Tremblant, number 47, is in PR #615). Then, claimed 2026-12-20, in this order: Aspen Mountain, Aspen Highlands, Saalbach Hinterglemm, SkiWelt, La Plagne, Les Arcs, Alpe d'Huez, Val Gardena, Alta Badia, Sölden (Whiteface, Gore, Hunter and Windham, numbers 57 to 60, are in PR #618). Then, claimed 2026-12-20, in this order: Mt. Hood Meadows, Whitefish Mountain, Powder Mountain, Espace Diamant, GrandValira, Les Sybelles, Le Grand Massif, Serre-Chevalier, Arosa Lenzerheide, Le Grand Domaine (Bretton Woods, Cannon, Smugglers' Notch and Waterville Valley are in PR #615, Jay Peak in PR #614). Then on `claude/hand-check-aerial` (PR #617), claimed 2026-12-22, one at a time in this order: Estación de Esquí y Montaña de Sierra Nevada, Trysil, Aletsch Arena, Galibier-Thabor, Pra-Loup 1600, Silver Star Mountain, Super Besse, Castle Mountain, Madonna di Campiglio – Pinzolo, Panorama Mountain (numbers 96 to 105; 86 to 95 are on `claude/hand-check-ne1`). Next on the same branch, claimed 2026-12-22, in this order (numbers 136 to 145, following the table by size, runs + 3 x lifts, ties by id, after `claude/hand-check-ny`'s 126 to 135; Whistler Blackcomb, Banff Sunshine and Wolf Creek stay left out as above): Ponte di Legno - Passo Tonale (`ponte-di-legno-passo-tonale`), Adelboden - Lenk (`adelboden-lenk`), Ski Center Kopaonik (`center-kopaonik`), Montgenèvre (`montgenevre`), Rosa Khutor (`rosa-khutor`), Bear Valley (`bear-valley`), Hemsedal skisenter (`hemsedal-skisenter`), Praz de Lys Sommand (`praz-de-lys-sommand`), Schweitzer Mountain (`schweitzer-mountain`), Angel Fire (`angel-fire`). Next on the same branch, claimed 2026-12-22, in this order (numbers 208 to 217 by size, runs + 3 x lifts, ties by id, on `main`'s index of 2026-12-22, after `claude/hand-check-ne1`'s 193 to 207 ending with Silver Mountain; mountains with a hand-check row or a claim are skipped): Tamarack (`tamarack`), Whakapapa (`whakapapa`), Belvedere - Col Rodella - Passo Pordoi (`belvedere-col-rodella-passo-pordoi`), Cardrona Alpine (`cardrona-alpine`), Mt Norquay (`mt-norquay`), Engelberg Titlis (`engelberg-titlis`), Hakuba Happo One (`hakuba-happo-one`), Songhua Lake (`songhua-lake`), Hintertuxer Gletscher (`hintertuxer-gletscher`), Lost Trail (`lost-trail`). Next on the same branch, claimed 2026-12-22, in this order (ratings files only while OpenStreetMap downloads are paused): Buffaure - Ciampac (`buffaure-ciampac`), Chabanon (`chabanon`), Diedamskopf (`diedamskopf`), Ishiuchi Maruyama (`ishiuchi-maruyama`), Krvavec (`krvavec`), Pajarito Mountain (`pajarito-mountain`), Pebble Creek (`pebble-creek`), Pralognan-la-Vanoise (`pralognan-la-vanoise`) (all eight done 2026-12-22). Then, also claimed 2026-12-22, ratings files only, in this order: Muju Deogyusan Resort (`muju-deogyusan-muju-deogyusan`), Nordic Valley (Wolf Mountain) (`nordic-valley-wolf-mountain`), Shahdag Mountain Resort (`sahdag-xizk-kompleksi-shahdag-mountain`), Savognin (`savognin`), Brentonico (`brentonico`), Piani di Bobbio - Valtorta Skiarea (`piani-di-bobbio-valtorta-skiarea`), Ratschings-Jaufen (`ratschings-jaufen`), Aussois (`aussois`), Peek'n Peak (`peek-n-peak`), Schnalstal (`schnalstal`) (all ten done 2026-12-22). Then ten more, claimed 2026-12-22, ratings files only, in this order: Thaiwoo (太舞滑雪场) (`resort-hebei-10ae86`), Sinaia (`sinaia`), Skiareál Benecko (`skiareal-benecko`), Vercorin (`vercorin`), Willamette Pass (`willamette-pass`), Buck Hill (`buck-hill`), Changbaishan International (`changbaishan-international`), Dombay (`dombay`), Elk Mountain (`elk-mountain`), Hidden Valley, Pennsylvania (`hidden-valley-pennsylvania`) (all ten done 2026-12-22). Then ten more, claimed 2026-12-22, ratings files only, in this order: Lélex (`lelex`), Manning Park (`manning-park`), Pamporovo (`pamporovo`), Wintergreen (`wintergreen`), Gargellen (`gargellen`), Jackson Creek Summit (`jackson-creek-summit`), June Mountain (`june-mountain`), Madrisa (`madrisa`), Marble Mountain (`marble-mountain`), Mt. Baldy Family (`mt-baldy-family`) (all ten done 2026-12-22). Then ten more, claimed 2026-12-22, ratings files only, in this order: Mad River Mountain (`mad-river-mountain`), Ski Morin Heights (`morin-heights`), Mount Hutt (`mount-hutt`), Myrkdalen (`myrkdalen`), Pine Mountain Ski Hill (`pine-mountain-hill`), Sahoro (`sahoro`), Teton Pass (`teton-pass`), Trillevallen (`trillevallen`), Bittersweet (`bittersweet`), Camp Fortune (`camp-fortune`) (all ten done 2026-12-22; Teton Pass stays unchecked, no map newer than 2010).
Being checked now on `claude/hand-check-ne1` (PR #613, now PR #641), claimed 2026-12-20, one at a time in this order: Ischgl – Samnaun, Niseko United, Arapahoe Basin, Crested Butte, Sun Valley, Snowbasin, Solitude, Brighton, Crystal Mountain, Mt. Bachelor. Keystone (number 4) is left out: it was hand-checked on 2026-12-15 with Vail, Breckenridge and Park City (see `hand-check-method.md`) and has no row above yet. Next on the same branch, claimed 2026-12-20, in this order: Taos Ski Valley, Lake Louise, Revelstoke Mountain, Big White, Sun Peaks, Kicking Horse, Fernie Alpine, Northstar at Tahoe, Kirkwood Mountain, Sugar Bowl (Mont Tremblant, number 47, is in PR #615). Then, claimed 2026-12-20, in this order: Aspen Mountain, Aspen Highlands, Saalbach Hinterglemm, SkiWelt, La Plagne, Les Arcs, Alpe d'Huez, Val Gardena, Alta Badia, Sölden (Whiteface, Gore, Hunter and Windham, numbers 57 to 60, are in PR #618). Then, claimed 2026-12-20, in this order: Mt. Hood Meadows, Whitefish Mountain, Powder Mountain, Espace Diamant, GrandValira, Les Sybelles, Le Grand Massif, Serre-Chevalier, Arosa Lenzerheide, Le Grand Domaine (Bretton Woods, Cannon, Smugglers' Notch and Waterville Valley are in PR #615, Jay Peak in PR #614). Then, claimed 2026-12-21, in this order: Serfaus Fiss Ladis, Zillertal Arena, Perisher, Baqueira-Beret, La Clusaz, Mayrhofen Hippach, Snow Space Salzburg, Forêt Blanche (Vars/Risoul), Les Deux Alpes, Lindvallen (numbers 86 to 95). Then, claimed 2026-12-22, in this order: Val Cenis, Cerro Catedral, Mount Buller, Bukowina, Mount Hotham, Branäs, Roccaraso - Rivisondoli, Bromont Montagne d'Expérience, Great Divide, Bogus Basin Mountain Recreation Area (numbers 106 to 115; 96 to 105 are on `claude/hand-check-aerial`). Bromont (113) is left out of that list: it had its full check on 2026-12-20. Then, claimed 2026-12-22, in this order (numbers 146 to 155 by size, runs + 3 x lifts, ties by id, after `claude/hand-check-aerial`'s 136 to 145): Peyragudes (`peyragudes`), Zieleniec (`zieleniec`), Thredbo (`thredbo`), Zao Onsen (`zao-onsen`), Orcières Merlette (`orcieres-merlette`), Folgarida-Marilleva (`folgarida-marilleva`), Jasna Low Tatras (`jasna-low-tatras`), Stevens Pass (`stevens-pass`), Idre Fjäll (`idre-fjall`), Alyeska (`alyeska`). Then, claimed 2026-12-22, in this order (the next ten by size after `claude/hand-check-ny`'s 156 to 165; Holiday Valley is left out, it had its full check already): Lutsen Mountains (`lutsen-mountains`), Whitewater (`whitewater`), Font-Romeu Pyrénées 2000 (`font-romeu-pyrenees-2000-font-romeu`), Obergurgl-Hochgurgl (`obergurgl-hochgurgl`), Rukatunturi (`rukatunturi-ruka`), Le Lioran (`le-lioran`), Marmot Basin (`marmot-basin`), Kläppen (`klappen`), Les Orres (`les-orres`), Loveland Basin (`loveland-basin`). Then, claimed 2026-12-22, in this order (numbers 183 to 192 by size, runs + 3 x lifts, ties by id, on `main`'s index of 2026-12-22, after `claude/hand-check-ne2`'s 166 to 175 ending with Tandådalen; Mount Sunapee and others with a hand-check row are skipped): Le Sauze (`le-sauze-1400-le-super-sauze-1700`), Les Angles (`les-angles-els-angles`), Snowshoe (`snowshoe`), Auron (`auron`), Sundance (`sundance`), Beidahu (`beidahu`), Dodge Ridge (`dodge-ridge`), La Parva (`la-parva`), Ski Santa Fe (`santa-fe-santa-fe-q38555`), Großarltal-Dorfgastein (`groarltal-dorfgastein`). Then, claimed 2026-12-22, in this order (numbers 193 to 207 by size, runs + 3 x lifts, ties by id, on `main`'s index of 2026-12-22; Attitash, Hunter, Bolton Valley, Mont-Sainte-Anne and Waterville Valley are skipped, they have a hand-check row or a claim): Mount Rose Ski Tahoe (`mount-rose-tahoe`), San Martino di Castrozza - Passo Rolle (`san-martino-di-castrozza-passo-rolle`), Brian Head (`brian-head`), Ski Juwel Alpbachtal-Wildschönau (`juwel-alpbachtal-wildschonau`), Afton Alps (`afton-alps`), Bridger Bowl (`bridger-bowl`), Brundage Mountain (`brundage`), Mt. Hood Skibowl (`mt-hood-skibowl`), Wildkogel (`wildkogel`), Silver Mountain (`silver-mountain`). Then, claimed 2026-12-22, in this order (numbers 240 to 254 by size, runs + 3 x lifts, ties by id, on `main`'s index of 2026-12-22, after `claude/hand-check-ne2`'s 228 to 237 ending with Kaprun; Brighton, Mont Sutton, Belleayre, Le Massif and Windham are skipped, they have a hand-check row): Cypress Mountain (`cypress-mountain`), Riserva Bianca (`riserva-bianca`), Hirmentaz - Les Habères (`hirmentaz-les-haberes`), Homewood (`homewood`), Arêches Beaufort (`areches-beaufort`), Hundfjället (`hundfjallet`), Hemu (Jikepulin) (`resort-xinjiang-uyghur-6230ab`), Ylläs Ski Resort, Äkäslompolo (`yllas-akaslompolo`), Bormio Ski (`bormio`), Tänndalen (`tanndalen`). Then, claimed 2026-12-22, in this order (numbers 324 and 359 to 369 by size, runs + 3 x lifts, ties by id, on `main`'s index of 2026-12-22, after `claude/hand-check-ny`'s 283 to 293; checked free against every branch's claims, rows and official files; Wolf Creek stays left out; numbers 325 to 358 and 366 have a row or a claim elsewhere): Sunrise Park (`sunrise-park`), Buttermilk (`buttermilk`), Perfect North Slopes (`perfect-north-slopes`), Brigels-Waltensburg-Andiast (`brigels-waltensburg-andiast-brigels-walt`), Port del Comte (`estacio-d-esqui-port-del-comte`), Grouse Mountain (`grouse-mountain`), Heuberg Arena / Walmendingerhorn (`heuberg-arena-walmendingerhorn`), Whitecap Mountain (`whitecap-mountain`), Borovets (`borovets`), Lookout Pass (`lookout-pass`). Then, claimed 2026-12-22 (list given by the controller, ratings files only while OpenStreetMap downloads are paused), in this order: Fulong (`resort-hebei-958659`), Bolshoy Vudyavr (`resort-murmansk`), Tahko (`tahko`), Bonneval-sur-Arc (`bonneval-sur-arc`), Cerro Castor (`cerro-castor`), Hemavan (`hemavan`), Järvsöbacken (`jarvsobacken`), Kals-Matrei (`kals-matrei`), Kissing Bridge (`kissing-bridge`), Melchsee-Frutt (`melchsee-frutt`).

Held out of #642 (2026-12-22): Nassfeld (its check waits for the resort's own ratings) and Planai & Hochwurzen (taken over by another session, from the resort's own 2026/27 map); both stay as the live maps are.

Being checked now on `claude/hand-check-ny` (PR #642), claimed 2026-12-22, one at a time in this order (numbers 126 to 135, following the table by size, runs + 3 x lifts, ties by id, after `claude/hand-check-ne2`'s 116 to 125): Nassfeld (`nassfeld-mokrine`), Three Summits (`three-summits`), Valberg (`valberg`), Kronplatz (`kronplatz-plan-de-corones-kronplatz-plan`), Planai & Hochwurzen (`planai-hochwurzen`), Mount Washington Alpine (`mount-washington-alpine`), Red Mountain (`red-mountain`), Bad Kleinkirchheim (`bad-kleinkirchheim`), Le Grand-Bornand (`le-grand-bornand`), Les Contamines (`les-contamines`). Then, claimed 2026-12-22, in this order (numbers 156 to 165 by size, runs + 3 x lifts, ties by id, after `claude/hand-check-ne1`'s 146 to 155; Whistler Blackcomb, Banff Sunshine and Wolf Creek stay left out): Latemar Dolomites (`latemar-dolomites`), Obertauern (`obertauern`), Saas-Fee (`saas-fee`), Falls Creek (`falls-creek`), Grand Targhee (`grand-targhee`), Hochoetz-Kühtai (`hochoetz-kuhtai`), La Thuile (`la-thuile`), Les 7 Laux (`les-7-laux`), Skiregion Dachstein West (`skiregion-dachstein-west`), Chamrousse (`chamrousse-isere-13e89a`). Then, claimed 2026-12-22, in this order (numbers 218 to 227 by size, runs + 3 x lifts, ties by id, on `main`'s index of 2026-12-22, after `claude/hand-check-aerial`'s 208 to 217 ending with Lost Trail; mountains with a hand-check row or a claim are skipped): Nakiska (`nakiska`), Nanshan (`nanshan`), Pila (`pila`), Boyne Mountain (`boyne-mountain`), Saint-Luc - Chandolin (`saint-luc-chandolin`), Timberline Lodge (`timberline-lodge`), White Pass (`white-pass`), Eldora (`eldora`), Katschberg-Aineck (`katschberg-aineck`), Ski Area San Pellegrino - Falcade (`san-pellegrino-falcade`). Then numbers 238 to 247, claimed 2026-12-22 (by size on `main`'s index of 2026-12-22, after `claude/hand-check-ne2`'s 228 to 237 ending with Kaprun; mountains with a hand-check row or a claim on `main` or any hand-check branch are skipped): Zoncolan, Çoncolan (`zoncolan-concolan`), Arabba (`arabba`), Bydalsfjällen (`bydalsfjallen`), Mürren/Schilthorn (`murren-schilthorn`), Park snow Donovaly (`park-snow-donovaly`), Turracher Höhe (`turracher-hohe`), Feldberg (`feldberg`), Kayseri-Erciyes (`kayseri-erciyes`), Pizol (`pizol`), Cascade Mountain (`cascade-mountain`). Until an OpenStreetMap extract source is settled these get official-list drafts only, committed as "maps not rebuilt yet". Then the next ten unclaimed, claimed 2026-12-22 (ten mountains between numbers 270 and 282 by size on `main`'s index of 2026-12-22; the other three there, Cranmore, Blue Mountain (PA) and Pico, already have a hand-check row), official-list drafts only for now: Granite Peak (`granite-peak`), Mission Ridge (`mission-ridge`), Tarvisio (`tarvisio-tarvis`), Anzère (`anzere`), La Bresse - Hohneck (`la-bresse-hohneck`), Superbagnères (`superbagneres`), China Peak (`china-peak-mountain`), Montana Snowbowl (`montana-snowbowl`), Red Lodge Mountain (`red-lodge-mountain`), Welch Village (`welch-village`). Then ten more, claimed 2026-12-22 (numbers 283 to 293 by size on `main`'s index of 2026-12-22; Crystal Mountain, number 284, is claimed elsewhere), official-list drafts only for now: Ski Cooper (`cooper`), Hinterstoder (`hinterstoder`), Kimberley Alpine (`kimberley-alpine`), Kvitfjell (`kvitfjell`), Sandia Peak (`sandia-peak`), L'Alpe du Grand Serre (`l-alpe-du-grand-serre`), La Norma (`la-norma`), Schlick 2000 (`schlick-2000`), Klínovec (`skiareal-klinovec`), Apex Mountain (`apex-mountain`). Then ten more, claimed 2026-12-22 (numbers 307 to 318 by size on `main`'s index of 2026-12-22 14:00 UTC, after `claude/hand-check-ne2`'s 295 to 306; Kicking Horse, 309, and Titus Mountain, 314, already have hand-check rows), official-list drafts only for now: Big Powderhorn Mountain (`big-powderhorn-mountain`), Garmisch-Classic (`garmisch-classic`), Klövsjö / Storhogna (`klovsjo-storhogna`), Mountain High (`mountain-high`), Oppdal Skisenter (`oppdal-skisenter`), St Johann in Tirol (`st-johann-in-tirol`), Carezza (`carezza`), Chapelco (`chapelco`), Las Leñas (`las-lenas`), Ski Apache (`apache`). Then ten more, claimed 2026-12-22 (numbers 338 to 347 by size on `main`'s index of 2026-12-22 14:20 UTC, after `claude/hand-check-ne2`'s 319 to 337), official-list drafts only for now: Fellhorn/Kanzelwand (`fellhorn-kanzelwand`), Janské Lázně (`janske-lazne-cerna-hora`), Les Karellis (`les-karellis`), Métabief (`metabief-mont-d-or`), Schönried - Saanenmöser - Zweisimmen - St. Stephan (`schonried-saanenmoser-zweisimmen-st-step`), Scuol (`scuol-motta-naluns`), Vemdalsskalet (`vemdalsskalet`), Wisp (`wisp`), Zauchensee-Flachauwinkl (`zauchensee-flachauwinkl`), Artesina (`artesina`). Then eight more, claimed 2026-12-22 (the controller's list), official-list drafts only for now: Mount Ashland (`mount-ashland`), Pats Peak (`pats-peak`), Catamount (`catamount`), Ramundberget (`ramundberget`), Sansicario (`sansicario`), Tenney Mountain (`tenney-mountain`), Björnrike (`bjornrike`), Ski Mont Blanc (`mont-blanc`). Ragged and Gunstock were on the same list but already have hand-check rows of 2026-12-20. In their place, claimed 2026-12-22: Schuss Mountain (`schuss-mountain`), Stoneham (`touristique-stoneham`). Then ten more, claimed 2026-12-22 (the controller's list), official-list drafts only for now: Deer Mountain Village (`deer-mountain-village`), Mt. Holly Ski & Snowboard (`mt-holly-snowboard`), Mt Seymour (`mt-seymour`), Ordino-Arcalis (`ordino-arcalis`), Sonnenkopf (`sonnenkopf`), Alpental (`alpental`), Bear Mountain (`bear-mountain`), Canaan Valley (`canaan-valley-west-virginia-231b2f`), Furano ski resort (`furano`), Hoodoo (`hoodoo`). Then ten more, claimed 2026-12-22 (the controller's list), official-list drafts only for now: Sulden (`sulden`), Trollhaugen (`trollhaugen`), Aillon-Margériaz (`aillon-margeriaz`), Ski Brule (`brule`), Centre de Ski Le Relais (`centre-de-le-relais`), Cherry Peak (`cherry-peak`), Elsigenalp (`elsigenalp`), Glencoe Mountain (`glencoe-mountain`), Hovden Alpinsenter (`hovden-alpinsenter`), Lachtal (`lachtal`).

Being checked now on `claude/hand-check-ne2`, claimed 2026-12-22, one at a time in this order (numbers 116 to 125; 121 to 125 follow the table by size, runs + 3 x lifts, ties by id): Purgatory, Stöten i Sälen, Ski Civetta, Folgaria, La Rosière, Pal-Arinsal (`pal-arinsal`), Aramón Cerler (`aramon-cerler`), Damüls-Mellau (`damuls-mellau`), Mount Bohemia (`mount-bohemia`), Hochzillertal-Hochfügen (`hochzillertal-hochfugen`). Then, claimed 2026-12-22, in this order (numbers 166 to 175 by size, runs + 3 x lifts, ties by id, on `main`'s index of 2026-12-22, after `claude/hand-check-ny`'s 156 to 165 ending with Chamrousse; mountains already claimed on `claude/hand-check-ne1` or with a hand-check row are skipped): Gerlitzen Alpe (`gerlitzen-alpe`), Obersaxen (`obersaxen`), Courmayeur (`courmayeur`), Sestriere (`sestriere`), Skiarena Andermatt-Sedrun (`skiarena-andermatt-sedrun`), 49° North Mountain (`49-north-mountain`), Isola 2000 (`isola-2000`), La Molina (`la-molina`), Monarch Mountain (`monarch-mountain`), Tandådalen (`tandadalen`).

Being checked now on `claude/hand-check-ne2` (PR #643), claimed 2026-12-22, one at a time in this order (numbers 228 to 237 by size, runs + 3 x lifts, ties by id, on `main`'s index of 2026-12-22, after `claude/hand-check-ny`'s 218 to 227 ending with San Pellegrino - Falcade; mountains with a hand-check row or a claim on `main`, `claude/hand-check-aerial`, `claude/hand-check-ne1` or `claude/hand-check-ny` are skipped): Blue Mountain (`blue-mountain-ontario`), Nozawa Onsen (`nozawa-onsen`), Romme Alpin (`romme-alpin`), Sommet Saint-Sauveur (`sommet-saint-sauveur`), Levin hiihtokeskus, Levi (`levin-hiihtokeskus-levi`), Mt. Spokane (`mt-spokane`), Red River (`red-river`), Seven Springs Mountain (`seven-springs-mountain`; skipped: already hand-checked on `claude/hand-check-ny` the same day, commit f10b6b47; replaced by Arizona Snowbowl (`arizona-snowbowl`), the next one with no row or claim on any hand-check branch, number 294 on `main`'s index at 13:50 UTC), Sierra-at-Tahoe (`sierra-at-tahoe`), Kaprun - Kitzsteinhorn/Maiskogel (`kaprun-kitzsteinhorn-maiskogel`).

Being checked now on `claude/hand-check-ne2` (PR #643), claimed 2026-12-22, one at a time in this order (numbers 295 to 306 by size, runs + 3 x lifts, ties by id, on `main`'s index of 2026-12-22 14:00 UTC; 300 and 304 skipped, as they have a hand-check row or a claim on another hand-check branch; mountains with no local OpenStreetMap extract get their rating list only, maps not rebuilt yet): Bansko (`bansko`), Bardonecchia (`bardonecchia`), The Highlands (`boyne-highlands`), Gérardmer (`gerardmer`), Hafjell (`hafjell`), Nub's Nob (`nub-s-nob`), Paganella (`paganella-sciistica-andalo-fai-della-pag`), Snow Summit (`snow-summit`), Roc d'Enfer (`roc-d-enfer`), Aprica (`aprica`). Then ten more, claimed 2026-12-22 (numbers 319 to 337 by size on `main`'s index of 2026-12-22 14:15 UTC, after `claude/hand-check-ny`'s 307 to 318; those with a hand-check row or a claim on any branch skipped), ratings jsons only until an extract is on disk: Corvatsch-Furtschellas (`corvatsch-furtschellas`), Mount St. Louis Moonstone (`mount-st-louis-moonstone`), Thollon-les-Mémises (`thollon-les-memises`), Cerro Bayo (`cerro-bayo`), Espace Cambre d'Aze (`espace-cambre-d-aze`), Guzet-Neige (`guzet-neige`), Idre Himmelfjäll (`idre-himmelfjall`), Queyras - Molines/Saint-Véran (`queyras-molines-saint-veran`), Reiteralm (`reiteralm`), Boí Taüll (`boi-taull`). Then ten more, claimed 2026-12-22 (numbers 349 to 358 by size on `main`'s index of 2026-12-22 14:30 UTC, after `claude/hand-check-ny`'s 338 to 347; those with a hand-check row or a claim on any branch skipped), ratings jsons only until an extract is on disk: Ski Center Lavarone (`center-lavarone`), Grindelwald First (`grindelwald-first`), Jakobshorn (`jakobshorn`), Mt. Baker (`mt-baker`), Nevis Range (`nevis-range`), Puy-Saint-Vincent (`puy-saint-vincent`), Snow Valley Mountain (`snow-valley-mountain`), Alpine Valley (`alpine-valley-wisconsin`), Beaver Mountain (`beaver-mountain`), Bergbahnen Disentis (`bergbahnen-disentis`). Then ten more, claimed 2026-12-22 (the controller's list; none has a hand-check row or a claim on any branch), in this order, ratings jsons only while OpenStreetMap downloads are paused: Montagnes de Lans (`montagnes-de-lans`), Giants Ridge (`giants-ridge`), Rauland skisenter (`rauland-skisenter-2`), Sörenberg (`sorenberg`), Wilmot Mountain (`wilmot-mountain`), Coronet Peak (`coronet-peak`), Kelly Canyon (`kelly-canyon`), Kungsberget (`kungsberget`), Snow King Mountain (`snow-king-mountain`), Sudelfeld - Bayrischzell (`sudelfeld-bayrischzell`). Next on the same branch, claimed 2026-12-22, in this order (rating lists only, maps not rebuilt yet): Kaunertaler Gletscher (`kaunertaler-gletscher`), Le Collet d'Allevard (`le-collet-d-allevard`), Piancavallo (`piancavallo`), Sipapu (`sipapu-and-summer`), Valfréjus (`valfrejus`), Yongpyong (`yongpyong`), Corralco (`corralco`), Kasberg Grünau - Almtal (`kasberg-grunau-almtal`), Madarao Kogen (`madarao-kogen-mountain`), Mt. Brighton (`mt-brighton`). Then ten more, claimed 2026-12-22 (the controller's list; none has a hand-check row or a claim on any branch), in this order (rating lists only, maps not rebuilt yet): Yunding Secret Garden (`yunding-secret-garden`), Meiringen-Hasliberg (`meiringen-hasliberg`), Shawnee Mountain (`shawnee-mountain`), Winterplace (`winterplace`), Balderschwang (`balderschwang-hochschelpen-riedberger-ho`), Gréolières les Neiges (`greolieres-les-neiges`), Hauser Kaibling (`hauser-kaibling`), Hochkar (`hochkar`), Kiroro (`kiroro`), Lofsdalen (`lofsdalen`).

Done on `claude/hand-check-aerial`, 2026-12-22 (maps not rebuilt yet): the ratings that came from Intermaps were replaced
by the resort's own map or list (ratings files only, maps not rebuilt yet) for `skilift-oberiberg`, `cari`, `golm`,
`malbun`, `kristberg-silbertal`, `galsterberg`, `san-bernadino-pian-cales`, `grachen`, `engelberg-titlis`,
`murren-schilthorn`, `damuls-mellau`, `bergbahnen-disentis` and `arosa-lenzerheide`.

Being checked now on `claude/hand-check-aerial`, claimed 2026-12-23: checked mountains whose ratings rest only on a
skimap copy, ids m to z (`claude/hand-check-ne2` takes a to l), compared with the resort's own current page, list or map.
Ratings files only, maps not rebuilt yet; harder changes go to the live map as small copies. Closed to us, so the rating
stays as on live ("no permitted source"): `whistler-blackcomb`, `stevens-pass`, `niseko-united`. In this order:
`whistler-blackcomb`, `telluride`, `sun-valley-bald-mountain`, `taos-valley`, `mount-buller`, `perisher`, `thredbo`, `niseko-united`, `red-mountain`, `whitefish-mountain`, `windham-mountain`, `wachusett`, `stevens-pass`, `mt-hood-meadows`, `purgatory`, `sun-peaks`, `roccaraso-rivisondoli`, `stoten-i-salen`, `peyragudes`, `zieleniec`, `zao-onsen`, `orcieres-merlette`, `whitewater`, `marmot-basin`, `mount-sunapee`, `sundance`, `santa-fe-santa-fe-q38555`, `mount-rose-tahoe`, `mt-hood-skibowl`, `waterville-valley`, `silver-mountain`, `songhua-lake`, `mont-sutton`, `riserva-bianca`, `yllas-akaslompolo`, `zoncolan-concolan`, `tarvisio-tarvis`, `pico-mountain`, `mad-river-glen`, `mountain-high`, `ragged`, `magic-mountain`, `nevis-range`, `sansicario`, `powderhorn`, `wildcat-mountain`, `wilmot-mountain`, `resort-hebei-958659`, `resort-murmansk`, `mt-brighton`, `the-remarkables`, `pamporovo`, `mohawk-mountain`, `roundtop-mountain`, `showdown`, `whitetail`, `mount-timothy`, `skiarea-san-domenico`, `spirit-mountain`, `wild-mountain`, `saint-leger-les-melezes`, `spitzingsee-tegernsee`, `mont-ripley`, `monte-pora`, `pomerelle-mountain`, `wildhaus`, `marunuma-kogen`, `pelvoux-vallouise`, `snow-valley`, `solnechnaya-dolina-sunny-valley`, `resort-bogovinje-municipality`, `togakushi`, `misery-mountain-hill`, `mt-baldy`, `sobolinaya`, `yuzawa-nakazato`, `shames-mountain`, `snow-trails`, `straja`, `soda-springs`, `pass-powderkeg`, `pine-creek`, `rabbit-hill-snow`, `rifflsee`, `sapporo-bankei`, `sky-tavern`, `white-pine`, `mont-serein`, `prince-hotels-and-resorts-karuizawa`, `queyras-ceillac`, `riksgransen`, `numajiri`, `ski-sundown`, `tahoe-donner-downhill`, `vallee-bleue`, `zuoz`, `mystery-mountain-winter-park`, `nesfjellet-alpinsenter`, `poiana-brasov`, `resort-liaoning-ab0f23`, `shijinglong`, `telgart`, `torgnon`, `ulricehamn-skicenter`, `meiho`, `myoko-suginohara`, `pejo-3000`, `tschiertschen`, `monte-bondone`, `mount-cain-alpine-park`, `queyras-arvieux`, `saariselka-laskuttelukeskus-sport-saaris`, `valfjallet-skicenter`, `poley-mountain`, `sugadaira-taro`, `sugadairakogen-pine-beak`, `martinske-hole-zilina-065bb4`, `riihivuori`, `schwemmalm`, `sunridge`, `valcianska-dolina`, `schetteregg`, `sir-sam-s`, `verena-2000`, `muikamachi-hakkaisan`, `niederalpl`, `otis-ridge`, `slavske-zahar-berkut`, `snow-park-oze-tokura`, `snow-snake`, `takasu-snow-park`, `winsport-canada-olympic-park`, `medicine-lodge`, `skizentrum-pfronten`, `madawaska-mountain`, `pippu-slopes-pippu-sukijo`, `spiazzi-di-gromo`, `malyovitsa`, `narvikfjellet`, `orava-snow`, `phoenix-mountain`, `skypark-kurumayama-kogen-skypark`, `sogn-skisenter`, `sotwiny-arena`, `washigatake`, `minakami-kogen`, `varingskollen`, `norn-minakami`, `miyagi-zao-shichikashuku`, `miyagi-zao-sumikawasu-snow-park`, `ojiro`, `oslo-skisenter`, `serre-eyraud`, `sunne`, `sjusjen-skisenter`, `nasfjallet`, `rotarun`, `minami-furano`, `mount-racey`, `shiga-kogen-terakoya`.

Result of the first sixteen (2026-12-23): run by run against the resort's own page. Harder: Telluride (Stumper, The Fans),
Mount Buller (Summit Slide), Whitefish (Wing and a Prayer, The Depot), Purgatory (666, Ambassadors' Glade, Upper Catharsis,
Salvation). All agree or ours is harder: Sun Valley, Taos, Perisher, Wachusett, Red Mountain. No permitted source: Whistler
Blackcomb, Stevens Pass, Niseko United, Thredbo (try again in its season), Windham, Mt. Hood Meadows. `sunrise-park` already
used the resort's own map.

Result of the next batch (2026-12-23), down to Wild Mountain in the order of that list. Harder: Mont Sutton (Bo-Réal, Alpine,
Sous-bois V, Miracle: the upper pieces), Pico (Gold Rush), Stöten (Varulven, Björnspåret, Dvärgen), Riserva Bianca (upper Gegia, Pancani
agonistica, Vallone dei Pastori), San Domenico (runs 1 and 2), Roccaraso (run 42, middle of 64), Silver Mountain (lower Noah's).
All agree or ours is harder: Ragged, Powderhorn, Mohawk, Spirit, Wild Mountain, Magic, Mt. Rose, Skibowl, Santa Fe, Mad River
Glen, Marmot Basin, The Remarkables, Whitewater, Zao Onsen. No permitted source: Peyragudes, Zieleniec, Sundance, Waterville
Valley, Showdown, Mountain High, Sansicario, Mount Timothy, Mount Sunapee, Wildcat, Wilmot, Mt. Brighton, Roundtop, Whitetail,
Zoncolan, Tarvisio, Nevis Range, Ylläs, Orcières-Merlette. Sun Peaks, Perisher, Pamporovo and Murmansk already used the
resort's own map or list.

Result of the third batch (2026-12-23), 32 mountains. Harder: Solnechnaya Dolina (Учебная, three pieces, green to blue; only
the sign changes) and Soda Springs (Lodge Return, green to blue: the resort's list says More Difficult, its map picture draws
it green, so the harder is taken). The resort's own page is now the source, all agree: Spitzingsee, Mont Ripley, Pomerelle,
Wildhaus, Marunuma, Yuzawa Nakazato, Togakushi, Mt Baldy, Saint-Léger, Pelvoux, Misery Mountain, Shames, Pass Powderkeg,
Rabbit Hill, Rifflsee, Vallée Bleue, Snow Trails, Riksgränsen, Ceillac, Tahoe Donner. Easier in the file only: five runs at
Solnechnaya Dolina, イエローB at Marunuma, La Débarque at Vallée Bleue (wrong, put back to double black on 2026-12-26). No permitted source: Monte Pora, Snow Valley, Pine Creek,
White Pine, Karuizawa Prince, Numajiri, Sky Tavern, Sobolinaya, Popova Shapka; Niseko's www.niseko-united.com is only a parked address.
(White Pine and Sky Tavern are open after all: see the end of `own-site-opened.md`.)

Result of the fourth batch (2026-12-23), 21 mountains. Harder: Monte Bondone (3-Tre Vaneze, 184435037, blue to red: run Q in
the resort's table of October 2026). The resort's own page is now the source, all agree or live is harder: Saariselkä,
Valfjället, Mont Serein, Mount Cain, Ski Sundown, Meiho, Pejo 3000, Straja, Arvieux, Poiana Brașov, Nesfjellet, Zuoz. No
permitted source: Sapporo Bankei, Torgnon, Tschiertschen, Mystery Mountain, Poley Mountain, Telgárt, Ulricehamn, Myoko
Suginohara.

Result of the fifth batch (2026-12-23), 15 mountains. Harder: Sugadaira Taro (1476135884, the Schwarz course, red to
black), Schwemmalm (five unnamed lines blue to red: 33684004, 33684005, 33684007, 33684015, 51529759), Schetteregg
(562063899 blue to red), Niederalpl (Waldrandlift 90674468 blue to red), Riihivuori (2-Rinne green to blue), Verena 2000
(Civello and Crinal dei Caprioli blue to red, from the resort's words only: the weakest reading of the six). The
resort's own page is now the source, all agree: Valčianska dolina, Martinské hole, Sugadaira Pine Beak. No permitted
source: Sir Sam's, Muikamachi Hakkaisan, Slavske Zakhar Berkut, Shijinglong, Songhua Lake, Sunridge (its trail guide
picture lies in a folder robots.txt bars).

Result of the sixth batch (2026-12-23), 33 mountains, the rest of the m to z list. Harder: Washigatake (unnamed
452722835, half of the advanced North Burn course, green to black), Malyovitsa (Stenata and Rajdavitsa 1, red to black:
list and map differ), Norn Minakami (B and E courses, red to black: list and map differ, E is the weakest reading),
Orava Snow (Lehotská 3b blue to red: list and map differ), Sjusjøen (unnamed 395387016, mostly Fjelldokka, blue to red),
Rotarun (unnamed 1213963134 beside the lift, blue to black), WinSport (unnamed 222949671, foot of East Main, green to
blue). The resort's own page is now the source, all agree: Takasu, Snow Snake, Otis Ridge, Skypark Kurumayama, Pippu,
Minakami Kogen. No permitted source: the other 20, each named so in its file. To settle at WinSport: the top quarter of
East Main (38 % steep) lies near a short unnamed black line on the map; the name is blue there, so live stays.

Four steep named lines found by comparing slopes (2026-12-23): Ojiro 谷山第1コース 452154521 green to red (its other piece is
red, nothing settles it); Pippu's Family Course stays green (the resort's own list); Togakushi's 中社中央バーン (no level given by
the resort) and Sky Tavern's High Five (no permitted source) stay as live.

## One run name, two levels: pieces to settle

Found 2026-12-23 by comparing every live map with itself: OpenStreetMap draws these pieces easier than another piece of
the same name, and neither our ratings files nor our notes say which is right. Longest and largest gap first. A piece is
settled by the resort's own list or map; where nothing settles it, it takes the harder level and is listed under
`unconfirmed`, so the app shows it as a guess. By name alone a piece is raised only when it is at least 15 % steep
on average, falls 25 % or more somewhere over 50 m, or the jump is one level; otherwise live stays and it waits here. Settled already and not listed: Snow Summit's Log Chute (blue above, black
below, as the resort has it) and P2 at Anilio (explained in its ratings file).

| # | Mountain | Run | OpenStreetMap way | Length | Shown as | Other piece | Why open | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Whistler Blackcomb (`whistler-blackcomb`) | Glacier Road | 1309517056 | 2354 m | blue | black | run not on our list | harder level, shown as a guess; copy c0a96c9acae3 on the test site |
| 2 | Bergbahnen Werfenweng (`bergbahnen-werfenweng`) | IKARUS Talabfahrt | 202992052 | 1797 m | red | black | run not on our list | no change: the resort's piste map (PDF of 2026-01-29) draws 1 Talabfahrt red with a short black Steilhang (1A) in it, as ours |
| 2 | Bergbahnen Werfenweng (`bergbahnen-werfenweng`) | IKARUS Talabfahrt | 1356138356 | 269 m | red | black | run not on our list | no change: the resort's piste map (PDF of 2026-01-29) draws 1 Talabfahrt red with a short black Steilhang (1A) in it, as ours |
| 3 | La Parva (`la-parva`) | Manantiales | 696792154 | 1271 m | green | black | run not on our list | live rating kept: gentle, and only the name spoke for harder; waits for a resort source |
| 4 | Okutadami Maruyama (`okutadami-maruyama`) | Course D | 627205976 | 1088 m | green | black | no ratings file; its website waits for the owner | harder level, shown as a guess; copy 51f66c45a7de on the test site |
| 5 | Patscherkofel Ski (`patscherkofel`) | Olympiaabfahrt | 300095059 | 945 m | red | black | no ratings file; its website waits for the owner | harder level, shown as a guess; copy 9ac35ea67582 on the test site |
| 6 | Skigebiet Steinplatte Winklmoosalm (`steinplatte-winklmoosalm`) | Nordhang-Abfahrt | 1354283537 | 721 m | black | ski route | run not on our list | no change: both resort sources have the top a ski route and the rest black, as ours (in its ratings file) |
| 7 | Tanvaldský Špičák (`tanvaldsky-spicak`) | Slalomák | 1350742831 | 611 m | blue | black | no ratings file; its website waits for the owner | harder level, shown as a guess; copy ae09794f065a on the test site |
| 8 | Elatohori (`elatohori`) | Κλειώ | 136179570 | 585 m | red | black | no ratings file | harder level, shown as a guess; copy db748e0a8b11 on the test site |
| 9 | Beidahu Ski Resort (`beidahu`) | H5 | 1245451195 | 424 m | blue | black | run not on our list | black: the resort's run table says intermediate to advanced; D4 (2 km) too; copy 24e7c3290db0 on the test site |
| 10 | Pelion Agriolefkes Ski Centre (`pelion-agriolefkes-centre`) | Πανόραμα | 170305644 | 399 m | red | black | no ratings file; its website waits for the owner | harder level, shown as a guess; copy b5fb3c7d5f8a on the test site |
| 11 | Ski Saint-Bruno (`saint-bruno`) | Rabastalière | 355183298 | 377 m | green | black | the resort's own list and map, read 2026-12-26: this lower part is 4B, green; the upper part 4A, black | settled: green, see `full-checks-r.md` |
| 12 | Síaréna Vibe Park (`siarena-vibe-park`) | 3-as | 148462051 | 343 m | blue | black | no ratings file; its website waits for the owner | harder level, shown as a guess; copy d9e9bb42b9db on the test site |
| 12 | Síaréna Vibe Park (`siarena-vibe-park`) | 4-es | 148462042 | 260 m | blue | black | no ratings file; its website waits for the owner | live rating kept: gentle, and only the name spoke for harder; waits for a resort source |
| 12 | Síaréna Vibe Park (`siarena-vibe-park`) | 4-es | 1469958254 | 155 m | red | black | no ratings file; its website waits for the owner | harder level, shown as a guess; copy d9e9bb42b9db on the test site |
| 13 | Makov - Kasárne (`makov-kasarne`) | Hlavná | 1242999157 | 327 m | red | black | no ratings file; its website waits for the owner | harder level, shown as a guess; copy 15529ab25e14 on the test site |
| 14 | Station du Mont Gleason (`du-mont-gleason`) | 1 | 360380369 | 316 m | blue | black | run not on our list | no change: the resort's 2026 map draws the top of run 1 black and the rest blue, as ours |
| 15 | Sugadaira Taro Area (`sugadaira-taro`) | 天狗ゲレンデ | 1476917819 | 313 m | red | black | run not on our list | black, from the resort's own course list; copy 9e295d74ec23 on the test site |
| 15 | Sugadaira Taro Area (`sugadaira-taro`) | Taro course | 1476917823 | 218 m | red | black | run not on our list | black, from the resort's own course list; copy 9e295d74ec23 on the test site |
| 16 | Saas-Almagell - Furggstalden/Heidbodme (`saas-almagell-furggstalden-heidbodme`) | Furggu | 482082757 | 308 m | red | black | no ratings file; its website waits for the owner | harder level, shown as a guess; copy 5d469ac397bf on the test site |
| 17 | Montgenèvre (`montgenevre`) | Montquitaine | 606605451 | 306 m | blue | ski route | run not on our list | no change: blue in the resort's live list and on its map (in its ratings file) |
| 17 | Montgenèvre (`montgenevre`) | Montquitaine | 606605448 | 292 m | blue | ski route | run not on our list | no change: blue in the resort's live list and on its map (in its ratings file) |
| 18 | Station touristique du Massif du Sud (`touristique-du-massif-du-sud`) | La Chevreuil | 200658137 | 306 m | green | black | run not on our list | no change: the resort's 2025 map draws this stretch as La junior (12A), green |
| 19 | WinSport (Canada Olympic Park) (`winsport-canada-olympic-park`) | Alpine Pitch | 222949668 | 198 m | green | black | run not on our list | no change: the resort's 2026-27 map draws the foot of Alpine Pitch as the beginner area |
| 20 | Val Cenis (`val-cenis`) | Féma | 49914561 | 193 m | red | black | run not on our list | no change: the 2026-27 map draws Féma red here; the black line below it is Stade |
| 21 | Ofterschwang/​Gunzesried (`ofterschwang-gunzesried`) | Gaisrücken | 1480403658 | 180 m | blue | black | no ratings file; its website waits for the owner | live rating kept: gentle, and only the name spoke for harder; waits for a resort source |
| 22 | Ski centrum Drozdovo (`centrum-drozdovo`) | 1 - Hlavná | 1028682530 | 156 m | red | ski route | no ratings file | harder level, shown as a guess; copy c8a2927a870e on the test site |
| 23 | Wintersport Arena Holzelfingen (`wintersport-arena-holzelfingen`) | Steilhang | 909822096 | 184 m | red | black | no ratings file; its website waits for the owner | harder level, shown as a guess; copy d413faedbc12 on the test site |
| 23 | Wintersport Arena Holzelfingen (`wintersport-arena-holzelfingen`) | Steilhang | 909822097 | 171 m | red | black | no ratings file; its website waits for the owner | harder level, shown as a guess; copy d413faedbc12 on the test site |
| 24 | Oi-Qaragai (`oi-qaragai`) | Elik | 1583602233 | 323 m | green | ski route | no ratings file; its website waits for the owner | live rating kept: gentle, and only the name spoke for harder; waits for a resort source |
| 25 | Elatohori (`elatohori`) | Κλειώ | 136179567 | 895 m | blue | black | no ratings file; its site did not answer | live rating kept: gentle, and only the name spoke for harder; waits for a resort source |

## How the order was chosen

We wanted to start with the mountains skiers open most. The server keeps a few anonymous totals per mountain (how many
ski days helped the map, how many map mistakes were reported, lift-wait counts), never anything about a person. On
2026-12-15 all three were zero for every mountain on the live site (map help is opt-in and the paid launch is still ahead). So
the order falls back to fame and size: first the best-known destination resorts, North American ones first because the
app launches there (roughly by how many skier visits each gets a year), then well-known regional and Alpine resorts,
then everything else from biggest to smallest (number of runs plus three times the number of lifts). Whistler
Blackcomb, Banff Sunshine and Wolf Creek are left out here because another session is fixing them. Once the app has
real use, the totals from `/api/heat/<id>` and `/api/reports/<id>` should reorder what is left.

## Ratings read only from a map, by hand (2026-12-24)

These ratings files name a trail map as their only source. A map read by hand can miss that a resort rates the Upper and Lower part of one run
differently, so each is compared with the resort's own typed list, where there is one. Order: Sunday River and Sugarloaf first, then by number of
runs. Found by the wording of `source` in `tools/official/<id>.json`: 591 of 1,224 files name no list or trail report. This table has those with 40
runs or more; the other 491 follow by size. "Not looked for yet" means nobody has checked that a typed list exists.

| # | Mountain | Runs | Typed list on the resort's site |
| --- | --- | --- | --- |
| 1 | Sunday River (`sunday-river`) | 137 | yes: Mountain Report page; compared 2026-12-24 |
| 2 | Sugarloaf (`sugarloaf`) | 154 | yes: Mountain Report page; compared 2026-12-24 |
| 3 | Big Sky (`big-sky`) | 336 | yes: Mountain Report page; compared 2026-12-24 |
| 4 | Lake Louise (`lake-louise`) | 161 | yes: daily run report (PDF; mtnpowder feed 74 has only weather); compared 2026-12-24 |
| 5 | Arosa Lenzerheide (`arosa-lenzerheide`) | 146 | yes: winter sports report; compared 2026-12-24, nothing too easy |
| 6 | Alpe d'Huez (`alpe-d-huez-grand-domaine`) | 135 | none found: skipass.alpedhuez.com read 2026-12-24, it names only a few runs, without levels; its old status link gives 404. Not compared |
| 7 | Mt. Hood Meadows (`mt-hood-meadows`) | 134 | no list we may read (own site has no typed list; its map host refuses us) |
| 8 | Pra-Loup 1600 (`pra-loup-1600`) | 133 | none readable: the status page of praloup.com only embeds a digisnow.app page, and that host refuses programs (2026-12-24). Not compared |
| 9 | Great Divide (`great-divide`) | 125 | no list we may read (own site has only a map picture on a closed host) |
| 10 | Red Mountain (`red-mountain`) | 107 | yes: snow report on www.redresort.com, 106 runs with levels; compared 2026-12-24: all that match by name agree |
| 11 | Mount Washington Alpine (`mount-washington-alpine`) | 103 | yes: trail list on its own site; compared 2026-12-24, 1 raised |
| 12 | Cannon Mountain (`cannon-mountain`) | 101 | yes: www.cannonmt.com/mountain-report, 102 runs with levels; compared 2026-12-24: none too easy, 1 kept harder (Stinky Street); Baron's Run in two parts, row 925 |
| 13 | Whiteface (`whiteface`) | 100 | no list we may read (whiteface.com refuses us) |
| 14 | Val Thorens (`val-thorens`) | 100 | yes: piste status on www.les3vallees.com, 98 runs with colours; compared 2026-12-24: all that match by name agree |
| 15 | Saalbach Hinterglemm (`saalbach`) | 100 | yes: lifts and pistes page, 138 pistes; compared 2026-12-24, nothing too easy |
| 16 | Angel Fire (`angel-fire`) | 97 | yes: www.angelfireresort.com/trail-and-lift-status, 93 runs with levels; compared 2026-12-24: none too easy, 1 made green (Bominable), 2 kept harder |
| 17 | Jay Peak (`jay-peak`) | 91 | yes: snow report page; compared 2026-12-24 |
| 18 | Zillertal Arena (`zillertal-arena`) | 87 | none found: www.zillertalarena.com, the winter page and its daily report (PDF) read 2026-12-24; no list of runs. Not compared |
| 19 | Smugglers' Notch (`smugglers-notch`) | 83 | yes: trail list on its own site; compared 2026-12-24, nothing too easy |
| 20 | Niseko United (`niseko-united`) | 79 | not readable: www.niseko-united.com and www.niseko.ne.jp refuse programs. Not compared |
| 21 | Bolton Valley (`bolton-valley`) | 79 | yes: snow report; compared 2026-12-24, nothing to change |
| 22 | Snow Space Salzburg (`snow-space-salzburg`) | 76 | none readable: the resort's own panorama was read twice before; its live list comes from Intermaps, which we do not use. Not compared |
| 23 | Loon Mountain (`loon`) | 76 | yes: trail list on its own site, 73 runs; compared 2026-12-24, nothing too easy |
| 24 | Thredbo (`thredbo`) | 75 | not now: the status page of www.thredbo.com.au lists only summer lifts out of season (2026-12-24). Not compared; look again from June |
| 25 | Silver Mountain (`silver-mountain`) | 75 | yes: trail status page, 82 entries; compared 2026-12-24, 6 pieces raised |
| 26 | Three Summits (`three-summits`) | 74 | yes: the trail list behind the mountain report of www.summitatsnoqualmie.com, 148 entries with levels; compared 2026-12-24: 1 kept blue although the list says advanced (West to Central Lower Crossover, row 924), 1 kept harder |
| 27 | Sundance (`sundance`) | 71 | yes: Mountain Report page, 86 trails; compared 2026-12-24, nothing too easy |
| 28 | Revelstoke Mountain (`revelstoke-mountain`) | 71 | yes: lift and grooming page, 39 runs; compared 2026-12-24: 1 raised, 2 kept harder |
| 29 | Mt. Hood Skibowl (`mt-hood-skibowl`) | 70 | no list we may read (own site open, no levels on it) |
| 30 | Falls Creek (`falls-creek`) | 70 | yes: www.skifalls.com.au, 78 runs with levels; compared 2026-12-24: all that match by name agree. An Epic resort: do not read its site again |
| 31 | Lost Trail (`lost-trail`) | 69 | no list we may read (own site open, no levels on it); map read again blind 2026-12-24, nothing too easy |
| 32 | Super Besse (`super-besse`) | 67 | none readable: superbesse.com only links a map on lumiplay.link, which refuses programs (2026-12-24). Not compared |
| 33 | Dodge Ridge (`dodge-ridge`) | 67 | yes: trail status list, 67 trails; compared 2026-12-24, 1 raised |
| 34 | Black Mountain (`black-mountain`) | 65 | yes: www.blackmt.com/conditions, 62 runs with levels; compared 2026-12-24: none too easy; many names spelled differently, matched by eye |
| 35 | Mayrhofen Hippach (`mayrhofen-hippach`) | 64 | no list we may read (its piste entries carry no level and come from Intermaps) |
| 36 | Val Cenis (`val-cenis`) | 63 | not readable: www.valcenis.com refuses programs (403, 2026-12-24). Not compared |
| 37 | Cypress Mountain (`cypress-mountain`) | 63 | yes: trail list on its own site, 61 runs; compared 2026-12-24, nothing too easy |
| 38 | Kimberley Alpine (`kimberley-alpine`) | 62 | not readable: www.skikimberley.com refuses programs. Not compared |
| 39 | Boyne Mountain (`boyne-mountain`) | 62 | yes: trail list on its own site, 65 trails; compared 2026-12-24, nothing too easy |
| 40 | Bridger Bowl (`bridger-bowl`) | 61 | no typed list: bridgerbowl.com opened 2026-12-29 (trail map, snow report, statistics, safety, questions, guide pages); its grooming report has names and "groomed or not" only, no levels. The trail map PDF is on cdn.sanity.io, whose robots.txt closes PDF files. Levels not compared |
| 41 | Granite Peak (`granite-peak`) | 59 | yes: Mountain Report page, 65 entries; compared 2026-12-24, 1 raised |
| 42 | Windham Mountain (`windham-mountain`) | 56 | names only: www.windhammountainclub.com/mountain-report names its runs without levels (read 2026-12-24). Levels not compared |
| 43 | Hemu (Jikepulin) (`resort-xinjiang-uyghur-6230ab`) | 55 | no list we may read (no official page found) |
| 44 | The Highlands (`boyne-highlands`) | 54 | yes: the trail list behind the mountain report of www.highlandsharborsprings.com, 58 entries with levels; compared 2026-12-24: all that match by name agree |
| 45 | Cerro Catedral (`cerro-catedral`) | 53 | no list we may read (the report's levels come from an outside supplier's service, not read) |
| 46 | Peyragudes (`peyragudes`) | 52 | not readable: www.peyragudes.com refuses programs. Not compared |
| 47 | Planai & Hochwurzen (`planai-hochwurzen`) | 51 | yes: mountain reports on planai.at, 39 runs; compared 2026-12-24, nothing too easy |
| 48 | Pebble Creek (`pebble-creek`) | 51 | none readable: the list on pebblecreekskiarea.com loads from a path its robots.txt closes (2026-12-24). Not compared |
| 49 | Sunrise Park (`sunrise-park`) | 50 | yes: snow report, 67 trails; compared 2026-12-24, nothing to change |
| 50 | Sierra-at-Tahoe (`sierra-at-tahoe`) | 50 | yes: sierraattahoe.com/lifts-trails-grooming, 50 runs with levels; compared 2026-12-24: all that match by name agree |
| 51 | Mount Abram (`mount-abram`) | 50 | yes: Mountain Report page, 45 trails; compared 2026-12-24, 1 raised |
| 52 | Deer Mountain Village (`deer-mountain-village`) | 50 | no typed list: deermountainvillage.com/experiences read 2026-12-29, it gives only how many runs each level has, and the map we already read. Private, not open to the public |
| 53 | Songhua Lake (`songhua-lake`) | 49 | none found: no site of the resort with a run list is known; the operator's pages give totals only (checked 2026-12-22). Its ratings already come from the resort's own map with codes. Not compared |
| 54 | Welch Village (`welch-village`) | 48 | yes: www.welchvillage.com/snow-report, 53 entries with levels; compared 2026-12-24: none too easy, 1 kept harder (North Cut) |
| 55 | Titus Mountain (`titus-mountain`) | 48 | no list we may read (the report is a PDF on an outside file host) |
| 56 | Whitecap Mountain (`whitecap-mountain`) | 47 | yes: whitecapresort.com/winter/snow-report, 46 runs with levels; compared 2026-12-24: all that match by name agree |
| 57 | Cascade Mountain (`cascade-mountain`) | 47 | no list we may read (site closed to us) |
| 58 | Beidahu Ski Resort (`beidahu`) | 46 | no new page read: its ratings already come from the typed run table on the resort's own map |
| 59 | China Peak Mountain (`china-peak-mountain`) | 45 | no list we may read (own site open, no list in its page) |
| 60 | Pleasant Mountain (`pleasant-mountain`) | 44 | yes: the trail list behind www.pleasantmountain.com/mountain-report, 46 entries with levels; compared 2026-12-24: 1 raised (Poacher's Paradise) |
| 61 | Jasna Low Tatras (`jasna-low-tatras`) | 42 | yes: the resort's own PDF of runs and lifts for 2026/2027 (on www.jasna.sk, lifts and runs page), 40 runs with colours; compared 2026-12-24: every named run agrees |
| 62 | Buttermilk (`buttermilk`) | 42 | yes: grooming list on aspensnowmass.com, 52 entries; compared 2026-12-24: none too easy, 1 made green |
| 63 | Orcières Merlette (`orcieres-merlette`) | 41 | none readable: the openings page of www.orcieres.com loads its list from orcieres.digisnow.app, a host that refuses programs (2026-12-24). Not compared |
| 64 | Nozawa Onsen (`nozawa-onsen`) | 41 | names only: the course status on en.nozawaski.com gives no levels (read 2026-12-24). Levels not compared |
| 65 | Cherry Peak (`cherry-peak`) | 41 | no list we may read (site closed to us) |
| 66 | Blue Mountain (`blue-mountain-pennsylvania`) | 41 | none found: the winter page of www.skibluemt.com read 2026-12-24, no list of runs; its trail map page was not opened. Not compared |
| 67 | Auron (`auron`) | 41 | none readable: the piste report on hiver.auron.com is a booklet on v.calameo.com, whose robots.txt refuses programs (2026-12-24). Not compared; the 2026-27 piste map is on the resort's own site (domaine-skiable page) |
| 68 | Canaan Valley (`canaan-valley-west-virginia-231b2f`) | 40 | yes: www.canaanresort.com/trail-report, 26 runs with levels; compared 2026-12-29: none too easy, kept harder: C Lift Line, and Meadow 3 (the list's Weiss Meadow 3) |
| 69 | Arêches Beaufort (`areches-beaufort`) | 40 | none readable: the piste page of www.areches-beaufort.com only embeds areches-beaufort.digisnow.app, a host that refuses programs (2026-12-24). Not compared |
| 70 | Antelope Butte (`antelope-butte`) | 40 | readable after all (robots.txt read whole, 2026-12-25): it names Claude only in one group with every other client, with a few closed paths (/config, /search, /api/, /static/), and not the pages. Its map of November 2025 was read twice on 2026-12-22; see `full-checks-g.md` |
| 71 | Alpental (`alpental`) | 40 | yes: trail list behind the Summit's report; compared 2026-12-24, nothing too easy |

Claimed 2026-12-24 (aerial, #824, branch `claude/typed-lists`): the even numbers of this table from 4 on. The odd ones are ne2's, except 53, 61, 63, 67 and 69 (aerial).

### Second list: printed maps and older lists (2026-12-24)

Live mountains whose ratings file rests on a printed map or its PDF, or on a resort list or feed read before 1 December, by number of green and blue
runs (10 or more). Left out: the 71 above, Epic resorts, sites that refuse us, and maps already compared with a typed list. Found by the wording of
`source` in `tools/official/<id>.json`, so a few may turn out to rest on a list already. "To look" means nobody has checked yet that the resort's own
open site prints a typed list with levels. Odd numbers: ne2. Even numbers: aerial.

| # | Mountain | Green and blue runs | Rating rests on | Typed list on the resort's site, and result |
| --- | --- | --- | --- | --- |
| 1 | Courchevel – Méribel (`courchevel-meribel`) | 146 | resort feed or list of 2026-11-24 | yes (les3vallees.com live page); compared 2026-12-24, build 9f1aadada986: nothing too easy; 12 wrong "not on the list" marks (73410837, 201295566, 1352524883, 1585804302, 141845220, 269999545, 102067071, 329041292, 329041293, 267582584, 976730681, 1437088432), aerial takes them into its ride-time copy; ratings file to follow |
| 2 | Zermatt – Cervinia (`zermatt`) | 111 | resort feed or list of 2026-11-18 | to look |
| 3 | Tignes – Val d'Isère (`tignes-val-disere`) | 110 | printed map | yes (tignes.net opening page, Tignes and Val d'Isère); compared 2026-12-24, build 3ff49a822e7e: nothing too easy; 17 wrong marks (220115651, 245659065, 252917307, 906642345, 1154843727, 1155416298, 450066148, 894504235, 894504236, 1154342600, 1489984675, 212028494, 1108001493, 1589619167, 1589619168, 30700554, 210067162) and Joubarbe 56681511 red → blue (list and piste map); copy NOT made ready: trip comparison stopped unfinished |
| 4 | Obertauern (`obertauern`) | 95 | printed map (PDF) | to look |
| 5 | Stratton (`stratton`) | 82 | resort feed or list of 2026-11-18 | yes (mtnpowder feed 1); compared 2026-12-24, build 7107b091dc2c: 119 agree, no change |
| 6 | Sugarbush (`sugarbush`) | 73 | resort feed or list of 2026-11-17 | to look |
| 7 | Mont Tremblant (`mont-tremblant-mont-tremblant`) | 66 | resort feed or list of 2026-11-23 | yes (mtnpowder feed 4); compared 2026-12-24, build 3621a1af1704: 134 agree, no change |
| 8 | Solitude (`solitude`) | 61 | resort feed or list of 2026-11-21 | to look |
| 9 | Arapahoe Basin (`arapahoe-basin`) | 48 | resort feed or list of 2026-11-23 | yes (mtnpowder feed 93); compared 2026-12-24, build 0ccef256ea0d: 133 agree, no change |
| 10 | Saddleback (`saddleback`) | 43 | resort feed or list of 2026-11-17 | to look |
| 11 | Bardonecchia (`bardonecchia`) | 40 | printed map, skimap copy | no typed list with levels that we may read (own site open, lifts only) |
| 12 | Tänndalen (`tanndalen`) | 40 | printed map (PDF) | to look |
| 13 | Bardonecchia - Jafferau (`bardonecchia-jafferau`) | 39 | printed map, skimap copy | no typed list with levels that we may read (own site open, lifts only) |
| 14 | Hirmentaz - Les Habères (`hirmentaz-les-haberes`) | 38 | printed map, skimap copy | to look |
| 15 | Brundage Mountain (`brundage`) | 36 | printed map | yes (grooming report); compared 2026-12-24, build 1510fce37ecd: 69 agree, six ours harder stay, no change |
| 16 | Jiminy Peak (`jiminy-peak`) | 34 | resort feed or list of 2026-11-24 | to look |
| 17 | Mad River Glen (`mad-river-glen`) | 34 | printed map | yes (conditions page); compared 2026-12-24, build ea61883498b7: 68 agree, no change |
| 18 | Blue Mountain (`blue-mountain-ontario`) | 32 | resort feed or list of 2026-11-23 | to look |
| 19 | Mt. Baker (`mt-baker`) | 30 | printed map (PDF) | no typed list with levels that we may read (own site open) |
| 20 | Chamonix: Brévent-Flégère (`brevent-flegere-chamonix`) | 26 | printed map (PDF), skimap copy | to look |
| 21 | Eaglecrest (`eaglecrest`) | 25 | printed map (PDF) | no typed list with levels that we may read (conditions page lists runs without levels) |
| 22 | Font-Romeu Pyrénées 2000, Font-Romeu (`font-romeu-pyrenees-2000-font-romeu`) | 23 | printed map (PDF), skimap copy | to look |
| 23 | Shames Mountain (`shames-mountain`) | 23 | printed map | no typed list with levels that we may read (own site open) |
| 24 | Ehrwalder Alm (`ehrwalder-alm`) | 22 | printed map | to look |
| 25 | Sudelfeld - Bayrischzell (`sudelfeld-bayrischzell`) | 22 | printed map | no typed list with levels that we may read (own site open) |
| 26 | Bear Mountain (`bear-mountain`) | 21 | resort feed or list of 2026-11-24 | to look |
| 27 | Espace Cambre d'Aze (`espace-cambre-d-aze`) | 21 | printed map (PDF) | yes (the resort's bulletin, bulletinv3.lumiplan.pro); compared 2026-12-24, build dcd6c5019bb6: 23 pieces agree, no change |
| 28 | Furano ski resort (`furano`) | 21 | printed map | to look |
| 29 | Rosskopf (`rosskopf`) | 21 | printed map (PDF) | yes (slopes page); compared 2026-12-24, build 783ea8a75998: all agree, no change |
| 30 | Guzet-Neige (`guzet-neige`) | 20 | printed map | to look |
| 31 | Selwyn Snow (`selwyn-snow`) | 20 | printed map | no typed list with levels that we may read (map picture only) |
| 32 | Corralco (`corralco`) | 19 | printed map (PDF) | to look |
| 33 | Skigebiet Diedamskopf (`diedamskopf`) | 19 | printed map, skimap copy | no typed list with levels that we may read (plan loaded from elsewhere) |
| 34 | L'Audibergue (`l-audibergue`) | 19 | printed map | to look |
| 35 | Perfect North Slopes (`perfect-north-slopes`) | 19 | printed map, skimap copy | yes (snow report); compared 2026-12-24, build 1aa386b36df9: 17 agree, Intermission stays harder, no change |
| 36 | Pine Mountain Ski Hill (`pine-mountain-hill`) | 19 | printed map (PDF) | to look |
| 37 | Shymbulak (`shymbulak`) | 19 | printed map | own site open, start page only read, no list found; not finished |
| 38 | Whaleback Mountain (`whaleback-mountain`) | 19 | printed map | to look |
| 39 | Blacktail Mountain (`blacktail-mountain`) | 18 | printed map | no typed list with levels that we may read (report empty until the season) |
| 40 | Les Monts d'Olmes (`les-monts-d-olmes`) | 18 | printed map | to look |
| 41 | Song Mountain (`song-mountain`) | 18 | printed map | yes (ski report on skicny.com); compared 2026-12-24, build 84e8ec1764d1: 25 agree, no change |
| 42 | Bergbahnen Disentis (`bergbahnen-disentis`) | 17 | printed map, skimap copy | to look |
| 43 | Caberfae Peaks (`caberfae-peaks`) | 17 | printed map | no typed list with levels that we may read (own site open) |
| 44 | Christie Mountain (`christie-mountain`) | 17 | printed map | to look |
| 45 | Glencoe Mountain (`glencoe-mountain`) | 17 | printed map (PDF) | yes (snow report); compared 2026-12-24, build f52e58b80ff2: 14 agree, no change |
| 46 | Hauser Kaibling (`hauser-kaibling`) | 17 | printed map (PDF) | to look |
| 47 | Skigebiet Hündle-Thalkirchdorf (`hundle-thalkirchdorf`) | 16 | printed map | own site open; page "pistenplaene-status" found, not read yet |
| 48 | Park snow Donovaly (`park-snow-donovaly`) | 16 | printed map | to look |
| 49 | Pelvoux-Vallouise (`pelvoux-vallouise`) | 16 | printed map | no typed list with levels that we may read found on the front page (own site open) |
| 50 | Snow Valley Mountain (`snow-valley-mountain`) | 16 | printed map | to look |
| 51 | Timberline Mountain (`timberline-mountain`) | 16 | printed map | yes (snow report); compared 2026-12-24, build 43a2752ee8e3: 18 agree, no change |
| 52 | Trollhaugen (`trollhaugen`) | 16 | printed map | to look |
| 53 | Bear Creek Mountain Resort Ski Slopes (`bear-creek-mountain-slopes`) | 15 | printed map | yes (ski conditions); compared 2026-12-24, build 918f34945ced: all agree, no change |
| 54 | Charlotte Pass (`charlotte-pass`) | 15 | printed map | to look |
| 55 | McCauley Mountain (`mccauley-mountain`) | 15 | printed map (PDF) | no typed list with levels that we may read (report is one picture) |
| 56 | Thaiwoo (`resort-hebei-10ae86`) | 15 | printed map, skimap copy | to look |
| 57 | Saskadena Six (`saskadena-six`) | 15 | printed map | yes (conditions page); compared 2026-12-24, build 6ce5d8b99f82: 25 agree, no change |
| 58 | Steeplechase Ski & Snowboard (`steeplechase-snowboard`) | 15 | printed map | to look |
| 59 | Beitostølen Skisenter (`beitostlen-skisenter`) | 14 | printed map | no typed list with levels that we may read (beito.com weather page has counts only) |
| 60 | Bluewood (`bluewood`) | 14 | printed map, skimap copy | to look |
| 61 | Feldberg (`feldberg`) | 14 | printed map | no typed list with levels that we may read (own site open) |
| 62 | Labrador Mountain (`labrador-mountain`) | 14 | printed map | yes (ski report on skicny.com); compared 2026-12-24 by ne2, build 59c8be7684a0: 18 agree, Lower Lookout stays harder, no change |
| 63 | Le Semnoz (`le-semnoz`) | 14 | printed map (PDF) | no typed list with levels that we may read (own site open) |
| 64 | Lost Valley (`lost-valley`) | 14 | printed map | to look |
| 65 | Nalovardo (`nalovardo`) | 14 | printed map | no typed list with levels that we may read (own site open) |
| 66 | Pass Powderkeg ski (`pass-powderkeg`) | 14 | printed map | to look |
| 67 | The Remarkables (`the-remarkables`) | 14 | printed map (PDF) | no typed list with levels that we may read (report filled in by script) |
| 68 | Blåsjöns Fjällanläggning (`blasjons-fjallanlaggning`) | 13 | printed map | to look |
| 69 | Forni di Sopra (`forni-di-sopra`) | 13 | printed map, skimap copy | no typed list with levels that we may read (operator's site refuses us) |
| 70 | Funäsdalen (`funasdalen`) | 13 | printed map (PDF) | to look |
| 71 | Glen Eden (`glen-eden`) | 13 | printed map, skimap copy | yes (gleneden.on.ca); compared 2026-12-24, build 6ed6b815b2e9: 17 agree, no change |
| 72 | Hatley Pointe (`hatley-pointe`) | 13 | printed map | to look |
| 73 | Hochzillertal-Hochfügen (`hochzillertal-hochfugen`) | 13 | printed map (PDF), skimap copy | no typed list with levels that we may read (own site open) |
| 74 | Holiday Mountain (`holiday-mountain-new-york`) | 13 | printed map | to look |
| 75 | King Pine (`king-pine`) | 13 | printed map | no typed list with levels that we may read (own site open) |
| 76 | Mount Kato (`mount-kato`) | 13 | printed map | to look |
| 77 | Mt. Baldy (`mt-baldy`) | 13 | printed map | no typed list with levels that we may read (report needs the app, page empty) |
| 78 | Queyras - Arvieux (`queyras-arvieux`) | 13 | printed map (PDF) | to look |
| 79 | Queyras - Ceillac (`queyras-ceillac`) | 13 | printed map (PDF) | no typed list with levels that we may read (own site open) |
| 80 | Réallon (`reallon`) | 13 | printed map (PDF) | to look |
| 81 | Sundown Mountain (`sundown-mountain`) | 13 | printed map | yes (sundownmtn.com); compared 2026-12-24, build 106eda559426: 13 agree; Andrew's 1240668503 and Racer's Edge 1240668505 stay harder; three wrong marks to take off with the next copy (also Kids Park 1240668509) |
| 82 | Veterans Memorial (`veterans-memorial`) | 13 | printed map | to look |
| 83 | Agnasbacken (`agnasbacken`) | 12 | printed map, skimap copy | to look |
| 84 | Champorcher (`champorcher`) | 12 | printed map | to look |
| 85 | Hochficht-Böhmerwald (`hochficht-bohmerwald`) | 12 | printed map | to look |
| 86 | La Féclaz (`la-feclaz`) | 12 | printed map (PDF) | to look |
| 87 | Chamonix: Grands Montets (`les-grands-montets`) | 12 | printed map (PDF), skimap copy | to look |
| 88 | Martinské Hole (`martinske-hole-zilina-065bb4`) | 12 | printed map | to look |
| 89 | Marunuma Kogen (`marunuma-kogen`) | 12 | printed map | own site has no robots.txt; not read further yet |
| 90 | Montage Mountain (`montage-mountain`) | 12 | printed map | to look |
| 91 | Mt. Holly Ski & Snowboard (`mt-holly-snowboard`) | 12 | printed map | yes (snow report); compared 2026-12-24: North Face 49233059 blue → black, live as 599599533388; ratings file still to change |
| 92 | Otis Ridge (`otis-ridge`) | 12 | printed map (PDF) | to look |
| 93 | Roundhill Ski Field (`roundhill-field`) | 12 | printed map (PDF) | no typed list with levels that we may read (own site open) |
| 94 | Todtnauberg (`todtnauberg`) | 12 | printed map | to look |
| 95 | Bald Mountain (`bald-mountain`) | 11 | printed map | no typed list with levels that we may read (own site open, conditions without runs) |
| 96 | Buena Vista (`buena-vista`) | 11 | printed map | to look |
| 97 | Detroit Mountain (`detroit-mountain`) | 11 | printed map | no typed list with levels that we may read (map picture only) |
| 98 | Eastlink Park (`eastlink-park`) | 11 | printed map, skimap copy | to look |
| 99 | Granite Gorge (`granite-gorge`) | 11 | printed map | yes (conditions page); compared 2026-12-24, build c11e55358563: 13 agree, no change |
| 100 | Kaprun - Kitzsteinhorn/Maiskogel (`kaprun-kitzsteinhorn-maiskogel`) | 11 | printed map (PDF) | to look |
| 101 | Ski Lakeridge (`lakeridge`) | 11 | printed map, skimap copy | yes (Trail Status page); compared 2026-12-24: Upper Chute 878566259 blue → black (the resort's 2025 map still says blue: the harder counts), copy f127599e03e1 on base 7f35f4a471b9 waits, not live; ratings file still to change |
| 102 | Mount Cain Alpine Park (`mount-cain-alpine-park`) | 11 | printed map | to look |
| 103 | Mount Hutt (`mount-hutt`) | 11 | printed map (PDF), skimap copy | no typed list with levels that we may read (loaded by script) |
| 104 | Northeast Slopes (`northeast-slopes`) | 11 | printed map | to look |
| 105 | Portillo (`portillo`) | 11 | printed map | no typed list with levels that we may read (map page only) |
| 106 | Domaine Skiable Saint-Léger-Les-Mélèzes (`saint-leger-les-melezes`) | 11 | printed map | to look |
| 107 | Storklinten (`storklinten`) | 11 | printed map | no typed list with levels that we may read found (own site open) |
| 108 | Tärmaby (`tarmaby`) | 11 | printed map | to look |
| 109 | Treetops Sylvan (`treetops-sylvan`) | 11 | printed map | no typed list with levels that we may read found (own site open) |
| 110 | Tussey Mountain (`tussey-mountain`) | 11 | printed map | to look |
| 111 | Tyrol Basin Ski And Snowboard Area (`tyrol-basin-and-snowboard`) | 11 | printed map | not looked: the site refuses us |
| 112 | Shirakaba 2 in 1 (`2in1-shirakaba-2-in-1`) | 10 | printed map, skimap copy | to look |
| 113 | Bergbahnen Werfenweng (`bergbahnen-werfenweng`) | 10 | printed map (PDF) | no typed list with levels that we may read (own site open) |
| 114 | Chapelco (`chapelco`) | 10 | printed map | to look |
| 115 | Honokidaira (`honokidaira`) | 10 | printed map, skimap copy | to look |
| 116 | Kashimayari Snow (`kashimayari-snow`) | 10 | printed map (PDF), skimap copy | to look |
| 117 | Le Revard (`le-revard`) | 10 | printed map (PDF) | no typed list with levels that we may read found (tourist office's site open) |
| 118 | McIntyre (`mcintyre`) | 10 | printed map | to look |
| 119 | Mount Peter (`mount-peter`) | 10 | printed map | yes (mtpeter.com); page read, compared 2026-12-24 by eye against build 60256d6c708e only in part: compare the rest |
| 120 | Rucaski (`rucaski`) | 10 | printed map | to look |
| 121 | Saas Grund (`saas-grund`) | 10 | printed map | no typed list with levels that we may read (saas-fee.ch lists the runs without levels) |
| 122 | The Homestead (`the-homestead`) | 10 | printed map | to look |
| 123 | The Mountain Top at Grand Geneva Resort & Spa (`the-mountain-top-at-grand-geneva-spa`) | 10 | printed map | no typed list with levels that we may read found (own site open) |
| 124 | Wildhaus (`wildhaus`) | 10 | printed map | to look |

Left out, because the resort's site refuses automated clients (do not try again; a list the owner supplies would do): `whistler-blackcomb`, `park-city`, `crested-butte-mountain`, `vail`, `breckenridge`, `beaver-creek-arrowhead-mountain`, `keystone`, `heavenly`, `okemo`, `gore-mountain`, `northstar-at-tahoe`, `mount-snow`, `mount-sunapee`, `attitash-mountain`, `waterville-valley`, `hunter-mountain`, `belleayre-mountain-center`, `wildcat-mountain`, `seven-springs-mountain`.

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

Being checked now on `claude/hand-check-ne2`, claimed 2026-12-23: live mountains F to L without a "checked" mark and
without a claim or ratings file on another branch, ratings only, maps not rebuilt: Le Revard (`le-revard`), Loveland
Valley (`loveland-valley`), Krasnaya Glinka (`krasnaya-glinka`), Geißkopf (`geikopf`), Les Pléiades (`les-pleiades`),
Goulier Neige (`goulier-neige`), Les Paccots (`les-paccots`), Graukogel (`graukogel`), Fendels (`fendels`) and Little
Ski Hill (`little-hill`).

State, 2026-12-23: eight of the ten are checked, each with its `tools/official/<id>.json`. Two stay as live, not checked:

- Krasnaya Glinka: the resort's site (glksok.ru) has no run map or list with grades any more. Its page "tracks" is gone,
  and the timetable gives only the numbers of the runs.
- Little Ski Hill: the resort's page (payettelakesskiclub.org) has no trail map of the hill, only one of the cross-country
  trails.

Claimed next, 2026-12-23, same job: Grand Sunpia Inawashiro (`grand-sunpia-inawashiro`), Figura - Praděd
(`figura-praded`), Harghita (`harghita`), Kraličák (`kralicak`), Gerlosstein (`gerlosstein-hainzenberg`), Kiental
(`kiental`), La Quillane (`la-quillane`), Juwel Reith (`juwel-reith-im-alpbachtal`), Karpacz (`karpacz-arena`) and Kusatsu Onsen
(`kusatsu-onsen`).

Second ten, 2026-12-23:

- Karpacz: the last 120 m of Kopa (way 1480155646) red to black; preview copy 797c62ce274a.
- Reith im Alpbachtal: live stays as it is. The last 396 m of the red Familienabfahrt (way 1463401239) is also the blue
  74 Brandach, so it stays blue (controller's rule); preview copy 2d2665b4ee17 withdrawn.
- Kiental: agrees with the resort's map, no copy needed.
- Harghita: nothing too easy. Miklós is red, not black, on the resort's list and map: for the next rebuild.
- Not checked, live ratings stay:
  - Gerlosstein: the list on zillertalarena.com is fed by Intermaps, so it was not used for a rating.
  - Kraličák and Kusatsu Onsen: robots.txt could not be read.
  - Figura - Praděd: figura.cz shows one photo and no list or map; www.praded.cz could not be reached.
  - La Quillane: the resort's site has no piste list or map with colours.
  - Grand Sunpia Inawashiro: no resort site found that could be read; it seems to have been closed since 2020 (search
    result only, not confirmed).

Claimed next, 2026-12-23, same job: Iso-Syöte (`iso-syote`), Lecht 2090 (`lecht-2090`), Gausta (`gausta-skisenter`), Gålå
(`gala-alpinsenter`), Kampenwand (`kampenwand`), Hochfelln (`hochfelln`), Kandersteg (`kandersteg`), Iwappara
(`iwappara`), Kouty (`kouty`) and Jasenská dolina (`jasenska-dolina`).

Third ten, 2026-12-23:

- Kampenwand: nine pieces blue to red (the valley run and the lower parts of the red 2 and red 1, where
  the plan shows the blue runs on lines of their own); preview copy f4278ded6ce1.
- Iwappara: five pieces green to red (runs 16, 18, 19 and 20); preview copy a2346a158599.
- Iso-Syöte: the two Lumimaa runs green to blue, way 32563028 red to black; preview copy bb530da140c4.
- Jasenská dolina and Kouty: nothing too easy. Kouty's Obrázek is blue on the resort's map, red on live: for a rebuild.
- Not checked, live ratings stay:
  - Lecht 2090: robots.txt answered 503.
  - Gausta: the resort's page is open, but its map images are on a host whose robots.txt answered 403.
  - Gålå: www.gala.no now sends visitors to an unrelated loan site, so it was not used.
  - Hochfelln: www.hochfelln.eu is only the mountain restaurant's site; no piste list there.
- Kandersteg: the lift company's list (www.oeschinensee.ch/skifahren/) agrees with live; no copy needed.

Fourth ten, claimed 2026-12-23 (ne2): hohenbogen, harpefossen-skisenter, kaimaktsalan, kartepe, laye,
hallingskarvet-skisenter, heutal, jaunpass, ljosland-skisenter, gautefall-skisenter.

- Harpefossen: way 1119393843 blue to red (its lower part is run 12); preview copy 5cf0c4125215.
- Gautefall: Knerten green to blue, way 1126006522 red to black (run 1 or 2, not told apart, the harder);
  preview copy 2e67409fde37.
- Hallingskarvet, Hohenbogen, Kaimaktsalan, Laye and Jaunpass: live agrees with the resort's map.
- Not checked, live ratings stay:
  - Heutal: the resort's own map (www.natursport-heutal.at) shows the ski area in one colour, with no levels.
  - Ljosland: robots.txt names ClaudeBot.
  - Kartepe: the address tried is for sale; the resort's own site not found.

Fifth ten, claimed 2026-12-23 (ne2): klimpfjallsbackarna, grong-skisenter, hochlitten-riefensberg,
familienparadies-kranzberg, fideriser-heuberge, javorovy-vrch, litmanova, hohwald-beatenberg, kliny, lus-la-jarjatte.

- Kranzberg: way 30027980 red to black (the black run goes on to the base of the Gipfellift); preview copy 616575c438d5.
- Kliny and Javorový vrch: live agrees with the resort's own map or list.
- Not checked, live ratings stay:
  - Klimpfjäll: the resort's site reset the connection.
  - Grong: the resort's site has no piste map or list, only a link to another service.
  - Hochlitten: the address found is a restaurant's site with no piste map.
  - Fideriser Heuberge and Hohwald (Beatenberg): a web page came back in place of robots.txt.
  - Litmanová: only the municipality's site answers.
  - Lus-la-Jarjatte: no official site answered.

Sixth ten, claimed 2026-12-23 (ne2): krasnoye-ozero, long-lake, hakodate-nanae-snowpark, iwate-kogen-snow-park,
hachimantai-panorama-are, hachimantai-shimokura, katashina-ogna-hotaka-snow, geihoku-kokusai, fukui-izumi,
iizuna-higashi-kogen.

- Iwate Kogen: E2, E4, E5, W2 and W4 (six ways) green to red; preview copy 97f135b7974d.
- Fukui Izumi: Paradise B green to red, Paradise A and Panorama A and B red to black; preview copy e4794e912613.
- Hachimantai Panorama: ways 871518225 (its first part is red) and 871518220 (not fully clear, the harder) green to
  red; preview copy 84de70f31fe6. Next rebuild: split 871518225 where Panorama B turns off.
- Iizuna: both ends of course 5 and course 6 Forest green to red; preview copy 3b71c338d5bd.
- Krasnoye Ozero: the main slope blue to red, the New Couloir (three ways) green to blue; preview copy 85eb1ab17127.
- Hakodate Nanae and Hachimantai Shimokura: live agrees with the resort's map.
- Not checked, live ratings stay:
  - Long Lake: the county's page has the run map only in a folder its robots.txt closes (/Portals/).
  - Ogna Hotaka: the resort's own site was not found.
  - Geihoku Kokusai: no site found. A search result says its last season was 2019-20 (not confirmed): look at whether
    it should be on the app at all.

Last of F to L, claimed 2026-12-23 (ne2): fu-s-snow, greenpia-onuma, hakusan-senjo-onsen-seymour,
hida-funayama-snow-arkopia, itoigawa-seaside-valley, jeunesse-kurikoma, koide, kyowa-snow-park, grollerkopf-ubersaxen,
hagenberg, la-poya-chamonix, liftanlagen-oberwilhams, kirpichiki, fajtuv-kopec, fox-hill, immenstadt, javorinka,
les-entremonts.

- Itoigawa Seaside Valley: the 6th slope's forest course (ways 455172548 and 455172547) green to red, the list's
  beginner to intermediate over the map's green; preview copy 0f1616f727a2. Next rebuild: split the ridge link to the
  3rd slope off 455172548.
- Jeunesse Kurikoma: 9 Rouge green to red (red name, green line on the map: the harder); preview copy 44722c9ee486.
  The map marks the 4th quad lift and its slope as closed (ways 505797383, 505797381): hiding needs a second source.
- Fu's: the lower half of Romance green to red, Crystal red to black (black on the map, intermediate in the list);
  preview copy cae500d5a743.
- Koide: Hayabusa green to red; preview copy 2c92c79f508b. Way 627198690 is not on the resort's map.
- Not checked, live ratings stay:
  - Oberwilhams: the resort's site has no map or list with levels.
  - Hida Funayama (Arkopia): the old address now holds an unrelated site.
  - Greenpia Onuma, Hakusan Senjo Onsen Seymour, Kyowa, Kirpichiki, Hagenberg: no official site found, or no answer.
  - La Poya: the tourist office's page has the piste plan only in a folder its robots.txt closes (/UserFiles/).
  - Übersaxen: only the municipality's site, with no piste map found.
  - Fajtův kopec, Fox Hill, Javorinka, Les Entremonts: no answer.
  - Immenstadt: a web page came back in place of robots.txt.

Perhaps closed for good, for the owner to decide (evidence read 2026-12-23):

- Geihoku Kokusai: the operator MacEarth's own list of its snow resorts (www.macearthgroup.jp/snowresorts/) no longer has
  it, while its neighbour Utopia Saioto is there. A search result quotes the operator's notice of 18 December 2020 that
  the 2020-21 season is cancelled; the notice's old address now sends on to a general page, so it was not read itself.
  No statement found that it closed for good.
- Grand Sunpia Inawashiro: Fukushima prefecture's list of ski areas
  (www.pref.fukushima.lg.jp/sec/01240a/kanko-ski-link.html) marks it "休止中" (not operating). The page carries the date
  28 November 2016, so when the mark was added is not known. A ski history site says it last ran in 2020.
- Hida Funayama Arkopia (`hida-funayama-snow-arkopia`): the ski area closed on 12 March 2023. Two sources: the city of Takayama's
  newsletter of March 2023 and Tokai TV (www.tokai-tv.com/tokainews/feature/article_20230521_27537). The site is now a camping
  and snow play park.
- Unterberg, Lower Austria (`unterberg`): closed for good, announced in September 2026. Two sources, both quoting the operators:
  www.heute.at/s/letzte-flocke-gefallen-skigebiet-schliesst-fuer-immer-120255593 and
  www.oe24.at/a/aus-fuer-unterberg-letzte-schneeflocke-geflogen-900116991.

Not running this winter, not shown to be closed for good (read 2026-12-24):

- Graukogel, Bad Gastein (`graukogel`): the lift company pauses three winters, 2026/27 to 2028/29 (www.meinbezirk.at,
  skinachrichten.de).
- Echo Valley, Nagano (`echo-valley-nagano-prefecture`): iko-yo.net and the Japanese Wikipedia mark it as not operating.

Looked at again on 2026-12-24 and running after all (an earlier version of this list had both as not running):

- Ål skisenter (`al-skisenter`): the resort's own site (aalski.no) gives 19 December 2026 as the start of the season. The
  Norwegian safety authority had withdrawn the permits of all its lifts from 2 October 2026
  (kommunikasjon.ntb.no/pressemelding/19090202/); the decision that gave them back was not found.
- Lus-la-Jarjatte (`lus-la-jarjatte`): open from 19 December 2026 to 7 March 2027, the beginners' part only. Lifts Vachères
  and Champ Tondu 1 run (www.lesstationsdeladrome.fr, 22 December 2026, and the Drôme tourist board, www.drome-cestmanature.com,
  11 December 2026: "2 téléskis, 2 fils neige"). Aiguilles and Champ Tondu 2 are on neither list; they and the runs only they
  serve are hidden for this winter (`drop_ways` in the config). An article of September 2026 (www.actumontagne.com) had said
  that none of the four lifts would run.

Two lifts shut at a mountain that is open: Familienparadies Kranzberg (`familienparadies-kranzberg`) runs its lifts "bis
einschließlich Sonnenhanglift" in winter 2026-27 (www.familienparadies-kranzberg.de, read 2026-12-24). The Wildenseelift, the
Gipfellift and the ten runs that need them are hidden for this winter in the same way. Before winter 2027-28, look at both
mountains again and take the settings out if the lifts open.

All our Japanese mountains were compared with private lists of closed ski areas (no list of an official body was found): only the
four named here came up. The other countries are not finished: many of the mountains without an official source are still to be
searched one by one.

Intermaps as the only rating source, checked on 2026-12-23 over the aerial, ne1, ny and ne2 branches: only
Sillian (`sillian-hochpustertal`) has no replacement on any branch. 42 others are replaced on one branch, not yet on main; two of those
(`embergeralm`, `riesneralm-donnersbachwald`) had no permitted source, so they keep live ratings without a list.
Sillian's own site (www.hochpustertal-ski.at, robots.txt open) shows its pistes only through Intermaps and gives
no list or map with levels, so there is no permitted source for it yet.

Files that still rest on Intermaps on main, and the branch whose version replaces them (use that one when merging):

- `claude/hand-check-aerial`: arosa-lenzerheide, bad-kleinkirchheim, bergbahnen-disentis, cari, damuls-mellau,
  embergeralm, galsterberg, golm, grachen, kristberg-silbertal, malbun, san-bernadino-pian-cales, turracher-hohe,
  weinebene.
- `claude/hand-check-ne1`: groarltal-dorfgastein, kitzski, planai-hochwurzen, saalbach, skiwelt, snow-space-salzburg,
  zillertal-arena.
- `claude/hand-check-ny`: glungezer, nassfeld-mokrine, obergurgl-hochgurgl.
- `claude/hand-check-ne2`: ehrwalder-alm, feldberg, galtur, hochzillertal-hochfugen, kappl,
  kronplatz-plan-de-corones-kronplatz-plan, mayrhofen-hippach, monte-popolo-eben-im-pongau,
  riesneralm-donnersbachwald, see, serlesbahnen, shuttleberg-flachauwinkl-kleinarl,
  silvretta-arena-ischgl-samnaun, solden, sonnenkopf, spieljoch-fugen, st-anton-st-christoph-stuben, vent.

Claimed 2026-12-23 (ne2), from the A to E list: dalirnir-tveir, de-du-mont-bellevue, degersheim,
divisadero-formerly-cerro-el-fraile, echo-valley-nagano-prefecture, edelweis, elatohori, eschenlohe-auf-der-rieder.

- Mont-Bellevue (Sherbrooke): seven ways rated too easy, six of them green where the resort says difficile (runs 2, 3A,
  3B, 4 and those west of it). First raised to black (8155a8a33e90) from a misread sign: the map shows a dark blue
  square, so they are blue; preview copy b4c846d3783a. In Quebec difficile = blue, très difficile = black. Next rebuild: split 2 and 4 where the green runs join.
- Not checked, live ratings stay:
  - Dalirnir tveir (Ísafjörður): the resort's site describes the slopes but gives no level per run and no map.
  - Degersheim: the resort's robots.txt names Claude, so its site was not used.
  - Divisadero (El Fraile): no answer from www.skielfraile.com. Skiresort.info says it is closed for now (search result only).
  - Echo Valley: echovalley.co.jp now belongs to a media company. iko-yo.net says the ski area is not operating (search
    result only, not confirmed).
  - Edelweis (Kamchatka): no official site found. It is stored with the Japanese colour scheme; look at that in the rebuild.
  - Elatohori: www.elatohori-ski.gr has an invalid security certificate, so it was not read.
  - Eschenlohe: the municipality's page on the lift gives no levels and no map.

Ten more from the A to C list, 2026-12-23 (ne2):

- Raised in preview copies: chateraise-valley-koumi 9744f93831a9 (F Mönch and H, green to red), avers e35b4e19ceb9
  (Tscheischa to Cavetta, red to black), bugnenets-savagnieres 44f57546b782 (lower Stade, red to black; way 331593239 is
  Savagnières or Perrotte, not certain, so black).
- Bankut: run 5 is easy in the list and blue on the drawing but red in the table printed on the map; the harder, red.
- Agree with live: cienkow, centrum-kozinec. Buron: live is as hard as the resort or harder.
- Not checked, live ratings stay:
  - Brezovica: the resort's page www.brezovica-ski.net/cable-cars-and-slopes redirects to a "construction" page.
  - Budor: visitbudor.no says five easy runs, with no level per run and no downhill map.
  - Bortelid: www.bortelid.no says 14 runs "of varying difficulty"; its map page shows cross-country tracks only.

Files that still name Intermaps in a side field once the four hand-check branches are together (`source` itself is
another one), to clean in the same pull request:

- courmayeur: `notes`
- grindelwald-first: `notes`
- hauser-kaibling: `notes`
- hintertuxer-gletscher: `notes`
- hochkar: `notes`
- hochzillertal-hochfugen: `notes`
- kaprun-kitzsteinhorn-maiskogel: `notes`
- lachtal: `second_source`
- obersaxen: `notes`
- raurisertal: `notes`
- reiteralm: `notes`
- sestriere: `notes`
- skiarena-andermatt-sedrun: `notes`
- snapshot_sources: `_note`
- snow-space-salzburg: `notes_2026_27`
- spieljoch-fugen: `notes`
- sulden: `source_note`
- zillertal-arena: `notes_2026_27`

Files whose `source` text mentions it (as replaced or not used; Sillian still rests on it):

- bad-kleinkirchheim
- brunnalm-st-jakob
- embergeralm
- garmisch-classic
- hinterstoder
- hochoetz-kuhtai
- katschberg-aineck
- kronplatz-plan-de-corones-kronplatz-plan
- monte-popolo-eben-im-pongau
- shuttleberg-flachauwinkl-kleinarl
- sillian-hochpustertal: also `replace_source_note`
- skiregion-dachstein-west: also `way_ratings_note`
- solden: also `lifts_source`
- turracher-hohe
- vent
- weinebene
- zauchensee-flachauwinkl: also `left_untraced_note`

### The 47 waiting maps that must go live directly before the four branches are merged

Checked 2026-12-23. The branches' list entries describe these rebuilt maps, so the pull request's checks fail until they
are live, and main's checks fail from then until the merge. Order, once the owner has said yes: push the 47, run the
checks again, merge at once. With these builds the resorts and connections tests passed on the trial merge
(cranmore-mountain and kals-matrei were added after it; cranmore passed both tests alone on ne2).

| Mountain | Branch | Build to push | Where | Live on 2026-12-23 |
| --- | --- | --- | --- | --- |
| bansko | ne2 | 8683ac796dba | preview/data | 8ab2339846e2 |
| blafjoll | ny | 9929598403f1 | preview/data | 79de0953a8c4 |
| brandnertal-brand-burserberg | ny | 4cc97bb386e0 | preview/saved | b7b33ce5bc03 |
| brigels-waltensburg-andiast-brigels-walt | ne1 | 74be2d5797bb | preview/saved | f06efb707e69 |
| brimacombe | ny | 6e8a91630c1d | preview/data | f7ed557169d9 |
| brunni-holzegg-rotenflue | ny | 445f103c6d1e | preview/data | 405473f2abee |
| burchen-torbel | ne2 | a88d18a69c73 | preview/data | 75f744536b02 |
| coronet-peak | ne2 | f376bca5cc63 | preview/data | b7c85e83011d |
| cranmore-mountain | ne2 | f1ebaaeb1cb1 | preview/saved | 85fc017e487f (file of 2026-11-24) |
| eaglecrest | ne1 | 6caf3307bd3b | preview/data | a2013d1ab45e |
| embergeralm | ne2 | c3401ce0910f | preview/saved | 315056dedb7d |
| espace-cambre-d-aze | ne2 | dcd6c5019bb6 | preview/data | a8bc7947283c |
| estacio-d-esqui-i-muntanya-vallter-2000 | ny | b9dfdbb29c1f | preview/data | 946e50ca9050 |
| forni-di-sopra | ny | d5a25a9d7582 | preview/data | 7a6a2d1c078f |
| furano | ny | 67903fea8660 | preview/saved | 8d21a4387244 |
| gerardmer | ne2 | 45188598d061 | preview/data | 21c0ecff04a5 |
| glencoe-mountain | ny | 654cf007bbe8 | preview/data | 6eff3f27d1dc |
| gubaha | ne2 | 1cceee3503f5 | preview/data | 0865c8dd3697 |
| hafjell | ne2 | d5a704c7b3ce | preview/data | 64dd06e807f3 |
| hemavan | ne1 | 7a9f9ec17d88 | preview/data | 75c64471d2ed |
| heuberg-arena-walmendingerhorn | ne1 | 548aca71b988 | preview/data | c34fbeafbda0 |
| hochkossen-unterberghorn | ny | 2c8deb3e1702 | preview/saved | e284048d92fc |
| hornerbahn-bolsterlang | ny | 66796b8997de | preview/data | 87bb24313a21 |
| kals-matrei | ne1 | ea98032aa5d9 | preview/saved | d632f6b6f9b4 |
| kiroro | ne2 | c339bd1147d6 | preview/saved/kiroro-c339 | 13ed461f2915 |
| kittelfjall | ny | 055de5f3fa6b | preview/saved | 9a47c20f32d4 |
| las-araucarias-formerly-llaima | ne1 | 169a09dd477c | preview/data | 3a7fa670e74b |
| le-semnoz | ne1 | 1f6633c8c13a | preview/data | 53fce2bd968b |
| leukerbad-torrent | ne2 | 52f2e2a5beaa | preview/data | 025dd8b6e632 |
| meiringen-hasliberg | ne2 | 2e2058d51d13 | preview/data | a8d9ffb630de |
| montcalm | ne2 | f9cb92324111 | preview/data | 80dcb7e63f1f |
| mount-kato | ne2 | df21e82186da | preview/data | 9d459b46e6ad |
| norefjell | ne2 | 7dad45f6caee | preview/data | 3a8881932443 |
| oc-bjelasnica-zoi-84 | ny | f338c9ac7435 | preview/data | 88ed4cad2b70 |
| planai-hochwurzen | ne1 | 54bdfad9bffa | preview/saved | d24116efe045 |
| resort-hebei-504760 | ny | 3fbc7b1710c1 | preview/saved | 8bb801bebe74 |
| resort-leningrad | ny | a810c5d7fa63 | preview/data | 9637bd21065c |
| roc-d-enfer | ne2 | 6199d5b6ff80 | preview/saved | be922aa65716 |
| saas-fee | aerial | 0aa5bec6b584 | preview/saved/saas-fee-metro | dc8a93430ee1 |
| selwyn-snow | ny | 75e5d33d2a3a | preview/saved | 02519ee169c6 |
| shymbulak | ny | bb9f7f179ba3 | preview/data | 848300bb1f7c |
| skiarena-steibis | ny | f93e13f63a9c | preview/data | 5b19298c7061 |
| szczyrk-mountain | ne1 | 8d61ff4e472d | preview/saved | aaae6d876167 |
| yongpyong | ne2 | 2a0b89de6ee3 | preview/saved | 23e487ded755 |
| wolf-creek | ne1 | 367d76137149 | preview/data | ecde69c5b8ee |
| powder-mountain | ne1 | d71429983cbf | preview/data | c000fdf4112b |
| snowbasin | ny | 517da7304c7b | preview/data | 5e06e8596db9 |

Compared with live again on 2026-12-23, 14:55 and 21:15 UTC, run by run and lift by lift on all fields. Only the tubing lifts hidden on
live today were missing: Selwyn has the hide (ny), Szczyrk and Le Semnoz got it (new builds above; Le Semnoz's Remonte Luge
is still shown on live). No level is lower than live beyond the list of nineteen pieces below, plus Furano's 952153903, which is
harder.

saas-fee adds the Metro Alpin funicular, so its line in public/data/index.json (lifts 26 to 27, from aerial's branch) goes
live with it. If the live map is no longer dc8a93430ee1 then, stop: aerial makes the copy again.

Five have an older second copy in preview/saved (bansko 80267daf9b55, espace-cambre-d-aze ed0186f8111d, gubaha
be8cbf890bc0, hafjell 066c955dc317, roc-d-enfer 5b47ca52203d): do not push those. Their ratings and lines are the same;
the newer copies only drop the mark "not on the resort's list" from runs that are on it, and Bansko gets six names.

Nineteen pieces in these maps get one level easier than live, each with its source in the file (compared by colour, on
the live maps of 2026-12-23 03:20 UTC): brandnertal Loischbahn 122579309; coronet-peak Duncan's Dance; eaglecrest Otter
Slide; glencoe Etive Glades, Rankins Return, The Low Road, Plateau Run, Old Mugs Alley, Acsess Return Route and Corie
Pollach Run; hemavan Hotellstråket; heuberg-arena Schöntal Piste; las-araucarias Gran Bajada; le-semnoz Dahu;
oc-bjelasnica Olimpijski spust/cilj; roc-d-enfer Les Sapins (two pieces); skiarena-steibis Fluh; yongpyong Silver
Paradise.

Two of them rested on a skimap.org copy. Both are now confirmed by the resort's own
map, read 2026-12-23, robots.txt open, so the waiting copies stay as they are. At the merge, put these sources in the files:

- las-araucarias-formerly-llaima, Gran Bajada green: skiaraucarias.cl/wp-content/uploads/2026/06/plano.jpeg (June 2026),
  green "Principiantes" line and labels from top to bottom. The other eight ratings in the file agree with it too.
- brandnertal-brand-burserberg, 122579309 blue, 818 m: the resort's winter folder 2026-27 (www.vorarlberg-alpenregion.at,
  PDFs/Brandnertal/Winterfolder/2026-27/ARB-Bergbahnenfolder-Winter-2026-Panorama_PDF_Web.pdf, made 2026-10-22). Blue 23
  comes down to the middle station of the Loischkopfbahn and red 22 starts there; 20122579309 below it stays red.

## Quebec maps that rested on a skimap.org copy, checked on the resorts' own sites (2026-12-23)

Nineteen maps, robots.txt read first. All keys and lists found use the signs we assumed (green circle, blue square, one
and two black diamonds); the words differ at Garceau (Intermédiaire is the blue square, Difficile the black diamond).

| Mountain | Result | Copy |
| --- | --- | --- |
| mont-orford | La 45 (909023533) blue to black | c2a7911b83b4, replaced by the rebuild b0a21eec09af, live |
| bromont-montagne-d-experience | Moose Jaw (1451002434) black to double black | 0ad467bd56c3, replaced by the rebuild 5bce3f7090c8, live |
| mont-grand-fonds-quebec-f5eaf0 | Tom-Pit-Chevaux (200662298) green to blue | c4055ce892bb |
| touristique-du-massif-du-sud | La Volte-Face (200658129) green to blue | 442d9765be72 |
| mont-rigaud, belle-neige, mont-cascades, mont-ste-marie, garceau, mont-gabriel, sommet-edelweiss, owl-s-head | nothing harder than live | none |
| du-mont-gleason, le-massif | some runs easier in the list, kept, named in the file | none |
| centre-vorlage, chantecler, de-mont-edouard | the site names Claude in robots.txt: no permitted source | none |
| la-tuque, vallee-bleue | no answering site of the hill found: no permitted source | none |

Belle Neige: the upper half of our Blizzard line (360610273) is Cabosse, double black (settled with the aerial photo on
`claude/hand-check-aerial`, whose ratings file holds it); the whole line is double black on live since 2026-12-23.

## Rebuilds from #631 that were still waiting (compared with live 2026-12-23)

None changes a rating against live. orford, bromont, gunstock, le-massif and ragged went live on
2026-12-23; alpe-d-huez is skipped; cranmore waits for the merge, with its index entry on `claude/hand-check-ne2`.

| Mountain | Build | Change |
| --- | --- | --- |
| mont-orford | b0a21eec09af | L'Initiation named on the last stretch of La 4 km |
| bromont-montagne-d-experience | 5bce3f7090c8 | Black Lake and Drummondville hidden (map 2025 and current list) |
| gunstock-recreation | aea9420d3456 | nine places not for skiers gone |
| alpe-d-huez-grand-domaine | a1cc947e8509 | nothing a skier sees |
| le-massif | 339773a65d89 | five lift names |
| ragged | fd60befed371 | unnamed 739 m line through the forest gone |
| cranmore-mountain | f1ebaaeb1cb1 | tubing carpet gone; `lifts` 8 to 7 in the index, goes with the merge |
| black-mountain | c25133859291 | on hold: drops Drop Off (773007177) and Sweet (773007193) without two resort sources; its four double blacks are live as b042ce30788a |

## Every ratings file against the live maps (2026-12-23)

All 954 live maps with a ratings file, read between 03:41 and 03:53 UTC, compared with the files on main (after #617,
#641, #642 and #643) by level and colour, with the renames in the config applied. That is what missed Black Mountain
before: its file used names that only the config ties to the live lines. The files on the four working branches were
compared the same way.

No run needs a new copy. What the comparison showed:

| Mountain | Run | Why no copy |
| --- | --- | --- |
| resort-hebei-504760 | D1, D4, D5 (1313133980, 1313133979, 1313133978): black on live, double black in the file | listed as unconfirmed (area D, second building phase); the rebuild 3fbc7b1710c1 in the table above has them |
| aprica | B del Palabione (1464579325), 48 m: red on live, also carries black C | shared stretch, keeps the easier |
| goldeck | 5b Glocknerblick (328854963) | false alarm: the comparison took it for 5a; red is right |
| skimore-oslo | Heimdal (129625316), upper 348 m | live is cut at Tyr, the lower part is black; main's file still has the uncut line, ne2 has the new one |
| belle-neige | Blizzard (360610273) | was open, now live as double black |

Not covered: runs whose name, number or line id is not in the file under any name we know. Five more maps use another
sign scheme on live than in the config (changbaishan-international, muju-deogyusan, resort-hebei-10ae86, sahdag,
shymbulak); compared separately by matched names, nothing easier on live.

## Maps A to L that rested on a skimap.org copy, checked on the resorts' own sites (2026-12-23)

192 mountains (ids a to l) had a ratings file whose only source was a copy of the map on skimap.org. For each, the
resort's own current map, run list or status page was looked for (robots.txt first, no consent clicks, about 10 minutes
each). 69 could be compared with a source of the resort's own or of its tourist office; 14 of those had a run too
easy on live. A run was only ever made harder; what is easier on the resort's page is noted in the ratings file.

| Mountain | Build in preview/data | Run |
| --- | --- | --- |
| asarigawa-onsen | 89c2907e72e0 | the Blue Course (506717456), no name on our map: green to black |
| hakuba-cortina | 63c9348bf16c | branch of Ipponmatsu (1453336419), no name: green to red |
| idre-fjall | 76f1509086eb | Gondolsvängen: green to blue (blue in the resort's list, green in its drawing) |
| banff-sunshine-village | 74c67a46091b | Standish, three lines: blue to black |
| loveland-basin | 747aae5795bc | Porcupine Saddle: black to double black |
| canyon-red-deer | withdrawn | Deerfoot (971533251) stays green: the printed list says black, the drawing green, and it is 21 % at its steepest 50 m |
| alta-snowbird, bogus-basin-mountain-recreation, bretton-woods, gunstock-recreation, burke, lookout-pass, brian-head, crystal-mountain-michigan | 9d8b5fc5af0a, 8b870482082b, 28c3efa8d7d0, e4c5e263b074, 232463fd5249, 5c1fde914c19, 8ffdd0496038, adaeac3eee33 | see `changes` in each ratings file |

All but Canyon are live since 2026-12-23.

**Unnamed lines.** Comparing by name misses a run that has no name on our map; that is how Asari's black Blue Course
stood there green. After that, all 192 maps were searched for unnamed lines of the easiest level, at least 700 m long
and
13 % steep: 37 lines on 21 maps. Borovets, Hakuba Iwatake, Hodaigi and Ani were compared with the resort's map and are
right.
Still open: feuerkogel 330769243, and the lines on maps without a readable source (hochzillertal-hochfugen,
gstaad-saanen-rougemont, hochkossen-unterberghorn, kolasin-1450, les-deux-alpes, jasna-low-tatras, las-lenas,
cerro-catedral, les-monts-d-olmes, hirmentaz-les-haberes, chabanon, bernex, betelberg). Shorter unnamed lines, and
unnamed
blue lines on North American maps, were not searched.

**Compared (69):** alta-snowbird, aletsch-arena, banff-sunshine-village, lake-louise, jackson-hole, branas,
bogus-basin-mountain-recreation, folgarida-marilleva, bretton-woods, idre-fjall, les-orres, holiday-valley, alyeska,
lutsen-mountains, loveland-basin, dodge-ridge, brian-head, bolton-valley, homewood, crystal-mountain-michigan,
cranmore-mountain, bromley-mountain-bromley-mountain, apex-mountain, borovets, burke, gunstock-recreation, lookout-pass,
berkshire-east, bristol-mountain, gransnow-okuibuki, horseshoe-valley, hiihtokeskus-himosvuori, bachledova-dolina,
hassela, devil-s-head, bradford, alpe-cermis, beaver-valley, liepkalnis-lipowka, canyon-red-deer, bergeralm, feuerkogel,
espot, crabbe-mountain, dagmar, charlotte-pass, bjorkliden, hodaigi, hakuba-iwatake, beech-mountain, biwako-valley,
kandatsu-kogen-kandatsu-kogen-suki-ba, hakuba-cortina, isaberg-hestra, dynaland, crevoux, aizu-kogen-daikura,
fujimi-panorama, grovelfjall, blanche-takayama, calabogie-peaks, kashimayari-snow, fairview-hill,
kitashiga-komaruyama-kitashiga-komaruyam, fjatervalen, asarigawa-onsen, kuzuryu, hakuba-sanosaka-snow, ani-mt-moriyoshi.

**Only partly confirmed (2):** axalp (the resort gives totals per colour, they fit), aizu-kogen-takahata (the resort
lists
the same ten courses with steepness, no levels).

**No run list found, but the copy is the 2025-26 or 2026-27 edition, or the list has no levels (11):** big-sky,
jasna-low-tatras, hemavan, font-romeu-pyrenees-2000-font-romeu, buttermilk, hachikogen, areches-beaufort,
black-mountain, brevent-flegere-chamonix, les-grands-montets, balme-vallorcine.

**No permitted or readable source found (110):** les-sybelles, crested-butte-mountain, estacio-d-esqui-baqueira-beret,
beaver-creek-arrowhead-mountain, les-deux-alpes, keystone, cerro-catedral, gore-mountain, hochzillertal-hochfugen,
great-divide, auron, beidahu, afton-alps, hunter-mountain, bridger-bowl, attitash-mountain, hirmentaz-les-haberes,
cypress-mountain, belleayre-mountain-center, cascade-mountain, china-peak-mountain, chapelco, las-lenas, jiminy-peak,
chabanon, diedamskopf, dombay, les-monts-d-olmes, alpine-valley-michigan, hidden-valley-pennsylvania, blafjoll,
cherry-peak, goldeck, forni-di-sopra, leukerbad-torrent, domobianca, liberty-mountain, bernex, gstaad-saanen-rougemont,
blue-knob, betelberg, jack-frost-mountain, chicopee, big-boulder, hidden-valley-missouri, crotched-mountain-ride,
brandywine, dundret-gallivare, kubinska-hola, kongsberg, brunni-holzegg-rotenflue, lakeridge, lackenhof-otscher,
laajavuori, filzmoos-neuberg, lemelette, glen-eden, hochkossen-unterberghorn, de-mont-edouard, chantecler,
blacktail-mountain, aomori-spring, honokidaira, estacion-esqui-antillanca, confin-san-bernardino, boston-mills,
los-puquios, kolasin-1450-kolasin-1450-rezort-1450, huff-hills, elysian-gangchon, centre-vorlage, bjorli-skisenter,
bardonecchia-jafferau, grandeco-snow, fox-peak, colere, hornerbahn-bolsterlang, hockley-valley, harper-mountain,
gressoney-saint-jean, camurac, jochgrimm-passo-oclini, hidden-valley-highlands, badger-pass, arctic-valley, iox-arosa,
annaboda-storstenshojde, la-bresse-lispach, grasgehren, la-tuque, hochwang, borgafjallbackarna,
las-araucarias-formerly-llaima, edelweiss, agnasbacken, jiigatake-snow, fairmont-hot-springs, alpe-devero,
katashina-kogen, hocheck-erlebnisberg-oberaudorf, crevacol, echo-valley-washington, eastlink-park, le-granier, hilltop,
liptovska-teplicka-smreciny, centar-ravna-planina-pale-center-ravna-p, fulufjellet-alpinsenter, ausblick-hill,
hornindal-skisenter. Among the reasons: the site refuses automated
clients or names Claude, robots.txt could not be read, the plan is an Intermaps one, the domain is for sale, or no page
shows levels. For the smallest hills (among them iox-arosa, lemelette, los-puquios, elysian-gangchon, ausblick-hill,
edelweiss, grandeco-snow, katashina-kogen) not every one got its own search. Their files stay as they are.
Live mountains M to Z with no ratings file, checked on `claude/hand-check-ny`, from 2026-12-23: `rosskopf` (done, every named
run agrees), `roundhill-field` (done, the resort's map is the 2018 one, one run harder), `pitztaler-gletscher` (stays as live:
table on the resort's page, possibly fed by Intermaps, not used). The rest is not started.
Done on `claude/hand-check-aerial`, 2026-12-22 (ratings files only, maps not rebuilt yet): Intermaps replaced by the
resort's own map or list for `weinebene`, `bad-kleinkirchheim`, `turracher-hohe` and `katschberg-aineck`.
`embergeralm` has no permitted source: the resort shows its pistes only through Intermaps, so its ratings stay as live.

Being checked now on `claude/hand-check-aerial`, claimed 2026-12-22: live mountains with no ratings file on any branch, one
at a time, best known and most runs first (ratings files only, maps not rebuilt yet): Wolf Creek (`wolf-creek`, done), Klínovec
(`skiareal-klinovec`, stays as live, no permitted source: klinovec.cz refuses automated requests, neklid.cz's robots.txt bars all, the partner resort shows only an Intermaps plan), Dollar Mountain (`sun-valley-dollar-mountain`, done), Phoenix Park
(`pheonix-park`, stays as live, not checked: the resort's site phoenixhnr.co.kr is blocked from the session's network), Geilo
(`geilo-viken-5acf20`, done). Then ten more, claimed 2026-12-23, in this order: L'Audibergue (`l-audibergue`, done), Mount Lemmon
(`mount-lemmon-valley`, stays as live, not checked: the resort's page says a trail map will be added soon), Porcupine Mountains (`porcupine-mountains-winter-sports-comple`, done), Porters (`porters`, stays as live, not checked: the resort's only map is an image its robots.txt bars),
Buchensteinwand (`buchensteinwand-pillersee`, done), Bald Mountain, Idaho (`bald-mountain`, stays as live, not checked: no trail map or run list found on the resort's site), Champorcher (`champorcher`, done), McCauley
Mountain (`mccauley-mountain`, done), Mount Cheeseman (`mount-cheeseman`, done), Ovronnaz (`ovronnaz`, done). Then ten more, claimed 2026-12-23, in
this order: Fanningberg (`fanningberg`, done), Loup Loup (`loup-loup-bowl`, done), Fageralm (`fageralm`, done), Kreischberg (`kreischberg`, done),
Großeck-Speiereck (`groeck-speiereck`, done in part: only Almabfahrt St. Michael, the resort's map needs a cookie consent), Leysin (`leysin`, done), Gulmarg (`gulmarg`, stays as live: gulmarg.org shows no run ratings, and the resort's maps have none), Kasprowy Wierch (`kasprowy-wierch`, stays as live, not checked: the lift company's site pkl.pl fails the certificate check from the session, and the national park's page gives no ratings),
Detroit Mountain (`detroit-mountain`, done), Howelson Hill (`howelson-hill`, done). Then ten more, claimed 2026-12-23, in this order:
Arai (`arai-snow`, done), Lagazuoi - 5 Torri (`lagazuoi-5-torri`, done), Großer Arber (`groer-arber-velky-javor`, stays as live, not checked: the resort's map is Intermaps only and its pages give no colours but the World Cup run, black as on live), Ifen (`ifen`, done, no change), Vall de Núria
(`estacio-de-muntanya-vall-de-nuria`, done, no change), La Féclaz (`la-feclaz`, done, no change), Hyland Hills (`hyland-hills`, not checked, the operator's site refuses AI agents), Bryce (`bryce`, done, no change), Ål (`al-skisenter`, done), Ascou (`ascou`, done, no change), and Marmolada (`marmolada`, done, no change), kept by this session as agreed with the controller.

Claimed 2026-12-23 by the same session, ratings only, maps not rebuilt: Jinshanling (`resort-hebei-c5960e`, stays as live, not checked: no permitted source found), Hillberg
(`hillberg`, stays as live, not checked: no permitted source; the site shows no trail map or run list), Kolašin 1600 (`kolasin-1600`, done), Fanpark Bobrovy Log (`fanpark-bobrovy-log`, stays as live, not checked: no permitted source; the site loads its map from a path its robots.txt closes), Gorny Vozdukh
(`gorny-vozdukh-mountain-air`, done), Blåsjöns Fjällanläggning (`blasjons-fjallanlaggning`, done), Huaibei
(`beijing-huaibei-international`, stays as live, not checked: no permitted source found), Lagorai (`lagorai`, done, no change), Khabarskoye (`resort-nizhny-novgorod`, done) and Le Chazelet
(`le-chazelet`, done, no change).

Claimed 2026-12-23 by the same session, ratings only, maps not rebuilt: Chaillol, Chalhòl (`chaillol-chalhol`, done, no change),
Divisadero (Formerly Cerro El Fraile) (`divisadero-formerly-cerro-el-fraile`, stays as live, not checked: the resort's own address does not answer and no other permitted source was found),
Grand Sunpia Inawashiro (`grand-sunpia-inawashiro`, stays as live, not checked: no permitted source found; other sites say its lifts last ran in 2020),
Cuiyunshan Galaxy (`resort-hebei-aad9d1`, stays as live, not checked: no permitted source found),
Beijing Yuyang International (`beijing-yuyang-international`, stays as live, not checked: no permitted source found),
Dry Hill (`dry-hill`, stays as live, not checked: the resort's site shows no trail map or run list),
Engstingen (`engstingen`, done, no change),
Laiyuan Qishan Ski Resort (`resort-hebei-b2201b`, stays as live, not checked: no permitted source found),
Duolemeidi Ski Resort (`resort-hebei-d6b4a4`, stays as live, not checked: no permitted source found),
Kamenny Mys (`resort-khanty-mansi`, stays as live, not checked: no permitted source found).

Claimed 2026-12-23 by the same session, ratings only, maps not rebuilt: Anilio-Metsovo (`anilio-metsovo`, done, no change),
Arena Platoș (`arena-platos`, stays as live, not checked: the resort's map draws every run in one blue and has no difficulty key),
Brusson (`brusson`, done, corrected copy on the preview (Estoul Gigante red)),
Chamois (`chamois`, done, corrected copy on the preview (green to blue by Lago Lod)),
Didveli (`didveli`, done, corrected copy on the preview (Didveli 1 and 2, Nodo, Shno blue)),
Auronzo (`auronzo`, done, no change),
Ski&Bike Špičák (`bike-spicak`, done, no change),
Bílá, Bila (`bila-bila`, done, no change),
Bublava (`bublava`, stays as live, no permitted source (the resort's sites do not answer)),
Ski Center Stara planina (`center-stara-planina`, done, corrected copy on the preview (children's park blue)).

Claimed 2026-12-23 by the same session, ratings only, maps not rebuilt: Antagnod (`antagnod`, done, corrected copy on the preview (carpet runs green to blue)),
Ski areál Kyčerka (`areal-kycerka`, children's pieces blue, corrected copy on the preview),
Bouřňák (`bournak`, checked against the resort's table, no change),
Cerkno (`cerkno`, stays as live, no permitted source (the resort's sites could not be read or refuse AI agents)),
Deštné v Orlických horách (`destne-v-orlickych-horach`, checked against the resort's map, no change),
Biberwier - Marienberg (`biberwier-marienberg`, harder in places, corrected copy on the preview),
Ski centrum Drozdovo (`centrum-drozdovo`, stays as live, no permitted source (the resort's sites do not answer)),
Imajo 365 (`365-imajo-365`, one part harder, corrected copy on the preview),
Brunni-Haggenegg (`brunni-haggenegg`, harder in places, corrected copy on the preview),
Col de Marcieu (`col-de-marcieu`, checked against the resort's plan, no change).

Claimed 2026-12-23 by the same session, ratings only, maps not rebuilt: Fajtův kopec (`fajtuv-kopec`, stays as live, no permitted source (www.skivm.cz lists its runs by length only)),
Long Lake (`long-lake`, stays as live, no permitted source (the run map is in a folder its robots.txt bars)),
Brunnalm / St. Jakob (`brunnalm-st-jakob`, one short run harder, on the preview),
Ådneram Skitrekk (`adneram-skitrekk`, stays as live, no permitted source (the resort's sites do not answer)),
Ankogel Mallnitz (`ankogel-mallnitz`, stays as live, no permitted source (the site shows its runs only through Intermaps)),
Charmant Hiuchi Snow (`charmant-hiuchi-snow`, three runs harder, on the preview),
Dalirnir tveir (`dalirnir-tveir`, done by ne2),
Station de ski du Mont-Bellevue (`de-du-mont-bellevue`, done by ne2),
Elatohori (`elatohori`, done by ne2),
Hohwald Beatenberg (`hohwald-beatenberg`, two carpet pieces green to blue, on the preview).

Claimed 2026-12-23 by the same session, ratings only, maps not rebuilt: Yawata Highland 191 (`191-yawata-highland-191`, stays as live, the resort's course map has no key to its colours),
3-5 Pigadia (`3-5-3-5-pigadia`, checked against the resort's list and map, no run too easy),
Hakuba 47 (`47-hakuba-47`, checked against the resort's map, no change),
Aeschiallmend (`aeschiallmend`, checked against the resort's map, no change),
Aizukogen Nango (`aizukogen-nango`, one long run harder, on the preview),
Altay Alps (`altay-alps`, stays as live, no permitted source (no resort site found that answers)),
Amden Arvenbüel (`amden-arvenbuel`, checked against the tourist office's panorama, no run too easy),
Amihari Onsen (`amihari-onsen`, stays as live, no permitted source (the operator's robots.txt answers 403)),
Ski areál Přemyslov (`areal-premyslov`, checked against the resort's list of three runs, no change),
Bald Mountain (`bald-mountain`, checked against the hill's map, no change),
Ski base Chunkurchak (`base-chunkurchak`, stays as live, no permitted source (a web page came back in place of robots.txt)).

A to L again, 2026-12-24 (`claude/list-readings`), with addresses from web searches. All 184 unchecked mountains were compared
with their ratings files first: nothing on live is easier than its file.

- Gerlosstein (`gerlosstein-hainzenberg`): read on the Zillertal Arena's own 2025-26 map. Two links blue to red.
- Yawata Highland 191 (`191-yawata-highland-191`): read by place after all; the map still has no key to its colours. Two short links
  off the black course C red to black.
- Hakuba 47 (`47-hakuba-47`): a second official map (Goryu and 47 together, 2025-26) agrees; now fully rated.
- Lus-la-Jarjatte (`lus-la-jarjatte`): every run agrees with the tourist office's map, a drawing of 2014.
- Borgafjäll (`borgafjallbackarna`): the resort's own map found; live is on the harder side (rebuild queue 740).
- Hida Funayama Arkopia (`hida-funayama-snow-arkopia`): closed for good. The city of Takayama's newsletter of March 2023 calls it the
  last season and speaks of the closing of the ski area. Still on live: the owner's or the controller's decision. Second source above.
- Kusatsu Onsen (`kusatsu-onsen`): the Japan Tourism Agency's texts (www.mlit.go.jp) give a level for three slopes only; the one we name,
  夏道コース, is intermediate there as on live.
- Hochlitten (`hochlitten-riefensberg`): a search result of the Bregenzerwald page says all pistes are blue; no list by run. Stays as live.
- Leysin (its map lies on a host closed to us), Bortelid (its map page shows only cross-country tracks), Fideriser Heuberge (the plan
  is gone from the canton's site, and heuberge.ch has no readable robots.txt): stay as live.
- Searched without finding an official source: Gausta, Gålå, Klimpfjäll, Lecht, Kartepe, Kraličák, Figura Praděd, Litmanová,
  Hochfelln, Budor, Dry Hill, Greenpia Onuma, Ogna Hotaka, Kyowa and Les Entremonts.
- Grong (`grong-skisenter`): the resort's site has no ski map.

Unchecked mountains without a ratings file, 2026-12-24 (`claude/rating-checks-dec24`), by number of lifts. Read on the resort's own map or list;
the full reading and the source are in `tools/official/<id>.json`. All were compared with the live map.

- Every run as on live, or live on the harder side: Tambara Park (`tambara-park`), Yabuhara Kogen (`yabuhara-kogen`), Štrbské Pleso
  (`strbske-pleso`), Schwarzsee (`schwarzsee`), Vassfjellet (`vassfjellet-skisenter`), Nesselwang (`nesselwang-alpspitzbahnen`),
  Postalm (`postalm`), Mitterdorf (`mitterdorf`).
- Weißsee Gletscherwelt (`weisee-gletscherwelt`): the way from Grünsee down to Enzingerboden was blue or a red guess and is a ski route
  on the resort's map; the west way at the Medelz chair too.
- Wispile (`wispile-gstaad`): the top of run 63 was blue and is red; the run from Bodme to the valley is black in its upper part.
  For the rebuild: cut 95407380 where the blue 62 joins; the map has the lower part blue.
- Sapporo Kokusai (`sapporo-kokusai-skiing`): Echo is advanced in the course list and red on the map: black, the harder.
- Milzkalns (`milzkalns`): three greens are blue on the resort's map. Our names there (easy, novice and so on) are levels, not names.
- Platak (`platak`) and Vivaldi Park (`vivaldi-park-skiworld`): the guesses Telekit and two pieces of Classic have a rating of the resort.
  Vivaldi's Funky is one class easier in the list than on live: at the rebuild.
- Runs we showed and the resort does not, left out in the settings (`drop_ways`): Rock and its lift at Vivaldi Park, "not operated
  since 2024/25" in the resort's list; the Gschlösslbahn at Postalm with its two runs, on neither the map nor the written list; the
  Tauernmoos lift at Weißsee with 209911899 and its two side pieces, on neither the map nor the lift status list.
  Postalm's 1011498025 is red: the written list gives the Welserlift two red pistes, the map one, so the steeper blue one goes up.
- OPEN, stays as live: Vallåsen (`vallasen-hallandsas`). The resort's winter map (October 2024, still on its home page) has skiing at
  two lifts only: run 9 (green, our Halmstad) at D Sleipner, and run 8 (blue) with the park at C Hugin. A and B (our Malmö and København)
  are grey with a bicycle sign; Helsingør, Laholm and Helsingborg and nine runs of ours are not on it. The page (one page, read again 24 Dec
  2026) speaks of "our chairlift" and "the button lift", and its two webcams are Hugin and Sleipner, but no sentence says that the other
  lifts stand still in winter. To hide nine of ten runs, it needs one: the resort's opening news, or an answer from the resort.
- Stay as live: Oberwiesenthal (`oberwiesenthal`, the resort's list has numbers and colours, and its colours fit, but the plan is
  Intermaps), Gausta (`gausta-skisenter`), Ofterschwang (`ofterschwang-gunzesried`, Intermaps), Peuramaa (`peuramaa`, the map lies on a host
  closed to us), Skeikampen (`skeikampen`) and Radstadt-Altenmarkt (`radstadt-altenmarkt`), whose pages carry no map or list we can read.

### Ratings files for the second group (2026-12-24)

14 mountains read on the resort's own map or list, with a file in `tools/official`. Second reader (blind) for each one that changes.

- Muntele Mic (`muntele-mic`): too easy on live. Vâlsanu, Piticot (the resort's 2) and two links were blue and are red; Nordica is a black
  line on the map, with a red disc and red in the list: black, the harder.
- Rokytnice (`skiareal-horni-domky-lysa-hora`): the top of the black 4 was red. Missing on our map: 2 Křížek, 5a, 1a and the red way from the
  A3/A4 base to the Lysá hora chair.
- Paseky nad Jizerou (`paseky-nad-jizerou`): Potůček was blue and is red. No blue way reaches the bottom of the Paseky chair, on the resort's
  map too. Missing on our map: 9 Zvonička (red).
- Rangger Köpfl (`rangger-kopfl`): the run at the practice lift was green and is blue. One of the red runs 2 and 3 is missing on our map.
- Yuzawa Kogen (`yuzawa-kogen`): the unnamed chair 1238347536 is on neither the map nor the lift list: left out. OPEN: the Romance lift
  404929201 with 504419764 is on neither as well, but 504419763 starts at it, and its lower part is a green run on the map: stays as live.
  For the rebuild: cut 504419763 where Komakusa joins, then leave out the lift with the piece above; cut 1238347541 where 1238347545 joins it, 206 m from its top,
  and draw the resort's real Suzuran course below (500 m, 70 m of drop, 7 degrees at most, a beginners' way round the steep part). Until
  then the whole line is red as a guess, green before: its top is red on the map, and its lower part (257 m, 34 % over 202 m) is not where
  Suzuran runs. So beginners get no way to the Express lift 404929198 for now; the real course brings it back.
- Palcall (`palcall-tsumagoi-hotel`): the 2nd duo lift 92183475 is on neither the map nor the lift list: left out. OPEN: the 5th quad
  92183478 is on neither as well, but four runs end at it: stays as live.
- Strážné (`skiareal-strazne`): Kotva (471124583) and Pod Starou školou (471124582) are red on the map and in the list, black on live: easier at the rebuild (two readers). The three short runs beside them (471124578, 471124579, 471124580) stay black: the map does not clearly show them.
- No change: Karlov (`skiarena-karlov`; 13, 14 and lift J missing on our map), Master Ski (`master-lesser-poland-voivodeship-eec299`),
  Plešivec (`skiareal-plesivec`), Tateyama Sanroku (`tateyama-sanroku`; the black top of Paradise missing), Sugadaira Davos
  (`sugadaira-kogen-davos-hill`), Mijanès (`mijanes-donezan`), Małe Ciche (`stacja-narciarska-mae-ciche`).
- For the rebuild: Postalm lacks the blue way from the Stroblerlift base back to the Welserlift.
- Stay as live, no map or list we can read or match: Bortelid (`bortelid-skisenter`, its pictures are on a closed host), Stelvio
  (`passo-stelvio-stilfserjoch`), Wolzenalp (`wolzenalp`, summer map only), Mladé Buky (`mlade-buky`), Mönichkirchen
  (`monichkirchen-mariensee`, Intermaps), Okunakayama (`okunakayamakogen`, map in a closed folder), Tegelberg (`tegelbergbahn`), Hermon
  (`mount-hermon-centro-de-esqui-monte-hermo`) and Visegrád (`nagyvillam-sipalya-visegrad`), whose robots.txt refuses us.

### Ratings files for the third group (2026-12-24)

15 mountains read on the resort's own map or list, with a file in `tools/official`. Second reader (blind) for each one that changes.

- Too easy on live, raised: Stryn (`stryn-vinterski`), the first hill of the main run, blue to red, still a guess; Valdres
  (`valdres-alpinsenter`), Fjellstølløypa, green to blue; Šachty (`sachty`), Petruška, green to blue.
- Laskowa (`stacja-narciarska-laskowa-kamionna`): the resort's plan draws no green run. 158025469 and 158025483 are red and 158025481 is
  blue, all three as guesses, because the plan (2 is red) and the list (2 is easy) disagree and our lines do not match the plan clearly.
  The Polsport lift 158025302 and run 158025467 are on neither the plan nor the typed list of lifts: left out.
- A guess until now, rated by the resort: Auriga at Réallon (`reallon`), blue; the inner loop of Skyfront at Winghills (`winghills-shiratori`), green.
- Easier at the rebuild (two readers): Stryn's main run 1117992304, black to red; C2 257625743 at Winghills, red to green; Brøtaløypa and
  Ruudløypa at Valdres, ski route to black; 972884255 and 1414327918 at Alpe di Mera (`scopello-alpe-di-mera`), red to blue.
  Not sure enough: Stryn's 1117992310 and 1117992303 are probably the blue Nakkjen; red kept.
- No change: Malinô Brdo (`malino-brdo`), Sogndal (`sogndal-skisenter`), Okushiga Kogen (`shiga-kogen-okushiga-kogen`), Soszów (`soszow`),
  Marbachegg (`marbachegg`), Opalisko (`zavazna-poruba-opalisko`), Naspa (`naspa-garden-nasupa-suki-gaden`), San Vito (`san-vito-di-cadore`).
- For the rebuild, missing on our maps: B4 at Winghills; Steindalstraséen at Stryn; Fjellparkløypa and Danebuløypa at Valdres; Aquila at
  Réallon; I Prati at San Vito; the lower green 2 and green 10 at Sogndal; 9 at Šachty. Naspa's C 504418451 and D 504418450 are hidden on our
  map and are in the resort's list: may come back. Šachty: cut Turistická where Nová joins, red 2 on the map from there.
- Skálafell (`skalafell`) is closed the whole winter ("Lokað er í Skálafelli í vetur", skidasvaedi.is, 24 Dec 2026). Not changed.
- Stay as live, no map or list we can read: Olešnice (`skiareal-olesnice-v-orlickych-horach`), Schöneck (`skiwelt-schoneck`), Paljakka
  (`paljakan-matkailu-ja-hiihtokeskus`), Rieseralm, Zadní Telnice, Tylicz, Salla, Rittner Horn, Spring Mountain (refuses us), Wakasa Hyonosen,
  Sveitsi, Owani, Zinkenlifte, Yamaboku, Olos, Manganui, San Vigilio, Oguna Hotaka, Mizuho Highland, Sauda, Tyin-Filefjell, Tengendai,
  Megahira, Minenohara, Volda, Turufjell, Fačkovské sedlo and Val d'Aveto.

### Ratings files for the fourth group (2026-12-24)

Nine mountains read on the resort's own map or list, with a file in `tools/official`. Second reader (blind) for each one that changes.

- Too easy on live, raised: Prali (`prali`): 298234729 blue to black (1a), Bric Rond 298234721 red to black (3), 298234719 blue to red (1b),
  298234717 red to black as a guess (1c), Pista Baby green to blue (same level). Siglufjörður (`siglufjordur`): 664498769 green circle to red,
  664498766 along T-lyfta green circle to red as a guess.
- Siglufjörður was drawn with North American signs although the resort uses piste colours: `"scheme": "eu"` is now in its config. The
  Icelandic maps `dalirnir-tveir`, `stafdalur` and `skalafell` have no scheme either: to be checked.
- A guess until now, rated by the resort: 10 Meraftaløypa øvre at Strandafjellet (`strandafjellet-skisenter`), red, and the last stretch
  1117075263, green because green 7 really uses it (7 green, 12 and 16 red).
- Easier at the rebuild (two readers): Oro and Pra Rond at Prali and Spike Line 503411266 at Togari Onsen (`togari-onsen`), black to red.
- No change: Ciampedie (`vigo-di-fassa-ciampedie`), Niederau (`niederau-wildschonau`), Sauda (`sauda-skisenter`), Wiriehorn (`wiriehorn`),
  Hummelfjell (`rros-alpinsenter-hummelfjell`; the resort's page says that its left lift and the two runs there are closed).
- For the rebuild: Prali's blue 298234723 should end at the top of the Alpet lift, below that it is probably red 6; 3a, 6b, 6c and 6d are
  missing on our map. Togari: 9 Neck line and 15 Whisker line are missing. 503411268 is shared by red 6 and the green beginners' way.
- Stay as live, no map or list we can read: Vrådal, Turufjell, Woodward, Tanigawadake (its map has no ratings), Cerkno, Trafoi,
  Ankogel, Malenovice, Rathvel, Rein in Taufers, Skeikampen, Volda, Tyin-Filefjell, Sirdal, Yokoteyama, Zinkenlifte, Ventasso, Grosseck-Speiereck
  (stays "partial").

### The partly checked ones, first part (2026-12-24)

Ratings files marked `partial` that one more source could complete.

- **Completed from a source already read:** charmant-hiuchi-snow, brunnalm-st-jakob, aizukogen-nango, hohwald-beatenberg, aeschiallmend. No rating changed.
- **Read new, with a corrected live copy** (harder, or a guess settled): yuzawa-park-yuzawa-paku-suki-ba (one run was two levels too easy), minowa, tanvaldsky-spicak, pelion-agriolefkes-centre, tarmaby, sorochany.
- **Read new, no copy:** makov-kasarne.
- **For the rebuild:** minowa: drop the A lift and its five runs (`drop_ways`) and cut the upper half of E.T in the same rebuild, or the connection test fails. Yuzawa Park: draw the top of パノラマ. Pelion: cut 170305654 at its top. The easier levels are in the files of pelion, tarmaby, sorochany and makov-kasarne.
- **Signs:** all Icelandic maps now have `"scheme": "eu"` in the config. Skálafell's operator says it in words; for Dalirnir-Tveir and Stafdalur
  nothing readable from the resort shows it, and Hlíðarfjall and Oddsskarð (not built yet) were not read, so the reason stands in the config (`scheme_note`): every Icelandic area
  that could be read uses piste colours, and each sign only gets as hard or harder.
- **No readable source:** patscherkofel (typed list without colours), saas-almagell, drozdovo, wintersport-arena.com, embergeralm, Røldal, Tiffindell.
- **Left partial for the reason stated in the file:** leysin, amden, pigadia, yawata, kandersteg, premyslov, ascou, chaillol, le-chazelet, lus, sun-valley-dollar, wolf-creek, vallåsen.

### Steep guesses on maps without a complete file (2026-12-24)

74 runs shown as a guess at green or blue where our terrain is over 15° for 30 m, on maps with no ratings file or a partial one. Read
from the steepest down.

- **Rated by the resort, two readers (second one blind), with a corrected live copy:** `miyagi-zao-shiroishi` (three runs were two levels too
  easy, one of them without a guess mark), `sam-hakusan-ichirino`, `rldal-skisenter`, `trafoi`. From the resort's text only, still a guess:
  `pontechianale`.
- **Read, live is right:** `kyowa-snow-park`, `winterwelt-rehefeld`, `zoblen-schattwald` (typed list, partial).
- **No level for the run from the resort; one level harder as a guess.** Its own site was opened and gives none: heutal (1025470222 only), unterberg,
  liftanlagen-oberwilhams, mount-lyford-alpine, groeck-speiereck, oi-qaragai, wakasa-hyonosen, sunnmrsalpane, gausta-skisenter. Its site refuses us:
  amihari-onsen. No address known, so not read: resort-sichuan-4bed4a, polytech, stavtjorn.
  Limits: green over 20°, blue over 27° on the steepest 30 m, by 2° or more; or the limits for green in `steep-missed-ne2.md`. Großeck is only
  0.3° over; it was raised because the run may be part of red 1b.
- **A guess made from steepness alone never closes the only easy way.** One exception: 30° or more on the steepest 30 m is raised even then,
  because an easy direction down that is the worse error.
- **Left easy for that reason, read these first when a source turns up:**

  | Mountain | Way | Length | Shown | Steepest 30 m | Only easy way of |
  | --- | --- | --- | --- | --- | --- |
  | `heutal` | 419948913 | 1,118 m | blue | 28.4° | Wildalmlift, Gimplinglift |
  | `les-entremonts` | 204768478 | 349 m | blue | 27.9° | Prés |
  | `base-chunkurchak` | 322495809 | 265 m | green | 24.3° | Yellow |
  | `altay-alps` | 542759155 | 223 m | green | 22.5° | Старт to Карусель 1 |

- **Read later the same day, see the next section:** `tanay` and Altay's 542759161.
- **For the rebuild:** Røldal: cut 543781547 at the junction at 960 m (above red, below green; the live copy has the cut). Ichirino: cut
  452826534 just after its second crossing under the gondola (above red, below green). Trafoi: 244924533 from the branch down. Valdres
  (`valdres-alpinsenter`): lift 665147909 is Fjellstølheisen (aurdal.no).
- **Blue guesses of 15 to 27° without a level from the resort, left as they are** (what was opened and when: `own-site-opened.md`): Leysin, Olos, Cerkno, Kartepe, Saint-Grée, Val d'Aveto, Rein, Sarn,
  Vigla, Schuttannen, Saint-Cergue, Sonntag-Stein, Hagenberg, Radstadt, Rittner Horn, Zinkenlifte, Sainte-Anne, Schöneck, Fideriser Heuberge, Lecht.

### Steep runs without a guess mark (2026-12-24)

Green over 20° or blue over 27° on the steepest 30 m, no guess mark, on maps without a complete ratings file: 37 of 1,961 runs measured
(226 maps). Six are settled by the resort (Sun Valley Dollar 3, Kyčerka 2, Yawata 191), four are at places that do not operate (Grand
Sunpia 3, Divisadero). The other 27 were first judged by our terrain alone, before every resort's own site had been opened. That was a mistake: seven of
those sites give the levels. The result now:

- **Rated by the resort** (map or list, two readers, the second one blind), guess mark off: Owani 505918474 (black), Okutadami 627205978, Seymour 452859424
  and Mt. T 503094305 (green), Nayoro 513101460 (green), Altay Alps 542759165 (red). Mt. T 503094297 and Megahira 451787833 are green at the resort too.
- **Whole mountains read again for that reason:** `tanay` (14 of 19 runs were a level or two too easy; the lower part of run 4 is black, ours had it
  green), `altay-alps`, `owani-onsen-international`, `nayoro-piyashiri` (513101457 is black). The live map was right at `mt-t`,
  `hakusan-senjo-onsen-seymour` and `megahiraonsen-megahira`.
- **No level from the resort, one level harder as a guess** (2° or more over, and not one short spike): Sun Valley Dollar Lombard Street 776091010 (22.4°,
  56 m of it over the limit; not on the resort's list), Sirdal 48483670 (22.2°; the site is dead).
- **No level from the resort, guess mark only** (under 2° over, or a spike of about 15 m). Site opened, none given: Gulmarg 1358174206, Oi-Qaragai 1583602229,
  Sun Valley Dollar 776091021, Pontechianale 768080994. Site or its map closed to us: Edelweis 1019542401, Mount Hermon 95227416, Sainte-Anne 261281763,
  Teton Pass 1213982827, Amihari 871516302, Vigla 170363057. Site dead: Raggal 132192463, Sirdal 339253228. No address known, not read: Sichuan
  1524517520, Katashina 127637542 and 503126369.
- **Nayoro Piyashiri 513101460 (green, 2,073 m):** 145 m below the top the line as drawn drops 40 m in 70 m (45°), over a real bank inside the area closed to
  skiers. On the resort's map the run goes round it on the north side. Urgent row 835 in `rebuild-queue.md`.
- **Altay Alps 542759157 and 542759156** are probably the green practice slope and a blue run; the match by place is not certain, so they keep the mark.
- **Katashina Ogna Hotaka Snow** (武尊スキー場) had the address of another mountain in our config, `oguna-hotaka`. It is corrected there and taken out here. Its own
  site was not found by one web search; whether it still operates is not known.

**A guess mark counts in directions as one level harder** (`level()` in `src/routing.js`). So a mark alone can close a way, and raising a run
that keeps its mark counts two levels. Compare ways with that rule, not with the drawn level `d` alone.

Claimed 2026-12-24 (aerial, #815, branch `claude/aspen-check`): Aspen Snowmass (`aspen-snowmass`), Aspen Mountain (`aspen-mountain`) and Vail (`vail`, stored list only), the full check A to G on the live maps, one at a time.
Claimed 2026-12-24 (aerial, #809, branch `claude/jackson-hole-check`): Jackson Hole (`jackson-hole`), the full check A to G on the live map, as at Telluride.

## Full hand checks outside the two lists: the first 30 (2026-12-25, #837)

Claimed by aerial. Live mountains that are in neither typed-list table above and not in #836, by the order below and then by size, North America
first (rows 16 to 30: `full-checks-b.md`; the next twelve: `full-checks-c.md`; the twelve after those: `full-checks-d.md`; a third twelve: `full-checks-e.md`; a fourth: `full-checks-f.md`; a fifth: `full-checks-g.md`; a sixth: `full-checks-h.md`; a seventh: `full-checks-i.md`; an eighth: `full-checks-j.md`; a ninth: `full-checks-k.md`; a tenth: `full-checks-l.md`; an eleventh: `full-checks-m.md`; a twelfth: `full-checks-n.md`; a thirteenth: `full-checks-o.md`; what is left: `north-america-to-check.md`). Left out: Epic resorts and others whose sites refuse us, Wolf Creek and Powder Mountain (ne1), and mountains checked again since 23 December.
Ratings, joins, lifts, missing and doubled runs and two-way lifts, each against the resort's own current map and list.

| # | Mountain | Runs | Lifts | Result |
| --- | --- | --- | --- | --- |
| 1 | Sun Valley - Bald Mountain (`sun-valley-bald-mountain`) | 101 | 12 | 2026-12-25: copy f631c8f47520 (base 1d9d5acc0b2a): 2 runs one level easier (list, map and second reader), 3 ride times, 1 run out of bounds hidden, patrol number; row 929 |
| 2 | Snowbasin (`snowbasin`) | 138 | 13 | 2026-12-25: levels agree with today's list (139 entries); 2 ride times; patrol number; copy e3b1c014e117 (base 4cba2b34d62b) |
| 3 | Brighton (`brighton`) | 63 | 8 | 2026-12-25: levels agree with today's list (82 entries); nothing to change; no readable patrol number |
| 4 | Mt. Bachelor (`mt-bachelor`) | 106 | 15 | 2026-12-25: levels agree with today's list (181 entries); 2 ride times; patrol number; copy 61159f92617b (base 7175c040ec2d) |
| 5 | Taos Ski Valley (`taos-valley`) | 111 | 14 | 2026-12-25: levels agree with today's list; 2 ride times; patrol number right already; copy ec04fa6c0e1c (base 18674caead94) |
| 6 | Sun Peaks (`sun-peaks`) | 175 | 13 | 2026-12-25: levels agree with today's list (157 entries); ride times plausible (4 fast chairs, as the resort says); patrol number confirmed; no copy |
| 7 | Kicking Horse (`kicking-horse`) | 58 | 5 | 2026-12-25: none easier than on today's list (128 entries), four harder and kept; no new lift this winter; patrol number confirmed; no copy |
| 8 | Fernie Alpine (`fernie-alpine`) | 133 | 10 | 2026-12-25: Lizard blue; 9 ride times; patrol number confirmed; copy 5ef8fabe194c (base aeab2512708a) |
| 9 | Sugar Bowl (`sugar-bowl`) | 114 | 13 | 2026-12-25: Vanderbilt double black; 12 ride times; patrol number added; copy 87ae2d53ef7e (base ddef017d86e5) |
| 10 | Aspen Highlands (`aspen-highlands`) | 111 | 6 | 2026-12-25: levels agree with today's list (126 entries); ride times within a minute of the resort's (Thunderbowl 8.5 against 8); phone confirmed; no copy |
| 11 | Whitefish Mountain (`whitefish-mountain`) | 120 | 16 | 2026-12-25: levels agree with today's list (129 entries); ride times plausible; patrol number added; no copy |
| 12 | Bretton Woods (`bretton-woods`) | 105 | 9 | 2026-12-25: levels agree with today's list; 1 ride time; patrol number confirmed; copy 345b847ffa57 (base 70bb11986283) |
| 13 | Silver Star Mountain (`silver-star-mountain`) | 147 | 11 | 2026-12-25: levels agree with today's list (133 runs); ride times plausible; patrol number confirmed; no copy |
| 14 | Castle Mountain (`castle-mountain`) | 147 | 7 | 2026-12-25: levels agree with today's list (117 runs); ride times plausible; no patrol number on the resort's pages; no copy |
| 15 | Panorama Mountain (`panorama-mountain`) | 134 | 10 | 2026-12-25: none easier than on today's list (145 entries); 1 ride time; patrol number confirmed; copy 4e2f502f2867 (base 8fe771edc8c7) |
| 16 | Bromont Montagne d'Expérience (`bromont-montagne-d-experience`) | 110 | 11 | 2026-12-25: Montréal black from the top, Victoriaville named, Cincinnati hidden; Calgary (the green way down lift 9) is missing |
| 17 | Bogus Basin Mountain Recreation Area (`bogus-basin-mountain-recreation`) | 106 | 11 | 2026-12-25: no level wrong; a lift name and the patrol number |
| 18 | Purgatory (`purgatory`) | 115 | 12 | 2026-12-25: no level wrong; two names; patrol number confirmed |
| 19 | Banff Sunshine Village (`banff-sunshine-village`) | 161 | 14 | 2026-12-25: short pass: no level wrong; three names; the lower part of Ecstasy kept harder |
| 20 | Mount Bohemia (`mount-bohemia`) | 134 | 2 | 2026-12-25: Big Dipper double black |
| 21 | Bear Valley (`bear-valley`) | 101 | 9 | 2026-12-25: no level wrong; Pooh Bear is a triple; patrol number from the resort's map |
| 22 | Schweitzer Mountain (`schweitzer-mountain`) | 95 | 10 | 2026-12-25: no level wrong; Stella's ride time; no patrol number found |
| 23 | Alyeska (`alyeska`) | 92 | 7 | 2026-12-25: no level wrong; the tram also rides down; patrol number |
| 24 | Grand Targhee (`grand-targhee`) | 94 | 6 | 2026-12-25: no level wrong; three ride times; patrol number |
| 25 | Lutsen Mountains (`lutsen-mountains`) | 90 | 7 | in part, 2026-12-29: no run easier than on today's list (87 entries), five harder and kept; two listed runs and two lifts are not on ours, and Timberjack is drawn only as a terrain park, not as a run (rows 797, 1563); no patrol number found. Joins and trips not run again since 2026-12-22: on 2027-01-01 (#1070) it was not possible, because they need the live route data (a pass or R2 access), and rows 797 and 1563 need an OpenStreetMap extract (downloads paused, #661) |
| 26 | Whitewater (`whitewater`) | 96 | 5 | 2026-12-25: nothing to change; no patrol number on the page |
| 27 | 49° North Mountain (`49-north-mountain`) | 89 | 7 | 2026-12-25: no level wrong; four names, seven ride times, patrol number |
| 28 | Marmot Basin (`marmot-basin`) | 91 | 6 | 2026-12-25: no level wrong; High Trail named; the Magic Carpet is open (row 966) |
| 29 | Holiday Valley (`holiday-valley`) | 69 | 13 | 2026-12-25: no level wrong; two fast chairs; no patrol number found |
| 30 | Loveland Basin (`loveland-basin`) | 86 | 7 | 2026-12-25: no level wrong; Chet's Dream's ride time; patrol numbers |

## Full hand checks in Asia, Australia, New Zealand and South America: the first twelve (2026-12-25, #837)

Claimed by aerial (`claude/full-checks-asia-1`). The biggest and most visited live mountains there that have no full check in
`docs/MOUNTAIN_CHECKLIST.md`; Japan, Korea and Kazakhstan first, because they are open now. Left out: Niseko United and Thaiwoo (sites closed to us or not
reachable), Songhua Lake (no list of the resort known) and Epic resorts. Europe is done by another session.

| # | Mountain | Runs | Lifts | Result |
| --- | --- | --- | --- | --- |
| 1 | Hakuba Happo One (`hakuba-happo-one`) | 28 | 22 | done 2026-12-25, `full-checks-asia.md`, aerial check 2026-12-27 |
| 2 | Furano ski resort (`furano`) | 28 | 10 | done 2026-12-25, `full-checks-asia.md`, aerial check 2026-12-27 |
| 3 | Tomamu (`tomamu`) | 29 | 7 | done 2026-12-25, `full-checks-asia.md`, aerial check 2026-12-27 |
| 4 | Ishiuchi Maruyama (`ishiuchi-maruyama`) | 18 | 14 | done 2026-12-25, `full-checks-asia.md`, aerial check 2026-12-27 |
| 5 | Sapporo Teine (`sapporo-teine`) | 14 | 12 | done 2026-12-25, `full-checks-asia.md`, aerial check 2026-12-27 |
| 6 | Muju Deogyusan Resort (`muju-deogyusan-muju-deogyusan`) | 24 | 11 | done 2026-12-25, `full-checks-asia.md` |
| 7 | Shymbulak (`shymbulak`) | 13 | 11 | done 2026-12-25, `full-checks-asia.md` |
| 8 | The Remarkables (`the-remarkables`) | 36 | 7 | done 2026-12-25, `full-checks-asia.md` |
| 9 | Mount Hutt (`mount-hutt`) | 32 | 5 | done 2026-12-25, `full-checks-asia.md` |
| 10 | Las Leñas (`las-lenas`) | 33 | 13 | done 2026-12-26, `full-checks-asia.md` |
| 11 | Chapelco (`chapelco`) | 24 | 16 | done 2026-12-26, `full-checks-asia.md` |
| 12 | Cerro Bayo (`cerro-bayo`) | 31 | 13 | done 2026-12-26, `full-checks-asia.md` |

The next nine, claimed by aerial 2026-12-26 (`claude/full-checks-asia-2`), by size, Japan first because it is open now. Left out: Yunding Secret Garden (no
present map or list on its site), Snow Ruyi (no site of its own known), Yabuli (no list read yet).

| # | Mountain | Runs | Lifts | Result |
| --- | --- | --- | --- | --- |
| 13 | White World Oze Iwakura (`white-world-oze-iwakura`) | 15 | 11 | done 2026-12-26, `full-checks-asia.md`, aerial check 2026-12-27 |
| 14 | Sahoro (`sahoro`) | 20 | 9 | done 2026-12-26, `full-checks-asia.md`, aerial check 2026-12-27 |
| 15 | Gransnow Okuibuki (`gransnow-okuibuki`) | 11 | 11 | done 2026-12-26, `full-checks-asia.md`, aerial check 2026-12-27 |
| 16 | Hachikogen (`hachikogen`) | 10 | 11 | done 2026-12-26, `full-checks-asia.md`, aerial check 2026-12-27 |
| 17 | Kamui Ski Links (`kamui-links`) | 24 | 6 | done 2026-12-26, `full-checks-asia.md`, aerial check 2026-12-27 |
| 18 | Marunuma Kogen (`marunuma-kogen`) | 17 | 8 | done 2026-12-26, `full-checks-asia.md`, aerial check 2026-12-27 |
| 19 | Corralco (`corralco`) | 33 | 8 | done 2026-12-26, `full-checks-asia.md` |
| 20 | Portillo (`portillo`) | 7 | 14 | done 2026-12-26, `full-checks-asia.md` |
| 21 | Selwyn Snow (`selwyn-snow`) | 22 | 8 | done 2026-12-26, `full-checks-asia.md` |

The next twelve, claimed by aerial 2026-12-26 (`claude/full-checks-asia-3`): mountains whose own site shows a current map we may read, those open now first.
Left out: Thredbo and Mount Buller (lists only in season), Zao Onsen and Hakuba Cortina (looked at again this week), Cerro Catedral (no levels of its own).

| # | Mountain | Runs | Lifts | Result |
| --- | --- | --- | --- | --- |
| 22 | Nozawa Onsen (`nozawa-onsen`) | 41 | 15 | done 2026-12-26, `full-checks-asia.md` |
| 23 | Kiroro (`kiroro`) | 24 | 9 | done 2026-12-26, `full-checks-asia.md`, aerial check 2026-12-27 |
| 24 | Yongpyong (`yongpyong`) | 22 | 12 | done 2026-12-26, `full-checks-asia.md` |
| 25 | Gala Yuzawa Snow (`gala-yuzawa-snow`) | 19 | 11 | done 2026-12-26, `full-checks-asia.md`, aerial check 2026-12-27 |
| 26 | Madarao Kogen Mountain (`madarao-kogen-mountain`) | 30 | 9 | done 2026-12-26, `full-checks-asia.md`, aerial check 2026-12-27 |
| 27 | Togakushi (`togakushi`) | 19 | 7 | done 2026-12-26, `full-checks-asia.md`, aerial check 2026-12-27 |
| 28 | Yuzawa Nakazato (`yuzawa-nakazato`) | 9 | 10 | done 2026-12-26, `full-checks-asia.md`, aerial check 2026-12-27 |
| 29 | Osorakan Snow Park (`osorakan-snow-park`) | 15 | 8 | done 2026-12-26, `full-checks-asia.md`, aerial check 2026-12-27 |
| 30 | Shahdag Mountain Resort (`sahdag-xizk-kompleksi-shahdag-mountain`) | 18 | 13 | done 2026-12-26, `full-checks-asia.md` |
| 31 | La Parva (`la-parva`) | 55 | 15 | done 2026-12-26, `full-checks-asia.md` |
| 32 | Cerro Castor (`cerro-castor`) | 26 | 11 | done 2026-12-26, `full-checks-asia.md` |
| 33 | Charlotte Pass (`charlotte-pass`) | 24 | 5 | done 2026-12-26, `full-checks-asia.md` |

## Second, blind readings of maps that one reader had read (2026-12-25, #836)

For mountains with no typed list of levels we may read. The reader gets only enlarged pieces of the resort's own current map, not our ratings, and
writes down name, colour or symbol and how sure they are; then it is compared with the live map. The full text of each result is under
`second_reading` in `tools/official/<id>.json`. Mountains on the lists above and Epic resorts are left out.

| Mountain | Map read | Runs read | Result |
| --- | --- | --- | --- |
| Orcières Merlette (`orcieres-merlette`) | not read: the 2026-27 map lies on woody.cloudly.space, which gives no usable robots.txt | - | not compared |
| Arêches Beaufort (`areches-beaufort`) | 2026-27, own site | 37 | all agree |
| Auron (`auron`) | 2026-27, own site | 40 | all agree; Colombier (red) wrongly said "not named on the resort's trail list": copy made |
| Canaan Valley (`canaan-valley-west-virginia-231b2f`) | 2026, own site | 27 | all with a symbol agree; dashed lines have no symbol, so Meadow 2 (two lines), The Glades and Lower "C" Lift Line stay black with a guess mark: copy made |
| Blue Mountain (`blue-mountain-pennsylvania`) | 2023-24, still the one on the own site | 40 | all agree |
| Pebble Creek (`pebble-creek`) | 2025, own site | 55 | all agree |
| Nozawa Onsen (`nozawa-onsen`) | 2027, own site | 43 | all agree |
| Superbagnères (`superbagneres`) | 2026-27, own site | 28 | all agree |
| Pra-Loup (`pra-loup-1600`) | 2026-27, own site | 50 | all agree |
| Super-Besse and Le Mont-Dore (`super-besse`) | 2025-26 and February 2026, own site | 70 | all agree |
| Levi (`levin-hiihtokeskus-levi`) | 2026-27, own site | 43 | all agree |
| Big White (`big-white`) | 2026-27, own site | 112 names, 94 with a colour | all agree or are harder on ours; 17 glades and areas have no symbol on the map |
| Kelly Canyon (`kelly-canyon`) | January 2026, own site | 47 | all agree or are harder on ours |
| Deer Mountain Village (`deer-mountain-village`) | 2023, still the one on the own site | 56 | all agree |
| Piani di Bobbio-Valtorta (`piani-di-bobbio-valtorta-skiarea`) | 2022, still the one on the own site | 17 | all agree |
| Balderschwang (`balderschwang-hochschelpen-riedberger-ho`) | November 2022, on the home page | 17 numbers | all agree; 16 and 17 are numbered differently on ours |
| Domobianca (`domobianca`) | 2026-27 map and typed list with levels, own site | 24 | none too easy; black Lavancale bis and Moncucco are not on our map |
| Monte Pora (`monte-pora`) | typed list with levels, own site | 24 | none too easy; Stradina del Vareno is not in the list any more, so it gets a guess mark: copy made |
| Betelberg (`betelberg`) | typed list with levels, own site | 17 | none too easy |
| Mt Timothy (`mount-timothy`) | 2023, still the one on the own site | 30 | all agree |
| Le Melette (`lemelette`) | 2026-27 leaflet, own site | 14 | none too easy; some numbers have changed |
| Mijanès-Donezan (`mijanes-donezan`) | own site | 15 | all agree |
| Centre Vorlage (`centre-vorlage`) | winter 2025, own site | 18 | all agree; 19 to 29 (glades, climbing and bike trails) are not on ours |
| Chantecler (`chantecler`) | 2023, still the one on the own site | 25 | all agree |
| Rothwald (`rothwald`) | own site | 8 | all agree; the blue 4 Jochtwald is not on ours |
| Numajiri (`numajiri`) | 2026-27 map and typed course list, own site | 7 | all agree or are harder on ours |
| Tignes – Val d'Isère (`tignes-val-disere`) | 2026-27, own site | about 140 | all agree |
| Courchevel – Méribel (`courchevel-meribel`), Courchevel side | own map, and the live list of les3vallees.com, which now has Courchevel too | 87, and 120 on the list | all agree; Freeride Lab is red on the list and black on ours |
| Kaprun (`kaprun-kitzsteinhorn-maiskogel`) | 2026-27, own site | 33 numbers | all agree |
| Perfect North (`perfect-north-slopes`) | 2026-27, own site | 23 | all agree |
| Wachusett (`wachusett`) | 2025, own site | 26 | all agree |
| Mt. Holly (`mt-holly-snowboard`) | December 2025, own site | 21 | all agree; North Face is easier there, the harder stays |
| Otis Ridge (`otis-ridge`) | October 2026, own site | 15 | all agree; John's Cliff has one diamond there, two on ours |
| Lakeridge (`lakeridge`) | 2025, own site | 17 | all agree; Upper Chute is easier there, the harder stays |
| Royal Mountain (`royal-mountain`) | November 2025 with a typed key, own site | 26 | all agree |
| Powder Ridge, Minnesota (`powder-ridge-minnesota`) | 2023, still the one on the own site | 13 | all agree |
| Coffee Mill (`coffee-mill`) | two maps, own site | 12 | all agree |
| Mitterdorf (`mitterdorf`) | March 2026 with a legend, own site | 10 | all agree; the toboggan run is left out by the config, as on the live map (`unlisted-runs-2.md`) |
| Marbachegg (`marbachegg`) | 2026-27, own site | 7 | H Kinderparadies is blue there, green in our file: blue now, as on the live map. The yellow B and C are written down as ski routes, as on the live map. The red piece of A stays red from the top |

The eleven before the last two are of 2026-12-30, the last two of 2027-01-01. On 2026-12-30 the `source` texts of all live mountains with no second reading, no comparison with a list and no full check
that covers them were read (1,346 live mountains, 360 texts). Most rest on a typed list, a feed or two readers. One reader by eye and nothing else, most
green and blue runs first: the eleven above, and these, whose map we could not open: Serre Chevalier (75 runs; the full-size map lies on a closed host,
the open copy is too small to read), Tänndalen (40), Hochkar (21), Steeplechase (15), Holiday Mountain (13), Bousquet (12): robots.txt of the place where
the map lies refuses us or cannot be read. Mitterdorf and Marbachegg were read on 2027-01-01, the two rows above. The Epic resorts and the resorts whose site is closed
to us also rest on one reader; they are named below or in `full-checks-*.md` as far as they were tried.

Not read, because the resort's site or the place where its map lies is closed to us (2026-12-25): Kimberley (www.skikimberley.com
names us in its robots.txt; the same resort's address without www does not, but a no from the resort counts for both), Titus and
China Peak (map on static.wixstatic.com), Thredbo (map on cdn.thredbo.com.au), Bolsterlang (list from Intermaps), Tarvisio,
Zieleniec, Gore, Belleayre, Colere, Waterville Valley, Sansicario, Crévacol, Seven Springs. No map or list with levels found on
the own site: Tschiertschen, Nevis Range. Second round, closed too: Poley Mountain, Showdown, Dundret, Mystery Mountain, San
Bernardino and White Pine (robots.txt names us; White Pine is open after all, see `own-site-opened.md`), Mountain High (closed to all), Nara (robots.txt
not readable then; readable on 2026-12-26, open, 10 s delay).
