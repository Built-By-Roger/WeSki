"""Tests for tools/osm_source.py and the tools that use it. No request leaves this computer: the answers are made up.
python3 -m unittest discover -s tools -p 'test_*.py'"""
import contextlib
import http.server
import io
import json
import os
import re
import subprocess
import sys
import tempfile
import threading
import unittest
import urllib.parse
import xml.etree.ElementTree as ET
from unittest import mock

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import freshness_detect as D  # noqa: E402
import osm_source as O  # noqa: E402

XML = ('<?xml version="1.0"?><osm version="0.6" generator="Overpass API"><note>made up</note><meta osm_base="2026-12-29"/>'
       '{0}</osm>')
NODES = '<node id="10" lat="44.90" lon="-72.50"/><node id="2" lat="44.91" lon="-72.51"/>'
WAY = '<way id="7"><nd ref="10"/><nd ref="2"/><tag k="piste:type" v="downhill"/><tag k="name" v="Émile &amp; Co"/></way>'
REL = '<relation id="5"><member type="way" ref="7" role="outer"/><tag k="landuse" v="winter_sports"/></relation>'


class Answers(http.server.BaseHTTPRequestHandler):
    """Stands in for the server: gives out `replies` in turn and notes what was asked."""
    def do_POST(self):
        body = self.rfile.read(int(self.headers["Content-Length"])).decode()
        self.server.seen.append((self.headers["User-Agent"], urllib.parse.parse_qs(body)["data"][0]))
        code, headers, text = self.server.replies.pop(0)
        self.send_response(code)
        for k, v in headers.items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(text.encode())

    def log_message(self, *a):
        pass


class Case(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.dir.cleanup)
        self.server = http.server.HTTPServer(("127.0.0.1", 0), Answers)
        self.server.seen, self.server.replies = [], []
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.sleep = mock.Mock()
        for p in (mock.patch.object(O, "URL", f"http://127.0.0.1:{self.server.server_port}/api"),
                  mock.patch.object(O, "STATE", f"{self.dir.name}/state.json"),
                  mock.patch.object(O, "OWNER_APPROVED_HOST", O.HOST),
                  mock.patch.object(O.time, "sleep", self.sleep),
                  mock.patch.dict(os.environ, {"no_proxy": "127.0.0.1"})):
            p.start()
            self.addCleanup(p.stop)

    def reply(self, text="{}", code=200, **headers):
        self.server.replies.append((code, headers, text))

    def state(self):
        with open(O.STATE) as f:
            return json.load(f)

    def fails(self, kind, words, fn, *a):
        with self.assertRaises(kind) as e:
            fn(*a)
        self.assertIn(words, str(e.exception))


class Switch(Case):
    def test_off_sends_nothing_and_says_who_decides(self):
        with mock.patch.object(O, "OWNER_APPROVED_HOST", None):
            self.fails(O.Refused, "an owner (Zach or Connor) must first agree", O.ask, "q")
        self.assertEqual(self.server.seen, [])

    def test_another_server_is_not_allowed(self):
        with mock.patch.object(O, "OWNER_APPROVED_HOST", "maps.example.org"):
            self.fails(O.Refused, "not allowed", O.ask, "q")
        self.assertEqual(self.server.seen, [])


class Rules(Case):
    def test_says_who_we_are(self):
        self.reply("ok")
        self.assertEqual(O.ask("some query"), b"ok")
        self.assertEqual(self.server.seen, [("weski-build (+https://skiwithme.builtbyroger.app)", "some query")])

    def test_waits_between_requests(self):
        self.reply(), self.reply()
        O.ask("a")
        self.sleep.reset_mock()
        O.ask("b")
        self.assertGreater(self.sleep.call_args[0][0], O.PAUSE - 1)

    def test_cap_holds_across_runs_and_ends_with_the_day(self):
        self.reply()
        O.ask("a")
        st = self.state()
        self.assertEqual(st["count"], 1)
        with open(O.STATE, "w") as f:
            json.dump({**st, "count": O.DAILY_CAP}, f)
        self.fails(O.Refused, "today's cap", O.ask, "b")
        with open(O.STATE, "w") as f:
            json.dump({"day": "2026-01-01", "count": O.DAILY_CAP, "refused": 429, "last": 0}, f)
        self.reply()
        O.ask("c")
        self.assertEqual(self.state()["count"], 1)

    def test_an_unreadable_count_stops(self):
        with open(O.STATE, "w") as f:
            f.write("{broken")
        self.fails(O.Refused, "cannot be read", O.ask, "q")
        self.assertEqual(self.server.seen, [])

    def test_first_refusal_stops_the_day(self):
        for code in (403, 429, 504):
            with self.subTest(code), contextlib.suppress(FileNotFoundError):
                os.remove(O.STATE)
            self.server.seen.clear()
            self.reply(code=code)
            self.fails(O.Refused, f"refused the request ({code})", O.ask, "a")
            self.fails(O.Refused, "refused a request today", O.ask, "b")
            self.assertEqual(len(self.server.seen), 1)

    def test_other_errors_are_not_tried_again(self):
        self.reply(code=500)
        self.fails(O.OsmError, "error 500", O.ask, "a")
        self.assertEqual(len(self.server.seen), 1)

    def test_does_not_follow_to_another_address(self):
        self.reply(code=302, Location=f"http://127.0.0.1:{self.server.server_port}/elsewhere")
        self.fails(O.OsmError, "not followed", O.ask, "a")
        self.assertEqual(len(self.server.seen), 1)

    def test_an_answer_that_is_too_large_is_not_used(self):
        self.reply("x" * 11), self.reply("x" * 10)
        with mock.patch.object(O, "MAX_BYTES", 10):
            self.fails(O.OsmError, "larger than 10 bytes", O.ask, "a")
            self.assertEqual(O.ask("b"), b"x" * 10)

    def test_a_blocked_host_is_named(self):
        blocked = OSError("Tunnel connection failed: 403 Forbidden")
        with mock.patch.object(O, "_send", side_effect=blocked):
            self.fails(O.OsmError, f"{O.HOST} cannot be reached (Tunnel connection failed", O.ask, "a")


class Data(Case):
    def test_a_partial_answer_is_an_error(self):
        self.reply('{"elements": [], "remark": "runtime error: Query timed out"}')
        self.fails(O.OsmError, "Query timed out", O.ask_json, "q")
        self.reply(XML.format(NODES + WAY + "<remark> runtime error: Query run out of memory </remark>"))
        out = f"{self.dir.name}/x.osm"
        self.fails(O.OsmError, "run out of memory", O.extract, (-72.52, 44.89, -72.49, 44.92), out)
        self.assertFalse(os.path.exists(out))

    def test_a_web_page_is_an_error(self):
        self.reply("<html>busy</html>"), self.reply("<html>busy<br></html>"), self.reply('["x"]')
        for fn, a in ((O.extract, ((0, 0, .1, .1), "x")), (O.extract, ((0, 0, .1, .1), "x")), (O.ask_json, ("q",))):
            self.fails(O.OsmError, "is not", fn, *a)

    def test_tags_by_id(self):
        self.reply('{"elements": [{"type": "way", "id": 7, "tags": {"name": "A"}}, {"type": "way", "id": 8}]}')
        self.reply('{"elements": []}')
        self.assertEqual(O.tags_by_id("way", range(1, 202)), {7: {"name": "A"}, 8: {}})
        self.assertIn("way(id:201)", self.server.seen[1][1])
        self.assertEqual(O.tags_by_id("way", []), {})

    def test_extract_has_the_form_the_pipeline_reads(self):
        self.reply(XML.format(NODES + WAY + REL))
        out = f"{self.dir.name}/x.osm"
        self.assertEqual(O.extract((-72.52, 44.89, -72.49, 44.92), out), (1, 4))
        self.assertIn("node(44.89000,-72.52000,44.92000,-72.49000)", self.server.seen[0][1])
        root = ET.parse(out).getroot()
        self.assertEqual((root.tag, root.get("version")), ("osm", "0.6"))
        self.assertEqual([(e.tag, e.get("id")) for e in root], [("node", "2"), ("node", "10"), ("way", "7"), ("relation", "5")])
        self.assertEqual({t.get("k"): t.get("v") for t in root.find("way").findall("tag")}["name"], "Émile & Co")
        self.assertEqual([n.get("ref") for n in root.find("way").findall("nd")], ["10", "2"])
        self.assertEqual(root.find("relation/member").attrib, {"type": "way", "ref": "7", "role": "outer"})

    def test_a_long_box_is_asked_in_parts_and_joined_once(self):
        self.reply(XML.format(NODES + WAY)), self.reply(XML.format(NODES + WAY + REL))
        out = f"{self.dir.name}/x.osm"
        self.assertEqual(O.extract((7.0, 46.0, 7.4, 46.2), out), (2, 4))

    def test_nothing_found_writes_nothing(self):
        self.reply(XML.format(""))
        self.fails(O.OsmError, "no line at all", O.extract, (0, 0, .1, .1), f"{self.dir.name}/x.osm")
        self.assertEqual(os.listdir(self.dir.name), ["state.json"])


class Freshness(Case):
    """The daily workflow's detector: jay-peak has a build date and a box."""
    def run_it(self, before):
        path, md = f"{self.dir.name}/fresh.json", f"{self.dir.name}/q.md"
        with open(path, "w") as f:
            json.dump(before, f)
        text = io.StringIO()
        with contextlib.redirect_stdout(text), mock.patch.object(D, "check_skimap", return_value={"checked": "2026-12-29"}) as sk, \
             mock.patch.object(D, "check_feed", return_value=None) as feed:
            D.main(["run", "--only", "jay-peak,vail", "--skip", "usage", "--pause", "0", "--state", path, "--md", md])
        self.assertEqual((sk.call_count, feed.call_count), (2, 2))
        with open(path) as f, open(md) as g:
            return json.load(f), g.read(), text.getvalue()

    def test_switched_off_keeps_what_was_seen_and_the_other_checks(self):
        seen = {"checked": "2026-12-20", "count": 5}
        with mock.patch.object(O, "OWNER_APPROVED_HOST", None):
            state, queue, text = self.run_it({"jay-peak": {"osm": seen}})
        self.assertEqual(state["jay-peak"]["osm"], seen)
        self.assertIn("OpenStreetMap is not being checked", queue)
        self.assertEqual(text.count("switched off"), 1)
        self.assertEqual(self.server.seen, [])

    def test_a_refusal_ends_only_the_openstreetmap_part(self):
        self.reply(code=429)
        state, queue, _ = self.run_it({})
        self.assertEqual(len(self.server.seen), 1)
        self.assertNotIn("osm", state["vail"])
        self.assertNotIn("OpenStreetMap is not being checked", queue)
        self.assertIn(f"OpenStreetMap was not read for every mountain in this run.** OpenStreetMap: {O.HOST} refused the request (429)", queue)

    def test_switched_on_reads_the_answer(self):
        self.reply(code=500), self.reply('{"elements": [{"type": "count", "tags": {"ways": "9"}}]}')
        state, _, text = self.run_it({})
        self.assertEqual(state["vail"]["osm"]["count"], 9)
        self.assertIn("jay-peak: OpenStreetMap not read", text)


class Tools(unittest.TestCase):
    def test_scripts_stop_with_the_message(self):
        with tempfile.TemporaryDirectory() as d:
            out = f"{d}/x.osm"
            env = {k: v for k, v in os.environ.items() if k != "WESKI_OFFLINE"}
            with mock.patch.object(O, "OWNER_APPROVED_HOST", None):
                message = O.off_reason()
            if O.off_reason() is None:
                self.skipTest("the source is switched on: this would send a request")
            for args in (["dev/osmget.py", out, "0", "0", "1", "1"], ["fetch_names.py"]):
                p = subprocess.run([sys.executable, "-I", f"{HERE}/{args[0]}", *args[1:]], env=env, capture_output=True, text=True, timeout=60)
                self.assertEqual((p.returncode, p.stderr.strip()), (1, message))
            self.assertFalse(os.path.exists(out))

    def test_evidence_keeps_the_stored_gps_results(self):
        with tempfile.TemporaryDirectory() as d:
            for x in ("tools/evidence", "public/data/x"):
                os.makedirs(f"{d}/{x}")
            for f in ("evidence.py", "reports.py", "skiheat.py"):
                with open(f"{HERE}/{f}") as a, open(f"{d}/tools/{f}", "w") as b:
                    b.write(a.read())
            trail = {"name": "A", "pts": [0, 0, 0, 100]}
            with open(f"{d}/public/data/x/resort.json", "w") as f:
                json.dump({"proj": {}, "trails": [{**trail, "osm": 1}, {**trail, "osm": 2}], "lifts": []}, f)
            stored = {"gps": 3, "cover": 0.9, "photo": 0.5, "ski": 0}
            with open(f"{d}/tools/evidence/x.json", "w") as f:
                json.dump({"traces": 12, "runs": {"1": stored, "99": stored}, "ski": {}}, f)
            with open(f"{d}/photo.json", "w") as f:
                json.dump([{"osm": 2, "good": True, "evidence": 0.7}], f)
            p = subprocess.run([sys.executable, f"{d}/tools/evidence.py", "x", "--photo", f"{d}/photo.json", "--server", "http://127.0.0.1:9"],
                               capture_output=True, text=True, timeout=60)
            self.assertEqual(p.returncode, 0, p.stderr)
            self.assertIn("GPS traces are switched off", p.stderr)
            with open(f"{d}/tools/evidence/x.json") as f:
                got = json.load(f)
        self.assertEqual(got["traces"], 12)
        self.assertEqual(got["runs"], {"1": stored, "99": stored, "2": {"gps": 0, "cover": 0, "photo": 0.7, "ski": 0}})

    def test_no_direct_address_in_tools_or_workflows(self):
        # links for people (www.openstreetmap.org/?mlat=...) are fine; addresses that give out data are not
        direct = re.compile(r"(api|planet|download|tile|nominatim)\.openstreetmap|openstreetmap\.org/api|/api/0\.6|api/interpreter|"
                            r"overpass[\w-]*\.\w|\bapi\.osm\.|private\.coffee|OVERPASS_URL|"
                            r"geofabrik\.de|extract\.bbbike|maps\.mail\.ru|\boverpy\b|\bosmnx\b", re.I)
        found = []
        workflows = os.path.join(os.path.dirname(HERE), ".github", "workflows")
        self.assertTrue(os.path.isdir(workflows))
        for folder, dirs, files in (*os.walk(HERE), *os.walk(workflows)):
            dirs[:] = [x for x in dirs if x not in ("node_modules", "__pycache__", ".build")]
            for name in files:
                if name.endswith((".py", ".mjs", ".js", ".sh", ".yml", ".yaml")) and name not in ("osm_source.py", "test_osm_source.py"):
                    with open(os.path.join(folder, name), encoding="utf-8") as f:
                        found += [f"{name}:{i}: {line.strip()[:120]}" for i, line in enumerate(f, 1) if direct.search(line)]
        self.assertEqual(found, [], "read OpenStreetMap through tools/osm_source.py")


if __name__ == "__main__":
    unittest.main()
