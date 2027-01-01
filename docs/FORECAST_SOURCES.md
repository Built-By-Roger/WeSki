# Forecast data sources

Issue #10 (resort status) and #8 (weather), part of #1. Checked on 2026-11-22.

## Resort status sources (#10)

What the Forecast needs from the resort itself: published operating hours, season dates, confirmed closures, lift status and holds, grooming reports. Weather is not covered here.

Rule: a source is **live** when the Worker calls it (`LIVE_SOURCES` in `worker/resort-status-feeds.js`); a **candidate** is built or considered but not called. Terms that clearly allow commercial use make a source live without question. Where terms are unclear, only the owner can switch it on, and the note below says so.

| Source | Verdict |
| --- | --- |
| mtnpowder.com resort feeds | **Live**, switched on by the owner without explicit permission |
| LiftRadar (liftradar.eu), CC BY 4.0 | **Live** for lift and run status in Europe, switched on by the owner 2026-12-23 (caveat below) |
| OpenStreetMap `opening_hours` | Candidate (almost no data) |
| Resorts' own pages | Not used (refuse automated clients; terms forbid it) |

### mtnpowder.com resort feeds

| | |
| --- | --- |
| Provider | Alterra Mountain Company's snow-report service, the same data its resorts' own apps and sites show |
| Endpoint | `https://mtnpowder.com/feed?resortId=<n>`, JSON, no key. Sent with User-Agent `weski-build` only |
| Coverage | 16 of our resorts: Stratton 1, Snowshoe 2, Blue Mountain (Ontario) 3, Mont Tremblant 4, Winter Park 5, Steamboat 6, Deer Valley 49, Bear Mountain 57, Snow Summit 58, June Mountain 59, Mammoth 60, Palisades Tahoe 61, Solitude 65, Sugarbush 70, Crystal Mountain 80, Arapahoe Basin 93 (mapping in `worker/resort-status-feeds.js`; the last six added by #674). Numbers 1 to 120 were tried on 2026-12-23: the other names the feed lists (Aspen's four, Copper, Eldora, Alta, Snowbird, Brighton, Jackson Hole, Big Sky, Killington, Loon, Sugarloaf, Sunday River, the Banff three, Revelstoke, Taos, Snoqualmie, Cypress, the Boynes, Niseko's four, Pico, Mt Bachelor, Windham, RED) return no lifts or runs, and the "Summer" numbers are summer operations. A resort that has not opened yet may list every lift as `closed_for_season` (Blue Mountain, December 2026), so the app says "Out of season", not "closed for the season" |
| Fields we use | `LastUpdate` (resort local time with offset), `OperatingStatus`, per lift: `StatusEnglish` (`open`, `delayed`, `open_to_mid_station_only`, `closed`, `closed_for_season`), `Hours` (open and close for each weekday), `UpdateDate`; per trail: `Grooming` (`Yes`, `Nightly`, `No`), `StatusEnglish`, `UpdateDate`; the snow report (Score 2.0, issue #564): `SnowReport.LastUpdate`, `BaseArea.BaseCm`, `SummitArea.BaseCm`, `BaseArea.Last24HoursCm`, `Last48HoursCm`, `Last72HoursCm`, `Last7DaysCm` |
| Fields it does not have | Season open and close dates. A hold reason (wind or otherwise). The time a hold lasts. A real grooming time: `UpdateDate` is when the resort last edited the trail record |
| Licence and terms | **Unclear.** The site's only terms page (`/terms-of-use`) covers the text-alert sign-up and ends "All Rights Reserved". Nothing is published about the JSON feed, an API, automated access or commercial reuse. `robots.txt` blocks only some summer pages and does not mention `/feed` |
| Limits | None stated. The server sends `cache-control: max-age=180` |
| Caching | The Worker keeps the raw feed in Cloudflare's cache for 300 seconds and answers with `max-age=300`, shared by everyone. It is fetched only when the app asks for a watched resort |
| Status | **Live.** Switched on by the owner (Zach) on 2026-11-22. mtnpowder.com publishes no terms for the feed, so this is used without explicit permission; if Alterra objects or blocks it, remove `'mtnpowder'` from `LIVE_SOURCES` and every resort falls back to the labelled assumed hours. Requests are kept minimal: shared through Cloudflare's cache, made only when the app asks for a watched resort, User-Agent `weski-build`, 8 second timeout. Alterra's contact on the terms page is `webmaster@alterramtnco.com`. Credited on `/legal/credits` (`#resort-status`) since #551 |

How the feed is read (`worker/resort-status.js`):

- Hours: the most common lift schedule across all lifts and weekdays, as whole hours (open rounded up, close rounded down, so 8:30 to 16:30 is 9 to 16). **One schedule for every day:** the feed has a schedule per weekday and per lift, but the Forecast takes one window, so a resort that opens later or closes earlier on some weekdays is scored with its most common hours. Not published when lifts list no times.
- Season state: any lift open, delayed or open to mid-station means `open`; every lift `closed_for_season` means `closed_for_season`. `not_open` is set only when the feed was generated inside the published hours and at least one lift shows `closed` with an `UpdateDate` from today (resort local time). Otherwise the state is unknown (`null`): a feed read in the evening or before opening says nothing about the day. No dates, because the feed has none.
- Closure: only when the headline status is Closed and the state is `not_open`, for the feed's local date only. A resort whose headline says Closed while lifts run (Palisades Tahoe on 2026-11-22) is not closed. Closed for season is a season state, never a closure.
- Lift holds: lifts that are `delayed` (`delayed`) or `open_to_mid_station_only` (`partial`) whose own `UpdateDate` is today (resort local time), dated from that `UpdateDate`. A plain `closed` lift is not a hold, because the feed cannot tell a hold from a lift that is simply not scheduled. The reason is unknown, so a hold is never labelled as wind.
- Grooming: trails marked `Grooming: Yes` and open, updated within 24 hours before the feed's generation time. The engine counts a report from the 24 hours before the first weather hour as that hour.
- Snow report (Score 2.0, issue #564): the resort's own base and summit depth and new snow over 24 h, 48 h, 72 h and 7 days, in cm, with the report's local date (`snow` in the status, `snowReport` in `worker/resort-status.js`). `--` stays unknown. The engine uses it for snow age and thin cover only (`docs/FORECAST_SCORING.md`, "Snow on the ground"); it is not shown on screen. It is the resort's number for its runs, snowmaking included, which a station or an analysis cannot see. Resorts tend to report generously, which only makes the thin-cover rule milder. A base of 0 is treated as not given (Tremblant reported 0 cm with 5 runs open on 2026-12-16).
- Staleness: `LastUpdate` is when the feed was generated, not when the resort last reported. A feed whose newest lift `UpdateDate` is more than 36 hours old is treated as no data (assumed), except when every lift is `closed_for_season`, which is a settled state. A resort whose lifts really do not change for a day and a half therefore falls back to assumed; this has not been seen in the data.

### OpenStreetMap `opening_hours`

| | |
| --- | --- |
| Provider | OpenStreetMap contributors, via Overpass or the extracts the map pipeline already uses |
| Coverage | Checked on Stowe: the resort's `landuse=winter_sports` outline has no `opening_hours`, and no lift within 6 km carries one. The local map files carry none. Season dates are not mapped either |
| Licence | ODbL 1.0. Allowed commercially with credit. Anything derived and published is a share-alike database, which is why the credits page already offers the derived database |
| Limits | Overpass asks for modest use. No live status at all (no holds, closures or grooming) |
| Status | **Candidate.** Allowed, but with nothing to read there is nothing to build. Worth a second look per resort when someone maps it |

### Resorts' own pages and apps

Epic resort sites and most others refuse automated clients, and `CLAUDE.md` forbids faking a browser to get past that. Their terms generally bar scraping. Not used.

### Not found

No free, commercially licensed source of season open and close dates or of lift holds with reasons exists for the rest of the world. Those resorts keep the labelled assumed window of 9:00 to 16:00 and no closure, hold or grooming information, and the app must say so.

### How the app gets it

`GET /api/resort-status/<id>` (`worker/resort-status.js`) returns:

```
{ id, source: 'mtnpowder' | 'assumed', fetchedAt, updatedAt (null when assumed),
  hours: { from, to } | null,
  season: { open: null, close: null, state: 'open' | 'closed_for_season' | 'not_open' } | null,
  closures: { 'YYYY-MM-DD': { code, params, source } },
  liftHolds: [{ lift, status: 'delayed' | 'partial', date, at }],
  grooming: [{ trail, at }],
  snow?: { date, baseCm, summitCm, new24hCm, new48hCm, new72hCm, new7dCm },   // cm or null each; absent when the feed has no report
  assumed: boolean }
```

`assumed: true` means nothing real is known (unmapped resort, source not live, stale feed, or the phone could not reach the server); the engine then keeps its labelled assumed window. `src/forecast/status.js` has `loadResortStatus(resort)` and `statusToScoreOpts(status)`. A feed failure (including a body that is not JSON, which is never cached) returns 502 with `no-store`, and the phone falls back to the assumed status after a 6 second timeout. `assumedStatus` is defined once in `src/forecast/status.js` and imported by the Worker.

### Live lift and run status (#656)

`GET /api/lift-status/<id>` (`liftStatusResponse` in `worker/resort-status.js`, cached 5 minutes like the forecast's
status) gives each lift and run the feed lists, for the 16 mtnpowder resorts (listed under Coverage above) and the
European mountains LiftRadar covers (below):

```
{ id, source: 'mtnpowder' | 'liftradar' | 'assumed', fetchedAt, updatedAt, local,   // local: the feed's own time, or null (LiftRadar)
  lifts:  [{ name, area, state, raw, at }],
  trails: [{ name, area, state, raw, at, groomed }],
  credit?: [{ name, url }],                                          // LiftRadar only
  assumed }
```

- `state` is one of `open`, `partial`, `school`, `hold`, `expected`, `closed`, `season`, `unknown` (`ITEM_STATE`; an
  unseen value (`work_in_progress`, seen on terrain parks, counts as closed) falls back by its first word, else `unknown`, shown as "Status not clear", never as open). `raw` keeps
  the feed's own word.
- `groomed` only when the grooming value is Yes, First Shift, Second Shift or Nightly, the run is not closed for the
  season, and it changed within 24 hours of the feed's time.
- Stale (36 hours) is judged on the newest change of lifts **and** runs together: Sugarbush's lifts can sit unchanged
  for days while its runs change daily. A stale or unknown feed answers `assumed: true` and the app shows "No live
  status for this mountain".
- The app (`src/livestatus.js`) matches feed names to map names: exact, then spelling (number words, Roman numerals,
  spaces), word order, then looser forms (kind words such as Express or Quad, Upper/Lower). A loose form only matches
  when every map name it hits is the same lift or run, and never steals a name that already has a close match.
  `LIVE_ALIASES` holds the few the rules cannot guess. On the 2026-12-23 feeds: 202 of 212 lifts and 1,468 of 1,620
  runs matched; the rest are mostly gates, uphill routes and cross-country trails, which are listed in the sheet but
  not drawn.
- Kept apart from the skier's own closures: never written into `S.closures`, never shared with the group. Drawn grey
  dashed with "(reported closed)" (More → Lift & run status, "Show the resort’s closures on the map", on by default);
  directions only avoid them with "Plan directions around the resort’s closures" switched on (off by default), because
  a feed can lag behind the mountain.

### LiftRadar: live lift and run status at European mountains (2026-12-23)

`liftradar.eu` collects the lift and run reports of about 1,000 European resorts and publishes them as JSON under
CC BY 4.0. We use only its per-resort lists of lifts and runs (`json/<country>/<id>.details.json`), for live status;
nothing from it goes into forecast scores, ratings or the map's lines.

- **The owner's decision, 2026-12-23:** switched on knowing that LiftRadar's licence covers only LiftRadar's own rights,
  that the resorts and providers it reads (Lumiplan, Infosnow, Fnugg, Open Data Hub, resort sites) "may have rights in
  the values they publish", and that LiftRadar asks commercial users to write to them (address on liftradar.eu/api).
  That email has not been sent. To switch it off: remove `'liftradar'` from `LIVE_SOURCES` in
  `worker/resort-status-feeds.js`; those mountains then say "No live status for this mountain".
- **Not used where our own rule says no:** a LiftRadar resort whose source is Intermaps, and Courchevel (courchevel.com
  closes `/api/`), are left out, because we do not read those sources ourselves (robots.txt rule in
  `docs/LINE_ACCURACY.md`). Reading the same data through LiftRadar would get round that rule.
- **Which mountains:** `worker/liftradar-ids.json`, `{ "<our id>": ["<country>/<liftradar id>", ...] }`, made by
  `node tools/liftradar_ids.mjs <cache folder> [--report]`. A LiftRadar resort within 25 km is kept when at least two
  of its lifts, and at least 40% of them, match our map's lifts by name (the app's own matching). A big linked area can
  keep several. On 2026-12-29 (#1028): **274 of our 695 European mountains**, from 297 LiftRadar resorts (167 on
  2026-12-23), so 290 mountains have live status with the 16 on the mtnpowder feed. That day 93 of the 274 had a report
  with a time, younger than 36 hours; 160 were shown from a list without a report time (next point); 21 said "No live
  status". A mountain with the resort's own
  mtnpowder feed never uses LiftRadar. Rerun the tool after adding European mountains.
- **Lists without a report time:** 177 of the 297 lists have `updated_at: null`. Then only LiftRadar's own reading time
  (`fetched_at`) is known, so the 36 hours cannot show that the resort's report is old. The answer carries
  `readOnly: true` and the sheet says "Read by LiftRadar at …" (string 3380). These lists are shown
  (owner, 2027-01-01), as they were at 101 of the mountains that had status before #1028.
- **Why the other 421 have none** (`--report` lists each one): no LiftRadar resort with a list within 25 km (61), a
  source closed to us or held back (86), only lift names from OpenStreetMap and no report (41), none of the lifts nearby
  has a name on our map (130), or too few of them do (103). In that last group are parts of a big area that LiftRadar
  lists as one, such as Brévent-Flégère (16 of Chamonix's 65 lifts): the 40% keeps them out on purpose, because the
  list would mostly show lifts and runs that are not on that map.
- **No report, no status:** LiftRadar fills in lift names from OpenStreetMap where it has no list. They match our map
  perfectly and say nothing about any lift, so the tool leaves them out, and the server answers "no live status" for a
  list in which no lift or run has a report.
- **Held back in #1028** (`HELD_KEYS`), after reading each new source's robots.txt on 2026-12-29: Chamois
  (`www.lovevda.it` closes its site to us by name), Chabanon (its robots.txt could not be read), Bardonecchia (closes
  `/AJAX/`, where its lift states probably come from), and Björnrike, Klövsjö and Vemdalsskalet (`www.skistar.com`
  closes `/_publicapi/`, and it is not known whether LiftRadar reads that).
- **Decided by the owner on 2027-01-01 (#1047):** Brusson, Champorcher, Gressoney-Saint-Jean and Torgnon, which LiftRadar
  reads from `www.lovevda.it`, no longer show live status: a source that refuses us by name is not read through someone else
  either. 270 European mountains are left. Lindvallen and Tandådalen (`www.skistar.com`) stay, and so do the lists without a
  report time.
- **Freshness:** LiftRadar reads its sources about three times a day (about 08:20, 09:40 and 13:40 Central European
  time), so a lift closed for wind at 11:00 may show open until the afternoon. The sheet says so. Each file is read at
  most once an hour (`cachedLiftRadar`, Cloudflare's cache, User-Agent `weski-build`), as LiftRadar asks. The per-resort
  files are marked experimental by LiftRadar and may change without notice: a file that fails is left out, and if all
  of a mountain's files fail the endpoint answers 502 and the app says the status could not be loaded.
- **States:** `open` is open, `closed` is closed, `preparation` (being got ready, not running) counts as closed with the
  word kept in `raw`, anything else is `unknown`. Each list older than
  36 hours is left out on its own, by the resort's report time (`updated_at`) or, without one, by `fetched_at`. A lift or
  run with no report is not counted in "3 of 12 lifts open", and with no lift report at all the lift half is left out.
- **Names:** European lists put numbers and lift kinds in front ("14 Priedröflift", "TK Grand Frémoux", "8er
  Sommerberg", "C01 • Geils"); `prefixless` in `src/livestatus.js` drops them before the looser comparisons. A list that
  letters its lifts like the trail map ("A • Pralet", "Vinkelheisen (B)") loses the letter only when at least three names
  and half of the list have one, and a leading "le", "la" or "les" is dropped. The name as written always wins before
  either is dropped, and two names with different numbers ("Njivice 1", "Njivice 2") never match.
- **Several entries on one name:** LiftRadar can list different runs under one name (two called La Tossa at Pal
  Arinsal). When they disagree the state is `unknown` ("Status not clear"), never "partly open". Only named sections
  ("Upper", "Lower") and our own aliases are joined as "partly open".
- **Lift types:** LiftRadar gives each lift's type and so does our map. A chairlift, gondola or cable car never takes the
  report of a drag lift or a carpet with the same name, or the other way round (before #1028 a closed gondola could show
  "partly open" because the carpet beside it ran). To check matches, compare LiftRadar's `map_bottom_m` and `map_top_m`
  with `bot` and `top` on our map: on 2026-12-29, 3,297 of 3,324 matched lifts agreed within 40 m.
- **Credit:** the response carries `credit: [{ name, url }]` (LiftRadar and the file's own `source`), shown as links
  under the list. `public/legal/credits.html` credits LiftRadar and its main sources.

## Resort catalog source (#4)

The worldwide list of resorts the Forecast can watch. Checked on 2026-11-22.

| | |
| --- | --- |
| Provider | OpenSkiData (openskidata.org), the data behind OpenSkiMap.org. Built from OpenStreetMap with ski area records from Skimap.org and place names from Who's On First |
| Files | `https://tiles.openskimap.org/geojson/ski_areas.geojson` (21 MB) and `lifts.geojson` (120 MB, lift ends carry a height). Data timestamp 2026-11-21. Sent with User-Agent `weski-build` only. Raw downloads stay out of the repository |
| Licence | The site states the data is free to use, including commercially, and is ODbL because it derives from OpenStreetMap. A modified version that is distributed must be shared alike, and each source needs crediting. The credit is on `/legal/credits` (Worldwide resort list). The catalog files in `public/forecast/` are the derived database and are covered by the offer on that page |
| Time zones | `timezonefinder` 9.2.0 (code MIT, boundary data `timezonefinder-data` 4.2026.6, ODbL), offline, at the base point |
| Elevation check | Copernicus GLO-30 (public AWS bucket `copernicus-dem-30m`, free including commercial use with the credit on the credits page), read with `rasterio` over HTTP range requests, only for the resorts listed below |

What goes in (`tools/build_forecast_catalog.py`):

- Downhill ski areas that are operating or have no status, with a name. Cross-country-only, abandoned, disused, proposed and unnamed areas are left out. An area with no mapped lifts that lies within 5 km of a lifted area (15 km when the names match) and shares a name word or website with it is folded into it, and its names become aliases. 195 areas were folded this way.
- Ids are `osd-` plus the first 36 characters of the OpenSkiData id (the server routes allow 40). The 60 built resorts keep their built ids (`jay-peak`) and their verified points from `public/data/index.json`, are matched to their OpenSkiData area by proximity and name, and take its region, country, aliases and town names. Duplicate areas of the same name next to them are folded in. They get the map flag and nothing else special.
- Base point: the lowest bottom station of the main sector's lifts. Top point: the highest top station in that sector. The main sector is the group of lifts (stations within 1.5 km of each other) with the most lift vertical. Other groups with at least two lifts are kept as `sectors` in the detail file.
- An area with no mapped lifts takes its heights from its mapped runs, and a point at the area's centre (flag `approximate_points`). With no runs either, only the base height comes from GLO-30 and the top is missing.
- Cross-check: every resort whose height is missing or whose vertical is under 5 m or over 2800 m is sampled against GLO-30, plus a random sample of 150 others as an audit. A lift height that differs from GLO-30 by more than 150 m is replaced and flagged `*_corrected`; a missing one is filled. The 2026-11-22 run checked 466 resorts besides the audit: 336 points agreed, 289 missing heights were filled, none needed correcting, 26 still have a questionable vertical (indoor and flat hills, or a lift mapped only at the base), the DEM had no data for one.
- Each point records its source (`lifts`, `lifts+glo30`, `glo30`, `runs`, `built`).

Files (all in git, served as static files):

| File | Content |
| --- | --- |
| `public/forecast/catalog-index.json` | One row per resort: id, name, aliases, towns, region, country code, top point, base point, top and base height, time zone, flag bits (1 top height missing, 2 base height missing, 4 approximate points, 8 built map exists, 16 status unknown). `idAliases` maps old ids to the ids that replaced them. About 731 KB, 345 KB gzipped |
| `public/forecast/detail/<country>.json` | Per resort: OpenSkiData id, status, website, flags, the source of each point, the DEM check, sectors. Loaded only when a resort is opened. 1.5 MB, 330 KB gzipped in all |

Update method: download the two geojson files into an empty folder outside the repository, then run

```
python3 tools/build_forecast_catalog.py --areas <ski_areas.geojson> --lifts <lifts.geojson> --data-date <metadata.json dataTimestamp date> --dem-cache <cache.json>
```

in a virtual environment holding `timezonefinder==9.2.0` and `rasterio`. Commit the changed files in `public/forecast/`. `--no-dem` skips the elevation check. `tools/forecast_catalog_ids.json` lists every published id plus a manual `id_aliases` map; the build stops if a published id disappears without an alias (`--allow-id-loss` only warns). Folded and merged ids get an alias automatically. The service worker does not pre-download `/forecast/`; it caches those files as they are opened, serving the saved copy at once and refreshing it in the background. The page code is `src/forecast/catalog.js` (`loadCatalog`, `search`, `getResort`, `loadDetail`).

Known limits: names and places are as OpenStreetMap has them, so a resort near a border can carry the neighbouring country's region name or town. A resort whose only mapped lifts are on one small hill has a small vertical (flagged). Season dates and opening hours are not in this source.

## Provisional mountains by map pin (#6)

Someone can add a mountain that is not in the catalog by dropping a pin (or two) on a map. Two outside sources are involved. Checked on 2026-11-22; nothing here needs an account or key.

| | Ground height | Map picture |
| --- | --- | --- |
| Provider | AWS Terrain Tiles (Mapzen terrain tiles, public bucket `elevation-tiles-prod`), Terrarium PNG tiles | OpenFreeMap (openfreemap.org), style `https://tiles.openfreemap.org/styles/liberty`, drawn by MapLibre GL JS 5.6.2 (BSD-3-Clause) from cdnjs with a pinned integrity hash |
| Licence | The tiles combine SRTM, USGS 3DEP and other public elevation sources. Free to use, including commercially; the credit is on `/legal/credits` (Terrain) | OpenFreeMap states its tiles are free for any use, commercial included, with no key or sign-up. Required credit: OpenFreeMap, OpenMapTiles, and © OpenStreetMap contributors. The map shows it on screen through MapLibre's attribution control, which is never hidden. Listed on `/legal/credits` (Pin map) |
| Used by | `GET /api/elevation?lat=&lon=` (`worker/elevation.js`): the Worker fetches one zoom 12 tile (about 30 m a pixel), decodes the PNG and returns metres. Latitude is limited to ±85 and longitude to ±180; anything else is a 400. Six second timeout, 30 day cache in `caches.default`, User-Agent `weski-build`, no personal data sent | The phone loads the map library and tiles only when the pin screen opens. If the library cannot load, the screen says so and the coordinates can be typed instead |
| Limits | A single 30 m pixel: on a ridge the number can be 10 to 50 m off the true top. The person can overwrite either height | OpenFreeMap is a free public service with no guarantee; heavy use may need our own tiles (see the decision below) |

Decision for #19 (the pin map's tile source): OpenFreeMap as is, chosen by the owner. If it becomes unreliable or the limits bite, switch to Protomaps tiles on our own Cloudflare R2 (only `STYLE_URL` in `src/forecast/pinmap.js` changes).

What a pin is: a list entry with `pin: true` and an id `pin-` plus six letters or digits (matches the server's `[a-z0-9-]` route pattern). It lives only on the phone, in the same watchlist. The server treats an id it does not know as unlisted: the weather answer is the same and nothing is stored in history for it, and the status answer is the assumed one. One point gives one estimate with Low confidence (`CR_ONE_ESTIMATE`); two points give base and summit estimates at the heights of the pins. Lift and run positions are never checked, so every pin is labelled Pinned and Terrain unverified. The time zone comes from the nearest catalog resort within 300 km (called a guess beyond 50 km), otherwise a fixed `Etc/GMT` zone from the longitude, and the screens say when it is a guess. A pin within about 3 km of a catalog resort offers "Is this <name>?".

## Weather sources (#8)

Phase 7 of the Forecast, part of #1. Licences, terms and endpoints checked on 2026-11-22 with live requests from this machine (User-Agent `weski-build`); the notes say where a statement comes from a provider's page rather than a request.

How it works (`worker/weather.js`, `worker/sources/`):

- **Adapter.** Each forecast source is an object `{ id, model, family(lat, lon), covers(lat, lon, alt), variables, horizonHours, nominalKm(lat, lon), fetchPoint(lat, lon, alt, tz, grid) }`. `fetchPoint` returns the hourly points in the shape the rest of the Worker already reads (`t`, `feels`, `wind`, `gust`, `snow`, `rain`, `vis`, `frz`, `code`, `filled`, ...), so the history store and the scoring engine need nothing from a particular service. `nws.js` and `met.js` are the first two adapters; `index.js` lists them in order.
- **Routing.** `routeForecast({ lat, lon, alt, variable, leadHours })` returns the adapters that cover the place and height, offer the variable and reach the lead time, best first. `forecast()` asks the first, and moves to the next when a service fails or answers an error (the US service first inside the US box, MET Norway last: it covers the whole world and is the baseline). With two adapters this is the same fallback `/api/weather` always had.
- **Model family.** Each adapter says which model family stands behind its numbers at a place (`family(lat, lon)`): `ncep_blend` (the NWS digital forecast), `meps` (MET Norway's Nordic model), `ecmwf_ifs` (MET Norway's global model). `independentFamilies(adapters, lat, lon)` counts a family once however many services distribute it, so a future second source of the same model can never read as agreement between models. `/api/weather` reports the answering family as `family`.
- **Alerts** are a separate kind of adapter (`worker/sources/alerts.js`): `{ id, covers, fetchAlerts }`. They are asked in parallel with the forecast for the summit point, and a failing alert service gives no alerts and is logged; it never fails a forecast. Alerts have their own budget of 1.5 seconds for the whole lookup (and a 1.4 second fetch timeout), after which the forecast goes out with `alerts: []`, so a slow alert service cannot delay it. A stale answer served from the saved last good forecast always has `alerts: []`, so a cancelled warning never comes back. Only winter storm, snow, ice, freezing, wind chill, extreme cold, high wind, gale, storm and avalanche alerts are kept, and tropical, storm surge, dust, freezing spray, marine, coastal, surf and flood alerts are left out. A US point is asked of the NWS first, and only a point the NWS refuses (HTTP 400, outside the US) goes on to Environment Canada, so a Vermont resort never costs a Canadian request.
- **`/api/weather` response.** Unchanged, plus two additive fields: `family` and `alerts: [{ event, level: 'watch' | 'advisory' | 'warning', from, to, source }]` (`from` and `to` are the resort's local `YYYY-MM-DDTHH:00`; `[]` when there are none). The scoring engine turns them into the day note `NT_WEATHER_ALERT` (see `docs/FORECAST_SCORING.md`); an alert never changes a score.
- **What the Worker works out itself.** The answer uses Open-Meteo's field names (the source before 2026-11-21, no longer used), so `src/main.js` reads it unchanged. NWS temperatures are corrected from the grid cell's height to the summit and base. MET Norway's snowfall comes from precipitation and temperature, and its gusts are wind x 1.5 where it gives none. The freezing level comes from the summit and base temperatures where the NWS gives no snow level. Snow depth is not shown: neither source has it.

The radar card's sources (live radar and forecast pictures, including NOAA's HRRR straight from its open data on AWS since #559) are listed in `docs/RADAR.md`.

### Live sources

Every row here is called by the Worker today. Each can be removed on its own by taking it out of its list (`FORECAST_ADAPTERS` or `ALERT_ADAPTERS`).

| Provider and endpoint | Area | Model family | Variables | Time step | Horizon | Update schedule | Licence and attribution | Fallback | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| US National Weather Service forecast grid: `api.weather.gov/points/<lat,lon>` then the `forecastGridData` it names | The US box in `inUS` (lower 48 and Alaska; it also takes in southern Canada, where the service answers 404: that answer is kept in Cloudflare's cache for a day, #551, so those mountains go to MET Norway without asking again) | `ncep_blend`: the NWS digital forecast, edited by forecasters | Temperature, feels-like, wind, gust, direction, sky cover, chance of precipitation, precipitation amount, snowfall amount, visibility, snow level, weather type | 1 to 6 hour blocks, spread over the hours | 7 days used (the grid runs about 7; precipitation and snowfall amounts only about 72 hours: past that, and past any other field's last value, the hours are unknown and filled from MET Norway, see below) | Grid regenerated about hourly, model data every 6 to 12 hours (`updateTime`); shared through Cloudflare's cache for 1 hour | Public domain (weather.gov disclaimer: any lawful purpose, do not imply NWS endorsement). Credit given on `/legal/credits`. No fixed rate limit published ("generous for typical use", a refused request can be retried after about 5 seconds). The NWS asks for contact details in the User-Agent; `weski-build` has been accepted, and the owner's rule is to send no personal details | MET Norway | **Live** |
| MET Norway Locationforecast 2.0 `complete`: `api.met.no/weatherapi/locationforecast/2.0/complete` | Worldwide (the baseline) | `meps` in the Nordic box (`inNordics`), `ecmwf_ifs` elsewhere | Temperature, wind, gust (Nordic area only), direction, cloud, fog, precipitation, chance of precipitation, symbol. Snowfall, feels-like and freezing level are worked out from these | 1 hour for about 2.3 to 2.5 days, then 6 hours | 7 days used (the service gives 9 to 10) | Several times a day; the response's `Expires` is honoured; shared through Cloudflare's cache for 1 hour | CC BY 4.0, credit "Weather data from MET Norway" on `/legal/credits`, say that it was changed. Under 20 requests a second in total, cache, identify the application in the User-Agent (checked on `api.met.no/doc/TermsOfService`) | None: this is the last resort | **Live** |
| NWS alerts: `api.weather.gov/alerts/active?point=<lat,lon>` | US | Not a model | Event name, severity, onset, end | Alert by alert | Whatever is in force or announced | Real time; shared for exactly 5 minutes (the upstream's own expiry is not used) | Public domain | Environment Canada for a point the NWS refuses | **Live** |
| Environment Canada weather alerts: `api.weather.gc.ca/collections/weather-alerts/items?bbox=<lon,lat,lon,lat>` | Canada | Not a model | Alert name, type, colour, validity and end time, status (`ended` ones are dropped) | Alert by alert | Whatever is in force | Real time; shared for exactly 5 minutes (the upstream's own expiry is not used) | ECCC Data Services End-use Licence 2.1.1 (commercial use allowed): "Data Source: Environment and Climate Change Canada", link to the licence, and a weather alert's content or intent must not be altered, so the alert's own name is shown | None | **Live** |
| MET Norway MetAlerts: `api.met.no/weatherapi/metalerts/2.0/current.json?lang=en&lat=&lon=` | Norway, land areas (sea alerts are dropped) | Not a model | Event name, awareness colour, period | Alert by alert | Whatever is in force | Real time; shared for exactly 5 minutes (the upstream's own expiry is not used) | CC BY 4.0, same terms as the forecast | None | **Live** |

**Past the NWS horizon (#205).** The NWS gives precipitation and snowfall amounts for about 72 hours, though its chance of precipitation runs 7 days. The adapter leaves hours after a field's last value as null (unknown), never 0 and never the last value repeated; gaps before and between values are still filled. `forecast()` then fills those hours from MET Norway at the same summit and base points (`fillUnknown` in `worker/weather.js`): an hour with no temperature takes MET's hour whole, otherwise only the missing amounts, weather code, sky cover or wind. Hours whose amounts came from MET are marked `filled`, so the history never records them. `/api/weather` then says `fillSource: 'met'` (else null) and the app credits MET Norway beside the NWS. If MET Norway fails too, the hours stay unknown: the daily snowfall and rain totals of a day with any unknown hour are null, a day with no known weather code has none, and the scoring gives those days no score (too few hours with data) instead of scoring them as dry.

NWS observations (`worker/observations.js`, for the history) and the NWS raw grid are the same service as the first row: the "raw grid" is exactly what the adapter reads (`forecastGridData`).

### The grid round one mountain (#1091)

`GET /api/snowmap/<id>` (`worker/snowmap.js`) is for the map layer "Snow and rain" and asked only when it is opened. It uses the two sources above, no new one:

| | USA | Elsewhere, and where the NWS fails |
| --- | --- | --- |
| Points | 5 x 5 cells of the NWS grid, -3, -1, 0, 1 and 3 cells from the middle of summit and base (2.5 km a cell) | 3 x 3 points, 7.5 km apart |
| Requests, nothing cached | 1 `points` + 25 `gridpoints` (about 250 kB each), plus 9 to MET Norway when the amounts end before 7 days | 9 to MET Norway |
| Measured 2027-01-01 from this machine | 2.1 to 3.0 s | 0.4 s |
| Answer | 1 to 33 kB (0.2 to 1.6 kB compressed) | 9 kB |

- At most 6 requests at a time, each tried twice and given 6 seconds; after 12 seconds (MET Norway 7) the answer goes out with what arrived. When the first six all fail it stops asking.
- Each cell is kept in Cloudflare's cache for an hour, and the finished answer too, so all viewers of a mountain share one. An answer with gaps is kept for 5 minutes. Nothing runs on a schedule and nothing is stored.
- `cold` is cm of snow if it falls as snow and `wet` mm of water if it falls as rain, because the phone decides which from the ground's height; the NWS's own snow depth is kept, rain turned to snow counts 10:1 (as in `phaseAtSite`). null is unknown, never 0.
- An hour comes from the NWS when more than half of the cells know it, else whole from MET Norway.
- Cells past an office's border are asked of the same office. At Mammoth, Steamboat and Jay Peak all 25 had amounts; where one has none it stays unknown.
- Limits: 120 answers an hour per network that are not in the cache (`NET_PER_HOUR`). Counted as `req:weather` and `out:weather` (`docs/USAGE_ALERTS.md`).

### Candidates and rejected sources

Not called. The verdict says why, and what would be needed.

| Candidate | Area | Model family | Variables and step | Horizon | Licence | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| **Environment Canada HRDPS and GDPS through GeoMet WMS** (`geo.weather.gc.ca/geomet`) | Canada (HRDPS 2.5 km); worldwide (GDPS) | `hrdps`, `gdps` (Canadian GEM) | Temperature, wind, precipitation, 1 hour, HRDPS to 48 hours | 48 h (HRDPS), 10 days (GDPS) | ECCC licence as above, commercial use allowed | **Not built.** A point value comes from `GetFeatureInfo`, which takes one time per request: a time range is refused (live: "Date format error"). One day of hourly values for summit and base would be about 500 requests per resort. The post-processed point forecasts (`prognos-hrdps-realtime`) exist only for weather stations, one record per variable, station and hour, so they do not describe a mountain. The town forecasts (`citypageweather-realtime`) are town level, 24 hours hourly, not height aware. The GRIB2 files on the Datamart need a GRIB decoder (see the ensembles row). Canada keeps MET Norway's global model plus the alerts above |
| **MET Norway regional guidance (Nordics)** | Nordics | `meps` | Same as Locationforecast | About 2.3 days hourly | CC BY 4.0 | **Already live.** Locationforecast uses MET's Nordic model in the Nordic area (it is why Nordic answers carry gusts and a 2.5 km grid), so there is no separate regional product to add. MetAlerts is live for Norway. Sweden and Finland have no alert source here |
| **Météo-France AROME** (`portail-api.meteofrance.fr`, `public-api.meteofrance.fr`) | French Alps and Pyrenees, about 1.3 km (from Météo-France's description, not re-checked) | `arome` | Gridded fields (WCS), hourly | About 2 days | Etalab Open Licence per Météo-France's published description (not re-checked here; commercial use with attribution) | **Candidate, needs the owner's account.** The API answers `401 Missing Credentials` without a key (live), and a key needs a free account on the Météo-France API portal. Do not build the key flow before the owner creates the account and adds the key as a secret. The data is gridded, so a point forecast also needs a grid decoder |
| **MeteoSwiss open data, local forecasts** (`data.geo.admin.ch`, collection `ch.meteoschweiz.ogd-local-forecasting`) | Switzerland: 5,800 points (stations, postal codes, and mountain points such as Pizol 2,844 m and Piz Corvatsch 3,451 m) | ICON-CH1-EPS and ICON-CH2-EPS ensembles, INCA and ECMWF blended (`icon_ch_blend`) | Temperature, precipitation, wind, gust, zero degree level, cloud, sunshine, each hourly with the **10% and 90% quantiles of the ensemble** | 192 hours (8 days) | CC BY (collection licence); commercial use allowed with credit | **Built for Swiss resorts (issue #57)**, as a scheduled job rather than per request: see "MeteoSwiss ensembles" below. Snowfall is worked out from precipitation and temperature, as for MET |
| **ECMWF open ensembles** (`data.ecmwf.int/forecasts`) | Worldwide, 0.25 degrees, 51 members | `ecmwf_ens` | Many, 3 hourly then 6 hourly | 15 days | CC BY 4.0, commercial use allowed with attribution (checked on ECMWF's open data page) | **Not feasible.** Files are GRIB2 only, one field per member, variable and step. A point needs the whole global field for each, and no GRIB2 decoder is installed or allowed without a new dependency. Needs a decoding service outside the Worker |
| **NOAA GEFS** (`noaa-gefs-pds` on AWS) | Worldwide, 0.25 degrees, 30 members plus control | `gefs` | Many, 3 hourly | 16 days | US government work, public domain | **Not feasible.** GRIB2 with `.idx` byte ranges (live: each field is 0.35 to 0.9 MB). One point for 10 days would be about 30 members x 4 variables x 80 steps, around 9,600 fields or about 5 GB, and the same decoder problem as ECMWF |
| **Meteoalarm** (`feeds.meteoalarm.org`) | Europe alerts | Not a model | CAP warnings by country | In force | Terms page could not be read (it is built in the browser), so the licence is unverified | **Not built.** One country is a 21 MB JSON (live: Switzerland) and the licence is unclear. National services (MetAlerts) are used where they are simple |
| **Open-Meteo** (hosted forecast and ensemble APIs) | Worldwide | Many (`ecmwf`, `gfs`, `icon`, ...) | Many, hourly | 16 days | The free API is for non-commercial use only; its terms list "websites or apps that have subscriptions or display advertisements" as commercial, and commercial use needs a paid plan (`open-meteo.com/en/terms`, 2026-11-22) | **Rejected.** SkiWithMe sells passes, so the free tier is not allowed and the owner wants no paid services. This is why it was removed earlier. It would be the easiest ensemble source if the owner ever buys the Standard plan |

### Ensembles and ranges for days 6 to 15

**Built for Swiss resorts (issue #57, engine 1.8.0): MeteoSwiss local forecasts, days 6 to 8.** Everywhere else there is still no ensemble source that works from a Cloudflare Worker at no cost: the open ensembles (ECMWF, GEFS, and Environment Canada's GEPS) are published as GRIB2 fields, and the one with a plain JSON ensemble (Open-Meteo) does not allow commercial use without a paid plan. Outside Switzerland day 6 stays an outlook (a score with Low confidence and no range) and "Close call" cannot appear.

#### MeteoSwiss ensembles (issue #57)

**The product** (checked live on 2026-11-23 from this machine, through the STAC API on `data.geo.admin.ch`, which the container reaches):

| | |
| --- | --- |
| Collection | `ch.meteoschweiz.ogd-local-forecasting`, "Localised forecasting data – Point data". Its own description: "based on a mix of different models (INCA, ICON-CH1-EPS, ICON-CH2-EPS, ECMWF) and is available for all ZIP-codes, SwissMetNet-stations and selected POI in the mountains as point data. The forecast is available for the time period from +0h to +192h and is being updated hourly. It is the same forecast data used in the MeteoSwiss app and on the website for each ZIP-code." |
| Licence | The collection says `"license": "CC-BY"`, provider MeteoSwiss (producer, licensor). MeteoSwiss open data is published under CC BY 4.0 with the credit "Source: MeteoSwiss"; commercial use is allowed with that credit. The terms page (`www.meteoswiss.admin.ch`) and the documentation (`opendatadocs.meteoswiss.ch`) are **not reachable from the container** (proxy refusal), so the exact wording and the version number were not re-read; an owner should open `https://opendatadocs.meteoswiss.ch` once and confirm. The credit is on `/legal/credits` (`#wx-meteoswiss`) and under the forecast ("Ranges for days 6 to 8. Source: MeteoSwiss") |
| Points | `ogd-local-forecasting_meta_point.csv` (ISO-8859-1, `;`): 5,819 points, 1,118 weather stations (type 1), 4,071 postal-code centres (type 2) and 631 mountain points of interest (type 3), with height and WGS84 position. A point is identified by `point_id` and `point_type_id` together (866 is Gornergrat as a station and as a mountain point) |
| Parameters | `ogd-local-forecasting_meta_parameters.csv`. Hourly with 10% and 90% quantiles: temperature `tre200h0`, `treq10h0`, `treq90h0` (°C); precipitation `rre150h0`, `rreq10h0`, `rreq90h0` (mm in the hour); mean wind `fu3010h0`, `fu3q10h0`, `fu3q90h0` and gust peak `fu3010h1`, `fu3q10h1`, `fu3q90h1` (km/h). Also, without quantiles: zero degree level, cloud by layer, sunshine, radiation, pictogram, 3 hour precipitation probability, daily values |
| Files | One item per day, one CSV per run and parameter: `https://data.geo.admin.ch/ch.meteoschweiz.ogd-local-forecasting/<YYYYMMDD>-ch/vnut12.lssw.<YYYYMMDDHH>00.<param>.csv`. A new run every hour, published about 3 minutes after the hour (the 15:00 files were stamped 15:03). About 32 to 33 MB each, served from CloudFront with byte ranges (`accept-ranges: bytes`, `cache-control: max-age=7200`). Items are kept for about four days (`expires`) |
| Layout | Rows `point_id;point_type_id;Date;<value>`, LF line ends, no empty values. **Two orders:** the temperature files are hour-first (sorted by Date, then point_id, then type, numerically; checked over all 1,279,960 rows of `treq10h0`), the precipitation and wind files point-first (each point's hours together, points by type and then by point_id compared as text: 1, 10, 10101, ..., 1024). The Worker reads the order from the rows themselves. 5,818 points per hour; 220 hours (temperature) or 219 (the others, which start an hour later) |
| Time | `Date` is UTC and marks the **end** of the hour a value covers. Evidence (2026-11-23 run): radiation at Zürich-Fluntern is 1 W/m² at the 07:00 stamp and 31 at 08:00 (sunrise 06:45 UTC), 8 at 16:00 and 0 at 17:00 (sunset 15:40 UTC), with the peak at the 12:00 stamp (solar noon 11:13 UTC). So the value stamped 12:00 is stored as the hour starting at 11:00. The documentation that would state it was not reachable |

**What was built** (all of it in this pull request; nothing deployed):

1. **Points.** `tools/build_meteoswiss_points.mjs` picks, for each Swiss resort in the Forecast catalog, the point nearest its summit and its base (distance plus 1 km per 150 m of height gap; at most 10 km and 700 m off) and writes `worker/meteoswiss-points.js`: 304 of the 306 Swiss resorts, 429 points. Zermatt's catalog base is on the Italian side, where MeteoSwiss has no points, so its base uses the Zermatt station by hand (summit: the Lodge Matterhorn Glacier Paradise point, 48 m below the summit); Pizol's summit uses the Pizol point, 595 m above the catalog summit. Temperatures are corrected for the gap (0.65 °C per 100 m); precipitation and wind are not. Rerun the tool after the catalog changes.
2. **Scheduled job.** A cron trigger every 5 minutes (`triggers.crons` in both wrangler configs, `scheduled` in `worker/index.js`) calls `ensembleStep` in one extra instance of the existing `ForecastHistory` Durable Object, named `_meteoswiss` (no new class, no migration). Each call does one thing: start a new run when the stored one is 12 hours old (the newest run whose first file exists), or read the next of the twelve parameter files, or, when all twelve are in, cut the run into one record per resort. A run takes 13 calls, about an hour. A run still incomplete after 3 hours is replaced by a newer one; a failed file leaves the state as it was, so the next call tries again.
3. **Reading.** Only what is needed is downloaded: for an hour-first file the first and last 4 KB give its size and first and last hour, and a range request fetches from shortly before day 6 to the end (about 12.5 MB); a point-first file has every point's hours spread through it, so it is read whole (about 32.5 MB). The rows of our 429 points are then found by searching the sorted file instead of reading every line. Checked against a plain line-by-line parse of the full files: all 31,317 values per parameter equal. Time per parameter in Node, cold: 11 to 16 ms (hour-first) and 16 to 27 ms (point-first). Requests per call: at most 6.
4. **Storage.** In the `_meteoswiss` object: `ms:state` (the run in progress), `ms:p:<param>` (the twelve parameters as tenths in an Int16Array, about 82 KB each), `ms:r:<resort id>` (the summit and base series of one resort, about 7 KB) and `ms:latest`. Only the newest run is kept; each run overwrites the last.
5. **Serving.** `/api/weather` with `&id=` of a Swiss resort on the list, asked for its own listed place, reads `ms:r:<id>` and adds `ensemble`: `{ source: 'meteoswiss', model: 'meteoswiss_local', run, time, summit, base }`, with local hour labels from local midnight of day 6 (counted from the run's date) to the end of the file, and per site `t`, `t10`, `t90` (°C), `p`, `p10`, `p90` (mm), `w`, `w10`, `w90`, `g`, `g10`, `g90` (m/s). A run older than 18 hours is not served. Any failure leaves the answer as it was.
6. **Engine and screens.** `docs/FORECAST_SCORING.md`, "Ranges": for days 6 to 8 the ensemble's central hours replace MET Norway's, six more versions of the forecast each move one quantity to its 10% or 90% value, and the lowest and highest day score are the range, with half of it as `uncertainty`. The calendar gets columns for days 7 and 8 when a mountain on the list has them, a range day shows "77" with "74–85" under it, the day view says "Likely range: 74–85" with a sentence on what it means, and "Close call" replaces "Top pick" in a sorted column when the first two are within the larger uncertainty.

**Real run, 2026-11-23 15:00 UTC.** All 13 steps were run on this machine against `data.geo.admin.ch` with an in-memory store (curl through the proxy, User-Agent `weski-build`): 28 requests, 331 MB downloaded, 1 to 3.5 s per step (mostly download), 304 resort records. Zermatt summit, 29 November 10:00 to 15:00: −11.9 to −10.1 °C with 10% and 90% values −16.1 and −9.1 °C at 10:00. With a made-up mild main forecast for days 0 to 5, Zermatt's days 6, 7 and 8 scored 82 (79 to 85), 76 (72 to 83) and 76 (73 to 84). The trimmed run and the served Zermatt series are recorded in `tests/fixtures/forecast/meteoswiss-*.json`.

**Cloudflare limits** (the free plan, as in `docs/FORECAST_HISTORY.md`):

| Limit | Use |
| --- | --- |
| Cron triggers (5 per account on the free plan) | 1 |
| Worker requests (100,000 a day) | 288 scheduled calls a day; most only read `ms:state` |
| Durable Object requests (100,000 a day) | 288 a day from the job, plus one per `/api/weather` answer for a Swiss resort |
| Rows written (100,000 a day) | About 330 per run (12 parameters, 304 resorts, the state 13 times, the pointer), two runs a day: about 660 |
| Stored data (5 GB) | About 3 MB (12 x 82 KB plus 304 x 7 KB) |
| Subrequests per call (50 on the free plan) | At most 6 |
| CPU | The file work runs inside the Durable Object, which bills by duration (13,000 GB-s a day free), not by the Worker's 10 ms CPU limit. Searching one parameter takes 11 to 27 ms of CPU in Node; receiving 12 to 33 MB into memory (the object has 128 MB) adds a little. **Not measured on Cloudflare:** the limits page (`developers.cloudflare.com`) is not reachable from the container, and nothing was deployed. If the log shows the calls failing on CPU, split each parameter into two calls (the code reads hours `0` to `n`; halving `n` per call is a small change) |
| Download from MeteoSwiss | About 330 MB per run, two runs a day: about 0.66 GB a day from their CDN. Days 6 to 8 change slowly, so 12 hours between runs is enough; `REFRESH_MS` in `worker/meteoswiss.js` sets it |

**What needs the owners:** the cron trigger only starts when the live Worker is deployed (with the next published release). The Worker reaches `data.geo.admin.ch` directly; no host has to be added to the cloud environment for the live site. A session that wants to read the MeteoSwiss documentation needs `opendatadocs.meteoswiss.ch` (and `www.meteoswiss.admin.ch` for the terms) added to the environment's allowed hosts. After the first deploy, check the Worker's log for `meteoswiss` lines (one `param` per 5 minutes, then `assembled`), then `/api/weather?...&id=zermatt` for an `ensemble` field.

**Not checked:** behaviour on Cloudflare itself (CPU, memory, Durable Object storage of typed arrays), the licence wording on MeteoSwiss's own pages, how well the ranges match what happens (needs a few weeks of archived ensemble days), and anything on a real phone.

#### Elsewhere

What would be needed, cheapest first: a decoding service for GRIB2 (outside the Worker) that cuts the 31 GEFS or 51 ECMWF members to one point per watched resort once per model run, or the owner's paid Open-Meteo Standard plan. With members, each member would be scored separately by `scoreForecast` and the low and high taken per day (for example the 10th and 90th percentile of the member day scores), so a range is a spread of scored scenarios and not a spread of weather values.

### Live check (2026-11-22, from this machine)

One resort per covered region, through `forecast()` with real services (`UA weski-build`), one request set each:

| Resort | Source, model, family, grid | Result |
| --- | --- | --- |
| Stowe, Vermont (US) | `nws`, `nws_ndfd`, `ncep_blend`, 2.5 km | Answered in about 1.1 s; grid height 638 m against the summit's 1,116 m, so temperatures were corrected for height; today 8 to -0.3 °C, no snow, gust 9.8 m/s; no alerts |
| Mont Tremblant, Quebec | `met`, `met_locationforecast`, `ecmwf_ifs`, 9 km | The NWS refuses the point (404), the Worker falls back to MET Norway as before; no alerts in force |
| Lake Louise, Alberta | `met`, `ecmwf_ifs`, 9 km | MET Norway; today -12 to -19 °C |
| Hemsedal, Norway | `met`, `met_locationforecast`, `meps`, 2.5 km | MET Norway with its own gusts (5.8 m/s) from the Nordic model; MetAlerts answered, none for ski weather (a road ice alert in the north is dropped on purpose) |
| Zermatt, Switzerland | `met`, `ecmwf_ifs`, 9 km | 32 cm of snow forecast for the day |
| Val Thorens, France | `met`, `ecmwf_ifs`, 9 km | 60 cm of snow forecast for the day |

Alerts, checked against what was in force at the time: Hurricane Ridge, Washington returned the NWS "Winter Weather Advisory" (onset 18:00 PST, ends 16:00 the next day). Kapuskasing, Ontario (inside the US box, refused by the NWS with HTTP 400) returned Environment Canada's "Snowfall warning" through the hand-over. Both are recorded in `tests/fixtures/forecast/`.

### Tests

`tests/weather-sources.test.js`, on recorded responses in `tests/fixtures/forecast/`: `nws-gridpoints-stowe.json` (NWS point and grid), `met-locationforecast-zermatt.json` and `met-locationforecast-hemsedal.json` (MET Norway global and Nordic), `nws-alerts-olympics.json`, `eccc-alerts-kapuskasing.json`, `eccc-alerts-toronto-ended.json` (an ended alert is dropped) and `met-alerts-troms.json`. Each file says in `_label` what it is and when it was recorded. They cover the adapters, the fallback and the all-sources-fail error, routing by place, height, variable and lead time, model families counted once, the alert hand-over from the NWS to Environment Canada, a failing alert service, and the engine's `NT_WEATHER_ALERT` notes.

## Measured history and snow depth (#555)

Measured weather for the last 96 hours and the nearest measured snow depth come from free public sources. The Worker
asks for them when `/api/history/<id>` is called and keeps the answers only in Cloudflare's cache: nothing downloaded is
stored by us. The code is in `worker/obs/`, one file per source. The shared shape is described in `worker/obs/common.js`.

**Station choice.** This is done offline, not on every call. `tools/build_obs_stations.mjs` asks each source for its
station list. For the summit and the base of every catalog resort, it keeps the best station inside that source's window
(distance plus 1 km per 50 m of height gap, as in `worker/observations.js`), one for hourly values and one for snow depth.
It writes the result to `worker/obs-stations.js` (526 KB; 2,664 of 4,501 resorts have at least one
station). Rerun it after the catalog changes, and now and then:

    NODE_USE_ENV_PROXY=1 node --import ./tools/dev/json-loader.mjs tools/build_obs_stations.mjs [--only snotel,imis]

The `--import` lets Node load the Worker's modules the way Vite does. `NODE_USE_ENV_PROXY=1` is needed only in a cloud session.

**Per call.**
- Each site asks at most 2 hourly sources, best first (`ORDER` in `worker/obs/list.js`: mountain snow networks before
  valley stations, daily networks last).
- Each field of an hour comes from the best source that measured it.
- Snow depth is asked from one source: a station at the summit or the base first, an analysis (SNOWGRID) only when no
  station gave one.
- **Snow depth only from a station at or above the resort's base height** (owner's decision, 2026-12-17). A station below
  the base is never used for depth, even when it is the nearest: a valley station's 0 cm says nothing of the slopes.
  When no station qualifies, no measured depth is shown. The depth is never adjusted for the height difference (that
  would be an invented number). An analysis labelled as one (SNOWGRID) stays allowed. Hourly history is not affected.
- **Among the stations above the base, one at or above mid-mountain first** (halfway between base and summit; the
  controller's call for the owner, 2026-12-17). The station table has a third depth list per resort, `m`: per source the
  best station at or above mid-mountain inside that source's own distance and height window (821 resorts have one).
  Only when none answers is the best station above the base used. Example: Verbier (base 820 m at Le Châble, summit
  3,299 m, mid 2,060 m) asks IMIS Combatzeline (2,203 m, 8.9 km) first, then SwissMetNet Montagnier (839 m); Sion
  (482 m) never. The card shows the chosen station's name, distance and height; the number is never adjusted.
- A budget of 34 subrequests per call caps the outside sources (`HISTORY_BUDGET`, `worker/obs/index.js`). See
  "Subrequests per call" below.

**Laid over the history.** Measured fields replace the forecast's in the resort's stored history, and the measured hours
come first; a field nobody measured keeps the forecast's value. The weather code follows the measured precipitation: a
dry measured hour keeps only a code without precipitation, otherwise it becomes unknown.
- Precipitation is split into snow or rain by the station's own temperature: 0 °C or colder is snow, at 10:1.
- Temperatures are corrected to the site's height (0.65 °C per 100 m).
- A value a station does not measure stays null.
- An hour counts as measured for confidence only when its snowfall was measured.
- A daily source (GHCN-Daily) gives one depth per UTC date. Its time is the end of that date, so the app shows only the
  date ("Last reading: Tue, Dec 15"), never an hour (`daily: true` on the adapter).

| Region | Hourly history | Snow depth | Licence and credit | Requests per call (cache) |
| --- | --- | --- | --- | --- |
| USA | SNOTEL and SCAN (USDA NRCS AWDB: temperature, precipitation, depth; no wind), then NWS stations (`worker/observations.js`) | SNOTEL/SCAN, else GHCN-Daily (NOAA NCEI, daily) | US federal data, public domain. The NRCS site refuses automated clients, so the licence page itself was not read. GHCN cited as NCEI asks | SNOTEL 1 (30 min), NWS 3 per site (15 min), GHCN 1 (6 h) |
| Austria | TAWES stations, dataset `klima-v2-1h` (temperature, wind, gusts, precipitation, depth), then the INCA 1 km analysis (`inca-v2-1h-1km`) | TAWES, else SNOWGRID 1 km analysis (marked as an analysis) | CC BY 4.0, "Datenquelle: GeoSphere Austria - https://data.hub.geosphere.at" | 1 each (30 min; SNOWGRID 6 h). GeoSphere allows 240 requests an hour in all |
| Switzerland | SLF IMIS (mountain stations: temperature, wind, depth; **never precipitation**, see below), then MeteoSwiss SwissMetNet | IMIS, else SwissMetNet | IMIS CC BY 4.0, "WSL Institute for Snow and Avalanche Research SLF". MeteoSwiss CC BY 4.0, "Source: MeteoSwiss" | IMIS 1, SMN 2 (30 min to 1 h) |
| Canada | ECCC SWOB, ECCC's own (MSC) stations only | SWOB | ECCC Data Services End-use Licence, "Data Source: Environment and Climate Change Canada" | 1 (30 min) |
| Japan | JMA AMeDAS: only the 3 newest blocks, so 7 to 9 hours; no gusts (JMA's is the day's highest) | AMeDAS | Public Data License 1.0, "Source: Japan Meteorological Agency website", plus an "edited" note (we correct temperatures) | 3 (10 min newest, 6 h older) |
| France | Météo-France Package Observations (DPPaquetObs), 24 h per département (**off until the owner adds `METEOFRANCE_API_KEY`**) | none yet | Licence Ouverte Etalab 2.0, "Source : Météo-France" | 1 |
| Norway | MET Norway Frost (**off until the owner adds `FROST_CLIENT_ID`**) | Frost | NLOD 2.0 / CC BY 4.0, "Based on data from MET Norway" | 1 to 2 |
| Elsewhere | none | GHCN-Daily where a station is near (about 21,000 worldwide) | as above | 1 (6 h) |

**Two sign-ups wait for the owner.** Both adapters are built and tested on recorded answers.
- `METEOFRANCE_API_KEY`: a free account on portail-api.meteofrance.fr; subscribe the application to the API
  "Package Observations" (DonneesPubliquesPaquetObservation), not "Observations" (DPObs), then make the API key (make a
  new one if the key is older than the subscription). Without that subscription the portal answers 403 and the source
  stays empty.
- `FROST_CLIENT_ID`: a free client ID from frost.met.no/auth/requestCredentials.html.
  Frost's station list needs the ID too. The table (`worker/obs-stations.js`) has had Frost stations since #586
  (`--only frost` run of `tools/build_obs_stations.mjs`: 1,576 stations listed, 310 chosen for 199 resorts in Norway
  and along the Swedish border, 383 hourly and 449 snow depth choices); the Worker asks Frost only once
  `FROST_CLIENT_ID` is in its secrets.

Each goes into the Worker's secrets (Cloudflare dashboard → the Worker → Settings → Variables and secrets), never into
chat or the repository. Without the secret the source is skipped, and its stations stay in the table.

**Known gaps** (nothing is filled in for them):
- **Summits without a station.** No station is close enough in height at many summits: Zermatt (3,883 m), Whistler,
  Niseko, Stowe's summit for precipitation. The window is 400 to 500 m.
- **GHCN-Daily delay.** GHCN-Daily currently ends 5 to 6 days back (NCEI's "delayed data archival"), so with its 3-day limit it gives nothing today.
- **Canadian partner stations.** NAV CANADA and the partners (BC, BC Hydro, Parks Canada) mark their data "All rights
  reserved", so they are left out; using them is the owner's decision.
- **IMIS precipitation is not used.** Most IMIS stations have a rain gauge, but SLF writes that the solar-powered
  stations "preclude the use of the heated and ventilated sensors that are specified in conventional meteorological
  standards", that they ice up in winter, and that new snow "cannot be measured directly by automated stations"
  (slf.ch, "Description of automated stations" and "Information about snow measurement", read 2026-12-17). An unheated
  gauge misses snow in wind and when iced, so its hours would wrongly count as measured snowfall, which is what lets
  confidence reach High. IMIS hours keep snow and rain null; SwissMetNet's heated gauges are used where a station is near.
- **SLF.** SLF asks that its interfaces not be used to serve customers' systems directly. The 30-minute cache keeps it to
  about two requests per station an hour per Cloudflare location. The owner may want to write to data@slf.ch, as SLF
  suggests.
- **JMA forecasting licence.** JMA's page notes that providing *forecasts* in Japan needs a licence under the
  Meteorological Service Act, Article 17. That concerns the Forecast tab in Japan as a whole, not these measurements:
  the owner's decision.

Tests: `tests/obs-*.test.js`, on recorded answers in `tests/fixtures/forecast/obs/`. Each `_label` says when and where it
was recorded; constructed answers say so.

### Subrequests per call

The free plan allows 50 subrequests per Worker call. On a cold cache one `cachedJson`/`cachedText` address costs three
(cache.match, the fetch, cache.put); Durable Object calls and R2 reads cost one each.

- **`/api/history/<id>`:** the outside sources are metered (`meteredIo`): every address counts 3, a source is asked only
  when all the addresses it may need (`maxUrls` on the adapter) still fit, and the best source of each site is reserved
  before any second one. The cap is 34, plus the resort lookup (3), the store (1) and the usage counter (1): **at most 39**.
  The same address asked twice in a call (a station's hours, then its depth) is asked once. Tested per region in
  `tests/obs-index.test.js`. Counted on a cold cache over the whole catalog with empty answers: 0 to 30 (the highest,
  Corvatsch); with real answers: Stowe 4, Park City 7, St. Anton 13, Niseko 13, Whistler 4, Corvatsch 25, Zermatt 1 (404).
- **`/api/weather?id=…`** (main forecast, the history capture in `waitUntil`, which shares the same limit, the two model
  files of GFS and ECMWF, GeoSphere in Austria, the MeteoSwiss store): counted on a cold cache with the real sources on
  2026-12-17: **Stowe 37** (the highest: NWS, MET Norway fill and NWS stations for the capture), Park City 31,
  Camp Fortune 22, Corvatsch 18, St. Anton 17, Whistler 14, Zermatt 13, Niseko 11. Two changes keep it there:
  - the same address asked twice within a minute in one Worker (the NWS point: by the forecast, then by the capture) is
    asked once (`share` in `worker/weather-util.js`);
  - the model files are read straight from R2 and kept in the Worker's memory, not through Cloudflare's cache, where a
    miss cost three and a hit one, the same as the R2 read.

## Second forecast models (#555)

These are used only to rate confidence (`docs/FORECAST_SCORING.md`, "Second models"). They never change a score or a shown number of the 7 day forecast, with one exception: GFS's past snowfall dates the snow age (below). The same two models also give the rough outlook for days 8 to 15, kept apart (next section).

| Model | Family | Where | How it reaches the Worker |
| --- | --- | --- | --- |
| NOAA GFS 0.25° | `gfs` | everywhere | scheduled job → R2 |
| ECMWF IFS open data 0.25° | `ecmwf_ifs` | everywhere, except where MET Norway's global model (also ECMWF) is the main source; so in practice only the USA | scheduled job → R2 |
| GeoSphere C-LAEF/AROME 1 km, dataset `nwp-v2-1h-1km` | `arome_at` | Austria only (its 240-an-hour limit) | asked per call, 2 requests, 1 h cache |
| MeteoSwiss ICON-CH central forecast, days 0 to 5 | `icon_ch` | Swiss resorts with an ensemble record | read from the existing MeteoSwiss store, no extra download |

**ECMWF credit** (their open data terms, apps.ecmwf.int/datasets/licences/general, read 2026-12-17), as on
`public/legal/credits.html`: "Copyright © 2026 European Centre for Medium-Range Weather Forecasts (ECMWF)". "Source:
www.ecmwf.int". "This data is published under a Creative Commons Attribution 4.0 International (CC BY 4.0)", with the
licence link. "ECMWF does not accept any liability whatsoever for any error or omission in the data, their
availability, or for any loss or damage arising from their use." Changes: we keep only the grid points nearest each
mountain's summit and base, correct temperatures to their real heights, and spread the precipitation over hours.

ECMWF counts as the same family as MET Norway outside the Nordics, so it is never sent as a second opinion there. GFS is
the independent one. In the USA the NWS grid starts from the National Blend, which draws on GFS and ECMWF, so there both
are sent with `independent: false`: they can lower confidence, never raise it.

**The job** (`.github/workflows/forecast-models.yml`, `tools/models/`):
- It runs from `main` only and skips a run R2 already holds; the test site's copy and the live copy are compared one by one,
  so an upload that failed for one of them is made up at the next start.
- **When it starts (#1014).** Every 3 hours by its own schedule, and also after each finished run of Radar grids, Radar
  Alps, Snow analysis and Deploy. GitHub starts scheduled runs hours late and drops many: from 20 to 29 December 2026 this
  job had 2.8 starts a day instead of 4, up to 12.8 hours apart, and a schedule of every 10 minutes (Radar Alps) had 4.2 a
  day. The four scheduled jobs together had 13 a day, at most 7.2 hours apart. A start that finds nothing new costs a few
  small requests. Dependable to the minute would need our Cloudflare Worker's own timer to start the job through GitHub's
  API, which needs a GitHub token as a new Worker secret: not built.
- **Failures (#1014).** On 20 and 29 December the ECMWF part failed because `data.ecmwf.int` kept closing connections
  (GFS was not affected: each model is its own job). Each request is now tried 6 times, every second time from ECMWF's own
  copy of the same files on AWS (`ecmwf-forecasts`, same licence). A server that does not answer while the job looks for
  the newest run is an error; before, it counted as "not published", which could have put an older run back.
- `tools/models/extract.py` fetches only the needed fields and steps by byte range (`.idx` / `.index` files). That is
  about 317 MB for GFS (and 120 MB for its past snowfall, below) and 185 MB for ECMWF.
  - Fields: temperature, wind, gust, precipitation, snow share, cloud, visibility (GFS) and ground height.
  - Steps: every 3 h to 168 h; ECMWF every 3 h to 144 h, then every 6 h.
- It keeps the grid cells of every catalog resort's summit and base: 4,501 resorts, 2,723 cells. It writes 64 gzipped
  shards (about 1.5 to 1.7 MB in all per model) and then deletes the downloads.
- `tools/models/upload.mjs` uploads the shards first and `latest.json` last, then deletes runs older than the one before.
- **Live upload.** It always uploads to the test site's prefix `preview/forecast/models/`. It uploads to the live prefix
  `forecast/models/` only when the repository variable `FORECAST_MODELS` is `live`. That is the owner's approval; it was
  set when this was last checked (run of 2026-12-29).
- The test site was filled by hand once (GFS run 2026-12-16 18Z, ECMWF 12Z). A run is used for up to 30 hours, so the test
  site's copy goes stale until the job runs from `main`.

**R2 cost.**
- Writes: 66 objects per model run, so about 530 a day (free: 1 million a month).
- Storage: under 10 MB.
- Reads: one `latest.json` (10 min) and one shard (6 h) per model, kept in each Worker's memory, so some thousands a day
  at most (free: 10 million a month).

**Reading.** `worker/sources/models.js` turns the 3-hourly values into the forecast's hours:
- Temperature, wind and cloud are interpolated.
- Precipitation is spread evenly over its interval.
- The first interval of a run is unknown.
- Temperature is corrected from the cell's ground height.
- Snow or rain is decided as for the NWS.
- Visibility is left out: GFS reads near 0 m in most snow.

**GFS past snowfall for the snow age (#582, score 2.1.0).** The GFS job also keeps, for every catalog resort, the
snow that fell at the summit and the base in the first 6 hours of each of the last 56 runs (14 days): the model's own
record of the past, used by the engine to date the last snowfall (`docs/FORECAST_SCORING.md`, "Snow age for every
mountain"). It is the same model everywhere, so every mountain is aged the same way.
- Fields: the 0 to 6 hour precipitation and average snow category, the 2 m temperature and the ground height of each
  run's 6 hour file (`f006`), four messages per run by byte range, about 2 MB per run. The job fetches them for all 56
  runs again each time (stateless, about 120 MB more per GFS run; NOAA's AWS archive keeps every run). A run missing
  from the archive leaves its block unknown.
- Snow at the site as for the hours above (temperature corrected from the cell's height; snow at 0 °C or colder, rain
  above 2 °C, the model's snow category between; 1 cm per mm).
- Stored in the same 64 shards as the run: `snowStart` (the first block's start, UTC), `snowStep` (6) and
  `snow: { <resort id>: [[summit], [base]] }`, tenths of cm per block, null for a missing run. About 1 MB more per run
  in all (300 resorts made 0.16 MB of shards with it; not yet run on the whole catalog), so the Worker reads nothing extra: the shard it reads for the second models also carries this.
- The Worker (`modelSnowFor` in `worker/sources/models.js`) adds `modelSnow` to `/api/weather` for a listed resort asked
  for its own place: `{ source: 'gfs', label, km, run, days: [{ date, summitCm, baseCm }] }`, the blocks summed by the
  local date of each block's middle hour, a day null at a site when any of its blocks is unknown. Same age limit as the
  run (30 hours).
- Not used: GFS's own snow depth (`SNOD`). Checked against 16 resorts' reports on 2026-12-17, it read 1 to 3 cm at
  Mammoth and Palisades Tahoe against 91 and 51 cm reported (`docs/FORECAST_SCORING.md`).
- Licence: public domain (NOAA), already credited on `/legal/credits` (`#wx-models`). Open-Meteo's `past_days` would
  give the same, but its free tier does not allow a paid app (rejected above).

**ECMWF ENS (deferred): what a small slice would cost.** Open data has the 51-member ensemble at 0.25°. The full members
for 2 m temperature, precipitation and the two wind components every 6 h to 360 h would be about 51 × 4 × 61 fields at
roughly 0.45 MB each, so 5 to 6 GB downloaded per run. That is too much for four runs a day, though the job could take
one run a day. The cheap slice is ECMWF's own ensemble mean and spread products (`em`/`es`): the same 4 fields, about
2 × 4 × 61 fields per run, so about 220 MB, similar to the IFS job above. The output would be about 3 MB per run in R2.
The engine would then get ranges past day 6 outside Switzerland, the way the MeteoSwiss ranges work (1.8.0).

## Days 8 to 15 (#1014)

A rough outlook for the days after the 7 day forecast, from GFS and ECMWF. It is a field of its own: the 7 day forecast,
its scores, the confidence, the history and the archive never read it. The app makes its own estimated scores from it
(`docs/FORECAST_SCORING.md`, "Estimated scores for days 8 to 15").

**The job.** The same workflow, as two more jobs with their own files, `gfs-long` and `ecmwf-long`, beside `gfs` and `ecmwf`
in R2. A failure there never touches the 7 day files, and the newest long run stays until a newer one replaces it.
- Only the 00 and 12 UTC runs, which go to 360 h. ECMWF's 06 and 18 UTC runs stop at 144 h and are never taken.
- Steps: every 6 h from 144 to 360 h. It starts at 144 h because a run can be up to 20 hours younger than the local
  midnight that day 1 starts at.
- Fields: 2 m temperature, the model's own highest and lowest of each 6 hours, 10 m wind, total cloud (since 2026-12-30, only for the picture
  of a dry day; null when missing), precipitation and its snow part;
  for GFS also the height of the 0 °C level (`HGT:0C isotherm`) every 6 h from 6 to 360 h. ECMWF's open data has no such
  field at the surface, so ECMWF's is always null; it is not worked out from other fields.
- Measured on 2026-12-29: 221 MB for GFS and 129 MB for ECMWF per run, shards of 1.8 and 1.3 MB for all resorts. With two
  runs a day that is about 700 MB more a day, on GitHub's machines. The 7 day downloads did not change. In R2: 132 more
  objects written per 12 hours and copy, about 13 MB stored for both copies.

**The Worker** (`worker/sources/outlook.js`) adds `outlook` to `/api/weather` for a listed resort asked for its own place.
It is part of the pass: the app asks for it with `&outlook=1`, and the field is there only for an account with a pass (the
same check as the directions data), in an answer that only that phone keeps. It is null when R2 holds no long run under 48
hours old:

    outlook: {
      v: 1, rough: true,
      models: [{ id: 'gfs' | 'ecmwf', label, family, run, resolutionKm }],
      days: [{ date,                                   // local dates, day 8 to day 15 (day 1 is today)
        models: { gfs: { summit: VALUES, base: VALUES }, ecmwf: { ... } },
        spread: { summit: VALUES, base: VALUES } }],   // highest minus lowest model, null unless two models know it
      freezing: { source: 'gfs', days: [{ date, summit: { frzMin, frzMax }, base: { ... } }] } | null   // days 1 to 7
    }
    VALUES: { snowCm, rainMm, tMin, tMax, windMax, frzMin, frzMax, cloud }   // cm, mm, °C, °C, m/s, m above the sea, % (average of 8:00 to 17:00)

- **Unknown is null, never 0.** Snow, rain and wind need every hour of the local day, temperatures every 6 hour block (a
  block counts for the day that holds its middle), the 0 °C level every 6-hourly time.
- **Day 15 is often null** and ECMWF's day 14 at times: a run ends 360 h after it started, and it is some hours old before
  it is here. Day 1 of `freezing` is null when the run started during that day.
- Temperature is corrected to the site's height, and rain or snow decided, as for the hours of the second models above.
- `frzMin` 0 means "at sea level or lower": GFS writes 0 there. Where the ground itself is below freezing GFS works the
  level out below the ground, as forecasts usually do.
- `windMax` is the strongest 10 m wind the model has at its 6-hourly times, for a 25 km cell. It has no gusts and is far
  below what a ridge gets: not a figure for wind holds.
- The two runs can be 12 hours apart, and one cell of 25 km smooths a mountain. Two models are not an ensemble: when they
  agree it does not make the day sure.

**In the app:** `outlookDays` in `src/forecast/outlook.js` (pure) turns the field into `[{ date, summit, base, models, rough:
true }]`, with `{ snow, rain, tMin, tMax, wind, frz, cloud }` per site, each `[lowest, highest]` over the models or null, and `models`,
how many models know that day's snow. With one model both ends are equal because there is nothing to compare.

**Cost per call:** four R2 reads at most (Stowe's cold call goes from 38 to 42 of 50 subrequests, worked out, not counted
again), kept in the Worker's memory like the others, about 6 KB more in the answer (before compression), and about 2.6 ms
of CPU in Node with both shards unpacked and read afresh.

**Not built:** ECMWF's open data also has a 0.1 degree folder (`ifs/0p1`, seen 2026-12-29). It would suit mountains better
than 0.25 degrees, but a field has about six times the points, so the downloads grow by about that much. Its steps, fields
and terms were not checked.

Tests: `tests/forecast-outlook.test.js`, on cells of three resorts from the real runs of 2026-12-29.

## Estimated snow depth: NOAA SNODAS (#562)

For US resorts the Snow depth card also shows an **estimate** at the resort's own base and summit, with its 7-day change.
It comes from SNODAS (Snow Data Assimilation System), NOAA NOHRSC's daily 1 km snow analysis of the contiguous USA: a snow
model run with weather model input and corrected with satellite, airborne and station data. It is an analysis, not a
measurement, and the app says so every time. It never takes the measured depth's place (the big number on the card
stays a station's, or nothing) and changes no score (scores unchanged in this release).

| | |
| --- | --- |
| Source | NSIDC data set G02158, masked (contiguous USA), `https://noaadata.apps.nsidc.org/NOAA/G02158/masked/<year>/<MM_Mon>/SNODAS_<YYYYMMDD>.tar`. Plain HTTPS, no login, reachable from the cloud session. NOHRSC's own site (nohrsc.noaa.gov/archived_data) points to NSIDC for the archive |
| Field | Product 1036, "Modeled snow layer thickness, total of snow layers": millimetres, 16-bit big-endian, 6,935 x 3,351 cells of 30 arc seconds, snapshot at 06:00 UTC. The header's "Benchmark" coordinates are the centre of the top-left cell |
| When | NSIDC posts each day at about 14:00 UTC |
| Licence | NWS information is "in the public domain ... may be used without charge for any lawful purpose", not to be presented as official when changed (weather.gov/disclaimer, read 2026-12-17). NSIDC asks for its citation "as a condition of using these data" (nsidc.org/data/g02158, read 2026-12-17): on `public/legal/credits.html`, `#wx-snow-analysis` |
| Known limits | The 1 km cell's value is for its average terrain, not the exact spot. In a few high places SNODAS cannot melt snow and grows without limit (NSIDC user guide 1.9.1): values over 1,000 cm, and the 32,767 mm ceiling, are dropped. Alaska and Hawaii are outside the grid |

**The job** (`.github/workflows/snow-analysis.yml`, `tools/snow/`), from `main` only, at 15:23 and 21:23 UTC:
- `tools/snow/upload.mjs get` fetches the file R2 holds now; `tools/snow/snodas.py` (run with `python -I`) keeps its days and
  downloads only the missing ones (about 17 MB each; the first run fills all 14 from the archive), reads the depth grid in
  memory and takes the cell under the base and the summit of every US catalog resort (the catalog's `baseLat`/`baseLon`
  and `lat`/`lon`: the bottom and top lifts for a mapped resort). Tar members are read by name only, never unpacked.
- One file, overwritten: `preview/forecast/snow/snodas.json.gz` always, `forecast/snow/snodas.json.gz` only when the
  repository variable `FORECAST_MODELS` is `live` (the same approval switch as the model job).
- Shape: `{ v: 1, source, label, km, unit: "cm", days: [14 dates, oldest first], newest, at, resorts: { id: [[base cm x 14],
  [summit cm x 14]] } }`, null where the analysis has none. 549 resorts, **about 14 KB gzipped** (54 KB unpacked).
- The test site's copy was filled by hand once (2026-12-03 to 2026-12-16).

**R2 cost.** Writes: one or two a day (two with the live copy), so about 60 a month. Reads: one per Worker instance an hour
(kept in memory), some thousands a month at most. Storage: 2 x 14 KB. All far inside the free tier.

**The Worker** (`worker/sources/snodas.js`) adds `snowpack` to `/api/weather` for a listed resort asked for its own place
(one R2 read, kept in memory for an hour; one subrequest at most, so Stowe's cold call goes from 37 to 38 of 50):

    { source: 'snodas', date: 'YYYY-MM-DD', baseCm, summitCm, series: [{ date, baseCm, summitCm }] }   (oldest first, up to 14)

It is null outside the USA, when the file is missing, or when the newest day is more than 48 hours past its 06:00 UTC
snapshot (a missed day). The app checks it again (`src/forecast/snowpack.js`: `validSnowpack`, `snowpackChange`,
`daysSinceSnow`, pure helpers the forecast engine can import) and shows nothing when it is older than 2 days.

**Checked on 2026-12-16's analysis:** Park City summit 67 cm against the Thaynes Canyon SNOTEL station (2,822 m) 71 cm;
Stowe 0 cm at base and summit against Mount Mansfield SCAN 0 in at 06:00 UTC (it then rose to 5 in by the evening).


## Avalanche bulletins (#1055)

Terms read on 2026-12-30 on the providers' own pages. Rule: a level is shown only when the published terms clearly allow
reuse in a commercial app. "No" and "unclear" get a link to the official site and nothing else.

| Provider | Terms | Reuse in a commercial app | In the app |
| --- | --- | --- | --- |
| SLF (Switzerland, Liechtenstein) | [CC BY 4.0, visible credit that links www.slf.ch](https://www.slf.ch/en/services-and-products/slf-data-service/) | Yes | Level |
| avalanche.report (Tyrol, South Tyrol, Trentino, Carinthia) | [CC BY 4.0, "including for commercial purposes"](https://avalanche.report/more/open-data): name the service, link, say what was changed, no endorsement, own User-Agent. Other services' bulletins on that site and the EAWS icons are excluded | Yes | Level |
| AINEVA (Piedmont, Aosta Valley, Lombardy, Veneto, Friuli Venezia Giulia) | [CC BY 4.0, owned by the regional services](https://bollettini.aineva.it/content/more/open-data/en.html) | Yes | Level |
| NVE, Varsom (Norway) | [NLOD, credit "Varsler fra Snøskredvarslingen i Norge og www.varsom.no"](https://api.nve.no/doc/snoeskredvarsel/) | Yes | Level |
| Val d'Aran (lauegi.report), Aragon (aludes.aragon.es) | CC BY 4.0 in the sites' own source | Yes | Not built (few mountains, another format) |
| Météo-France | Archive: [Licence Ouverte 2.0](https://www.data.gouv.fr/datasets/archive-des-bulletins-avalanches). The [live service](https://www.data.gouv.fr/dataservices/api-bulletin-avalanche) states no licence and needs an account and a key | Unclear | Link |
| Avalanche Canada | [Written consent](https://avalanche.ca/terms-of-use), [sharing policy](https://avalanche.ca/data-sharing-policy) | No | Link |
| avalanche.org (US National Avalanche Center and local centres) | [All rights reserved, no licence](https://avalanche.org/purpose-liability/); the [API notes](https://github.com/NationalAvalancheCenter/Avalanche.org-Public-API-Docs) give usage advice only | Unclear | Link |
| CAIC (Colorado) | [Written permission](https://avalanche.state.co.us/terms-use) | No | Link to avalanche.org |
| Bavaria | [Permission needed, links welcome](https://lawinenwarndienst.bayern.de/impressum/) | No | Link |
| Salzburg, Styria, Upper and Lower Austria, Vorarlberg | They repeat avalanche.report's text, which names only avalanche.report's own addresses | Unclear | Link |
| SAIS (Scotland) | [Copyright notice only](https://www.sais.gov.uk/credits/) | Unclear | Link |
| Sweden, Slovakia, Iceland, New Zealand | Not read | Unclear | Link |

**Regions of a mountain:** `tools/avalanche_regions.mjs` walks every lift and run of the map (a point at least every 50 m) through
the official region outlines and writes `worker/avalanche-regions.json`: every region a part lies in, the summit's first, with
its name. Outlines and names: [EAWS regions](https://gitlab.com/eaws/eaws-regions), CC0 1.0, and NVE's own (NLOD). A map that is
not on the machine is read from the live site, one at a time. A mountain without a map counts with its summit and base only, so
every card says that a level is only for the area named with it.

**A part in a neighbour's region** (Vorarlberg for St. Anton, France for La Thuile): when we may not show that service's level, the card
names the part first, says that the level there can be higher and links its bulletin. For Slovenia the link is
[avalanches.org](https://www.avalanches.org/), the European services' own site. A mountain wholly in
such regions gets only the link. The outlines leave gaps, mostly along borders: a point in one counts for neither side. On 2026-12-30 that
was so for parts of 13 maps, and the nearest region to every such point was on the mountain's list already.

**Asking:** `GET /api/avalanche/<id>`, only for an id in that file. One file covers a country or province, so all its
mountains share one copy in Cloudflare's cache, asked again after 10 minutes (one minute after a failure), with a limit of 8 seconds and
8 MB, counted while reading. A bulletin with a level, height or time we do not know is dropped whole: "not available", never a guess.
The answer holds every bulletin in force or starting within 36 hours. One replaces another only when it was published later, ends at
the same time or later, and has the same start or is in force too; otherwise both are shown. More than six for one area counts as "not available". Each is shown on the days it holds; one that
ends at midnight does not count for the day after, and one that has not started says from when it holds.

**Live check (2026-12-30, from the build machine, not from Cloudflare):** all four services answered. Ten Swiss regions (Jura and
lowlands) had no bulletin that day, so mountains there say "not available". The connection to SLF failed once and worked on the next try.
