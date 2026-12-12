#!/usr/bin/env python3
"""Join promo segments (folders of 1080 x 1920 JPEG frames from fly.mjs and card.mjs) into one social video with the
owner's music.

    python3 tools/store/promo/compose.py <out.mp4> <music.wav|m4a> <seg dir> [<seg dir> ...] [--xf 0.4] [--cut 2]
        [--music-start 0] [--fade 0.6]

Segments join with a cross-fade of --xf seconds (0 for hard cuts); --cut N makes the join before segment N (1-based)
a hard cut, for a cut on the music's beat. The music starts at --music-start seconds into the file, is trimmed to the
video's length and fades out over its last --fade seconds. H.264 high profile, yuv420p, 30 fps, AAC 192 kb/s stereo
48 kHz: what Instagram, TikTok, YouTube Shorts and Facebook take.
"""
import json
import os
import subprocess
import sys

FPS = 30


def main(argv):
    opts = {'--xf': '0.4', '--music-start': '0', '--fade': '0.6'}
    cuts, rest = set(), []
    i = 0
    while i < len(argv):
        a = argv[i]
        if a in opts:
            opts[a] = argv[i + 1]; i += 2
        elif a == '--cut':
            cuts.add(int(argv[i + 1])); i += 2
        else:
            rest.append(a); i += 1
    out, music, segs = rest[0], rest[1], rest[2:]
    xf = float(opts['--xf'])
    counts = [len([f for f in os.listdir(s) if f.endswith('.jpg')]) for s in segs]
    cmd = ['ffmpeg', '-v', 'error', '-y']
    for s in segs:
        cmd += ['-framerate', str(FPS), '-i', os.path.join(s, '%04d.jpg')]
    cmd += ['-ss', opts['--music-start'], '-i', music]
    # the cross-fades, one after another; a hard cut is a plain join
    parts, label, length = [], '[0:v]', counts[0] / FPS
    for n in range(1, len(segs)):
        hard = (n + 1) in cuts or xf <= 0
        nxt = f'[{n}:v]'
        o = f'[v{n}]'
        if hard:
            parts.append(f'{label}{nxt}concat=n=2:v=1:a=0{o}')
            length += counts[n] / FPS
        else:
            parts.append(f'{label}{nxt}xfade=transition=fade:duration={xf}:offset={length - xf:.3f}{o}')
            length += counts[n] / FPS - xf
        label = o
    fade = float(opts['--fade'])
    a = len(segs)
    parts.append(f'[{a}:a]atrim=0:{length:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.05,afade=t=out:st={max(0, length - fade):.3f}:d={fade},'
                 f'aformat=sample_rates=48000:channel_layouts=stereo[a]')
    vout = label if len(segs) > 1 else '[0:v]'
    parts.append(f'{vout}format=yuv420p,setsar=1[v]')
    cmd += ['-filter_complex', ';'.join(parts), '-map', '[v]', '-map', '[a]', '-r', str(FPS),
            '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p',
            '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', f'{length:.3f}', out]
    subprocess.run(cmd, check=True)
    probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', out], capture_output=True, text=True)
    print(f'{out}: {float(json.loads(probe.stdout)["format"]["duration"]):.2f} s')


if __name__ == '__main__':
    main(sys.argv[1:])
