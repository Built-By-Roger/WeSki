# Trail ratings

Where a run's rating comes from, how to read one from the resort's own list, and which source each of the first mountains
used. `docs/ADDING_MOUNTAINS.md` ("Ratings: cheapest source first") says which source to try first for a new mountain.

## The rule

A wrong rating can send someone down a run above their level, so:

- **A resort's own published rating wins over OpenStreetMap.** `tools/official/<id>.json` holds the resort's
  list; `build_zones.py` applies it on every build; `python3 tools/official_ratings.py check <id>` reports
  differences, official runs missing from the map, and map runs the resort does not list.
- **A resort counts as rating-checked only when `tools/official/<id>.json` exists.** Do this for every new
  resort before it goes live. Mountains from the automatic builder may go live without one; the app then says their
  ratings are not checked. A file that covers only some runs says so with `"partial": "<what was checked>"`: its ratings
  are applied, but the mountain does not get the rating-checked mark. At a rebuild `tools/verify_exists.py` reads it as
  no list: it hides only what the file names under `"hide"` (runs and lifts), and every other run and lift stays as on a
  mountain without a file, with no "not on the resort's trail list" mark (#659). Take the key out once the whole list
  is in.
- Runs with no rating anywhere are flagged `u` (guess). Directions count them one level harder.
  Blue-black runs (`bb`) count as half a level above blue.

- **Open the resort's own site first, terrain comes last.** A run may be raised for its steepness only after the site named in
  `tools/resorts/<id>.json` (`web`) was opened, or was found refusing or dead, and that is written beside the rating in
  `tools/official/<id>.json` (`source` and `unconfirmed`): opened and no level found, refused, dead, or not read. "No source"
  without that is not enough. On 2026-12-24 Tanay was a level or two too easy on 14 of 19 runs although its own site was open
  all the time. What was opened and when: `tools/bulk/own-site-opened.md`.

- **Japan, when the resort writes a range:** 初級 green, 初・中級 blue, 中級 red, 中・上級 and 上級 black. Blue and green are the same level
  in directions. Where the resort's map draws a piece in one colour of its own, that colour stands for the piece.

How many mountains are checked: count `checked` in `public/data/index.json`. The app says "not yet checked against the
resort's own list" for the others.

## Official lists: schemes, numbers, upper and lower parts

European and Japanese ratings use `"scheme": "colour"` in the official json (0 green, 1 blue, 2 red, 3 black, 4 ski
route; Japan 0, 2, 3). A ski route (4) counts above black in directions (level 3; the app shows it yellow as "Freeride
/ ski route"), so a route the resort calls black stays 4: listing it as 3 would make it easier. Resorts that number
their runs instead of naming them (Saalbach, Pizol) add `"numbers": {"30": 1, ...}`; `build_zones.py` matches them
against the OpenStreetMap `ref` tag or a number at the start of the name, but a match by number alone never makes a
run easier than OpenStreetMap rates it (an OSM number can be wrong: Saalbach's "Zwölferkogel - Nordabfahrt" carries 14
instead of 40). SkiWelt is matched by name only, because its numbers repeat between areas. `build_zones.py` now resets
each run to its OpenStreetMap rating before applying the official list, so taking a run off the list really undoes it;
it also applies the config `rename`.

**Outside Europe, read what the resort's blue means before choosing the scheme.** In a colour file blue is an easy
run, the lowest level for directions. Where the resort's legend calls blue intermediate (green easy, blue intermediate,
red difficult, black very difficult: Cerro Catedral, La Parva, Las Leñas, Cerro Bayo, Antillanca, Cerro Castor,
Chapelco, Valdelén), store levels instead and draw the map with North American symbols: green 0, blue 1, red 2, black 3, ski routes 3. A red run then shows as a black
diamond and a black one as a double diamond. A blue with no words beside it counts as intermediate, the harder reading.
The same holds in China, Korea and anywhere else outside Europe; where there is no red (Beidahu, Muju: green, blue,
black) the levels are 0, 1 and 2. In Asia the config then needs `"scheme": "us"`, because the build draws Asian maps in
colours. Two Chinese files (Dongbeiya, Fulong) are colour files that store the intermediate blue as class 2, red, which
gives the same level for directions. Say in `runs_note` what the legend reads.
**Do not switch such a map to piste colours:** `tools/bulk/signs-red-runs.md` lists the twelve, with what it would do to
directions.

A colour file needs a map drawn in colours. The build takes that from the time zone (Europe and Asia in colours, all
others with North American symbols), so a resort elsewhere whose blue does mean easy needs `"scheme": "eu"` in
`tools/resorts/<id>.json`; without it a red run shows as a blue square. `build_zones.py` stops on that clash. It also
never draws a run in an easier colour than its level (`LEVEL_COLOUR` in `tools/official_ratings.py`): a list that gives
levels on a colour map leaves the colour to OpenStreetMap, which had drawn an intermediate run green. The resort test
checks every built map for it.

**Correcting a live map without a rebuild:** `python3 tools/correct_live.py <id>` (after `node tools/maps_r2.mjs pull
<id>`) raises a built map's levels and colours to `tools/official/<id>.json` and switches it from symbols to colours
when the config says so. It needs no OpenStreetMap data, prints every change, and writes only with `--write`. It never
makes a run easier: those runs are listed as left alone and wait for a normal rebuild. A run the config leaves out
(`drop_ways`) that is still on the live map is hidden with the config's reason; directions then skip it, so check first
that the run before it still has a way on. Show the result on the preview
(`node tools/preview/maps.mjs <id>`) before it goes live.

**From colours to symbols without a rebuild:** `python3 tools/switch_signs.py <id>` draws a map in piste colours with green
circles, blue squares and black diamonds instead, for a resort whose own map or list uses those. It changes no level, prints
every run's sign before and after, and writes only with `--write`. It refuses unless the config says `"scheme": "us"` and
the ratings file is by level and has a `signs_note`.

**Before every live push:** `python3 tools/check_easier.py push <id> [<id> ...]` compares the preview's copy of each map
with the live one and lists every run that would get easier. It fails unless `changes` in `tools/official/<id>.json`
records that run with the new rating and the resort's source, so record an easier rating there first. A run nobody can
record a resort source for stays at its live rating; `--ok <way id>` is for one looked at by hand and found right. A piece
cut off a run has a number of its own ("now way ..."): the entry or `--ok` must name that number. Run
it on the branch that holds the newest ratings file. Runs that are no longer on the map are listed, not counted: look at
them too. It also stops a map where a run's colour and its level do not belong together (Changbaishan's S1 was drawn
black while directions treated it as red, 2026-12-26); the resort tests check the same. `python3 tools/check_easier.py live` checks every live map against its ratings file; on a branch, maps pushed
from another branch show up until both are merged, and the output says so. `live` also lists the named runs a ratings file does not have: it compares by name, so look there for a run the resort
calls something else (`map_names` gives it the listed run's rating; `same_as` only explains the name, it does not rate the run).
`python3 tools/check_easier.py names` shortens that listing to the runs shown easier than the most similar name in the
same file, or than its run of the same number. Look at both runs, position included, before giving one the other's rating.
`python3 tools/bulk/same_name.py` lists the runs whose level may have come from another run of nearly the same name (the
black "Lacs" for the blue one). It only says where to look, and cannot see a name the file kept once of two.
`python3 tools/bulk/live_vs_file.py` compares maps with their ratings files the other way round as well: runs shown harder than
the file (readings that wait for a corrected copy or a rebuild), and runs marked "not on the resort's list" that are on it.

**One name, two runs.** `runs` holds one level per name, so where two runs of a resort share a name both get the same
one. At Tignes - Val d'Isère, Signal is blue at Tignes and black at Val d'Isère, and the black one stood blue on the
live map until 2026-12-24. Areas that join two resorts are the usual place. **When a file rates by name and two
separate runs share it, give each its own way entry**, by its OpenStreetMap way: `"way_ratings": {"47493504": 3}`,
with a sentence in `way_ratings_note` that says which run is which (the lift beside it, the village). `same_name.py
<id>` prints these as "apart" (more than 300 m from each other), with the average slope at each place, and the
mountain's score card warns of them: a place much steeper than its colour is the first to look up on the resort's map.

When one map run covers an upper and a lower part with different official ratings, the checker leaves it alone unless
the official json names the whole run. Give the whole run the harder rating (see the note in `cannon-mountain.json`).

**One colour on the list, several on the map.** A list that names a run's hardest part does not contradict a map that
draws the same run part by part: when the list has one colour per run, that is the colour of its hardest part. A part
may be easier than the list's colour only when all six hold; otherwise the harder colour is kept:

1. The resort's current map draws the *line* itself in that colour there. A number badge in two colours is not enough.
2. The colour changes at a place that can be found on our map (a junction, lift or road). Where it is unclear, the
   harder colour runs down to the next clear junction.
3. At least one part carries the list's colour. If none does, the sources disagree: keep the harder. That harder part is
   identified on our map, or the ratings file says that it is missing there.
4. Nothing else from the resort says otherwise.
5. Both readers place the part the same way, the second without knowing our colour.
6. Its steepest 30 m fit the easier colour: at most 25 degrees for blue.

Such parts go in `way_ratings`, and `way_ratings_note` gives the map's year and where the colour changes. Each part
easier than the list needs a blind second reading. Examples: `bjornrike.json`, Bansko, and 7 Alakatti in
`vuokatinrinteet.json` (the list has it red; the map draws a red 7 and a blue 7).

**Two current resort sources disagree:** the harder counts, except where the trip comparison shows that raising the run
sends people over ground that is really harder. Example: West to Central Lower Crossover in `three-summits.json`.

Misspelled run names from OpenStreetMap are corrected with a `rename` entry in the resort config (see `saddleback.json`).

## Numbered runs (resorts whose maps number their runs)

Many Alpine trail maps print a number instead of a name, so reading the map gives nothing to match. In order:

1. **The resort's own list first.** Most Austrian and Swiss resorts publish every piste with number, name and colour
   in the data behind their interactive map: `python3 tools/official_ratings.py fetch intermaps <map> <id>` (find
   `<map>` in the resort's map embed, or try `winter.intermaps.com/<name>/data?lang=de`; some redirect to a regional
   host such as `zillertal.intermaps.com`). Swiss data names the colour ("Skipiste (rot)"; orange and yellow are ski
   routes), Austrian data the difficulty (leicht blue, mittel red, schwer black). A name the resort gives to
   several numbered pieces of different colours ("2a Schaidberg" black, "2b Schaidberg" blue) is matched by number
   only; a number used for pieces of different colours is matched by name only. Both are written in the notes.
2. **Then the names OpenStreetMap spells differently:** `official_ratings.py check <id>` and `map_read.py names
   <id>` list them; each pair checked by hand goes under `"map_names": {"map name": "listed name"}` ("Penken
   Tappenalm" for "14 Tappenalm", "Radentheiner Steif"). A map name that only looks like a listed run goes under
   `not_same` with the reason (Arosa's red "Crestas" is not the blue "65 Cresta"; Hochkar's "Familienabfahrt" is two
   pieces of different colours). Review every `[rating]` line of the check: a run made easier must be a clear match
   (the same name, unique on both), never a loose one.
3. **Then numbers by position, only when sure.** Where OpenStreetMap has no `ref`, a run can be tied to a number by
   where it lies. `tools/position_match.py <id> <map>` pins the resort's drawn panorama (Intermaps `R.svg`, `L.svg`)
   to the ground through the lifts, which are named on both, and lists the runs that lie on drawn pistes of one
   colour with an agreeing name. Measured in December 2026, the drawings are too distorted for this to be sure:
   median anchor error 87 m at Bad Kleinkirchheim, 180 m at Obertauern, 387 m at Mayrhofen, against the 60 m needed
   where pieces share a slope (the Saalbach grid gave about 1 wrong in 5). The tool refuses to write matches when the
   error is over 60 m; use it as a review list. A match confirmed by eye on the trail map (the run's start and end
   lift and its order on the slope, with lifts as anchors) goes under `"ways": {"<osm way id>": ["2a"]}`;
   `build_zones.py` treats it like an OpenStreetMap ref (the hardest number counts).
4. **A match by number alone never makes a run easier** than OpenStreetMap rates it, whether the number came from
   OpenStreetMap or from `ways`. Leave a run unmatched rather than guess.
5. Apply with `tools/bulk/apply_official.py`; when only hidden unnamed pieces break the connection tests, keep the
   piece with `"keep_ways": {"<osm way id>": "why"}` (`verify_exists.py`) instead of dropping the mountain.

A resort where most numbers stay unmatched (Obertauern: 61 of 83 numbered pieces, OpenStreetMap names only the lift
areas) is held rather than counted as checked.
A changed rating is logged in the official json (`changes`: source, date, method), and a rating read by eye needs a second
independent read before it counts: `docs/LINE_ACCURACY.md`, "Automatic checks".

## Reading a trail map

How the trail-map route works: get the official map (curl, a web-fetch agent with its 10 MB limit, or the owner's
upload), render it with `pdftoppm -r 300` or more (or open the image with PIL), cut it into overlapping tiles about
1500 px wide, read each tile, write "Run name level" lines to a notes file as you go, then turn the notes into
`tools/official/<id>.json`, run `check`, fix misspellings with `rename` in the resort config, rebuild, and compare the
rebuilt map's trail, lift and place counts with the previous build. Runs inside a named experts-only bowl or canyon
with no symbol of their own take the area's rating. Kids' adventure trails and terrain-park features carry no rating:
leave them out rather than guessing. The checker only applies a rating listed for "Lower X" to a map run called
"Lower X", never to "X" or "Upper X".

**Compare part by part.** A resort may rate the Upper and the Lower part of one name differently (Killington's Bear Trax:
upper part blue, the rest green), so read its typed list for "Upper", "Middle" and "Lower" first and check that no
piece of ours carries the easier part's colour over the harder part. The comparison was run over all live maps on
2026-12-24: one hit, Snowbasin's Upper 119. It cannot see a part that our ratings file never wrote down.

**Quebec maps in French:** go by the sign, not the word. Facile is a green circle (0), difficile a blue square (1), très
difficile a black diamond (2) and extrême a double black diamond (3), so "difficile" is blue there, not black. On
2026-12-23 Mont-Bellevue was shown black for a short time because of that mix-up. Exception: Ski Mont Blanc writes facile, inter,
diff, expert, and its "diff" has the black diamond. Look at the sign in the map's own key every time.

## Feeds

mtnpowder.com feed ids with trail lists (for future resorts): Stratton 1, Snowshoe 2, Blue 3, Tremblant 4, Winter Park 5,
Steamboat 6, Deer Valley 49, Aspen 51-54, Eldora 56, Bear 57, Snow Summit 58, June 59, Mammoth 60, Palisades 61/62,
Alta 63, Snowbird 64, Solitude 65, Brighton 66, Jackson Hole 67, Big Sky 68, Sugarbush 70, Lake Louise 74, Norquay 75,
Sunshine 76, Revelstoke 77, Taos 78, Snoqualmie 79, Crystal 80. Checked 2026-11-21: only Palisades 61, Deer Valley 49, Solitude 65, Crystal 80, Snowshoe 2, Blue 3,
Tremblant 4, June 59 and Bear 57 still return trail lists; Big Sky, Jackson, Aspen, Snowbird, Alta, Brighton, Taos, Eldora
and Snoqualmie return weather only. Weather only, no trail list: Killington 69, Loon 71,
Sugarloaf 72, Sunday River 73, Copper 55. Intermaps (`winter.intermaps.com`) serves many Alpine resorts' maps; a
resort's map name is in its website's map embed.

**2026-12-15:** `winter.intermaps.com/robots.txt` closes `/*/`, which covers these data addresses, and
`courchevel.com/robots.txt` closes `/api/`. `tools/resort_snapshot.py` therefore does not read them. Whether the rating
files already made from Intermaps data stay as they are, or the owner asks Intermaps for permission, is an open
question for the owner.

**2026-12-24:** `lescontamines.net` (Les Contamines' live piste and lift list) refuses `anthropic-ai` by name in its robots.txt, and
`lescontamines.com` closes its PDF files. Read neither again.

Other resorts of the same owner may work the same way: try `official_ratings.py fetch mtnpowder <resortId> <id>` with
nearby ids before reading a map by hand.

## Where ratings come from (owner's decision, 2026-12-15)

The resort owns the mountain and sets its own trail ratings, so the resort's own published rating wins whenever accurate,
relevant and recent data can be found. Sources, in order of preference for efficiency:

1. A typed list or table from the resort: its website run list, a piste bulletin such as Lumiplan, or the data behind its
   own interactive piste map (for example `winter.intermaps.com/<resort>`).
2. The resort's interactive map, read by eye.
3. The resort's printed or photographed trail map.

Any place that shows the resort's own verified ratings is acceptable. Where a reading is unclear, never make a run easier.
`tools/bulk/intermaps_ratings.py` (on branch `claude/ratings-switzerland-2`) reads the interactive-map data.

## Where the first 60 mountains' ratings came from (2026-11-21)

Every later mountain's source is named in its `tools/official/<id>.json` and in `docs/MOUNTAIN_CHECKLIST.md`.

| Checked against the resort's list | Source |
| --- | --- |
| Steamboat, Winter Park, Mammoth, Sugarbush | resort feed, `official_ratings.py fetch mtnpowder <resortId> <id>` (6, 5, 60, 70) |
| Saddleback | trail map PDF, which has a typed "Trails & Designations" list (`pdftotext` reads it) |
| Cannon | trail map image, labels read by hand from enlarged crops (green, blue or black lettering) |
| Breckenridge, Park City, Keystone, Smugglers' Notch, Heavenly, Stowe | official trail maps the owner downloaded and uploaded to the chat (Epic and Smuggs sites refuse automated clients); symbols read by hand from enlarged tiles |
| Stratton | resort feed, `official_ratings.py fetch mtnpowder 1 stratton` |
| Killington, Sunday River, Sugarloaf, Okemo, Mount Snow, Loon, Whiteface | official trail maps (resort sites by curl, or skimap.org), read by hand from tiles (added 2026-11-18) |
| Waterville Valley, Bolton Valley, Burke, Magic Mountain, Berkshire East, Catamount, Ragged, Pats Peak (Indy Pass, added 2026-11-18) | trail maps from skimap.org (`skimap.org/skiareas/view/<id>` lists them; `skimap.org/skimaps/view/<map id>` returns the file itself; the resort sites refuse the proxy), read by hand; Pats Peak from the printed list on its map |
| Mohawk Mountain, Powder Ridge, Ski Sundown, Mount Southington, Bretton Woods, Hunter, Windham, Wachusett (added 2026-11-18, the owner's four Connecticut picks plus four popular northeast mountains) | trail maps from skimap.org, read by hand from tiles. Bretton Woods prints its glades as lists with single or double diamonds; its trails are rated by line and label colour. Windham's "more difficult (advanced)" (blue square with a diamond) is stored as `bb`. Hunter's map PDF has broken text, so it was rendered at 400 dpi |
| Jay Peak | trail map PDF by curl; run names are real text, so the symbol left of each name was classified by script (`pdftotext -bbox`) |
| Vail | 2026-27 maps from `scene7.vailresorts.com` (wid=4000; 8000 is refused), read by hand |
| Copper, Brundage | resort trail maps (see sources in each official json), read by hand |
| Les Contamines, La Plagne, Les Arcs (Paradiski map), Tignes – Val d'Isère, Val Thorens, Geto Kogen | official piste maps, line colours read by hand from tiles |
| Zermatt – Cervinia | Cervino Ski Paradise PDF (cervinia-api.devtherocks.it, 45 MB, curl): coloured number badges classified by script, names from the map's printed piste list |
| Saalbach, SkiWelt | Intermaps data behind the resorts' own interactive maps: `winter.intermaps.com/<map>/data?lang=de` (`saalbach_hinterglemm_leogang_fieberbrunn`, `skiwelt`): every slope with number, name and colour |
| Palisades Tahoe, Deer Valley, Solitude, Crystal Mountain, Snowshoe (added 2026-11-21) | resort feeds, mtnpowder 61, 49, 65, 80, 2 |
| Big Sky, Snowbird, Alta, Telluride, Jackson Hole (added 2026-11-21) | trail maps from skimap.org (`tools/skimap.py`), first reading by a cheaper model, second look at disagreements with OpenStreetMap (`map_read.py compare`). Jackson Hole's map has label colours only: black there means black, or double where OpenStreetMap says double |
| Pizol | the resort's piste report on `www.infosnow.ch/~apgmontagne/?lang=de&id=47&tab=web-wi`: number, name and a colour icon (13 blue, 14 red, 15 black, 16 yellow = ski route) |

Stowe (2026-27 map uploaded by the owner): unlabelled upper Spruce Peak runs take their black line colour, and glades
keep the OpenStreetMap rating because the map gives glades no rating (see the note in `tools/official/stowe.json`).
Val Thorens's Orelle side was read from `les3vallees.com/media/download/plan-orelle.pdf` (web-fetch agent; curl is
refused by the proxy for that host): every Orelle run already matched OpenStreetMap.

## Keeping a run at its live rating (2026-12-15)

`"keep_live": {"<OpenStreetMap way id>": colour class}` in `tools/official/<id>.json` (colour scheme only) keeps one
run at the rating the live map has, for a run the resort's list does not cover that a fresh OpenStreetMap download
would make easier. `build_zones.py` applies it after the list; put the reason in `keep_live_note`.

## Keeping a harder level under the resort's colour (2026-12-23)

On a colour list a black run gets level 2. Where a resort's hardest class also covers ungroomed tree runs that
OpenStreetMap rates expert (level 3), `"way_levels": {"<OpenStreetMap way id>": level}` in `tools/official/<id>.json`
keeps that harder level while the colour stays the resort's: directions read the level, so a skier with the default
limit is warned. It only ever raises a level. `build_zones.py` applies it after the list and `keep_live`, and
`tools/correct_live.py` reads it too. Put the reason in `way_levels_note`: the build stops without it, on a level
outside 0 to 3, and on a way that is no longer on the map (a split run gets a new number: enter that one). First use: Madarao's twelve tree and powder runs (#650).

**A run only OpenStreetMap rates "expert" or "extreme" keeps the hardest level (3), also in Japan (#651, 2026-12-24).**
It is drawn black there, because the Japanese colours end at black, but directions and the filters treat it like a double
black and warn a skier whose limit is black. A resort's black does not lower it by itself: a list with no grade above
advanced cannot say that a run is easier than expert. So when such a run is added to `runs`, add its way to `way_levels`
too. Level 2 needs two resort sources that tell advanced and expert apart and call this run advanced.

## An easy run that begins on a harder one (2027-01-01)

`python3 tools/harder_way_in.py <id> ...` lists easy runs whose top is reached from the lifts only over a short piece of a
harder run. Often that is true on the mountain too. A piece gets the easier level only when all of these hold; unclear means it stays:

- the resort's own current map draws that exact piece in the easier colour as part of the run, and its list or report has
  the run at that level;
- a second reader with only the picture says the same;
- our fork is where the map's fork is;
- its steepest 30 m is at most 18 degrees for a green run, 25 for a blue one and 30 for a red one.

## A run we rate but the resort's list does not name (2026-12-23)

An entry under `runs` also tells the app that the resort's list names the run. Where the entry only carries a colour (a
name the resort does not use, or one on its map but not on its typed list), add
`"not_on_list": {"<OpenStreetMap way id>": "reason"}`: the rating counts, and the app keeps saying "not named on the
resort's trail list". It changes no level and no directions. `verify_exists.py` and `correct_live.py` apply it; the
build stops on a way that is no longer on the map, as for `way_levels`.

## A rating the resort's map does not settle (2026-12-22)

`"unconfirmed": {"<OpenStreetMap way id>": "reason"}` beside a `way_ratings` entry keeps the harder reading but shows the
run as a guess (`u`) instead of confirmed: the app says so, and directions count it one level harder. Use it when the
map does not draw the run, or draws it between two colours; without a `way_ratings` entry the run keeps its level. `build_zones.py` and `correct_live.py` both apply it.

When the resort's map does show the run and only its rating is unclear, name the way under `"confirm"` as well:
`"confirm": {"way <OpenStreetMap way id>": "where the resort shows it"}` (a run with a name of its own can stand there by
name). `verify_exists.py` then does not hide it or call it a "connecting piece", which would be untrue, and it stays a
guess. The live map takes this over at the next rebuild (#660).
