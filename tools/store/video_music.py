"""The store video's music, made from scratch by this script (no recording or sample is used, so nothing needs
clearing), modelled closely on the owner's reference track (design/store/music.m4a): a quiet, airy D chord of pure
tones, each note a pair a few cents apart so it breathes slowly in time with the bars, a strong low D underneath, and
only a few sharp accents standing out of it: a bright swish, a short bell, and at the climax the whole chord swelling up
over about a second while quick rising pings lead into a high chord that holds to the end. No drums. Written to the
video's own timeline:

    python3 tools/store/video_music.py design/store/.video/music.wav

A bar is BAR = 1.924 s (124.75 beats a minute) and bar lines fall at 0.073 + k * BAR, the grid the video's scenes are
cut to (tools/store/video.mjs) and the reference track's own grid.

    0 s        the chord fades in; a swish on bar 1 (2.0 s) as the globe turns
    5.8 s      a bell as the map appears (bar 3)
    11.617 s   the cut to the crew (bar 6): the chord swells up through it with the high chord, then rising pings
    15.47 s    a swish on directions (bar 8)
    22.2 s     rising pings into the ski day
    27.01 s    a bell on the logo (bar 14); the last 1.2 s fade to silence

The levels are set by the design, as in the reference (quiet before the climax, about 13 dB fuller after it), and the
swell into the climax is one smooth rise, never a step. The two tones of each pair sit mostly left and mostly right, so
the chord is wide but nothing cancels when a phone plays it in mono. Everything is synthesised with numpy.
"""
import sys
import wave

import numpy as np

SR = 48000
BAR = 1.924
BEAT = BAR / 4
T0 = 0.073
LENGTH = 29.8
N = int(LENGTH * SR)
CUT, END = 6, 14           # bars of the cut to the crew and of the logo
rng = np.random.default_rng(7)
TT = np.arange(N) / SR
SWISH, BELL, AIR = 0.7, 0.75, 0.09     # levels of the accents and the air against the drone (matched to the reference)

# D2 D3 A3 E4 F#4 A4 with their levels (the reference's D with an added ninth, the low D loudest)
DRONE = [(38, 1.0), (50, 0.5), (57, 0.45), (64, 0.3), (66, 0.35), (69, 0.22)]
HIGH = [(74, 0.4), (78, 0.33), (81, 0.3)]    # D5 F#5 A5: the climax chord


def bar_t(k):
    return T0 + k * BAR


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def _shape(x, g):
    X = np.fft.rfft(x, axis=0)
    return np.fft.irfft(X * (g[:, None] if x.ndim > 1 else g), n=x.shape[0], axis=0)


def lowpass(x, fc, order=2):
    f = np.fft.rfftfreq(x.shape[0], 1 / SR)
    return _shape(x, 1 / np.sqrt(1 + (f / fc) ** (2 * order)))


def highpass(x, fc, order=2):
    f = np.fft.rfftfreq(x.shape[0], 1 / SR)
    return _shape(x, 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order)))


def smooth_step(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def pair(m, period=None, dip=0.0, cents=3.0):
    """One note as two pure tones slightly apart, one mostly left and one mostly right. Their sum rises and falls
    slowly (the reference's breathing): with `period` it dips once every `period` seconds, at `dip` and every period
    after; without, the tones are `cents` apart and dip where they happen to."""
    f = hz(m)
    if period:
        d = 1 / (2 * period)
        phi = np.pi / 2 - 2 * np.pi * d * dip       # a + b = 2 sin(2 pi f t) cos(2 pi d t + phi): zero at t = dip
    else:
        d = f * (2 ** (cents / 1200) - 1) / 2
        phi = rng.random() * 6.28
    base = rng.random() * 6.28
    a = np.sin(2 * np.pi * (f - d) * TT + base - phi)
    b = np.sin(2 * np.pi * (f + d) * TT + base + phi)
    return np.stack([a + 0.45 * b, b + 0.45 * a], 1) / 2.9


def reverb(x, seconds, wet, tone=6000):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    a, b = rng.standard_normal(n), rng.standard_normal(n)
    ir = np.stack([a, 0.75 * a + 0.66 * b], 1) * np.exp(-t / (seconds / 6.9))[:, None]
    ir = lowpass(ir, tone)
    ir[: int(0.015 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum(0))
    size = 1 << (len(x) + n - 1).bit_length()
    out = np.fft.irfft(np.fft.rfft(x, size, axis=0) * np.fft.rfft(ir, size, axis=0), size, axis=0)[: len(x)]
    return x * (1 - wet) + out * wet


def bell(m, seconds=2.0, decay=0.45):
    """A short bell: the note, its octave and a faint high partial, struck and dying away in about a second."""
    n = int(seconds * SR)
    t = np.arange(n) / SR
    f = hz(m)
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t / decay)
         + 0.25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / (decay * 0.6))
         + 0.06 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / (decay * 0.3)))
    return y * smooth_step(t / 0.003)


def swish(peak_at):
    """A bright, centred swish of air: up in a quarter second, a short hold, down in under half a second, brighter at
    its peak than at its edges. Returns (start time, signal)."""
    up, hold, down = 0.27, 0.12, 0.45
    n = int((up + hold + down) * SR)
    t = np.arange(n) / SR
    env = np.where(t < up, smooth_step(t / up) ** 1.5,
                   np.where(t < up + hold, 1.0, smooth_step(1 - (t - up - hold) / down) ** 1.3))
    noise = rng.standard_normal(n)
    bright = highpass(lowpass(noise, 9000), 2500)
    dark = highpass(lowpass(noise, 3500), 900)
    y = (dark / np.std(dark) * (1 - env) + bright / np.std(bright) * env) * env
    side = highpass(lowpass(rng.standard_normal(n), 8000), 2500)
    side = side / np.std(side) * env * 0.15
    return peak_at - up - hold / 2, np.stack([y + side, y - side], 1)


def main(out_path):
    mix = np.zeros((N + 6 * SR, 2))

    def add(t, sig, g=1.0):
        if sig.ndim == 1:
            sig = np.stack([sig, sig], 1)
        i = int(round(t * SR))
        j = min(i + len(sig), len(mix))
        mix[i:j] += sig[: j - i] * g

    # the drone. As in the reference, D2 breathes over two bars with its dip just before the climax (bars 2, 4, 6 ...),
    # D3 over one bar (dips half a bar off), the rest at their own pace, 3 cents apart.
    drone = np.zeros((N, 2))
    for m, g in DRONE:
        if m == 38:
            p = pair(m, 2 * BAR, bar_t(2) - 0.1)
        elif m == 50:
            p = pair(m, BAR, bar_t(0.5) - 0.15)
        else:
            p = pair(m)
        drone += p * g
    # its shape: in over half a second, fuller for the first bar, then quiet until the second before the cut, where it
    # swells up about 13 dB in one smooth rise and stays there
    db = np.interp(TT, [0, 0.6, 1.6, 3.2, bar_t(CUT) - 0.5, bar_t(CUT) + 0.4, LENGTH], [-40, 0, -2, -7, -7, 6, 6])
    drone *= (10 ** (db / 20) * smooth_step(TT / 0.6))[:, None]
    add(0, reverb(drone, 2.5, 0.2))

    # the high chord: swells in through the second before the cut, holds to the end
    hc = sum(pair(m) * g for m, g in HIGH)
    hc *= (smooth_step((TT - (bar_t(CUT) - 0.4)) / 1.0) * 10 ** (6 / 20))[:, None]
    add(0, reverb(hc, 3.0, 0.3))

    # accents, with a little room of their own
    acc = np.zeros_like(mix)

    def accent(t, sig, g):
        if sig.ndim == 1:
            sig = np.stack([sig, sig], 1)
        i = int(round(t * SR))
        j = min(i + len(sig), len(acc))
        acc[i:j] += sig[: j - i] * g

    for peak, g in ((bar_t(1) + 0.15, SWISH), (bar_t(8) + 0.15, SWISH * 0.7)):
        start, sig = swish(peak)
        accent(start, sig, g)
    for t, g in ((bar_t(3) - 0.05, BELL), (bar_t(END), BELL * 0.9)):
        for m in (74, 81):                          # D5 and A5 struck together
            accent(t, bell(m), g)
    # rising pings: A4 D5 F#5 just after the cut (as the reference's just after its climax), D5 F#5 A5 into the ski day
    for t0, notes, g in ((bar_t(CUT) + 0.4, (69, 74, 78), BELL * 0.9), (bar_t(11.5) - 0.25, (74, 78, 81), BELL * 0.5)):
        for i, m in enumerate(notes):
            accent(t0 + i * 0.14, bell(m, 1.5, 0.35), g)
    mix += reverb(acc, 2.0, 0.25)

    # soft wind underneath the whole way, wide, at one level (the reference's air: about a third of the sound in the
    # quiet part, much less once the chord swells)
    air = rng.standard_normal((N, 2))
    f = np.fft.rfftfreq(N, 1 / SR)
    air = _shape(air, 1 / np.sqrt(np.maximum(f, 20) / 250))           # pink: equal power in every octave
    air = lowpass(highpass(air, 250, 2), 1500, 1)
    air = lowpass(air, 7000, 2)
    add(0, air / np.std(air) * AIR)

    mix = mix[:N]
    mix *= (np.clip((LENGTH - TT) / 1.2, 0, 1) ** 1.5)[:, None]     # silent on the last frame
    mix = highpass(mix, 28, 2)
    mix = mix / np.max(np.abs(mix)) * 0.89
    with wave.open(out_path, 'wb') as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f'{out_path}: {N / SR:.2f} s, climax at {bar_t(CUT):.3f} s, logo at {bar_t(END):.2f} s')


if __name__ == '__main__':
    main(sys.argv[-1])
