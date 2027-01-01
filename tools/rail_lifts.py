"""Funiculars a resort lists as lifts (#663). OpenStreetMap maps them as railways, not as lifts, so the build used to
leave them out unless the config named them (extra_lifts). Here the resort's own lift list decides: a funicular on it is
built along its mapped track; one that is not on it (a village shuttle) stays out. Trains still need the config.

No imports beyond the standard library, so its test runs anywhere."""
import difflib
import heapq
import math
import re

from official_ratings import lift_key, missing_lifts

RAILS = ("rail", "narrow_gauge", "funicular", "light_rail")
NEAR = 600          # metres: a track with neither end this close to a run or lift belongs to something else
AT_TRACK = 150      # metres between a station given in the config and the track
MIN_LEN = 100       # metres: shorter is a stub, not a ride
# the word for a funicular in a lift list, as lift_key() writes it (no accents, lower case, no hyphens)
WORD = re.compile(r"\b(funiculaires?|funicular(es)?|funicolar[ei]|funi|standseilbahn|schraglift|kabelspoor|фуникулер|ケーブルカー)\b")
OFF = ("abandoned", "disused", "removed", "razed", "demolished", "planned", "proposed", "construction")


def graph(ways, nodes, usable):
    """Neighbours along the track: {node: [(node, metres, in a tunnel)]} of the ways `usable` accepts."""
    adj = {}
    for _, nd, t in ways:
        if usable(t):
            for a, b in zip(nd, nd[1:]):
                d, tun = math.dist(nodes[a], nodes[b]), t.get("tunnel") == "yes"
                adj.setdefault(a, []).append((b, d, tun))
                adj.setdefault(b, []).append((a, d, tun))
    return adj


def along(adj, src, dst):
    """The shortest way on the track: (nodes from src to dst, the pairs of nodes in a tunnel), or None."""
    best, prev, heap = {src: 0.0}, {}, [(0.0, src)]
    while heap:
        d, u = heapq.heappop(heap)
        if u == dst:
            break
        if d > best[u]:
            continue
        for v, w, tun in adj[u]:
            if d + w < best.get(v, math.inf):
                best[v], prev[v] = d + w, (u, tun)
                heapq.heappush(heap, (d + w, v))
    if dst not in best:
        return None
    ids, tunnels, u = [dst], set(), dst
    while u != src:
        v, tun = prev[u]
        if tun:
            tunnels.add(frozenset((u, v)))
        ids.append(v)
        u = v
    return ids[::-1], tunnels


def _tracks(ways, nodes):
    """The funiculars mapped: [{"names", "ids", "tunnels"}], each from end to end. Unnamed pieces go with the named
    track they are joined to."""
    ok = [(w, nd, t) for w, nd, t in ways if t.get("railway") == "funicular" and not any(t.get(k) == "yes" for k in OFF)
          and t.get("access") not in ("no", "private") and t.get("usage") not in ("industrial", "military")]
    out = []
    for name in sorted({t.get("name") for _, _, t in ok if t.get("name")}) + [None]:
        mine = [x for x in ok if x[2].get("name") in (name, None)]
        adj = graph(mine, nodes, lambda t: True)
        named = {n for _, nd, t in ok if t.get("name") for n in nd}
        todo = {n for _, nd, t in mine if t.get("name") == name for n in nd}
        while todo:
            part, stack = set(), [min(todo)]
            while stack:
                n = stack.pop()
                if n not in part:
                    part.add(n)
                    stack += [v for v, _, _ in adj[n]]
            todo -= part
            if name is None and part & named:
                continue                                   # belongs to a named track
            tips = sorted(n for n in part if len(adj[n]) == 1)
            tips = tips if len(tips) > 1 else sorted(part)
            a, b = max(((p, q) for i, p in enumerate(tips) for q in tips[i + 1:]), key=lambda e: math.dist(nodes[e[0]], nodes[e[1]]))
            ids, tunnels = along(adj, a, b)
            names = {t[k] for _, nd, t in mine if set(nd) & part for k in ("name", "name:en", "alt_name", "official_name") if t.get(k)}
            if sum(math.dist(nodes[p], nodes[q]) for p, q in zip(ids, ids[1:])) >= MIN_LEN:
                out.append({"name": name, "names": names, "ids": ids, "tunnels": tunnels})
    return out


def _bare(name):
    """A lift's name for comparing, without the word funicular; "" when it is nothing else."""
    return " ".join(re.sub(r"\bsaint\b", "st", WORD.sub(" ", lift_key(name))).split())


def _same(listed, track):
    """Whether the listed name is this track's. Without the word funicular in it the names must be equal: a chair
    "Village" that OpenStreetMap lacks is not the village shuttle."""
    k = _bare(listed)
    for m in filter(None, map(_bare, track["names"])):
        if k == m:
            return True
        if k and WORD.search(lift_key(listed)) and (f" {k} " in f" {m} " or f" {m} " in f" {k} " or difflib.SequenceMatcher(None, k, m).ratio() >= 0.8):
            return True
    return False


def find(ways, nodes, listed, explained=(), extra=()):
    """The funiculars to build: ([{"name", "ids", "tunnels"}], [listed ones that were not found]).
    listed: the resort's lift names; explained: those its file explains (tried all the same, but not reported);
    extra: (name, points) of the lifts the config draws itself."""
    core = [nodes[i] for _, nd, t in ways if t.get("piste:type") == "downhill" or "aerialway" in t for i in nd]
    drawn = [t["name"] for _, _, t in ways if t.get("name") and "aerialway" in t] + [n for n, _ in extra]

    def by_config(tr):
        return any(all(min(math.dist(p, nodes[i]) for i in tr["ids"]) < AT_TRACK for p in (pts[0], pts[-1])) for _, pts in extra)

    near = [tr for tr in _tracks(ways, nodes) if any(math.dist(nodes[i], p) < NEAR for i in (tr["ids"][0], tr["ids"][-1]) for p in core)]
    free = [tr for tr in near if not by_config(tr)]
    out, missing = [], []
    for n in listed:
        says = bool(WORD.search(lift_key(n)))
        if _bare(n) and not missing_lifts([n], drawn):
            continue
        hits = [tr for tr in free if _same(n, tr)]
        if not hits and says and len(near) == 1:           # the only one there, and nothing speaks against it
            if near != free:
                continue                                   # the config draws it under another name
            hits = [tr for tr in free if not _bare(n) or not tr["names"]]
        if len(hits) == 1:
            free.remove(hits[0])
            out.append({"name": hits[0]["name"] or n, "ids": hits[0]["ids"], "tunnels": hits[0]["tunnels"]})
        elif says and n not in explained:
            missing.append(n)
    return out, missing
