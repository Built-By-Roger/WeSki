# Radar on the Mountain weather screen

Added 2026-12-01 (issue #262). The Today view of Mountain weather shows a radar card: where snow and rain are falling
within 130 km (80 miles) of the mountain, the last hour as a loop, and one sentence saying what the picture shows.

## Source, licence, limits

- **US National Weather Service, MRMS radar mosaic** (`opengeo.ncep.noaa.gov/geoserver/conus`, a WMS service). Two
  layers: `conus_bref_qcd` (quality-controlled base reflectivity: how hard it is falling) and `conus_pcpn_typ` (the
  service's estimate of snow or rain at the ground). 1 km cells, a new picture about every 2 minutes, the last two hours kept.
- US government work: public domain. The service's own description says fees "none", access constraints "none".
  No key. Credit shown in the card: "Radar: US National Weather Service".
- Covered the lower 48 states only until 2026-12-02; see "Outside the lower 48 states" for Alaska, Canada and Japan.
  RainViewer was looked at for the rest of the world and rejected: its free use is for personal and small community
  projects only.
- The phone never asks the weather service itself. `worker/radar.js` serves `/api/radar` (the picture times) and
  `/api/radar/img` (one 260 px picture) and keeps them in Cloudflare's cache: pictures are asked for at fixed
  10-minute marks, so everyone looking at one mountain shares the same eight pictures (seven strength pictures and one
  snow-or-rain picture). Requests to the weather service are counted as `out:radar` in the usage alerts.

## Where it is accurate, and where it is not

A radar beam leaves at half a degree above level, and the earth curves away under it. Far from a radar the beam passes
high over the ground and misses shallow winter snow clouds, which is common in the western mountains. Ridges on the way
can also block the lowest beams, so the radar sees the mountain only with a higher one. `coverage()` in `src/radar.js`
takes the height of the lowest beam that reaches the air above each mountain's base, from the 143 radar sites in
`src/nexrad.json` (from `api.weather.gov/radar/stations`):

| Beam above the base | Tier | What the app does |
| --- | --- | --- |
| under 1,500 m | good | shows the card |
| 1,500 to 3,000 m | limited | shows the card with a note that light snow from low clouds may not show |
| over 3,000 m | poor | no picture, one line saying why |

**Ridges (since 2026-12-01, #268).** `tools/radar_coverage.py` samples the ground every 250 m along the path from every
radar within 300 km to every US mountain in the index (Terrain Tiles on AWS, `elevation-tiles-prod`, zoom 9: about
230 m squares, the highest of the four around each point so a thin ridge is not missed). The radars scan at 0.5°, 0.9°,
1.3°, 1.8°, 2.4°, 3.1° and 4°, each beam 1° wide; the beam's centre height uses the usual 4/3 earth radius. A beam is
usable while the ground stays below its centre (the radar mosaic uses beams up to half blocked); it is "partly
blocked" when the ground comes within a quarter beam of the centre. The ground within 4 km of the radar and the
mountain's own slopes (at least 4 km around it) are not counted. The radar with the lowest usable beam over the
mountain wins, and its height above the base sets the tier as in the table. Results go to `src/radar_coverage.json`
(`[radar, km, beam above base, lowest clear tilt, partly 0/1]`). A mountain missing from it falls back to distance and
the earth's curve alone, and `tests/radar.test.js` fails until the tool is run again: **rerun
`python3 tools/radar_coverage.py` after adding US mountains** (a few minutes the first time, tiles kept in
`$RADAR_TILES`). Where ridges block the lowest beams and the tier is limited, the card says so.

What changed on 2026-12-01 (155 mountains): 76 good, 61 limited, 18 poor, against 95, 50 and 10 before. Mammoth went
from good to limited (Hanford's 0.5° and 0.9° beams hit the Sierra; 1.3° passes 2,600 m over the base), June Mountain
to poor, Vail to poor and Keystone and Winter Park to limited (the Front Range blocks Denver's radar), the Tahoe resorts
from good to limited (Sacramento's beam crosses the crest). Stowe, Jay Peak, Sugarbush, Hunter, Sunday River and the
other eastern mountains stay good; Killington and Pico become limited (the Green Mountains block Burlington's lowest
beam). It is still an estimate: real radars also lose beams to trees and buildings, and the mosaic fills gaps from
neighbouring radars.

The snow-or-rain colour is
the weather service's estimate at ground level: in the mountains it can call rain in the valley what is snow up high.
Where it gives no type, the app uses the temperature at the mountain's summit or base, whichever the weather screen
is showing (snow at 1 °C or below). The sentence about the mountain itself ("Snow is falling over the mountain now")
also follows that level, so it can say snow for the summit and rain for the base in the same storm.
Radar shows what is falling now. It is not a forecast.

## Future radar (the card's main job since 2026-12-01)

The owner asked for the card to focus on what is coming. It now shows the next 12 hours, one picture every 15
minutes (48 pictures: the finest step the model publishes), after the last 40 minutes of live radar (three pictures),
with a time slider and a play button. The slider is continuous: between two pictures the app blends them, which makes
the motion smooth but adds no information. Play carries on from wherever the slider is; pause stays there; a refresh
of the pictures keeps the chosen time.

- **Source:** NOAA's HRRR weather model (3 km squares, a new run every hour), its "simulated radar" drawn by the Iowa
  Environmental Mesonet at Iowa State University: `mesonet.agron.iastate.edu/cgi-bin/wms/hrrr/refd.cgi`, layers
  `refd_MMMM` (minutes into the run). Which run each picture belongs to comes from
  `/data/gis/images/4326/hrrr/refd_MMMM.json`. The picture service is not asked for a run: it serves whichever it
  holds for that minute. The app never asks past 1080 minutes (pictures beyond 18 hours belong to an older run).
- **Which run (since #268):** `pickRun()` in `worker/radar.js` takes the newest run (`refd_0000.json`) whose picture
  for the end of the card's 12 hours already names that run, else the run an hour older, else the run of the 18-hour
  picture (the rule before). One run per answer, never a mix, and every forecast picture is checked against its
  minute's json before it is fetched (cached for a minute), so the cache never stores another run's picture under this
  run's name. **How old the forecast is:** the Mesonet writes a whole run in about a minute, about two hours after the
  run starts (checked 2026-12-01: the 18Z run's files were all written 20:01 to 20:03 UTC), so a run is 2 to 3 hours
  old when shown and the newest-run rule gains little; the delay is the source's. The card says when the forecast was
  made ("Forecast made 1:00 PM · updated hourly", in the mountain's own clock, as are all the card's times).
- **Licence:** NOAA model data is public domain. The Mesonet's disclaimer says its materials "are in the public
  domain and may be used freely by anyone for any lawful purpose" and that credit "would be appreciated": both are
  credited on the credits page (`/legal/credits#wx-radar`, linked from the card as "Credits"; owner, 2026-12-01: sources
  off the card to keep it clean, which public-domain sources allow). It is a university service with no uptime promise; when it does not answer, the card shows the live
  radar alone, or says the picture is not available.
- **Where it applies:** every mountain in the lower 48 states, including the ten whose live radar is too far away
  (they get forecast pictures only, with a note). Other places: see "Outside the lower 48 states" and the Alps below.
- **Accuracy, honestly:** it is a model forecast. It is good at saying whether a band of snow is coming and roughly
  when; the exact hour and the exact valley can be off, more so beyond about 6 hours and for small mountain showers.
  The card says so. Snow or rain in a forecast picture is decided for the whole picture by the hour's forecast
  temperature at the mountain's summit or base, whichever of Summit and Base is selected (1 °C or colder = snow;
  switching recolours the pictures at once, `recolour()` in `src/radarview.js`), so far-away rain can be drawn as snow and the other way
  round. The sentence under the picture ("Snow is expected over the mountain from about ...") reads the squares over
  the mountain itself.
- **Ground picture:** the US Geological Survey's shaded relief (`basemap.nationalmap.gov`, USGSShadedReliefOnly,
  public domain), recoloured dark blue on the phone. The survey's satellite photos were tried and not used: they stop
  at the Canadian border and show stripes between flight dates. This mountain is a dotted ring (the ski area's size,
  never smaller than 11 px), other mountains are dots.
- **Key:** snow and rain each have a colour bar marked light, moderate, heavy.
- **The join at "now" (#268):** live radar and forecast are different sources (real radar, then a model's simulated
  radar), so the picture can jump at the join. The slider shows it: the live part is solid and light up to a "Now"
  mark, labelled Radar; the forecast part is dashed, labelled Forecast in teal (the time label on the picture has a teal
  ring for forecast pictures). Since #558 a nowcast bridges the join: see "Nowcast" below.
- **Refresh while open (#268):** every 10 minutes while the card is on screen, and on coming back to the page after 2
  minutes or more, the phone asks `/api/radar` again and reloads the pictures only when the newest live radar time or
  the model run changed. The slider position and play state are kept. Nothing happens while the page or the card is
  hidden. Most forecast pictures are then already in the phone's and Cloudflare's caches; the three live ones are new.
- `/api/radar` answers `{ latest, times, future: { init, frames: [{ m, time }] } }`; pictures are
  `/api/radar/img?l=b|t` (live), `l=f&m=&init=` (forecast), `l=g` (ground, kept a month). The server refuses anything
  but a quarter hour of a model run under 12 hours old. The live pictures show as soon as they are in (under a second);
  the forecast joins them, without its slowest pictures after 4 seconds (they join when they come). A service sometimes
  leaves a request hanging: after 2.5 seconds the server asks a second time and takes the first answer (`ask`; not for
  Météo-France, whose requests are counted). Measured on 2027-01-01, before this: everything waited 24 to 31 s for a
  few hung pictures while the rest took about 0.3 s each. Opening the card asks the server for about 53 small pictures
  (each cached for everyone for an hour): watch the request count in the usage report if the radar gets popular.
  One Japan card opens about 200 to 350 tile requests (each picture is stitched from several map tiles), so Japan
  weighs far more on the count than a US card.

## Nowcast: from the live radar into the forecast (2026-12-17, issue #558)

The owner saw the loop jump at "now": the forecast pictures are a model's simulated radar from a run 2 to 3 hours old
(HRRR, HRDPS, ICON-EU), so the weather is not where the last radar picture put it. Japan, which starts with the JMA's own
nowcast, looked smooth. Now every card with live radar (US, Alaska, Canada, the Alps where the German radar reaches,
and France with Météo-France's key, below) puts a nowcast between the two, on the phone (`src/radarnowcast.js`, pure,
tested in `tests/radarnowcast.test.js`):

- **Motion:** from the three live pictures the card already loads (20 minutes apart; Canada 18), no new requests. Each
  picture is averaged into 4 km squares; the shift that best matches one picture onto the next (least squared
  difference, searched up to 150 km/h, with a sub-square fit) is the overall motion. The two picture pairs must agree
  (within a third of the speed plus about 12 km/h), the best shift must be clearly better than the average one (under
  three quarters of the mean difference), and both pictures need at least 12 wet squares. Then the picture is split 3 x 3
  and each part with enough precipitation is matched again within 8 km of the overall shift (kept only when within half
  the overall speed of it); the parts' motions are blended smoothly between their centres. Measuring takes about 20 ms
  on a laptop (not tried on a real phone).
- **Carrying on:** every 15 minutes after the last radar picture (the first on the next quarter hour), each pixel takes
  the value from where its air was that long before; strength and snow-or-rain are kept as they are (no growth or decay),
  and what would come from outside the picture is left dry.
- **Into the forecast:** from 60 to 120 minutes after the last radar picture the nowcast fades out as the model fades in
  (strength mixed in proportion; the model between two of its pictures is blended by time, so the hourly Canada and Alps
  models work too). From 120 minutes the model's own pictures. The model's pictures inside those two hours give way to
  the nowcast. Alaska has no model: its nowcast stops at 60 minutes.
- **Honest labels:** the slider has three parts, Radar (solid, light), **Nowcast** (solid, lavender) and Forecast (dashed,
  teal); the picture's time label says "Nowcast · 11:30 PM" with a lavender ring; the note under the card adds one
  sentence saying what the nowcast is. The sentences about the mountain ("Snow is expected over the mountain from about
  ...") read the nowcast pictures like the forecast ones.
- **Falls back** to the card as before (live radar, then the model) when the motion cannot be measured: too little
  precipitation, an unclear match, pairs that disagree, too fast, or fewer than two live pictures. Japan keeps its own
  nowcast and gets none from here. Snow or rain: where the live radar has its own type picture (US, Alaska, Canada) the
  type is carried on with the weather; where it is coloured by temperature (the Alps, France) the nowcast is too, by the
  hour's temperature, and Summit / Base redoes it.
- **A source's own nowcast comes first** (v1.2.1): where the card already has one, the JMA's (Japan, `k=n`) or
  Austria's INCA (the Alps, `k=gs`, below), those pictures are the nowcast: labelled "Nowcast" on the slider and the time
  label, never replaced by the phone's, and recoloured by Summit / Base like the forecast. Météo-France's comes apart
  (`nowcast` in the answer) and is used instead of the phone's as before. The phone's own nowcast is made only where
  none of these exists (`nowcastParts`, `sourceNowcast` in `src/radarnowcast.js`). Where INCA and Météo-France both
  reach (Zermatt, Verbier), INCA's pictures are used.
- **Slider labels:** an hour label closer than 9% of the slider to "Now" or to the label before it is left out
  (`fitTicks` in `src/radar.js`): with hourly model frames right after "Now" (Zermatt), "12 PM" sat on top of "Now".
- Checked in a headless browser on 2026-12-17 (Alpine Valley, Wisconsin, with snow around it): the picture at "now" +5
  minutes continues from the last radar picture, the band moves east through the nowcast, and fades into the HRRR
  pictures (which held less snow than the radar) by "now" +2 hours. Not tried on a real phone.

## Météo-France: live picture and nowcast for France and western Switzerland (2026-12-17, issue #558)

**Not yet tried against the real service.** Built from Météo-France's published API description (the portal's swagger
files, read on 2026-12-17 from `portail-api.meteofrance.fr/api/am/devportal/v3/apis/<id>/swagger`, which needs no
sign-in) and the usual shape of its WCS services. It is off until the key is set, and every step falls back to the card
as before when an answer is not what is expected.

- **Which mountains:** `sourceOf()` gives `fr` to French mountains in the Alps' box and to Swiss mountains west of 8 E
  that no German radar reaches (Valais, Vaud, Fribourg, the western Bernese Oberland, Zermatt). The Pyrenees and other
  French mountains outside the box still have no card. Without the key, `/api/radar?src=fr` is exactly the Alps' plan
  (German radar where it reaches, ICON-EU), and the card exactly as before, "forecast only" note included
  (`tests/radar_mf.test.js` checks that Météo-France is then never asked). A phone on a server without `fr` asks for `eu`.
- **Key:** a Worker secret, never in code: `METEOFRANCE_RADAR_KEY`, else `METEOFRANCE_API_KEY` (Cloudflare → Workers &
  Pages → `skiwithme` → Settings → Variables and secrets; the test site `skiwithme-preview` needs its own copy to show
  it). Sent as the header `apikey` (the portal's gateway names `apikey` among the headers it accepts, checked
  2026-12-17 from its "Missing Credentials" answer), with the User-Agent `weski-build`. The key must be subscribed to
  the API "PrevisionImmediatePrecipitations" (PIAF; free tier, 50 requests a minute).
- **Source:** PIAF (Prévision Immédiate Agrégée Fusionnée), Météo-France's 5-minute precipitation nowcast for the next
  3 hours, which starts from its radar mosaic and merges AROME-PI. Its WCS:
  `public-api.meteofrance.fr/pro/piaf/1.0/wcs/MF-NWP-HIGHRES-PIAF-001-FRANCE-WCS/GetCapabilities` (cached 2 minutes) and
  `.../GetCoverage?coverageid=<NAME>___<run, dots for colons>&subset=time(...)&subset=lat(s,n)&subset=long(w,e)&format=image/tiff`,
  one small GeoTIFF per mountain and time (the picture's square plus 0.05°).
- **The card:** live = the starts of the newest run on a quarter hour and of the runs 20 and 40 minutes before it
  (labelled Radar: each run starts from the radar mosaic; an assumption, see below); nowcast = that run every 15 minutes
  to 3 hours (labelled Nowcast), fading into ICON-EU between 2 and 3 hours; then ICON-EU. The "forecast only" note is
  replaced by the limited-tier note once Météo-France's pictures are in. Runs on a quarter hour only, so a mountain's
  pictures change at most four times an hour.
- **Converting:** `worker/radar_mf.js` reads the GeoTIFF (one band, strips or tiles, no compression, Deflate or LZW,
  integers or floats, the no-data tag; refuses anything else), takes the nearest cell for each pixel of the 260 px
  Mercator square, turns mm/h into radar strength (Z = 200 R^1.6) and draws it in the US radar's colours as a PNG
  (written there, zlib from `CompressionStream`), which the phone reads with `dbzOf`. A square more than half without
  data (outside PIAF's area) is refused, so a missing picture is never shown as dry. The PNG is kept in Cloudflare's
  cache for an hour per mountain and time. Counted as `out:radar`; about 15 Météo-France requests per French mountain
  each quarter hour it is looked at (3 live, 12 nowcast) plus the shared capabilities.
- **Assumptions to check with the real key** (the first look at `/api/radar?src=fr` on the test site settles most):
  coverage ids `NAME___YYYY-MM-DDTHH.MM.SSZ` and the `lat` / `long` / `time` subset names (as Météo-France's AROME
  WCS); the coverage chosen is the first whose name has PRECIP and RATE (else TOTAL); a rate is taken as kg m-2 s-1
  (x 3600 for mm/h) unless its values already look like mm/h (any over 0.5), any other precipitation coverage as the
  water of 5 minutes (x 12); runs every 5 minutes with time steps of 5 minutes to 3 hours and a step at the run's own
  start; the GeoTIFF in degrees (EPSG:4326, the only CRS the service lists) with its tie point and pixel scale; whether
  PIAF covers the Swiss mountains (MeteoSwiss radars in the mosaic). Where any of these is wrong the card stays as
  before for those mountains; fix the shape in `worker/radar_mf.js` and its tests.
- **Not used:** the radar mosaic API itself (`DPRadar`, `public/DPRadar/v1/mosaiques/METROPOLE/observations/...`): it
  serves only its newest picture (no times to ask for, so a loop needs a scheduled job keeping pictures) and only as
  HDF5 (500 m) or zipped BUFR (1 km), too heavy to decode in a Worker. AROME-PI alone (same WCS shape) is not needed:
  PIAF already merges it.
- **Licence:** Licence Ouverte / Etalab 2.0 (commercial use allowed, credit the source): "Source : Météo-France" on the
  credits page.

## Outside the lower 48 states (2026-12-02, issue #286)

`sourceOf()` in `src/radar.js` picks the source by the mountain's region (a Canadian mountain near the border is
Canada's). The phone asks `/api/radar?src=us|ak|ca|jp` and gets a list of live and forecast pictures, each with the
query that fetches it; the old `/api/radar` without `src` still answers as before for older app builds.

| Where | Live radar | Forecast pictures | Snow or rain |
| --- | --- | --- | --- |
| Alaska (`ak`) | MRMS Alaska mosaic (`geoserver/alaska`, same layers and colours as the lower 48), every 2 minutes | none (the card is titled "Radar") | the mosaic's own type picture |
| Canada (`ca`) | ECCC's North American mosaic (Canadian and US radars), `RADAR_1KM_RRAI` (rain, mm/h) and `RADAR_1KM_RSNO` (snow, cm/h), every 6 minutes, last 3 hours kept | the HRDPS model (2.5 km), `HRDPS.CONTINENTAL_RT` (precipitation rate), hourly, 12 hours of the newest run (runs every 6 hours, 48 hours long) | live: which of the two pictures has it; forecast: the temperature at the mountain |
| Japan (`jp`) | JMA radar nowcast tiles (`jmatile/data/nowc`, `hrpns`), every 5 minutes, last 3 hours kept | JMA nowcast for the next hour (every 15 minutes shown), then the rain forecast (`rasrf`) hourly: the newest quick run (`immed`, hours 1-6, 1 km) and the newest full run (`none`, hours 7-15, 5 km): **15 hours**, the most the JMA publishes | the temperature at the mountain (the JMA's pictures have no snow-or-rain) |
| Alps and neighbours (`eu`: France, Switzerland, Austria, Italy, Germany) | DWD radar composite (RV), `maps.dwd.de/geoserver/dwd`, layer `Radar_rv_product_1x1km_ger`, every 5 minutes, about 4 days kept: **only where a German radar reaches** (see below) | DWD's ICON-EU model (about 6.5 km), layer `Icon-eu_reg00625_fd_sl_TOTPREC01H` (mm in the hour), hourly, up to 78 hours of the newest run (runs at 00, 06, 12, 18 UTC); the card shows the next **60 hours** | live: the temperature at the mountain; forecast: the temperature at the mountain |

- Canada and Japan draw rain per hour in steps, not radar strength. Each step's middle is turned into strength by the
  usual rules (rain Z = 200 R^1.6; snow Z = 2000 S^2 with S in mm of water an hour, about a cm of snow), so the
  colours, the "solid weather" test and the sentences are the same as in the US. A trace under about 0.1 mm/h is not shown.
- Licences: MSC GeoMet (`geo.weather.gc.ca`): the ECCC Data Services End-use Licence (the name the credits page uses),
  no fee, no key; credit "Environment and Climate Change Canada". JMA (`www.jma.go.jp/bosai`): the Government of
  Japan Standard Terms of Use 2.0 (compatible with CC BY 4.0), credit "Japan Meteorological Agency". The JMA's tiles
  come through `/api/radar/tile` (cached an hour); the JMA has no tile over open sea where its forecast does not reach
  (404), and the phone draws that square empty.
- **Still needs a person to confirm:** the ECCC licence terms as read here, and the JMA's `bosai/jmatile` address, which
  is an unofficial endpoint (not a documented API) and may change or disappear without notice.
- Coverage (`src/radarsites.json`): Canada's 30 radars (Wikipedia list; heights from the terrain tiles) plus the US
  NEXRAD list; Alaska's NEXRAD; Japan's four radars nearest the app's two mountains, positions approximate. Same tiers
  as in the US: Lake Louise, Fernie, Kicking Horse, Panorama, Marmot, Castle, Kimberley and Whitewater are "poor"
  (forecast only), as Steamboat is. Alaska, with no forecast, shows its live radar even when poor, with the warning.
- Ground outside the lower 48 (the USGS relief stops at the border): the Terrarium terrain tiles (zoom 8, about 400 m)
  through `/api/radar/tile?src=dem`, shaded on the phone, light from the north-west. The server only
  relays tiles whose middle lies in the Canada, Alaska or Japan areas; a tile it refuses or cannot get is drawn empty.

## Fresher US forecast pictures (2026-12-17, issue #559)

The Mesonet draws a run about two hours after it starts. NOAA publishes the same run's 15-minute simulated radar on its
open data bucket on AWS 70 to 90 minutes after the start (checked 2026-12-17: the 03Z run's `wrfsubhf12` at 04:25, `f15`
about 04:26, `f18` at 04:27; the 02Z run's `f12` at 03:11). A scheduled job now takes it from there, so the card's
forecast is usually 30 to 60 minutes fresher. The Mesonet stays as the fallback.

- **Source:** `noaa-hrrr-bdp-pds.s3.amazonaws.com/hrrr.<day>/conus/hrrr.t<HH>z.wrfsubhf<FF>.grib2`, files 01 to 15, field
  `REFD` at `1000 m above ground` (the same "simulated radar" the Mesonet draws), four pictures per file. Only those
  messages are downloaded (byte ranges from each file's `.idx`): about 200 KB a picture, 12 MB a run. Licence: NOAA data
  on the Open Data Dissemination program "are open to the public and can be used as desired" (`registry.opendata.aws/noaa-hrrr-pds`);
  credited on the credits page with the Mesonet.
- **The job** (`.github/workflows/radar-grids.yml`, every 10 minutes, from `main` only): `tools/radar_jobs/grids.py`
  finds the newest run whose file 15 is published, skips it when R2 already has it, else decodes the 60 pictures
  (minutes 15 to 900) with ecCodes and draws them on one Web Mercator grid of the lower 48 plus a 130 km margin
  (`HRRR_GRID`: 1740 x 1020 cells of 4 km, about 2.6 to 3.6 km on the ground, the model's own 3 km), nearest cell, from
  the model's own Lambert grid keys (checked against ecCodes' own coordinates). One byte a cell: 0 below 5 dBZ, else
  the index in the Mesonet's N0Q colour table. Each picture is cut in bands of 64 rows, each band gzipped on its own:
  `run.bin` (about 4.4 MB a run) and `manifest.json` (times and byte offsets). 10 seconds on the cloud machine.
- **Storage** (`tools/radar_jobs/upload.mjs`): R2 `preview/radar/grids/hrrr/<run>.bin|.json` and `latest.json` (the test
  site) always; `radar/grids/hrrr/...` (the live site) only when the owner sets the repository variable
  `RADAR_GRIDS` to `live`. `latest.json` is written last; runs older than 6 hours are deleted (the newest two always
  stay), so each copy holds about 7 runs, about 30 MB.
- **The Worker** (`worker/radar_grids.js`): `/api/radar?src=us` reads `latest.json` (kept a minute in memory) and offers
  its pictures (`l=h&g=hrrr&run=<YYYYMMDDHHMM>&k=<picture>`) when its run is newer than the Mesonet's and it holds all
  48 quarter hours of the card; when the Mesonet has nothing, whatever it holds. Otherwise the Mesonet as before. One
  run per answer. `/api/radar/img?src=us&lat=&lon=&l=h&...` reads the one or two bands the mountain's square needs
  (one ranged R2 read; the run's index is kept in memory for an hour), cuts the same 260 px square as every other
  picture and sends a palette PNG in the N0Q colours, so the phone reads it with `dbzOfForecast` exactly as the
  Mesonet's (the phone needed no change). Each picture is kept in Cloudflare's cache for an hour. About 3 to 4 ms of
  CPU a picture (measured in Node). The test site reads `preview/radar/grids/` (`tools/preview/worker.js`).
- **Where the two differ:** in one comparison (2026-12-17, near Seattle, the same run and minute) the Mesonet's
  picture sat about 10 km north of ours. Ours follows the model's own grid definition; the Mesonet reprojects
  through its own pictures. So snow can move by a few kilometres on the card when it switches source.
- **Cost against Cloudflare's free tier** (per copy; the live copy doubles the job's numbers):
  - storage about 30 MB of 10 GB;
  - Class A (writes and listings): 4 a new run, about 100 a day, about 3,000 a month, of 1 million;
  - Class B (reads) by the job: one `latest.json` check every 10 minutes, about 4,300 a month;
  - Class B by the Worker: one read per picture not yet in that Cloudflare location's cache, so 48 for the first card
    of a mountain in an hour there, then nothing for everyone else; plus `latest.json` about once a minute per running
    Worker instance. 2,000 such first opens a day would be about 3 million a month, of 10 million (then $0.36 a
    million). Until then the Mesonet's same pictures cost no R2 read but an outside request each.
- **Files:** `worker/radar_grids.js` (pictures from the grids), `tools/radar_jobs/grids.py` and `upload.mjs` (the job),
  `.github/workflows/radar-grids.yml`, `tests/radar-grids.test.js`. Another grid source (a nowcast elsewhere, say) adds a
  function to `SOURCES` in `grids.py` and an entry to `GRIDS` in `radar_grids.js`.
- **Not tried:** the scheduled job on GitHub (it can only run from `main`; it was run by hand from the cloud session
  for the test site), and the card on a real phone.

## Live radar and nowcast in the Alps (2026-12-17, issue #561)

Adds to "The Alps and neighbouring Europe" below: the Swiss and Austrian mountains get two more open sources. Both publish grids, not pictures, so a scheduled GitHub job
cuts them into pictures and keeps them in R2; the Worker serves them and the phone cuts out its mountain's square.

| | MeteoSwiss (`ms`) | GeoSphere Austria (`gs`) |
| --- | --- | --- |
| Product | radar precipitation composite RZC (mm/h, 1 km, 5 Swiss radars), STAC collection `ch.meteoschweiz.ogd-radar-precip` on `data.geo.admin.ch`, one HDF5 file (32 KB) every 5 minutes, about a minute after its time | INCA nowcast, `dataset.api.hub.geosphere.at/v1/grid/forecast/nowcast-v1-15min-1km`, parameter `rr` (mm in each 15 minutes), 12 steps = 3 hours, a new run every 15 minutes; one NetCDF for the whole area (0.8 MB, about 10 s) |
| Area | the composite's rectangle, 43.6 to 49.4 N, 3.2 to 12 E | 45.5 to 49.5 N, 8.1 to 17.7 E (Austria and its neighbours; not western Switzerland) |
| Licence (read on the sources' own pages, 2026-12-17) | MeteoSwiss's terms of use: open data under CC BY 4.0, "even commercially", source to be cited ("Source: MeteoSwiss"), no suggestion that MeteoSwiss supports us | the data hub's documentation: "All data that is publicly accessible without authentication is licensed under Creative Commons Attribution 4.0" |
| Keys and limits | none | no key; 5 calls a second, 240 an hour (per address). The job makes 1 call every 10 minutes and 1 more for each new run: about 10 an hour per copy |
| Shown as | the live radar (the last 40 minutes: newest, -20, -40 minutes) | forecast pictures for the next 3 hours, every 15 minutes, then ICON-EU's hours |

- **Job:** `tools/radar_jobs/alps.py` (Python with h5py, numpy, Pillow; run with `python3 -I`) and `tools/radar_jobs/alps_upload.mjs`,
  run by `.github/workflows/radar-alps.yml` every 10 minutes on `main` (GitHub may start scheduled runs late). It fetches
  only what R2 lacks (at most the last hour after a gap), writes one PNG per time covering the source's whole area in Web
  Mercator (1,400 m a pixel, about 1 km on the ground; MeteoSwiss's Swiss LV95 grid is read with swisstopo's approximate
  formulas, the INCA grid by a cubic fit to the latitude and longitude it gives for every cell, under 0.003 cell),
  uploads the new pictures, then `index.json`, then deletes what the index no longer lists (MeteoSwiss older than 3 hours,
  older nowcast runs). A pixel is transparent where under 0.1 mm/h falls; elsewhere its red value is the strength in dBZ
  (rain Z = 200 R^1.6, as for Canada and Japan), green and blue 0. Each picture is about 2 to 6 KB.
- **Where in R2:** `preview/radar/alps/` (the test site; the preview Worker's `RADAR_ALPS_PREFIX`) always; `radar/alps/` (the
  live site) only when the owner sets the repository variable `RADAR_GRIDS` to `live` (the same switch as the US grids, #559). Until then the live site finds no
  index and its card is as before. Uses `CLOUDFLARE_API_TOKEN` (production environment: only `main`).
- **Worker** (`worker/radar_alps.js`, two lines in `radarResponse`): `GET /api/radar?src=eu` (or `src=fr`) gets `alps: { ms: { bb, area,
  live: [{ time, q }] }, gs: { bb, area, run, frames: [{ time, q }] }, sig }` (from `index.json`, read at most once a minute
  per Worker; a part is left out when missing, and the nowcast when its run is over 90 minutes old). Pictures:
  `GET /api/radar/img?src=eu&l=a&k=ms&t=<time>` and `&k=gs&r=<run>&t=<time>`, from R2, kept in Cloudflare's cache for an
  hour; anything else is refused, a missing picture is 404. Older app builds ignore `alps`.
- **Phone** (`src/radar_alps.js`, hooks in `src/radarview.js`): at a Swiss or Austrian mountain (`alpsRegion`), the live
  picture is MeteoSwiss's where one of its radars is within 140 km (`swissSees`), else the German composite's as before; the
  nowcast is used when the mountain is at least 0.3 degrees inside its area, from after the newest live picture, and
  ICON-EU's hours after its end. The card notes "The first 3 hours are a radar nowcast, then the model forecast." Snow or
  rain is decided by the temperature at the mountain, as for the other Alps pictures.
- **Coverage** (`alpsCoverage`): MeteoSwiss's five radars (`ch` in `src/radarsites.json`, approximate positions) count at
  the Swiss and Austrian mountains with the same smooth-earth estimate, capped at limited. Of the 199 Swiss and Austrian
  mountains in the index on 2026-12-17: 136 are reached by a Swiss radar (limited; 66 of them by no German radar; Zermatt by Monte Lema, Verbier by La
  Dole, Saas-Fee by Monte Lema: they were forecast only), 32 by a German radar only (limited, live as before: Kitzbuehel,
  Saalbach, SkiWelt ...), 31 by neither (eastern Austria: Schladming, Hochkar ...: still "forecast only", now with the
  nowcast). A mountain only a Swiss radar reaches (`swissOnly`) gets its note after loading: "forecast only" when there is
  no MeteoSwiss picture after all.
- **Falls back:** no `alps` in the answer (old server, job down, live copy off), a source missing in the index, an old run,
  a picture that fails: the card shows what it has, as before #561.
- **Not checked:** the RZC grid's placement was checked against the composite's own corners (LV95 within 10 m) and its
  no-data edge (circles around the five radars); a side-by-side check with another radar in heavy precipitation has not
  been done. INCA's nowcast outside Austria rests on fewer radars. MeteoSwiss's own nowcast (INCA-CH, NowPrecip) is not
  in its open data (checked 2026-12-17), so western Switzerland gets live radar, then ICON-EU.
- **Costs** (estimates): R2 writes about 12 MeteoSwiss + 48 nowcast pictures + 6 indexes an hour, about 50,000 a month
  per copy (the free plan has 1 million); one list a run, about 4,300 a month; storage under 1 MB. R2 reads: one index a
  minute per Worker, one per picture per Cloudflare data centre an hour. GitHub Actions minutes: free for a public
  repository (about 1 minute a run, 144 runs a day).
- **Files:** `tools/radar_jobs/` and `.github/workflows/radar-alps.yml` (the job), `worker/radar_alps.js` (serves the
  pictures), `src/radar_alps.js` (picks and cuts them), `tests/radar_alps.test.js`. Wording: number 2481. The "Not used"
  line below about MeteoSwiss's radar and GeoSphere's INCA nowcast is out of date since #561; their ICON-CH and AROME are still not used.

## The Alps and neighbouring Europe (2026-12-02, issue #286)

All 21 European mountains in the index get the card (France 10, Austria 6, Switzerland 3, Italy 2). One source, the
German weather service (DWD), through its WMS at `maps.dwd.de/geoserver/dwd` (no key; the server refuses custom styles,
so the pictures use DWD's own colour scales).

- **Licence:** DWD's legal notice says all its open spatial data and spatial data services may be re-used under
  CC BY 4.0 with the source acknowledged (commercial use is allowed by the licence). Credit: "Deutscher Wetterdienst",
  on the credits page (`/legal/credits#wx-radar`). DWD gives no uptime promise for the service; when it does not answer
  the card shows what it has, or says the picture is not available.
- **Live radar:** the RV composite's analysis pictures (mm/h, 1 km). The newest analysis time is the layer's default
  `REFERENCE_TIME`; the card shows it and the two pictures 20 and 40 minutes before it. The composite also carries a
  2-hour nowcast: **not used** (it exists only where the composite does, and ICON-EU already gives the hours after).
  Its reach is the German radars' range, about 150 km: the Austrian and eastern Swiss mountains are inside it
  (Kitzbuehel, Saalbach, SkiWelt, Soelden, Ischgl, St. Anton, Pizol); the French Alps, western Switzerland (Zermatt,
  Verbier, Chamonix) and the Dolomites are **outside it**, and the app knows it (`reach: 140` km in `SOURCES.eu`, five DWD
  radars in `src/radarsites.json`): those mountains get **forecast pictures only**, with the note "Forecast only: no
  weather radar sees this mountain well." (poor tier, as Steamboat). The tier is the smooth-earth estimate, as for
  Canada and Japan: the ridge check (`tools/radar_coverage.py`) is for the US only and needs numpy and PIL; the Alps'
  ridges are not modelled and the radar positions are approximate, so `coverage()` caps `eu` at `limited` (never
  `good`) until the ridge check has been run for the Alps.
- **Forecast pictures:** ICON-EU's 1-hour precipitation, drawn in DWD's LAWA scale: 0.1 to 2 mm is one step, so light
  and moderate snow look alike (a coarser scale than the US and Canada). The run is fixed per answer
  (`dim_reference_time=<run>`; the plain `REFERENCE_TIME` parameter is ignored by the service and would mix runs); the
  server refuses a run that is not at 00, 06, 12 or 18 UTC, is in the future or over 36 hours old, and a time outside
  the run's 78 hours. The plan uses the newest listed run only when a probe picture for the card's last hour already
  exists (DWD lists a run before it has finished publishing it); otherwise it uses the run before, and never offers a
  picture the picture route would refuse (36 hour run age, 3 hour live age). The run is 4 to 10 hours old when shown; the card says "Forecast made ..." without "updated hourly", because it updates every 6 hours.
  The card says 60 hours so it is always whole; DWD's ICON-D2 (2.2 km) would be sharper but is published only as
  compressed GRIB files, which need a scheduled job and a decoder: not done.
- **Requests per card:** about 63 picture requests on first load (3 live, 60 forecast) plus 2 small caps lists and one
  probe picture for the run's last hour, each cached for everyone for an hour (a mountain's pictures are shared); plus about 16 terrain tiles, kept a month. Counted as `out:radar`.
- **Ground:** the Terrarium terrain tiles through `/api/radar/tile?src=dem`, now also for the Europe box
  (42 to 50 N, 4 to 17.5 E: `inEurope`).
- **Not used, and why:** MeteoSwiss open data (CC BY 4.0, radar and ICON-CH) and GeoSphere Austria (CC BY 4.0, INCA
  nowcast and AROME) publish grids (HDF5, NetCDF, GeoJSON), not pictures: they need a scheduled job to cut
  per-mountain pictures. Meteo-France's radar mosaic and AROME (Licence Ouverte 2.0) need a free API key from its portal.
  (Since #558: used for France and western Switzerland, see "Météo-France" above.)
  EUMETNET OPERA is CC BY 4.0 in its documents, but EUMETNET's own page asks commercial third parties for a separate
  licence and access rules differ by source: not used. Italy's DPC radar mosaic: no WMS address answered (one was tried), and its licence was not read.
- **Still needs a person to confirm:** the DWD licence reading above (a lawyer's glance is cheap). France and western
  Switzerland: Météo-France's PIAF (#558, above), once its key is a Worker secret.

## Files

- `src/radar.js`: the picture's box, colours to strength, the coverage estimate, the sentence's facts. Pure, tested in `tests/radar.test.js`.
- `src/radarnowcast.js`: the nowcast (motion, carrying on, the fade into the model). Pure, tested in `tests/radarnowcast.test.js`.
- `worker/radar_mf.js`: Météo-France's PIAF (plan, GeoTIFF reader, PNG writer), tested in `tests/radar_mf.test.js`.
- `src/radarview.js`: the card (`radarCard`), drawing and the loop (`paintRadar`, `toggleRadar`). Border lines come from the globe's data: country borders, coasts, state lines and the Great Lakes shores (`shores` in `globe.json`, made by `tools/build_globe.py`), so every state has its whole outline.
- `src/radarsites.json`: radar sites outside the lower 48, for coverage.
- `src/radar_alps.js`, `worker/radar_alps.js`, `tools/radar_jobs/`: the Swiss and Austrian mountains' own radar (#561, above).
- `worker/radar.js`: the server routes (`/api/radar`, `/api/radar/img`, `/api/radar/tile`). The preview site serves them itself (`tools/preview/worker.js`).
- `tools/radar_coverage.py` → `src/radar_coverage.json`: which radar sees each US mountain, allowing for ridges.
- Wording: numbers 1751 to 1774 and 1803 to 1805 in the language files (the Alps added none); the nowcast 2401 to 2403.
