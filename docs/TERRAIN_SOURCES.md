# Terrain heights: where finer ones can come from

Issue #1069, survey of 2026-12-30. 616 of 1,346 maps stand on Copernicus GLO-30 (30 m satellite heights that include tree tops
and roofs). This page lists what each country publishes that is finer, whether a paid app may use it, and whether our tools can
read just a window of it. How to put it under a map: "Better heights under a built map" in `docs/ADDING_MOUNTAINS.md`.

A licence is given only where it was read on the publisher's own page or record. "Not confirmed" means exactly that: do not use
the source before somebody has read it. `robots.txt` of every host was read first (`tools/dev/robots.mjs`); a host that closes
its folder to programs, refuses, or does not answer is not used, whatever its licence says.

## Ready to use

| Country | 30 m maps | Source | Licence and credit | Reader |
| --- | --- | --- | --- | --- |
| Austria | 103 of 109 | Digitales Geländemodell Österreich, 10 m from laser scans, through the AWS Terrain Tiles | CC BY 4.0 (record of geoland.at on data.gv.at). "Digitales Geländemodell (DGM) Österreich, geoland.at" | `fetch_dem.py terrarium` |
| Norway | 54 | Kartverket's national height model, 1 m laser, read at 2 m | CC BY 4.0 (kartverket.no, terms of use). "© Kartverket" | `fetch_dem.py norway` (or `terrarium`, 10 m) |
| New Zealand | 12 | LINZ 8 m elevation model, through the AWS Terrain Tiles | CC BY 4.0 (LINZ's own catalogue record). "Toitū Te Whenua Land Information New Zealand" | `fetch_dem.py terrarium` |
| Switzerland | border parts | swissALTI3D 2 m | free, commercial use allowed, source required (swisstopo's terms). "swissALTI3D © swisstopo" | `fetch_dem.py swiss` |

That is **169 of the 616 maps**. `terrarium` gives 10 m or better only in these three countries: each tile names what it was made
from in its answer (`x-amz-meta-x-imagery-sources`: `austria/`, `kartverket/` and `nzlinz/` are the fine ones, `eudem` and
`srtm` are 30 m). South Tyrol and Czechia were looked at and are 30 m there. A tile on a border names both
sides and counts as 30 m. Austria was counted on 2026-12-30: the middle tile of all 109 maps, and the corners of the 12 near a
border. Five are 30 m in the middle (Hagenberg, Heutal, Hochlitten, Steinplatte, Zinkenlifte), Unterberghorn in one corner. In Norway
and New Zealand one tile was looked at, so those numbers are upper limits. The host is Amazon's open data store and has no `robots.txt`; the app already uses these tiles for
the land around a map.

## Licence read, reader still to write

| Country | 30 m maps | Source | Licence | What is missing |
| --- | --- | --- | --- | --- |
| Italy, South Tyrol | 17 | terrain model 2.5 m and 0.5 m, province of Bolzano, WCS at `geoservices9.civis.bz.it` | CC0 (data.civis.bz.it) | a window request; the service lists the model, no window was read |
| Italy, everywhere else | 67 | TINITALY 1.1, 10 m, INGV | CC BY 4.0 (tinitaly.pi.ingv.it) | whole-tile downloads; not from laser, so less gain |
| Czechia | 35 | DMR 5G, laser, image service at `ags.cuzk.gov.cz` | CC BY 4.0 (cuzk.gov.cz) for the office's open data; that DMR 5G is among it was not confirmed | that check, and a window request |
| Germany, Baden-Württemberg | 6 | DGM1, 1 m, LGL | Datenlizenz Deutschland, Namensnennung 2.0 (lgl-bw.de) | the file addresses |
| Germany, Saxony | 4 | DGM1, 1 m, GeoSN | Datenlizenz Deutschland, Namensnennung 2.0 (landesvermessung.sachsen.de) | the file addresses |
| Finland | 17 | elevation model 2 m, National Land Survey | CC BY 4.0 (maanmittauslaitos.fi) | the service answers 401: it needs a key |
| Spain | 10 | MDT 5 m, IGN | CC BY 4.0 (ign.es, terms of use) | the map service did not answer; `robots.txt` not read |
| Canada | 36 | HRDEM 1 m | Open Government Licence - Canada (open.canada.ca) | nothing: `fetch_dem.py canada` reads it. These maps were built where it had no laser survey; not checked again for new ones |

That is another **192 maps** if every row works out.

## Closed or not confirmed

| Country | 30 m maps | What was found |
| --- | --- | --- |
| Austria, BEV laser model 1 m | (109) | CC BY 4.0 in BEV's catalogue, and Saalbach and SkiWelt were built from it. But `data.bev.gv.at/robots.txt` closes `/download`, where the files are. `fetch_dem.py` refuses that host in every reader, also `cog` for Saalbach and SkiWelt, until BEV has said yes and an owner sets `BEV_OK=1` by hand. Those two maps stay as built; rebuild them without `--terrain`. `austria` is the reader for the rest. It has not been run. Worth one email: 1 m instead of 10 m |
| Austria, the states | (109) | Tyrol and Styria close their servers to programs; Salzburg, Upper Austria and Carinthia refused or did not answer; Vorarlberg opens only its catalogue. Lower Austria offers 10 m openly, no gain over the national model |
| Germany, Bavaria | 29 | DGM1, 1 m, open data. The licence is loaded by script and could not be read: not confirmed |
| Sweden | 47 | Lantmäteriet's open data is CC0 (its own page). The download server answers 403, it needs an account, and that the height model is part of the open data was not confirmed |
| Slovakia | 22 | servers did not answer: not confirmed |
| Poland | 15 | geoportal.gov.pl refuses programs (403); the office's page states a licence only for its texts: not confirmed |
| Slovenia | 3 | the state's catalogue marks the laser data's licence as not open; the server did not answer: not confirmed |
| Italy: Trentino, Aosta, Piedmont | in the 67 | Trentino's laser data is CC BY 4.0 (dati.trentino.it), its server did not serve `robots.txt`; Aosta names no licence on its page; Piedmont's server closes everything |
| Mapterhorn (collects national models) | | its `robots.txt` names our kind of program: not used |
| China, Russia and all others | 133 | not looked at |
