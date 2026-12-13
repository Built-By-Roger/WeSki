#!/usr/bin/env python3
"""Swap the old end card (website, "coming soon") of an existing promo video for the store-badge card.
Keeps the video's own music for its whole length.
  python3 tools/store/promo/recut.py <in.mp4> <out.mp4> <card frames dir> [--xf 0.3]"""
import os, re, subprocess, sys
FPS = int(os.environ.get('PROMO_FPS', 60))
src, out, card = sys.argv[1:4]
xf = float(sys.argv[sys.argv.index('--xf') + 1]) if '--xf' in sys.argv else 0.3
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]))
st = max(0, dur - 4.0)
log = subprocess.run(['ffmpeg', '-ss', str(st), '-i', src, '-vf', "select='gt(scene,0.2)',showinfo", '-an', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
ts = [float(x) for x in re.findall(r'pts_time:([0-9.]+)', log)]
cut = st + ts[0] if ts else dur - 3.2      # the first big change in the last 4 s: the map fading to the card
cut = round(cut - 0.1, 3)
card_len = dur - cut + xf
try:
    cf = open(f'{card}/fps.txt').read().strip()
except OSError:
    cf = '30'
f = (f"[0:v]trim=0:{cut + xf},setpts=PTS-STARTPTS,fps={FPS},settb=1/{FPS},format=yuv420p[a];"
     f"[1:v]trim=0:{card_len},setpts=PTS-STARTPTS,fps={FPS},settb=1/{FPS},format=yuv420p[b];"
     f"[a][b]xfade=transition=fade:duration={xf}:offset={cut}[v]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-framerate', cf, '-i', f'{card}/%04d.jpg', '-filter_complex', f,
                '-map', '[v]', '-map', '0:a?', '-t', str(dur), '-c:v', 'libx264', '-profile:v', 'high', '-crf', '18',
                '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True)
print(f'{out}: card from {cut:.2f}s of {dur:.2f}s')
