"""Tests for tools/usgs_tiles.py: python3 -m unittest discover -s tools -p 'test_*.py'"""
import os, sys, tempfile, unittest
from urllib.parse import parse_qs, urlparse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import usgs_tiles as U  # noqa: E402

LOON = [-71.66, 44.02, -71.60, 44.07]   # UTM zone 19: x 28-29, y 488-489
ONE = "StagedProducts/Elevation/1m/Projects/"
TEN = "StagedProducts/Elevation/13/TIFF/current/"


class Store:
    """The file store's listing, two entries a page, as the real one answers (it may cut a listing anywhere)."""

    def __init__(self, keys):
        self.keys, self.asked = sorted(keys), []

    def __call__(self, url):
        q = {k: v[0] for k, v in parse_qs(urlparse(url).query).items()}
        self.asked.append(q["prefix"])
        rest = [k for k in self.keys if k.startswith(q["prefix"])]
        if q.get("delimiter"):
            rest = sorted({q["prefix"] + k[len(q["prefix"]):].split("/")[0] + "/" for k in rest})
        start = int(q.get("continuation-token", 0))
        page = rest[start:start + 2]
        tag = ("<CommonPrefixes><Prefix>%s</Prefix></CommonPrefixes>" if q.get("delimiter")
               else "<Contents><Key>%s</Key><Size>5</Size></Contents>")
        more = f"<NextContinuationToken>{start + 2}</NextContinuationToken>" if start + 2 < len(rest) else ""
        return "<ListBucketResult>" + more + "".join(tag % k for k in page) + "</ListBucketResult>"


def one(project, *names):
    return [f"{ONE}{project}/TIFF/{n}_{project}.tif" for n in names] + [f"{ONE}{project}/metadata/{names[0]}.xml"]


class Tiles(unittest.TestCase):
    def groups(self, keys, b=LOON, header=None, work=None):
        self.store = Store(keys)
        return U.surveys(b, get=self.store, header=header or self.no_header, work=work)

    def no_header(self, url):
        raise AssertionError("the file itself should not be opened: " + url)

    def test_finds_the_tiles_over_the_box_on_every_page_of_the_listing(self):
        g = self.groups(one("NH_Umbagog_LiDAR_2016_D16", "USGS_1M_19_x20y480", "USGS_1M_19_x21y480", "USGS_1M_19_x22y480",
                            "USGS_1M_19_x28y489", "USGS_1M_19_x29y489"))
        self.assertEqual([x["project"] for x in g], ["NH_Umbagog_LiDAR_2016_D16"])
        self.assertEqual([t["url"].split("/")[-1][:18] for t in g[0]["tiles"]], ["USGS_1M_19_x28y489", "USGS_1M_19_x29y489"])
        self.assertEqual(g[0]["tiles"][0]["zone"], 19)
        self.assertTrue(g[0]["tiles"][0]["url"].startswith("https://prd-tnm.s3.amazonaws.com/" + ONE))
        w, s, e, n = g[0]["tiles"][0]["bb"]
        self.assertTrue(w < -71.63 < e and s < 44.05 < n, (w, s, e, n))

    def test_a_tile_with_the_same_number_in_another_zone_is_left_out(self):
        self.assertEqual(self.groups(one("NH_Coastal_2019_B19", "USGS_1M_18_x28y489")), [])

    def test_newest_survey_first_by_the_year_in_its_name(self):
        g = self.groups(one("NH_A_2015", "USGS_1M_19_x28y489") + one("VT_Statewide_A23", "USGS_1M_19_x28y489")
                        + one("NH_B_2018_D19", "USGS_1M_19_x28y489"))
        self.assertEqual([x["project"] for x in g], ["VT_Statewide_A23", "NH_B_2018_D19", "NH_A_2015"])

    def test_surveys_of_far_states_are_not_asked_for_but_unnamed_ones_are(self):
        self.groups(one("TX_Panhandle_B9_2017", "USGS_1M_14_x28y489") + one("VT_Statewide_A23", "USGS_1M_18_x62y483")
                    + one("Boone_County_Lidar", "USGS_1M_15_x28y489"))
        self.assertEqual([p.split("/")[4] for p in self.store.asked if "/TIFF/" in p and p.startswith(ONE)],
                         ["Boone_County_Lidar", "VT_Statewide_A23"])

    def test_a_name_without_a_zone_takes_place_and_zone_from_the_file_itself(self):
        def header(url):
            return (19, [-71.7, 44.0, -71.5, 44.1]) if "x28" in url else (18, [-77.7, 44.0, -77.5, 44.1])
        g = self.groups(one("NH_CT_RiverNorthL6_2015", "USGS_one_meter_x28y489", "USGS_1m_x29y489", "USGS_one_meter_x70y489"),
                        b=[-71.66, 44.02, -71.50, 44.07], header=header)
        self.assertEqual([(t["zone"], t["bb"][0]) for t in g[0]["tiles"]], [(19, -71.7)])

    def test_an_unreadable_file_is_left_out(self):
        self.assertEqual(self.groups(one("NH_X_2015", "USGS_1m_x28y489"), header=lambda u: None), [])

    def test_the_10_m_model_is_one_tile_a_degree_and_named_by_its_north_west_corner(self):
        s = Store([TEN + "n45w072/USGS_13_n45w072.tif", TEN + "n45w072/USGS_13_n45w072.xml", TEN + "n45w071/USGS_13_n45w071.tif"])
        t = U.coarse([-71.1, 44.02, -70.9, 44.07], get=s)
        self.assertEqual([(x["url"].split("/")[-1], x["bb"]) for x in t],
                         [("USGS_13_n45w072.tif", [-72, 44, -71, 45]), ("USGS_13_n45w071.tif", [-71, 44, -70, 45])])
        self.assertEqual(U.coarse([-60.5, 44.02, -60.4, 44.07], get=s), [])

    def test_listings_are_kept_in_the_work_folder(self):
        keys = one("NH_A_2015", "USGS_1M_19_x28y489")
        with tempfile.TemporaryDirectory() as d:
            first = self.groups(keys, work=d)
            self.assertEqual(self.groups(keys, work=d), first)
            self.assertEqual(self.store.asked, [])


if __name__ == "__main__":
    unittest.main()
