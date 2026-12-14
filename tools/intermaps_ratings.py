#!/usr/bin/env python3
"""Write tools/official/<id>.json from a resort's own Intermaps piste map (no guessing).

usage: python3 tools/intermaps_ratings.py <intermaps map name> <our id> [--German-name-prefix ...]
  e.g. python3 tools/intermaps_ratings.py arosa_lenzerheide arosa-lenzerheide

winter.intermaps.com/<map>/data?lang=de lists every slope with its title and a colour label in German. The labels
seen on the maps used so far map to piste colour classes (tools/official_ratings.py "colour" scheme):

  Skipiste (blau) / Pisten, leicht            1 blue
  Skipiste (rot)  / Pisten, mittel            2 red
  Skipiste (schwarz) / Pisten, schwer         3 black
  Skiroute(n) / Skirouten, schwer / Skipiste (orange)   4 ski route

A label not in that list stops the script (nothing is guessed). A name that appears several times takes the
hardest colour among its entries. Run `python3 tools/official_ratings.py check <id>` afterwards.
Outside requests use the weski-build User-Agent.
"""
import datetime
import json
import re
import sys
import urllib.request

COLOUR = {
    "Skipiste (blau)": 1, "Pisten, leicht": 1, "Pisten, leicht, Talabfahrt": 1,
    "Skipiste (rot)": 2, "Pisten, mittel": 2, "Pisten, mittel, Talabfahrt": 2,
    "Skipiste (schwarz)": 3, "Pisten, schwer": 3, "Pisten, schwer, Talabfahrt": 3,
    # Schladming-Dachstein labels carry the colour word itself
    "Pisten, leicht, Blau": 1, "Pisten, leicht, Blau, Berghighlights": 1, "Pisten, leicht, Blau, Talabfahrt": 1,
    "Pisten, mittel, Rot": 2, "Pisten, mittel, Rot, Talabfahrt": 2,
    "Pisten, schwer, Schwarz": 3, "Pisten, schwer, Schwarz, Talabfahrt": 3,
    "Skirouten, Orange": 4, "Skirouten, Orange, Talabfahrt": 4, "Skirouten, schwer, Schwarz": 4,
    "Skiroute": 4, "Skirouten": 4, "Skirouten, schwer": 4, "Skipiste (orange)": 4,
}


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    mapname, rid = sys.argv[1], sys.argv[2]
    url = f"https://winter.intermaps.com/{mapname}/data?lang=de"
    req = urllib.request.Request(url, headers={"User-Agent": "weski-build"})
    data = json.load(urllib.request.urlopen(req, timeout=60))
    runs, numbers, unknown = {}, {}, set()
    for s in data["slopes"]:
        p = s["popup"]
        title = (p.get("title") or "").strip()
        lab = s.get("subtitle") or p.get("subtitle") or ""
        if not title:
            continue
        if lab not in COLOUR:
            unknown.add(lab)
            continue
        runs[title] = max(runs.get(title, 0), COLOUR[lab])
        # runs titled "12a Festkogl" or "Piste 12a Festkogl": also keep the bare name and the number, because
        # OpenStreetMap often has only the name or only the number (official_ratings.py matches both)
        m = re.match(r"^(?:Piste\s+)?(\d+\s?[a-zA-Z]?)\.?\s+(.+)$", title)
        if m:
            num, bare = m.group(1).replace(" ", ""), m.group(2).strip()
            runs[bare] = max(runs.get(bare, 0), COLOUR[lab])
            numbers[num] = max(numbers.get(num, 0), COLOUR[lab])
    if unknown and "--skip-unknown" in sys.argv:
        # runs with a label that is not certain are left out (they keep their OpenStreetMap rating)
        print(f"left out, label not certain: {sorted(unknown)}")
        unknown = set()
    if unknown:
        sys.exit(f"unknown colour labels {sorted(unknown)}: add them to COLOUR only if they are certain")
    lifts = sorted({(l["popup"].get("title") or "").strip() for l in data["lifts"] if (l["popup"].get("title") or "").strip()})
    out = {
        "source": f"{mapname} interactive piste map (winter.intermaps.com/{mapname}, the map on the resort's own website), colour labels read from the map's data",
        "fetched": datetime.date.today().isoformat(),
        "scheme": "colour",
        "runs": dict(sorted(runs.items())),
        "blue_black": [],
        **({"numbers": dict(sorted(numbers.items()))} if numbers else {}),
        "lifts": lifts,
        "lifts_source": f"winter.intermaps.com/{mapname}/data (lifts)",
    }
    path = f"tools/official/{rid}.json"
    json.dump(out, open(path, "w"), indent=1, ensure_ascii=False)
    open(path, "a").write("\n")
    print(f"{path}: {len(runs)} runs, {len(lifts)} lifts")


if __name__ == "__main__":
    main()
