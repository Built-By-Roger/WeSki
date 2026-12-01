#!/usr/bin/env python3
"""The Android launcher picture, made from the logo (design/logo.png): ios-beta/android-icon.png.

Android cuts every app icon to a shape the phone chooses (circle, squircle, rounded square), so the logo's own
rounded-square edge cannot be used: its thin bright rim and dark corners would show inside the shape. This keeps the
logo's picture exactly as it is inside the rim and continues the background colours outward from there, so any shape
is filled with the same framing as the iPhone icon. The output is the whole 108-unit "adaptive icon" foreground; a
phone shows its middle 72 units, which is the logo without its rim (96% of its width).

usage: python3 tools/store/android_icon.py     (needs PIL and numpy; rerun whenever the logo changes)
"""
import numpy as np
from PIL import Image, ImageDraw

SHOWN = 0.96            # share of the logo's width a phone shows: everything inside the rim
OUT = 1024              # size of the saved picture (the 108 units)

logo = Image.open("design/logo.png").convert("RGB")
n = logo.size[0]
pad = int(n * (SHOWN * 108 / 72 - 1) / 2) + 8
size = n + 2 * pad
# the part of the logo that is kept: inside the rim, which is about 1.6% wide and follows a corner radius of about 27%
inset, radius = round(n * 0.02), round(n * 0.246)
mask = Image.new("L", (size, size), 0)
ImageDraw.Draw(mask).rounded_rectangle((pad + inset, pad + inset, pad + n - 1 - inset, pad + n - 1 - inset), radius=radius, fill=255)
have = (np.array(mask) > 127).astype(float)
img = np.zeros((size, size, 3))
img[pad:pad + n, pad:pad + n] = np.array(logo, float)
img *= have[..., None]
# grow outward one pixel at a time: each new pixel is the average of its neighbours that already have a colour
while have.min() == 0:
    total, count = np.zeros_like(img), np.zeros_like(have)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
        total += np.roll(img * have[..., None], (dy, dx), (0, 1))
        count += np.roll(have, (dy, dx), (0, 1))
    new = (have == 0) & (count > 0)
    img[new] = total[new] / count[new][:, None]
    have[new] = 1
half = n * SHOWN * 108 / 72 / 2
box = tuple(round(size / 2 + s * half) for s in (-1, -1, 1, 1))
Image.fromarray(img.clip(0, 255).astype("uint8")).crop(box).resize((OUT, OUT), Image.Resampling.LANCZOS).save("ios-beta/android-icon.png", optimize=True)
print("wrote ios-beta/android-icon.png")
