"""The one place where the map tools read OpenStreetMap: which server, how fast, how much (issue #661).

SWITCHED OFF until an owner agrees to the server and to the User-Agent. The switch is OWNER_APPROVED_HOST below: while it
is None every download stops with a message and nothing is sent. The rules, all of them kept here:
  - one server, and no other: an answer that sends us on to another address is an error, not followed
  - every request says who we are: weski-build with the app's public address
  - one request at a time, PAUSE seconds apart, at most DAILY_CAP a day (UTC), counted in STATE across runs
  - no retries; when the server refuses, nothing more is asked that day
    (STATE is a file on this computer: another computer or cloud session counts for itself)
Every failure is an OsmError, which ends a script with its message unless the script handles it.

    ask_json(query)       an Overpass query with [out:json], as a dict
    tags_by_id(kind, ids) {id: tags} of ways or relations; ids that no longer exist are left out
    extract(box, out)     every node, way and relation in the box (w, s, e, n), as the .osm file the pipeline reads
"""
import datetime
import fcntl
import http.client
import json
import math
import os
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

HOST = "overpass.private.coffee"
OWNER_APPROVED_HOST = None      # an owner's yes: set this to the same name as HOST (docs/MAP_FRESHNESS.md, "OpenStreetMap")

URL = f"https://{HOST}/api/interpreter"
UA = "weski-build (+https://skiwithme.builtbyroger.app)"
PAUSE = 3.0
DAILY_CAP = 500
STATE = os.environ.get("WESKI_OSM_STATE") or os.path.expanduser("~/.cache/weski-osm.json")
MAX_SIDE = 0.25                 # degrees; a longer box is asked for in parts
MAX_BYTES = 500_000_000         # the longest answer read
REFUSED = (401, 403, 406, 429, 451, 503, 504, 509)   # Overpass answers 429 and 504 when it turns a query away


class OsmError(SystemExit):
    """OpenStreetMap was not read; the message says why."""


class Refused(OsmError):
    """Nothing more may be asked in this run: switched off, turned away by the server, or the daily cap is reached."""


class _StayHere(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):
        return None             # urllib then raises the redirect as an HTTPError


def off_reason():
    """Why nothing may be downloaded, or None when an owner has switched the source on."""
    if OWNER_APPROVED_HOST is None:
        return (f"OpenStreetMap downloads are switched off: an owner (Zach or Connor) must first agree to the server {HOST}. "
                "After a yes, set OWNER_APPROVED_HOST in tools/osm_source.py. Nothing was sent.")
    if OWNER_APPROVED_HOST != HOST:
        return (f"OpenStreetMap server not allowed: the owners approved {OWNER_APPROVED_HOST}, tools/osm_source.py asks {HOST}. "
                "Nothing was sent.")
    return None


def _send(query):
    req = urllib.request.Request(URL, data=urllib.parse.urlencode({"data": query}).encode(), headers={"User-Agent": UA})
    with urllib.request.build_opener(_StayHere).open(req, timeout=300) as r:
        body = r.read(MAX_BYTES + 1)
    if len(body) > MAX_BYTES:
        raise OsmError(f"OpenStreetMap: the answer from {HOST} is larger than {MAX_BYTES:,} bytes and was not used.")
    return body


def ask(query):
    """The server's answer to one Overpass query, as bytes, inside every rule above."""
    why = off_reason()
    if why:
        raise Refused(why)
    os.makedirs(os.path.dirname(os.path.abspath(STATE)), exist_ok=True)
    with open(STATE, "a+") as f:
        fcntl.flock(f, fcntl.LOCK_EX)       # held until the answer is in: other tools on this computer wait their turn
        f.seek(0)
        try:
            st = json.loads(f.read() or "{}")
            last, day, count = float(st.get("last", 0)), st.get("day"), int(st.get("count", 0))
        except (ValueError, TypeError, AttributeError):
            raise Refused(f"OpenStreetMap not asked: the request count in {STATE} cannot be read. Delete the file if no "
                          "other tool is using it.") from None

        def save():
            f.seek(0)
            f.truncate()
            json.dump(st, f)
            f.flush()

        today = datetime.datetime.now(datetime.timezone.utc).date().isoformat()
        if day != today:
            st, count = {"day": today}, 0
        if st.get("refused"):
            raise Refused(f"OpenStreetMap not asked: {HOST} refused a request today ({st['refused']}). Try again tomorrow (UTC).")
        if count >= DAILY_CAP:
            raise Refused(f"OpenStreetMap not asked: today's cap of {DAILY_CAP} requests is used up. Try again tomorrow (UTC).")
        time.sleep(min(PAUSE, max(0.0, last + PAUSE - time.time())))
        st["count"] = count + 1
        save()                              # counted before it is sent, so a crash cannot hide a request
        try:
            return _send(query)
        except urllib.error.HTTPError as e:
            if e.code in REFUSED:
                st["refused"] = e.code
                raise Refused(f"OpenStreetMap: {HOST} refused the request ({e.code}). Nothing more is asked today (UTC).") from None
            if 300 <= e.code < 400:
                raise OsmError(f"OpenStreetMap: {HOST} sends us on to another address ({e.headers.get('Location')}), which is "
                               "not followed: only the approved server is used.") from None
            raise OsmError(f"OpenStreetMap: {HOST} answered with error {e.code}. Not tried again.") from None
        except (OSError, http.client.HTTPException) as e:
            raise OsmError(f"OpenStreetMap: {HOST} cannot be reached ({e}). If this session's network blocks it, ask for that "
                           "host in the environment's settings. No other server was tried.") from None
        finally:
            st["last"] = time.time()
            save()


def _no_remark(text):
    # a query that ran out of time or memory comes back as 200 with part of the data and a remark
    if text:
        raise OsmError(f"OpenStreetMap: {HOST} did not finish the query ({text.strip()[:200]}). The partial answer was not used.")


def ask_json(query):
    try:
        j = json.loads(ask(query))
        remark, _ = j.get("remark"), j["elements"]
    except (ValueError, KeyError, AttributeError, TypeError):
        raise OsmError(f"OpenStreetMap: the answer from {HOST} is not the expected data.") from None
    _no_remark(remark)
    return j


def tags_by_id(kind, ids):
    out, ids = {}, [int(i) for i in ids]
    for i in range(0, len(ids), 200):
        part = ",".join(map(str, ids[i:i + 200]))
        for e in ask_json(f"[out:json][timeout:120];{kind}(id:{part});out tags;")["elements"]:
            out[e["id"]] = e.get("tags", {})
    return out


def extract_query(box):
    """What the pipeline's extract holds: the nodes in the box, the ways with a node in it with all their other nodes,
    and the relations that hold any of those (without their other members)."""
    w, s, e, n = box
    return (f"[out:xml][timeout:180][maxsize:1073741824];node({s:.5f},{w:.5f},{n:.5f},{e:.5f})->.b;way(bn.b)->.w;node(w.w)->.o;"
            "(rel(bn.b);rel(bw.w);)->.r;rel(br.r)->.p;(.b;.o;.w;.r;.p;);out body;")


def extract(box, out):
    """Write the box as one .osm file, elements in the order nodes, ways, relations and by id. Returns (requests, elements)."""
    w, s, e, n = box
    if not (-180 <= w < e <= 180 and -90 <= s < n <= 90):
        raise OsmError(f"not a box (west south east north): {box}")
    nx, ny = (max(1, math.ceil(round(d / MAX_SIDE, 6))) for d in (e - w, n - s))
    found = {"node": {}, "way": {}, "relation": {}}
    for i in range(nx):
        for j in range(ny):
            part = (w + (e - w) * i / nx, s + (n - s) * j / ny, w + (e - w) * (i + 1) / nx, s + (n - s) * (j + 1) / ny)
            try:
                root = ET.fromstring(ask(extract_query(part)))
            except ET.ParseError:
                root = None
            if root is None or root.tag != "osm":
                raise OsmError(f"OpenStreetMap: the answer from {HOST} is not an OpenStreetMap file.")
            _no_remark(root.findtext("remark"))
            for kind, have in found.items():
                for el in root.findall(kind):
                    have.setdefault(int(el.get("id")), el)
    if not found["way"]:
        raise OsmError(f"OpenStreetMap: {HOST} has no line at all in {box}. Nothing was written.")
    merged = ET.Element("osm", version="0.6")
    for have in found.values():
        merged.extend(have[k] for k in sorted(have))
    ET.ElementTree(merged).write(out, encoding="utf-8", xml_declaration=True)
    return nx * ny, len(merged)
