"""Puts the two films side by side: plain device frames, a caption, and a soft circle where each real touch was.
Both films are cut at the same moments and sped up by the same factor, so they stay in step.
Usage: python3 compose.py <results folder with phone.mov, watch.mov, film.json> <cut.json> <out.mp4>
cut.json: {"early": {"phone": [mark or ms, ms]}, "scenes": [{"from": mark or ms, "to": ..., "speed": 1, "text": "..."}]}
early: from that moment on, this film shows everything so many ms too soon (the recorder lost time there), so it is held back.
Give watch.mov through even.py first: its stored times have long gaps.
"""
import json
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

src, cutfile, out = sys.argv[1:4]
film, cut = json.load(open(f"{src}/film.json")), json.load(open(cutfile))
W, H, FPS = 1920, 1080, 30
FONT = "/usr/share/fonts/opentype/inter/Inter-%s.otf"
font = lambda w, s: ImageFont.truetype(FONT % w, s)
NOTE = "Simulator recording: simulated GPS, made-up friends"


def size(path):
    o = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", path], text=True)
    return [int(v) for v in o.strip().split(",")[:2]]


class Film:
    """Frames of one film by wall-clock time; only forwards. Holds the last frame while the screen did not change."""
    def __init__(self, who, height):
        self.who, path = who, f"{src}/{who}.mov"
        w, h = size(path)
        self.h, self.w = height, round(height * w / h / 2) * 2
        self.start, self.early = film[who], cut.get("early", {}).get(who)
        self.p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={FPS},scale={self.w}:{self.h}:flags=lanczos", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE, bufsize=1 << 24)
        self.n, self.last = -1, None

    def at(self, t):
        if self.early and t >= ms(self.early[0]):
            t -= self.early[1]
        want = max(0, int((t - self.start) / 1000 * FPS))
        while self.n < want:
            b = self.p.stdout.read(self.w * self.h * 3)
            if len(b) < self.w * self.h * 3:
                break
            self.last, self.n = b, self.n + 1
        return Image.frombytes("RGB", (self.w, self.h), self.last)


def rounded(w, h, r, scale=4):
    m = Image.new("L", (w * scale, h * scale), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w * scale - 1, h * scale - 1), r * scale, fill=255)
    return m.resize((w, h), Image.LANCZOS)


phone, watch = Film("phone", 856), Film("watch", 540)
PX, PY = 620 - phone.w // 2, 42
WX, WY = 1330 - watch.w // 2, 42 + (856 - 540) // 2
PHONE_R, WATCH_R = 52, 104


def background():
    y = np.linspace(0, 1, H)[:, None, None]
    a = np.array([13, 27, 42]) * (1 - y) + np.array([27, 49, 70]) * y
    img = Image.fromarray(np.broadcast_to(a, (H, W, 3)).astype("uint8"))
    shade = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(shade)
    d.rounded_rectangle((PX - 14, PY - 4, PX + phone.w + 14, PY + phone.h + 26), PHONE_R + 14, fill=150)
    d.rounded_rectangle((WX - 22, WY - 8, WX + watch.w + 22, WY + watch.h + 36), WATCH_R + 22, fill=150)
    img.paste((3, 8, 14), mask=shade.filter(ImageFilter.GaussianBlur(18)))
    big = Image.new("RGBA", (W * 2, H * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    box = lambda x0, y0, x1, y1, r, c: d.rounded_rectangle((x0 * 2, y0 * 2, x1 * 2, y1 * 2), r * 2, fill=c)
    cx = WX + watch.w / 2   # two plain straps, then the bodies
    box(cx - 150, 0, cx + 150, WY + 60, 30, (38, 52, 66))
    box(cx - 150, WY + watch.h - 60, cx + 150, PY + phone.h + 20, 30, (38, 52, 66))
    box(WX + watch.w + 18, WY + 130, WX + watch.w + 36, WY + 215, 8, (92, 104, 116))
    box(WX - 26, WY - 26, WX + watch.w + 26, WY + watch.h + 26, WATCH_R + 26, (92, 104, 116))
    box(WX - 22, WY - 22, WX + watch.w + 22, WY + watch.h + 22, WATCH_R + 22, (8, 10, 12))
    box(PX - 15, PY - 15, PX + phone.w + 15, PY + phone.h + 15, PHONE_R + 15, (92, 104, 116))
    box(PX - 12, PY - 12, PX + phone.w + 12, PY + phone.h + 12, PHONE_R + 12, (8, 10, 12))
    big = big.resize((W, H), Image.LANCZOS)
    img.paste(big, mask=big)
    d = ImageDraw.Draw(img)
    d.text((W / 2, 1056), NOTE, font=font("Medium", 21), fill=(150, 170, 188), anchor="mm")
    return img


BG, PM, WM = background(), rounded(phone.w, phone.h, PHONE_R), rounded(watch.w, watch.h, WATCH_R)
marks = film.get("marks", {})
ms = lambda v: marks[v["mark"]] + v.get("plus", 0) if isinstance(v, dict) else marks[v] if isinstance(v, str) else v
places = {"phone": (PX, PY, phone, film.get("sizes", {}).get("phone")), "watch": (WX, WY, watch, film.get("sizes", {}).get("watch"))}


def touches(img, t, speed):
    """Soft circles for the touches near film time t; they last as long on screen whatever the speed."""
    layer = None
    for tap in film["taps"]:
        t0, t1 = tap["t0"], tap["t1"]
        if tap.get("at"):                       # when the touch really landed, worked out from the film
            t0 = t1 = tap["at"]
        if t < t0 - 120 * speed or t > t1 + 420 * speed:
            continue
        x0, y0, f, dims = places[tap["who"]]
        k = f.w / dims[0]
        fade = min(1, (t - t0 + 120 * speed) / (120 * speed)) * min(1, max(0, (t1 + 420 * speed - t) / (300 * speed)))
        layer = layer or Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        if "delta" in tap:                      # the crown, on the watch's right side
            cx, cy = x0 + f.w + 27, y0 + 172
            d.ellipse((cx - 30, cy - 52, cx + 30, cy + 52), fill=(255, 255, 255, int(95 * fade)), outline=(255, 255, 255, int(210 * fade)), width=3)
            continue
        if "x" not in tap:
            continue
        x, y = tap["x"], tap["y"]
        if "x2" in tap:
            g = min(1, max(0, (t - t0) / max(1, t1 - t0)))
            x, y = x + (tap["x2"] - x) * g, y + (tap["y2"] - y) * g
        cx, cy, r = x0 + x * k, y0 + y * k, 27
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 255, 255, int(110 * fade)), outline=(255, 255, 255, int(220 * fade)), width=3)
    if layer:
        img.paste(layer, mask=layer)


def caption(img, text, speed, alpha):
    d = ImageDraw.Draw(img)
    mix = lambda c: tuple(int(a * alpha + b * (1 - alpha)) for a, b in zip(c, (26, 47, 68)))
    f = font("SemiBold", 36)
    while d.textlength(text, font=f) > W - 420:
        f = font("SemiBold", f.size - 1)
    d.text((W / 2, 988), text, font=f, fill=mix((255, 255, 255)), anchor="mm")
    if speed != 1:
        x = W - 130
        d.rounded_rectangle((x - 72, 964, x + 72, 1012), 24, fill=mix((47, 182, 166)))
        d.text((x, 988), f"{speed:g}× speed", font=font("Bold", 23), fill=(6, 30, 30), anchor="mm")


enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", str(cut.get("crf", 21)),
                        "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
total = 0
for i, s in enumerate(cut["scenes"]):
    a, b, speed = ms(s["from"]), ms(s["to"]), s.get("speed", 1)
    n = int((b - a) / 1000 / speed * FPS)
    fresh = i == 0 or cut["scenes"][i - 1]["text"] != s["text"]
    print(f"{total / FPS:6.1f} s  {n / FPS:5.1f} s  {speed}x  {s['text']}", flush=True)
    for k in range(n):
        t = a + k * 1000 * speed / FPS
        img = BG.copy()
        img.paste(phone.at(t), (PX, PY), PM)
        img.paste(watch.at(t), (WX, WY), WM)
        touches(img, t, speed)
        caption(img, s["text"], speed, min(1, k / 8) if fresh else 1)
        enc.stdin.write(img.tobytes())
    total += n
enc.stdin.close()
enc.wait()
print(f"{total / FPS:.1f} s in all")
