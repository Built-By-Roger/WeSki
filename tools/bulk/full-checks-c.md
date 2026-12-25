# Full hand checks, third part (#837)

The next North American mountains of `hand-check-priority.md`, after `full-checks-b.md`. These twelve have their runs from the resort's own
live feed (mtnpowder.com), so every run and lift was compared with the feed as read on 2026-12-25. Then: joins and climbs
(`check_connections.py`, `whole_check.py`), lifts (names, kinds, ride times, rides down), and where the emergency number comes from.
The trail map pictures were not read again. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

**On none of the twelve is a run easier than in the resort's feed, and no run the resort lists is hidden.** No level was changed and nothing was
hidden, so no second reader was needed. All pass the join check and the map tests.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Palisades Tahoe (`palisades-tahoe`) | nothing new | nothing | Shooting Star on the Alpine side stays blue (the resort's back side map; the green one in the feed is another run). About 50 listed runs are not drawn, mostly gates and ledges. The feed says Big Blue Express has six seats and Mountain Meadow three; ours have four and two |
| Deer Valley (`deer-valley`) | nothing | nothing | Bandana (blue, green in the feed) and Solace (black, blue in the feed) stay harder. Boulder Bumps is not drawn. The feed calls Revelator Express a quad, ours has six seats |
| Steamboat (`steamboat`) | nothing | nothing | the feed writes Skidaddle, Highline and BC Lift Line. The carpets Bonanza and Easy Rider are listed; we show one unnamed carpet. Eight gates and Hogan Park are not drawn. Row 972 (Sunshine Express) |
| Winter Park (`winter-park`) | six lifts ride longer than we said; "Endeavor" | the ride times printed by the resort: Arrow 6 minutes, Looking Glass 5, Prospector Express 4, Gemini Express 3, Lariat 1.5, Spirit 3; Endeavour | the feed writes Sharpnose and Tinhorn. Dilly Dally Alley, Roundhouse Upper and Sorensen Park are not drawn as runs of their own |
| Mammoth (`mammoth`) | nothing | nothing | Starr Chutes stays double black (black in the feed) |
| Sugarbush (`sugarbush`) | the page behind the patrol number had moved | the page; the number is the same | the carpets Schoolhouse and Easy Up are listed, not shown under those names. The feed writes North Star |
| Crystal Mountain (`crystal-mountain`) | Green Valley is a fast chair but has the ride time of a slow one | nothing: kept as it is live | row 978. Silver King, The Throne, Powder Bowl and Three Way Peak are not drawn |
| Stratton (`stratton`) | nothing | nothing | the feed writes Moondance, Shred Wood Forest, Sunbeam and Buck Shot. Stevek's is an area, not a run |
| Tremblant (`mont-tremblant-mont-tremblant`) | nothing | nothing | the patrol number's source is still a trail map on skimap.org: the resort's site refuses automated readers. Listed ski-touring routes are not drawn |
| Solitude (`solitude`) | nothing | nothing | row 979: the lower parts of four runs are blue in the feed, black here. The Soli Parks rope tow is not shown |
| Snowshoe (`snowshoe`) | nothing | nothing | Wonder Carpet and the Mountaineer rope tow are listed, not shown under those names |
| Blue Mountain, Ontario (`blue-mountain-ontario`) | no emergency number | Resort Dispatch, 705-445-0231 ext. 52900, which sends the ski patrol (the resort's safety page) | six glades and Yahoo Trail are not drawn. The feed writes Founders |

The websites of Tremblant, Steamboat, Snowshoe and Stratton answered with a check against automated readers on 2026-12-25 and were left alone, so their
patrol numbers and statistics pages were not read again.

Corrected map: Winter Park (`preview/saved/winter-park-chk/`). No trip has more ground above the skier's level (one or two levels: 0 m) and none is over 5
minutes longer, with today's directions (4,512 trips) and with v1.3.0 (4,900 trips); 0 runs lost.

## Found along the way

`tools/slow_chairs.py` lists only quads and bigger chairs longer than 900 m, so it does not see a shorter fast chair such as Green Valley (804 m).
Where the resort has a feed, compare its lift types ("High-Speed Quad") for every chair, whatever its length.
