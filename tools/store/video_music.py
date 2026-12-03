"""The store video's music, made from scratch by this script (no recording or sample is used, so nothing needs
clearing), in the style of the owner's first track: calm and spacious, one held D chord of soft, slightly detuned
tones, a deep bass note that swells in every two bars and dies away, bell-like chimes, airy whooshes on the bar lines,
and a high shimmering chord that comes in at the climax and holds to the end. No drums. Written to the video's own
timeline:

    python3 tools/store/video_music.py design/store/.video/music.wav

A bar is BAR = 1.924 s (124.75 beats a minute) and bar lines fall at 0.073 + k * BAR, the grid the video's scenes are
cut to (tools/store/video.mjs). The bass swells on the even bars, which are the video's changes: bar 2 (the dive),
bar 4 (the group, 7.77 s), bar 6 (the cut to the crew, 11.617 s), bar 8 (directions), bar 14 (the logo, 27.01 s).

    0 s        the chord fades in; a whoosh as the globe turns (bar 1)
    ~5 s       a whoosh through the clouds; a chime as the map appears (bar 3)
    7.77 s     a soft chime on the group screen
    11.617 s   the climax on the cut to the crew: a whoosh lands on it, quick high chimes lead into the high chord
    15.47 s    a chime on directions; 22.2 s a whoosh into the ski day
    27.01 s    the logo: a last bass swell and a chime chord ring out; the last 1.5 s fade to silence

The level is evened out over the whole piece (smoothly, never heard moving); it rises by about 4 dB into the climax,
as the first track does, over the bar before the cut rather than in a step. The reverb's two channels share most of
their sound, so nothing cancels when a phone plays the music in mono. Everything is synthesised with numpy.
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
rng = np.random.default_rng(5)

PAD = [50, 57, 64, 66, 69]          # D3 A3 E4 F#4 A4: D with an added ninth, as in the first track
HIGH = [74, 78, 81]                 # D5 F#5 A5: the climax chord


def bar_t(k, beat=0.0):
    return T0 + k * BAR + beat * BEAT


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


class Bus:
    def __init__(self):
        self.x = np.zeros((N + SR * 6, 2))

    def add(self, t, sig, gain=1.0, pan=0.0):
        i = int(round(t * SR))
        if i >= N:
            return
        if sig.ndim == 1:
            sig = np.stack([sig * np.sqrt((1 - pan) / 2), sig * np.sqrt((1 + pan) / 2)], 1) * np.sqrt(2)
        j = min(i + len(sig), len(self.x))
        self.x[max(i, 0):j] += sig[max(0, -i):j - i] * gain


def reverb(x, seconds, wet, tone=5000):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    a, b = rng.standard_normal(n), rng.standard_normal(n)
    ir = np.stack([a, 0.75 * a + 0.66 * b], 1) * np.exp(-t / (seconds / 6.9))[:, None]
    ir = lowpass(ir, tone)
    ir[: int(0.02 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum(0))
    size = 1 << (len(x) + n - 1).bit_length()
    out = np.fft.irfft(np.fft.rfft(x, size, axis=0) * np.fft.rfft(ir, size, axis=0), size, axis=0)[: len(x)]
    return x * (1 - wet) + out * wet


def tone(m, n, cents=3.0, warmth=0.12):
    """A soft held note: two sines a few cents apart (a slow shimmer) and a touch of the octave, wide in stereo."""
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for side, c in ((0, -cents), (1, cents)):
        f = hz(m + c / 100)
        ph = rng.random() * 6.28
        out[:, side] += np.sin(2 * np.pi * f * t + ph) + warmth * np.sin(4 * np.pi * f * t + ph)
        out[:, 1 - side] += 0.45 * (np.sin(2 * np.pi * f * t + ph) + warmth * np.sin(4 * np.pi * f * t + ph))
    return out / 1.45


def bass_swell(seconds):
    """D2 with its octave: swells in over half a second, then dies away slowly (re-struck every two bars)."""
    n = int(seconds * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * hz(38) * t) + 0.45 * np.sin(2 * np.pi * hz(50) * t + 1.0) + 0.08 * np.sin(2 * np.pi * hz(57) * t)
    e = smooth_step(t / 0.5) * np.exp(-np.maximum(t - 0.5, 0) / (seconds * 0.55))
    e *= smooth_step((seconds - t) / 0.35)          # gone just before the next one
    return y * e


def chime(m, seconds=2.5):
    """A bell: a sine with a few inharmonic partials that die away faster than it does."""
    n = int(seconds * SR)
    t = np.arange(n) / SR
    f = hz(m)
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.9)
         + 0.35 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t / 0.5)
         + 0.12 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.25)
         + 0.05 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.1))
    return y * smooth_step(t / 0.004)


def whoosh(seconds):
    """Air rising and falling, loudest in the middle (the first track's bright swells on the bar lines)."""
    n = int(seconds * SR)
    t = np.linspace(0, 1, n)
    x = highpass(lowpass(rng.standard_normal((n, 2)), 9000), 450)
    x[:, 1] = 0.7 * x[:, 0] + 0.7 * x[:, 1]
    # the band opens on the way up and closes on the way down
    lo = lowpass(x, 1500)
    k = np.sin(np.pi * t) ** 2
    y = lo * (1 - k)[:, None] + x * k[:, None]
    return y * (np.sin(np.pi * t) ** 2.2)[:, None] / (np.max(np.abs(y)) + 1e-9)


def main(out_path):
    pad, low, bells, air, high = Bus(), Bus(), Bus(), Bus(), Bus()

    # the held chord, the whole way through (fades in over the first 1.5 s)
    n = N + SR
    chord = sum(tone(m, n) * g for m, g in zip(PAD, (1.0, 0.8, 0.6, 0.65, 0.5)))
    chord = lowpass(chord, 2400)
    chord *= smooth_step(np.arange(n) / SR / 1.5)[:, None]
    pad.add(0, chord)

    # the bass swells on the even bars (the video's changes); the last one on the logo rings longer
    for k in range(0, END, 2):
        low.add(bar_t(k), bass_swell(2 * BAR), 0.8 if k else 0.5)
    low.add(bar_t(END), bass_swell(LENGTH - bar_t(END) + 0.5), 0.9)

    # chimes on the changes (D and A, as the first track's)
    for t, notes, g in ((bar_t(3), (74, 81), 0.55), (bar_t(4), (81,), 0.3), (bar_t(8), (74, 81), 0.45),
                        (bar_t(11.5), (81, 86), 0.35), (bar_t(END), (74, 78, 81, 86), 0.5)):
        for i, m in enumerate(notes):
            bells.add(t + 0.06 * i, chime(m, 3.0), g, pan=0.4 * (-1) ** i)
    # quick high chimes leading into the climax (the last half beat before the cut)
    for i, m in enumerate((86, 90, 93)):
        bells.add(bar_t(CUT) - 0.36 + 0.12 * i, chime(m, 1.2), 0.18, pan=-0.3 + 0.3 * i)

    # whooshes, each loudest on its moment: the globe turning, the clouds, the cut, the ski day, the logo
    for peak, length, g in ((bar_t(1), 1.4, 0.10), (5.0, 2.2, 0.11), (bar_t(CUT), 1.6, 0.16), (bar_t(11.5), 1.3, 0.09),
                            (bar_t(END), 1.6, 0.12)):
        air.add(peak - length / 2, whoosh(length), g)
    # and a faint constant air underneath, as in the first track
    hiss = highpass(lowpass(rng.standard_normal((N, 2)), 7000), 1500)
    air.add(0, hiss / np.std(hiss) * 0.0035)

    # the climax: the high chord comes in on the cut and holds to the end
    n = int((LENGTH - bar_t(CUT) + 1) * SR)
    hc = sum(tone(m, n, cents=4, warmth=0.05) * g for m, g in zip(HIGH, (0.7, 0.6, 0.55)))
    hc *= smooth_step(np.arange(n) / SR / 0.45)[:, None]
    high.add(bar_t(CUT), hc)

    mix = (reverb(pad.x * 0.30, 3.0, 0.3) + reverb(low.x * 0.42, 2.0, 0.15) + reverb(bells.x * 0.20, 3.5, 0.45)
           + reverb(air.x, 2.5, 0.3) + reverb(high.x * 0.13, 3.0, 0.35))[:N]

    # even level: measure it over a second at a time and bring it to the target, which is 4 dB lower before the
    # climax and rises over the bar before the cut (never a step), then hold the gain through the logo's ring-out
    tt = np.arange(N) / SR
    win = SR
    level = np.sqrt(np.maximum(np.convolve((mix ** 2).mean(1), np.ones(win) / win, mode='same'), 1e-12))
    target_db = np.interp(tt, [0, bar_t(CUT - 1), bar_t(CUT), LENGTH], [-4, -4, 0, 0])
    ref = np.median(level[int(bar_t(CUT) * SR):int(bar_t(END) * SR)])
    gain = np.clip(ref * 10 ** (target_db / 20) / level, 0.4, 3.0)
    hold = int(bar_t(END) * SR)
    gain[hold:] = gain[hold]
    gain[: int(1.2 * SR)] = gain[int(1.2 * SR)]                    # the fade-in stays a fade-in
    gain = np.convolve(np.pad(gain, SR, mode='edge'), np.ones(2 * SR) / (2 * SR), mode='same')[SR:-SR]
    mix *= gain[:, None]
    mix *= (np.clip((LENGTH - tt) / 1.5, 0, 1) ** 1.2)[:, None]    # silent on the last frame
    mix = highpass(mix, 30, 2)
    mix = np.tanh(mix / (np.max(np.abs(mix)) * 0.9)) * 0.89
    with wave.open(out_path, 'wb') as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f'{out_path}: {N / SR:.2f} s, climax at {bar_t(CUT):.3f} s, logo at {bar_t(END):.2f} s')


if __name__ == '__main__':
    main(sys.argv[-1])
