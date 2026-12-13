#!/usr/bin/env python3
"""A 29.8 s reel of several mountains on the owner's store track (design/promo/music/store-30s.m4a): a title over
the first mountains (2 bars each), then on the drop one mountain a bar, each with its name, then the end card.

  python3 tools/store/promo/reel.py --out <video.mp4> --title "New England *in 3D*" [--kick "EVERY RUN. EVERY LIFT."]
      --pre id,id,id --post id,id,id,id,id,id,id [--drop-text "..."] [--card <end card frames>] [--clips <dir>] [--lay <dir>]

Clips come from fly.mjs --no-text runs saved as <clips>/<id>-<shot>-<light>-<secs> (the first match per id is used).
Needs PW_CHROMIUM for the titles."""
import argparse, glob, json, os, re, subprocess, sys

BAR, DROP = 1.924, 11.617
ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True); ap.add_argument('--title', required=True); ap.add_argument('--kick', default='EVERY RUN. EVERY LIFT.')
ap.add_argument('--pre', required=True); ap.add_argument('--post', required=True); ap.add_argument('--drop-text', default='')
ap.add_argument('--teaser', action='store_true', help='15 s Story cut: one title shot of 2 bars, then the drop (--pre takes one id)')
ap.add_argument('--names', default='', help='id=Short name;id=Short name'); ap.add_argument('--card'); ap.add_argument('--clips'); ap.add_argument('--lay')
a = ap.parse_args()
S = os.environ.get('PROMO', '/tmp/promo')
clips_dir, lay = a.clips or f'{S}/clip', a.lay or f'{S}/lay'
card = a.card or f'{S}/seg/card-launch-6'
here = os.path.dirname(os.path.abspath(__file__))


def clip(i, long=False, need=0.0):
    c = sorted(glob.glob(f'{clips_dir}/{i}-*'), key=lambda p: (not p.endswith('3.9'), p) if long else (p.endswith('3.9'), p))
    c = [p for p in c if os.path.exists(p + '/shot.json') and len(glob.glob(p + '/*.jpg')) >= need * 30 - 2]  # long enough for its slot
    if not c:
        sys.exit(f'no clip for {i} in {clips_dir}')
    return c[0]


def text(name, *args):
    out = f'{lay}/{name}'
    subprocess.run(['node', f'{here}/text.mjs', '--out', out, *args], check=True, stdout=subprocess.DEVNULL)
    return out


def lower(i):
    R = json.load(open(f'public/data/{i}/resort.json'))
    n = re.sub(r' \([^)]*\)| Mountain Resort$| Resort$| Ski Area$', '', R['name']).strip()
    out = f'{lay}/low-{i}'
    if i in names:
        n = names[i]; out += '-' + re.sub(r'[^a-z0-9]+', '-', n.lower())
    try:   # reuse a name bar drawn earlier only at today's frame rate
        same = open(out + '/fps.txt').read().strip() == os.environ.get('PROMO_FPS', '60')
    except OSError:
        same = False
    if not same:
        text(os.path.basename(out), '--secs', '1.95', '--style', 'lower', '--text', n, '--sub', (R.get('region') or '').split(',')[0].strip(), '--hold')
    return out


pre, post = a.pre.split(','), a.post.split(',')
names = dict(x.split('=', 1) for x in a.names.split(';') if x)
slug = re.sub(r'[^a-z0-9]+', '-', a.title.lower()).strip('-') + ('-15' if a.teaser else '')
clips, layers = [], []
t = 0.0
DROP0 = DROP                                   # where the drop is in the music
if a.teaser:
    pre, DROP = pre[:1], 2 * BAR               # the music starts two bars before its drop
for k, i in enumerate(pre):
    secs = (DROP - (len(pre) - 1) * 2 * BAR) if k == len(pre) - 1 else 2 * BAR
    clips.append({'src': clip(i, True, secs), 'secs': secs}); t += secs
layers.append({'src': text(f'reel-{slug}-t', '--secs', f'{(2 * BAR - 0.35) if a.teaser else 2 * BAR * 1.6:.2f}', '--style', 'kicker', '--pos', 'top', '--kick', a.kick, '--text', a.title), 'at': 0.2})
for k, i in enumerate(pre[1:], 1):
    layers.append({'src': lower(i), 'at': k * 2 * BAR})
for k, i in enumerate(post):
    clips.append({'src': clip(i, need=BAR + 0.2), 'secs': BAR, 'from': 6}); t += BAR
    layers.append({'src': lower(i), 'at': DROP + k * BAR})
if a.drop_text:
    layers.append({'src': text(f'reel-{slug}-d', '--secs', f'{2 * BAR:.2f}', '--style', 'punch', '--pos', 'top', '--text', a.drop_text), 'at': DROP - 0.3})
LEN = 15.0 if a.teaser else 29.8
clips.append({'src': card, 'secs': LEN - t})
recipe = {'out': a.out, 'music': 'design/promo/music/store-30s.m4a', 'music_start': round(DROP0 - DROP, 3), 'fade': 0.8, 'clips': clips, 'layers': layers}
rp = f'{S}/recipe-{slug}.json'
json.dump(recipe, open(rp, 'w'), indent=1)
subprocess.run([sys.executable, f'{here}/montage.py', rp], check=True)
