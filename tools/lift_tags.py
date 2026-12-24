"""How the build reads a lift's OpenStreetMap tags (#662). No imports beyond re, so its test runs anywhere."""
import re

STAND_IN = ("Lift", "Surface lift", "Magic carpet")   # what the build calls a lift that has no name on OpenStreetMap


def in_config(cfg, key, way, name):
    """Is this lift named in a config list (two_way_lifts, isolated_lifts), by its OpenStreetMap way number or its name?
    The number is the safe way: "Lift" means every lift without a name (it let skiers ride down two chairs at Biwako)."""
    return any(str(x) in (str(way), name) for x in cfg.get(key) or [])


def winter_oneway(t):
    """OpenStreetMap's conditional one-way tag says the lift runs one way in winter: "yes @ winter", "yes @ (Dec-Apr)"."""
    c = (t.get("oneway:conditional") or "").lower()
    return bool(re.search(r"\byes\s*@\s*\(?\s*(winter|dec|nov|jan)", c))


def summer_ride(t):
    """A summer toboggan run or alpine coaster drawn as a lift (Tegelberg, Hündle: Sommerrodelbahn), or a lift tagged as
    running in summer only: not a ski lift (#662)."""
    if "aerialway" not in t:
        return False
    return (t.get("attraction") in ("summer_toboggan", "alpine_coaster") or t.get("seasonal") == "summer"
            or bool(re.search(r"sommerrodel|summer toboggan|alpine ?(coaster|slide)|luge d'été", t.get("name") or "", re.I)))
