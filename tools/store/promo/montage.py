#!/usr/bin/env python3
"""Joins promo clips, titles and the owner's music into one finished video from a recipe (JSON):

  python3 tools/store/promo/montage.py recipe.json

  {"out": "video.mp4", "music": "design/store/music.m4a", "music_start": 0, "fade": 1.2,
   "clips": [{"src": "<frames dir>", "from": 0, "secs": 1.924, "xf": 0, "speed": 1}, ...],
   "texts": [{"src": "<text frames dir>", "at": 2.1}, ...]}

Clips play one after another: a hard cut unless "xf" (seconds of cross-fade into that clip) is given; "from" is the
first frame used, "speed" plays the frames faster or slower. Titles (text.mjs, see-through PNGs) are laid on top
at "at" seconds. The music starts at "music_start", is cut to the video's length and fades out over "fade"
seconds; its loudness is set for social apps (-14 LUFS). A light grade adds a little contrast and colour."""
import json, os, subprocess, sys

R = json.load(open(sys.argv[1]))
FPS = 30
BLUR = ',gblur=sigma=14,eq=brightness=-0.10:saturation=1.1'   # a soft, darker backdrop behind a phone
DIM = ',eq=brightness=-0.09:saturation=0.92'   # a calmer, darker picture under longer text
inputs, chains = [], []


def frames_in(d):
    return sorted(f for f in os.listdir(d) if f[:4].isdigit())


total = 0.0
cur = None
for i, c in enumerate(R['clips']):
    fs = frames_in(c['src'])
    ext = os.path.splitext(fs[0])[1]
    start = int(c.get('from', 0))
    speed = float(c.get('speed', 1))
    need = int(round(float(c['secs']) * FPS * speed))
    secs = need / (FPS * speed)  # real length after rounding to frames
    if start + need > len(fs):
        start = max(0, len(fs) - need)
    inputs += ['-framerate', str(FPS * speed), '-start_number', str(start), '-i', os.path.join(c['src'], '%04d' + ext)]
    n = i
    chains.append(f"[{n}:v]trim=end_frame={need},setpts=PTS-STARTPTS,fps={FPS},scale=1080:1920,setsar=1{BLUR if c.get('blur') else ''}{DIM if c.get('dim') else ''},format=yuv420p[c{i}]")
    if cur is None:
        cur, total = f"c{i}", secs
        continue
    xf = float(c.get('xf', 0))
    if xf > 0:
        chains.append(f"[{cur}]settb=AVTB[p{i}];[c{i}]settb=AVTB[q{i}];[p{i}][q{i}]xfade=transition={c.get('t', 'fade')}:duration={xf}:offset={total - xf:.3f}[j{i}]")
        total += secs - xf
    else:
        chains.append(f"[{cur}][c{i}]concat=n=2:v=1:a=0[j{i}]")
        total += secs
    cur = f"j{i}"

if R.get('grade', True):
    chains.append(f"[{cur}]eq=contrast=1.05:saturation=1.08,vignette=angle=0.35[g]")
    cur = 'g'
nclips = len(R['clips'])
for k, t in enumerate((R.get('texts', []) + R.get('layers', []))):
    inputs += ['-framerate', str(FPS), '-i', os.path.join(t['src'], '%04d.png')]
    n = nclips + k
    chains.append(f"[{n}:v]format=rgba,setpts=PTS-STARTPTS+{float(t['at']):.3f}/TB[t{k}]")
    chains.append(f"[{cur}][t{k}]overlay=0:0:eof_action=pass:format=auto[o{k}]")
    cur = f"o{k}"
chains.append(f"[{cur}]format=yuv420p[v]")

music = R['music']
ms, fade = float(R.get('music_start', 0)), float(R.get('fade', 1.2))
an = len(R['clips']) + len((R.get('texts', []) + R.get('layers', [])))
if isinstance(music, list):
    # several of the owner's tracks in a row: [{"src", "from", "secs"}], each joined to the next by an equal-power
    # cross-fade of "music_xf" seconds (so piece k starts at the sum of the earlier pieces' secs minus k cross-fades)
    mxf = float(R.get('music_xf', 0.6))
    for k, m in enumerate(music):
        inputs += ['-ss', str(m.get('from', 0)), '-t', f"{float(m['secs']):.3f}", '-i', m['src']]
        chains.append(f"[{an + k}:a]asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-2:LRA=11[m{k}]")
    acur = 'm0'
    for k in range(1, len(music)):
        chains.append(f"[{acur}][m{k}]acrossfade=d={mxf}:c1=qsin:c2=qsin[mx{k}]")
        acur = f'mx{k}'
    src = f'[{acur}]'
else:
    inputs += ['-ss', str(ms), '-i', music]
    src = f'[{an}:a]'
chains.append(f"{src}atrim=0:{total:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st={max(0, total - fade):.3f}:d={fade},"
              f"loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
out = R['out']
os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
cmd = ['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(chains), '-map', '[v]', '-map', '[a]',
       '-t', f'{total:.3f}', '-r', str(FPS), '-c:v', 'libx264', '-profile:v', 'high', '-crf', '18', '-preset', 'slow',
       '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ac', '2', '-movflags', '+faststart', out]
subprocess.run(cmd, check=True)
print(f'{out}: {total:.2f} s')
