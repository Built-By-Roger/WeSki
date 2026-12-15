"""Write the Forecast catalog files with one mountain per line (#468).

Same JSON as a one-line dump, but each row of catalog-index.json, each id alias and each mountain of a
public/forecast/detail/<CC>.json file sits on its own line, so two changes that add different mountains
touch different lines and merge without a clash. Costs one byte per mountain.
"""
import json


def _c(v):
    return json.dumps(v, ensure_ascii=False, separators=(",", ":"))


def _obj_lines(d):
    if not d:
        return "{}"
    return "{\n" + ",\n".join(f"{_c(k)}:{_c(v)}" for k, v in d.items()) + "\n}"


def dump_index(index, path):
    """catalog-index.json: top keys one per line; rows and idAliases one entry per line."""
    parts = []
    for k, v in index.items():
        if k == "rows":
            body = "[\n" + ",\n".join(_c(r) for r in v) + "\n]" if v else "[]"
        elif k == "idAliases":
            body = _obj_lines(v)
        else:
            body = _c(v)
        parts.append(f"{_c(k)}:{body}")
    with open(path, "w", encoding="utf-8") as f:
        f.write("{\n" + ",\n".join(parts) + "\n}\n")


def dump_detail(detail, path):
    """detail/<CC>.json: one mountain per line."""
    with open(path, "w", encoding="utf-8") as f:
        f.write(_obj_lines(detail) + "\n")
