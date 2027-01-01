"""The key a run's name is compared by (tools/build_data.py). Kept apart from it so its test needs no map libraries."""
import re
import unicodedata


def dkey(name):
    """A run's name for spotting duplicates: no accents, no leading article, "St." read as Saint
    (OpenStreetMap has both "Emile Allais" and "Émile Allais", "Ours" and "Les Ours")."""
    if any(c.isalpha() and ord(c) > 0x24F for c in name or ""):
        # a name in another script (Japanese, Chinese, Korean, Cyrillic, Greek): folding it to ASCII would leave
        # nothing, and every such name would count as the same run (Zao Onsen's runs all took one name, 2026-12-22)
        s = "".join(c for c in unicodedata.normalize("NFKC", name) if not unicodedata.combining(c)).lower()
        return re.sub(r"[\W_]+", "", s)
    s = unicodedata.normalize("NFKD", name or "").encode("ascii", "ignore").decode().lower()
    s = re.sub(r"^(?:(?:les|le|la|the|der|die|das)\s+|l')", "", s.strip())
    s = re.sub(r"\bst\b\.?\s*", "saint", s)
    return re.sub(r"[^a-z0-9]+", "", s)
