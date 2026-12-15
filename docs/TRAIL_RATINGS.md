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
  ratings are not checked.
- Runs with no rating anywhere are flagged `u` (guess). Directions count them one level harder.
  Blue-black runs (`bb`) count as half a level above blue.

How many mountains are checked: count `checked` in `public/data/index.json`. The app says "not yet checked against the
resort's own list" for the others.

## Official lists: schemes, numbers, upper and lower parts

European and Japanese ratings use `"scheme": "colour"` in the official json (0 green, 1 blue, 2 red, 3 black,
4 ski route; Japan 0, 2, 3). Resorts that number their runs instead of naming them (Saalbach, Pizol) add
`"numbers": {"30": 1, ...}`; `build_zones.py` matches them against the OpenStreetMap `ref` tag or a number at the
start of the name, but a match by number alone never makes a run easier than OpenStreetMap rates it (an OSM number
can be wrong: Saalbach's "Zwölferkogel - Nordabfahrt" carries 14 instead of 40). SkiWelt is matched by name only,
because its numbers repeat between areas. `build_zones.py` now resets each run to its OpenStreetMap rating before
applying the official list, so taking a run off the list really undoes it; it also applies the config `rename`.

When one map run covers an upper and a lower part with different official ratings, the checker leaves it alone unless
the official json names the whole run. Give the whole run the harder rating (see the note in `cannon-mountain.json`).
Misspelled run names from OpenStreetMap are corrected with a `rename` entry in the resort config (see `saddleback.json`).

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
