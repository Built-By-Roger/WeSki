#!/usr/bin/env python3
"""The launch videos of December 2026 (docs/promo-launch/README.md), cut from footage of the real app: crew shots from
crewcam.mjs, flyovers from fly.mjs, the globe from globecam.mjs. Every cut lands on a bar of the owner's music
(store-30s: 124.75 beats a minute, a bar is 1.924 s, the drop at 11.62 s; flyover-80s for the film).

  PW_CHROMIUM=/opt/pw-browsers/chromium python3 tools/store/promo/launch.py 02|03|01 [--clips DIR] [--crew DIR] [--out DIR]

--crew is where crewcam.mjs wrote its shots (design/store/.crew), --clips where the flyovers and the globe are. The
titles and the end card are made fresh each time (text.mjs, card.mjs); the finished file is
<out>/SWM_<nn>_<Name>_<len>_9x16_v01.mp4."""
import argparse, json, os, subprocess
from concurrent.futures import ThreadPoolExecutor

BAR = 1.924
GUIDE = 'SkiWithMe is a guide. Always follow the resort’s signs, closures and ski patrol.'
here = os.path.dirname(os.path.abspath(__file__))
a = argparse.ArgumentParser()
a.add_argument('video'); a.add_argument('--clips', default='design/store/.promo-launch/clips')
a.add_argument('--crew', default='design/store/.crew'); a.add_argument('--out', default='design/store/.promo-launch/out')
a.add_argument('--work', default='design/store/.promo-launch/work')
o = a.parse_args()
os.makedirs(o.out, exist_ok=True)
jobs = []


def text(name, secs, *x):
    d = f'{o.work}/{o.video}/{name}'
    jobs.append(['node', f'{here}/text.mjs', '--out', d, '--secs', f'{secs:.2f}', *x])
    return d


def card(name, secs, *x):
    d = f'{o.work}/{o.video}/{name}'
    jobs.append(['node', f'{here}/card.mjs', '--out', d, '--secs', f'{secs:.2f}', *x])
    return d


def crew(n): return f'{o.crew}/{n}'
def clip(n): return f'{o.clips}/{n}'
def frame(t): return round(t * 30)   # a frame of the 30 fps footage at t seconds


def build(name, recipe):
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(lambda j: subprocess.run(j, stdout=subprocess.DEVNULL), jobs):
            r.check_returncode()
    recipe['out'] = f'{o.out}/{name}'
    p = f'{o.work}/{o.video}/recipe.json'
    json.dump(recipe, open(p, 'w'), indent=1)
    subprocess.run(['python3', f'{here}/montage.py', p], check=True)


if o.video == '02':
    # 02 Where Are You? (15 s, store-30s from its start: the end card lands on the drop at 11.62 s)
    B = BAR
    L = 15.0
    end = L - 6 * B + 0.3
    layers = [
        {'src': text('t1', B - 0.1, '--style', 'punch', '--pos', 'top', '--text', 'Where are *you?*'), 'at': 0.08},
        {'src': text('t2', B - 0.1, '--style', 'punch', '--pos', 'top', '--text', 'Which *lift?!*'), 'at': B + 0.04},
        {'src': text('t3', 2 * B - 0.1, '--style', 'punch', '--pos', 'top', '--text', 'Oh. *There you are.*'), 'at': 2 * B + 0.04},
        {'src': text('t4', 2 * B - 0.1, '--style', 'punch', '--pos', 'top', '--text', 'Pick a spot. *Meet up.*',
                     '--sub', 'Friends choose when to share.'), 'at': 4 * B + 0.04},
    ]
    build('SWM_02_WhereAreYou_15s_9x16_v01.mp4', {
        'music': [{'src': 'design/promo/music/store-30s.m4a', 'from': 0, 'secs': L}], 'fade': 0.9,
        'clips': [
            {'src': crew('stowe-appear'), 'secs': 4 * B},
            {'src': crew('stowe-meet'), 'from': 12, 'secs': B},
            {'src': crew('stowe-meet'), 'from': 300, 'secs': B},
            {'src': card('card', end, '--kind', 'end', '--big', 'Join a group *free.*', '--line', GUIDE), 'secs': end, 'xf': 0.3},
        ],
        'layers': layers})
elif o.video == '03':
    # 03 Explore the Mountain (15 s, store-30s from its start: the end card on the drop). Zermatt from above, a lift
    # at Stowe close up, the app's own globe with every mountain, the dive into Stowe (its cloud fade left out).
    B = BAR
    L = 15.0
    end = L - 6 * B + 0.3
    layers = [
        {'src': text('t1', 2 * B - 0.1, '--style', 'punch', '--pos', 'top', '--text', 'This is a *ski map.*'), 'at': 0.08},
        {'src': text('t2', B - 0.1, '--style', 'punch', '--pos', 'top', '--text', 'Built from real *terrain data.*'), 'at': 2 * B + 0.04},
        {'src': text('t3', 2 * B - 0.1, '--style', 'punch', '--pos', '72%', '--text', 'Over *1,300* mountains.'), 'at': 3 * B + 0.04},
        {'src': text('t4', B - 0.1, '--style', 'punch', '--pos', 'top', '--text', 'Free to explore *in 3D.*'), 'at': 5 * B + 0.04},
    ]
    build('SWM_03_ExploreTheMountain_15s_9x16_v01.mp4', {
        'music': [{'src': 'design/promo/music/store-30s.m4a', 'from': 0, 'secs': L}], 'fade': 0.9,
        'clips': [
            {'src': clip('zermatt-reveal'), 'secs': 2 * B},
            {'src': crew('stowe-lift'), 'from': 20, 'secs': B},
            {'src': crew('stowe-globefill'), 'from': 22, 'secs': 2 * B, 'speed': 2},
            {'src': crew('stowe-globe'), 'from': 186, 'secs': B + 0.4, 'xf': 0.4},
            {'src': card('card', end, '--kind', 'end', '--big', 'Find your *mountain.*', '--line', 'Free 3D maps of over 1,300 mountains.'), 'secs': end, 'xf': 0.3},
        ],
        'layers': layers})
else:
    raise SystemExit(f'no recipe for video {o.video}')
