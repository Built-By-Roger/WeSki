# Full hand checks, fifth part (#837)

Twelve more North American mountains, after `full-checks-d.md`. Every run on the live map was compared with our stored list of the resort's levels. For ten of them
a second reader read the trail map picture from the resort's own site, without seeing our list or our map (not Mt. Hood Meadows, whose site has no map file we
found, and not Montana Snowbowl, whose site closes its picture folder to us). None of the ten pictures prints a run list with levels, so the second reader checked
the drawing only. Then: joins and climbs (`check_connections.py`, `whole_check.py`), lifts, and the ski patrol's number from the resort's own pages. OpenStreetMap
was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Mt. Hood Meadows (`mt-hood-meadows`) | nothing | nothing | no patrol number on the page read |
| Apex (`apex-mountain`) | a lift called "Stock's Chiar" | Stock's Chair | the resort's safety page and its front page printed a patrol number, read 2026-12-25 21:52 and 21:54 UTC, but at about 22:10 the site answered another reading with 403. So the site counts as refusing us now, and the number stays out until another source of the resort's own prints it. 97 is blue on the map, black in OpenStreetMap: black kept. Not drawn: 97c, Crusher, Essendale, Fools Gold, Granny's Glades, Gun Slinger, Hidden Gold, Jackpot, Mine Shaft, Mini-Colorado, Shootout, Showdown, Sweet Sue, Toilet Bowl, Tooth/Tusk, Wildly Easy |
| Sandia Peak (`sandia-peak`) | nothing | nothing | the resort lists a Magic Carpet, our map has the Mitey Mite tow of its map. A short black crossing between Dipsey and Slalom has a name the reader could not read (probably Cy's O.S., black on ours). Not drawn: Foster Murphy's connecting part, Hups' connecting part, Panorama, Sandia Ridge, To Chair 2. No patrol number |
| Cooper (`cooper`) | nothing | nothing | the picture (a grooming map) leaves out the glades and the Tennessee Creek side, so those were compared with the list only. Not drawn: Powder 'Stache. No patrol number |
| Mad River Glen (`mad-river-glen`) | nothing | the patrol number's source is now the resort's own page | the second reader saw the same green and blue parts of Periwinkle, Robin, Wren and Snail as on 23 December. Snail's green upper part waits for the rebuild; blue until then |
| Montana Snowbowl (`montana-snowbowl`) | nothing | nothing | not drawn: Big Sky, Grizzly Chute, Hell's Kitchen, Il Gornino. No patrol number |
| Mission Ridge (`mission-ridge`) | nothing on the map | Main Chute and No Name are double black in the file (the second reader saw two diamonds); neither is drawn on its own | about 34 listed names are not drawn, many of them chutes inside Bowl 4 and Microwave. Lomax carries a sign the key does not explain (a diamond on a square): black kept. One name between Maggi and Gary's is printed over another. No patrol number |
| Pico (`pico-mountain`) | no patrol number; the first piece of Upper Sunset 71 was blue | 802-422-1243; the 61 m from Forty-Niner down to the first crossing are black, the rest stays blue | the list's Upper Pike Glades is on our map as Upper Pike Glade |
| Red Lodge (`red-lodge-mountain`) | the two quads rode at half their speed | Palisades 3.5 minutes instead of 7.2, Cole Creek 3.8 instead of 8.0: the resort's 2025-26 map counts two detachable quads | the resort prints no ride times. Misfit Toys is blue on the map, black on ours: black kept. Two double black lines in the Headwaters have no name on the map. Not drawn: the surface lift Sunkid, Big Bear Gulch, Big Freds, Black Powder, Chase's, Chicken Trail, East and West Side Mine, Easy Street, Ladies Aid, Latigo Traverse, Lower Buckin' Chute, Palisades Park Glade Area, Show Off Alley. No patrol number |
| Mountain Creek (`mountain-creek`) | the terrain park Arena was green, without a source | blue, as the map draws it | the key does not explain the colour inside the orange edge of the parks |
| Ragged (`ragged`) | nothing | nothing | the newest picture we found is of 2020-21. An unnamed glade between Double Take and Ragged Edge is not drawn |
| Burke (`burke`) | nothing | nothing | the picture is small: two green names could not be read. Rerun is black on the picture, double black on ours: the harder kept |

No run is easier than the second reader saw it, except where our map splits a run and the reader gave one level for its name.

Corrected maps: `preview/saved/<id>-chk/` for Apex, Red Lodge, Pico and Mountain Creek. 0 runs and 0 trips lost, none over 5 minutes longer, with today's directions
and with v1.3.0. More ground above the level:

- Apex, Red Lodge: none.
- Pico: seven green trips from the top of the Summit Express have up to 65 m more blue ground, because they now go round the black piece; no black ground is added.
- Mountain Creek: nine green trips from the top of Bear Peak have 47 m more blue ground. That is Arena itself, which counted as green before.

Sandia Peak, Cooper, Mission Ridge and Red Lodge have no row in `docs/MOUNTAIN_CHECKLIST.md`; their check is recorded in `tools/freshness/` only.
