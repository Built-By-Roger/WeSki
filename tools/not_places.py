"""Named things in OpenStreetMap that are no place for a skier (#874), left out of every map tools/build_data.py makes.

- a house, flat or board whose name is only a number ("12/14", "#17"): 356 of them were on the live maps. Restaurants keep
  theirs ("1936" at Verbier is a name), and so do car parks and summits;
- a transformer station ("Trafostation Arven", "poste de transformation EDF 05 096 525");
- a vet: someone hurt could take the animal doctor for a doctor.
"""
import re
import unicodedata

NUMBERED = ("service", "lodge", "shelter")       # the kinds of place on our map where a bare number says nothing
POWER = re.compile(
    r"\btrafo(station|stasjon|haus|hausl|hauschen|turm|kiosk)?\b|\btransformator|\bumspannwerk\b|\b(electrical |power )?substation\b"
    r"|\bposte (de transformation|electrique|source)\b|\btransformateur\b|\bsubestacion\b|\bcabina (elettrica|enel)\b"
    r"|^(ктп|тп|рп)[ -]?\d|\bтрансформатор|変電所|变电站")
VET = re.compile(
    r"\btier(arzt|arzt\w+|klinik)|\bveterin|\bweterynar|\bdyr(lege|eklinik)|\bdjur(klinik|sjukhus)|\belainlaak|\bvet(s|'s)? clinic\b"
    r"|\banimal (hospital|clinic)\b|\bветеринар|\bветклиник|動物病院|动物医院|宠物医院|동물병원")


def _fold(s):
    # accents off Latin letters only: Cyrillic, Japanese and Korean letters fall apart otherwise
    return "".join(c for c in (unicodedata.normalize("NFD", ch)[0] if ord(ch) < 0x250 else ch for ch in s)).lower()


def not_a_place(name, kind, tags=None):
    """The reason this thing is not a place on our map, or None. kind: the place's kind on our map; tags: OpenStreetMap's."""
    t, n = tags or {}, _fold(name or "")
    if t.get("amenity") == "veterinary" or VET.search(n):
        return "vet"
    if kind not in ("food", "peak") and (t.get("power") in ("substation", "transformer") or t.get("building") == "transformer_tower"
                                         or POWER.search(n)):
        return "transformer station"
    if kind in NUMBERED and re.search(r"\d", n) and re.fullmatch(r"[\d\W_]+", n):
        return "only a number"
    return None
