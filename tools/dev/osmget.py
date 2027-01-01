"""usage: osmget.py out.osm w s e n [n_split]  - fetch an OSM bbox as one .osm file, through tools/osm_source.py.

n_split is accepted but no longer used: the module splits a box only when it is long, to send as few requests as possible."""
import os
import sys

if os.environ.get("WESKI_OFFLINE"):   # tools/pipeline.py --offline: this step downloads, so it must not run
    raise SystemExit("osmget.py: refused with --offline (WESKI_OFFLINE is set): it downloads from OpenStreetMap")
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import osm_source  # noqa: E402

if len(sys.argv) < 6:
    raise SystemExit(__doc__)
out = sys.argv[1]
requests, elements = osm_source.extract(tuple(map(float, sys.argv[2:6])), out)
print(out, requests, "requests", elements, "elements")
