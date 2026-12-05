"""Replace the end card's "Coming soon to the App Store and Google Play" line in the owner's social videos (1080 x 1920,
30 fps, the card with the logo, "Try it free" and the web address) with the official App Store and Google Play badges,
arriving with the same fade and slide-up the line had. Everything else in the video, and the sound, is kept.

    node tools/store/render_badge.mjs design/store/badges/app-store-black.svg <scratch>/apple.png 110
    python3 tools/store/add_store_badges.py <scratch>/apple.png design/store/badges/google-play.png <out dir> <video.mp4> [...]

The badges are the stores' own files, unaltered: Apple's from toolbox.marketingtools.apple.com (black, en-us), Google's
from play.google.com/intl/en_us/badges (its transparent clear space is trimmed so both badges stand the same height).
It stops with an error if the line is not found or does not stay on screen; check one finished card by eye.
"""
import os
import subprocess
import sys

import numpy as np
from PIL import Image

W, H, FPS = 1080, 1920, 30
LINE = (1263, 1298)          # the line's rows once settled
STRIP = (1205, 1360)         # rows covered from the moment the line starts to appear (line, its slide, the badges)
BADGE_H, GAP = 110, 40
CENTRE_Y = (LINE[0] + LINE[1]) / 2


def badges(apple_png, google_png):
    """Both badges on one transparent strip, same visible height, side by side, centred."""
    apple = Image.open(apple_png).convert('RGBA')
    g = Image.open(google_png).convert('RGBA')
    a = np.array(g)[:, :, 3]
    ys, xs = np.where(a > 0)
    vis = g.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))      # the badge itself, without its clear space
    vis = vis.resize((round(vis.width * BADGE_H / vis.height), BADGE_H), Image.LANCZOS)
    apple = apple.resize((round(apple.width * BADGE_H / apple.height), BADGE_H), Image.LANCZOS) \
        if apple.height != BADGE_H else apple
    total = apple.width + GAP + vis.width
    strip = Image.new('RGBA', (W, BADGE_H), (0, 0, 0, 0))
    x0 = (W - total) // 2
    strip.alpha_composite(apple, (x0, 0))
    strip.alpha_composite(vis, (x0 + apple.width + GAP, 0))
    arr = np.array(strip).astype(np.float32) / 255
    return arr[:, :, :3], arr[:, :, 3:], (x0, x0 + total)


def frames(path):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', path, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         stdout=subprocess.PIPE)
    size = W * H * 3
    while True:
        b = p.stdout.read(size)
        if len(b) < size:
            break
        yield np.frombuffer(b, np.uint8).reshape(H, W, 3)
    p.wait()


def track(path):
    """Per frame: how far the line has faded in (0-1) and how many rows below its settled place it is."""
    pad = 45
    lum = []
    for f in frames(path):
        lum.append(f[LINE[0] - pad:LINE[1] + pad, 40:1040].mean(2).astype(np.uint8))
    lum = np.array(lum).astype(np.float32)
    final = lum[-2]
    mask = final > 100
    bg = final[~mask].mean()
    tmpl = (final - bg) * mask
    alpha, off = [], []
    for g in lum:
        d = g - bg
        # best vertical shift of the settled line onto this frame (0-40 rows down), and its strength there
        best, shift = -1e9, 0
        for k in range(0, 41):
            sc = (d[k:] * tmpl[:len(tmpl) - k]).sum()
            if sc > best:
                best, shift = sc, k
        alpha.append(float(np.clip(best / (tmpl * tmpl).sum(), 0, 1)))
        off.append(shift)
    alpha = np.array(alpha)
    quiet = np.where(alpha <= 0.02)[0]
    start = quiet[quiet < len(alpha) - 15].max() + 1
    assert alpha[start + 15:].min() > 0.9, f'line did not stay on screen in {path}'
    return start, alpha, off


def main():
    apple_png, google_png, out_dir = sys.argv[1:4]
    rgb, a, (bx0, bx1) = badges(apple_png, google_png)
    os.makedirs(out_dir, exist_ok=True)
    for path in sys.argv[4:]:
        start, alpha, off = track(path)
        # a clean patch of the end card's background for the strip, from just before the line starts to appear
        clean = None
        name = os.path.basename(path).split('-', 1)[1] if '-' in os.path.basename(path)[:9] else os.path.basename(path)
        out = os.path.join(out_dir, name)
        enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                                '-r', str(FPS), '-i', '-', '-i', path, '-map', '0:v', '-map', '1:a?', '-c:a', 'copy',
                                '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p',
                                '-movflags', '+faststart', out], stdin=subprocess.PIPE)
        for i, f in enumerate(frames(path)):
            if i == start - 2:
                clean = f[STRIP[0]:STRIP[1]].astype(np.float32).copy()
            if i >= start and clean is not None:
                f = f.astype(np.float32).copy()
                f[STRIP[0]:STRIP[1]] = clean
                y0 = int(round(CENTRE_Y - BADGE_H / 2 + off[i]))
                region = f[y0:y0 + BADGE_H]
                k = a * alpha[i]
                f[y0:y0 + BADGE_H] = region * (1 - k) + rgb * 255 * k
                f = np.clip(f + 0.5, 0, 255).astype(np.uint8)
            enc.stdin.write(np.ascontiguousarray(f).tobytes())
        enc.stdin.close()
        enc.wait()
        print(f'{out}: line replaced from frame {start} ({start / FPS:.2f} s), badges x {bx0}-{bx1}')


if __name__ == '__main__':
    main()
