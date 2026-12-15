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
FPS = int(os.environ.get('PROMO_FPS', 60))
SIZE = os.environ.get('PROMO_SIZE', '1080x1920').replace('x', ':')   # 886x1920 for an App Store preview   # the finished video: 60 fps, so titles and the phone move smoothly


def src_fps(d):
    """The frame rate a folder of frames was drawn at: fps.txt (text.mjs, phone.mjs, card.mjs), shot.json (fly.mjs), else 30."""
    try:
        return float(open(os.path.join(d, 'fps.txt')).read())
    except OSError:
        pass
    try:
        return float(json.load(open(os.path.join(d, 'shot.json'))).get('fps', 30))
    except (OSError, ValueError):
        return 30.0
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
    cf = src_fps(c['src'])
    need = int(round(float(c['secs']) * cf * speed))
    secs = round(need / (cf * speed) * FPS) / FPS  # real length after rounding to frames
    if start + need > len(fs):
        start = max(0, len(fs) - need)
    inputs += ['-framerate', str(cf * speed), '-start_number', str(start), '-i', os.path.join(c['src'], '%04d' + ext)]
    n = i
    base = f"[{n}:v]trim=end_frame={need},setpts=PTS-STARTPTS,fps={FPS},settb=1/{FPS},scale={SIZE},setsar=1{BLUR if c.get('blur') else ''}{DIM if c.get('dim') else ''}"
    if c.get('soft'):
        # soft focus at the top and bottom of the frame (a lens's depth of field, which the 3D map cannot draw): a
        # blurred copy shows through a mask that is clear across the middle band and full at the edges
        w, h = SIZE.split(':')
        chains.append(f"{base},format=yuv420p,split[s{i}a][s{i}b]")
        chains.append(f"[s{i}b]gblur=sigma={float(c['soft'])}[s{i}g]")
        chains.append(f"color=black:s={w}x{h}:r={FPS}:d={secs + 1:.3f},format=gray,geq=lum='255*clip((abs(Y-H*0.5)/(H*0.5)-0.38)*2.4,0,1)'[s{i}m]")
        chains.append(f"[s{i}g][s{i}m]alphamerge[s{i}k]")
        chains.append(f"[s{i}a][s{i}k]overlay=0:0:shortest=1,format=yuv420p[c{i}]")
    else:
        chains.append(f"{base},format=yuv420p[c{i}]")
    if cur is None:
        cur, total = f"c{i}", secs
        continue
    xf = float(c.get('xf', 0))
    if xf > 0:
        chains.append(f"[{cur}][c{i}]xfade=transition={c.get('t', 'fade')}:duration={xf}:offset={total - xf:.4f},fps={FPS},settb=1/{FPS}[j{i}]")
        total += secs - xf
    else:
        chains.append(f"[{cur}][c{i}]concat=n=2:v=1:a=0,settb=1/{FPS}[j{i}]")
        total += secs
    cur = f"j{i}"

if R.get('grade', True):
    chains.append(f"[{cur}]eq=contrast=1.05:saturation=1.08,vignette=angle=0.35[g]")
    cur = 'g'
nclips = len(R['clips'])
# every layer on the same clock as the picture (whole frames of 1/FPS s): a title at a time between two frames, or
# timestamps rounded differently on the two inputs, made a 30 fps title repeat every third frame (it looked jerky)
chains.append(f"[{cur}]fps={FPS},settb=1/{FPS}[base]")
cur = 'base'
for k, t in enumerate((R.get('texts', []) + R.get('layers', []))):
    lf = src_fps(t['src'])
    inputs += ['-framerate', str(lf), '-i', os.path.join(t['src'], '%04d.png')]
    n = nclips + k
    chains.append(f"[{n}:v]format=rgba,scale={SIZE},fps={FPS},settb=1/{FPS},setpts=PTS-STARTPTS+{round(float(t['at']) * FPS)}[t{k}]")
    chains.append(f"[{cur}][t{k}]overlay=0:0:eof_action=pass:format=auto[o{k}]")
    cur = f"o{k}"
# phones read video as BT.709: convert from the BT.601 used while mixing, and say so in the file (else colours dull)
chains.append(f"[{cur}]format=yuv420p,scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv[v]")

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
elif music.endswith('store-30s.m4a'):
    # the owner replaced the store track with their 80 s flyover track (2026-12-12): fitted to this video, ending kept
    import tempfile
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from fitmusic import fit
    fitted = os.path.join(tempfile.mkdtemp(), 'music.wav')
    fit(round(total, 3), fitted)
    inputs += ['-i', fitted]
    src, fade = f'[{an}:a]', 0.05
else:
    inputs += ['-ss', str(ms), '-i', music]
    src = f'[{an}:a]'
chains.append(f"{src}atrim=0:{total:.3f},asetpts=PTS-STARTPTS,afade=t=in:d={float(R.get("fade_in", 0.04))},afade=t=out:st={max(0, total - fade):.3f}:d={fade},"
              f"loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
out = R['out']
os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
cmd = ['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(chains), '-map', '[v]', '-map', '[a]',
       '-t', f'{total:.3f}', '-r', str(FPS), '-c:v', 'libx264', '-profile:v', 'high', '-crf', os.environ.get('PROMO_CRF', '18'), '-preset', 'slow',
       '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '192k', '-ac', '2', '-movflags', '+faststart', out]
subprocess.run(cmd, check=True)
print(f'{out}: {total:.2f} s')
