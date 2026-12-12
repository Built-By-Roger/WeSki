#!/usr/bin/env python3
"""A feature spotlight on one of the owner's tracks: a hook over a clean flyover, then one or more real app screens on a
phone over the same flyover blurred, then the store ending. The video is as long as the track.

  PROMO=<scratch promo dir> python3 tools/store/promo/feature.py --out "<name>" --track <music.m4a> --bg <frames dir>
      --hook "Text with *teal*" --screen "<screen>|KICKER|Title *teal*|small line|fx,fy,zoom" [--screen ...]

Screens are design/promo/screens/<screen>.jpg; the zoom part is optional (pushes in on that point halfway through)."""
import argparse, json, os, subprocess
from concurrent.futures import ThreadPoolExecutor

a = argparse.ArgumentParser()
a.add_argument('--out', required=True); a.add_argument('--track', required=True); a.add_argument('--bg', required=True)
a.add_argument('--hook', required=True); a.add_argument('--screen', action='append', required=True)
o = a.parse_args()
S = os.environ['PROMO']; here = os.path.dirname(os.path.abspath(__file__))
slug = ''.join(ch if ch.isalnum() else '-' for ch in o.out.lower())[:40]
L = f'{S}/lay/feat-{slug}'; os.makedirs(L, exist_ok=True)
length = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', o.track]))
HOOK, CARD, XF = 2.4, 4.7, 0.3
mid = length - HOOK - CARD + XF
per = mid / len(o.screen)
jobs, layers = [], []
def text(n, *x): jobs.append(['node', f'{here}/text.mjs', '--out', f'{L}/{n}', *x]); return f'{L}/{n}'
def phone(n, *x): jobs.append(['node', f'{here}/phone.mjs', '--out', f'{L}/{n}', *x]); return f'{L}/{n}'
layers.append({'src': text('hook', '--secs', f'{HOOK - 0.1:.2f}', '--style', 'punch', '--pos', '30%', '--text', o.hook), 'at': 0.05})
for k, sc in enumerate(o.screen):
    name, kick, title, sub, *z = sc.split('|') + ['']
    t = HOOK - XF + k * per - (0.35 if k else 0)          # the next phone comes in while the last one leaves
    secs = per - XF + (0.35 if k else 0)
    zoom = ['--zoom', z[0], '--zoom-at', f'{per * 0.45:.2f}'] if z and z[0] else []
    layers.append({'src': phone(f'ph{k}', '--screen', f'design/promo/screens/{name}.jpg', '--secs', f'{secs:.2f}', '--enter', 'up' if k == 0 else 'right',
                                '--y', '0.65', '--size', '0.64', '--tilt', str(-6 if k % 2 else 6), *zoom), 'at': round(t, 3)})
    layers.append({'src': text(f'k{k}', '--secs', f'{secs - 0.1:.2f}', '--style', 'kicker', '--pos', 'top', '--kick', kick, '--text', title, *(['--sub', sub] if sub else [])), 'at': round(t + 0.1, 3)})
with ThreadPoolExecutor(4) as ex: list(ex.map(lambda j: subprocess.run(j, check=True, stdout=subprocess.DEVNULL), jobs))
r = {'out': f'{S}/out/{o.out}.mp4', 'music': o.track, 'fade': 0.8,
     'clips': [{'src': o.bg, 'secs': HOOK}, {'src': o.bg, 'from': 72, 'secs': mid, 'xf': XF, 'blur': 1}, {'src': f'{S}/seg/card-launch-6', 'secs': CARD, 'xf': XF}],
     'layers': layers}
json.dump(r, open(f'{L}/recipe.json', 'w'), indent=1)
subprocess.run(['python3', f'{here}/montage.py', f'{L}/recipe.json'], check=True)
