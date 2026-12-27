#!/usr/bin/env python3
"""The sound of the film «Тот же ход». Everything is computed here from nothing: numpy only, no samples.

  python3 -I make.py     reads ../film/score.js (through node), writes stems/*.wav, then calls master.js,
                         which uses the mixing tools of the animation-studio engine (loudness, true-peak limiter):
                         music.wav (all), music-only.wav (no sounds of the picture), sfx-only.wav
No time of an event is written in this file: all of them come from score.js.
"""
import json, os, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SCORE = json.loads(subprocess.check_output(
    ['node', '-e', f"const s=require('{HERE}/../film/score.js');console.log(JSON.stringify({{d:s.DURATION,m:s.music,ev:s.ev}}))"]))
M, DUR = SCORE['m'], SCORE['d']
SR = 48000
N = int(round(DUR * SR))
TAU = 2 * np.pi
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def hz(n):
    return 440.0 * 2 ** ((NAMES[n[0]] + (int(n[-1]) + 1) * 12 - 69) / 12)


def rng(*key):
    return np.random.default_rng([abs(hash_(str(k))) for k in key])


def hash_(s):  # stable between runs (python's own hash is not)
    h = 2166136261
    for c in s.encode():
        h = (h ^ c) * 16777619 & 0xFFFFFFFF
    return h


def tm(d):
    return np.arange(int(round(d * SR))) / SR


class Bus:
    def __init__(self):
        self.x = np.zeros((2, N))

    def add(self, buf, t, g=1.0, pan=0.0):
        buf = fade(buf, 0.0001, min(0.004, len(buf) / SR / 4))  # nothing ends with a step
        i = int(round(t * SR))
        a = (pan + 1) * np.pi / 4
        n = min(len(buf), N - i)
        if n <= 0:
            return
        self.x[0, i:i + n] += buf[:n] * g * np.cos(a) * np.sqrt(2)
        self.x[1, i:i + n] += buf[:n] * g * np.sin(a) * np.sqrt(2)


# ---- filters, all in the frequency domain (exact, no loop per sample) ------------------------------------------
def spec(x, H, tail=0.0):
    n = x.shape[-1]
    nf = 1 << int(np.ceil(np.log2(n + int(tail * SR) + 4096)))
    f = np.fft.rfftfreq(nf, 1 / SR)
    return np.fft.irfft(np.fft.rfft(x, nf) * H(f), nf)[..., :n + int(tail * SR)]


def lp(fc, order=2):
    return lambda f: 1 / (1 + 1j * f / fc) ** order


def hp(fc, order=2):
    return lambda f: (1j * f / fc / (1 + 1j * f / fc)) ** order


def bp(fc, q):
    return lambda f: (1j * f / fc / q) / (1 + 1j * f / fc / q - (f / fc) ** 2)


def mul(*hs):
    def H(f):
        r = 1
        for h in hs:
            r = r * h(f)
        return r
    return H


def fade(x, a=0.0005, r=0.004):
    x = x.copy()
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    x[:na] *= 0.5 - 0.5 * np.cos(np.pi * np.arange(na) / na)
    x[-nr:] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(nr) / nr)
    return x


def peak(x):
    return x / (np.max(np.abs(x)) + 1e-12)


def sweepnoise(dur, fc, env, bw=0.8, key='n'):
    """noise in a band whose middle fc(p) and loudness env(p) move with p = 0..1 (short-time spectrum, overlap-add)"""
    n, W, Hp = int(dur * SR), 1024, 256
    x = rng('sweep', key).standard_normal(n + 2 * W)
    y = np.zeros(n + 2 * W)
    win = np.sqrt(np.hanning(W + 1)[:-1])
    f = np.fft.rfftfreq(W, 1 / SR)
    lf = np.log2(np.maximum(f, 20))
    for s in range(0, n + W, Hp):
        p = np.clip((s - W / 2) / n, 0, 1)
        g = np.exp(-0.5 * ((lf - np.log2(fc(p))) / bw) ** 2)
        y[s:s + W] += np.fft.irfft(np.fft.rfft(x[s:s + W] * win) * g) * win
    y = y[W:W + n]
    y /= np.sqrt(np.mean(y ** 2)) * 3.5
    return fade(y * env(np.arange(n) / n), 0.002, 0.008)


# ---- the dombra: Karplus-Strong ------------------------------------------------------------------------------
def lagrange(d, order=5):
    k = np.arange(order + 1)
    return np.array([np.prod([(d - j) / (i - j) for j in k if j != i]) for i in k])


_cache = {}


def string(f0, dur, v, seed=0, ring=False, slide=None):
    """one plucked string. The loop: whole delay + 6-tap fractional delay (keeps it in tune) + 3-tap loss.
    slide = (f1, t0, t1): the finger moves along the string."""
    key = (round(f0, 3), round(dur, 4), round(v, 2), seed % 5, ring, slide)
    if key in _cache:
        return _cache[key]
    n = int((dur + (0.35 if not ring else 0.6)) * SR)
    t60 = (2.4 if ring else 1.5 if dur > 0.28 else 0.62) * (294 / f0) ** 0.35
    s = 0.20 - 0.10 * v if not ring else 0.09           # softer strokes are darker
    P = SR / f0
    r = rng('string', seed % 5, round(f0))
    m = int(P)
    # the pluck: a narrow bump near the bridge + the roughness of a finger, combed by the place of the stroke
    q = np.arange(3 * m)
    bump = np.exp(-0.5 * ((q - m * 0.5) / (SR / (2600 + 2600 * v)) / 0.35) ** 2)
    rough = r.standard_normal(3 * m) * (q < m)
    rough = spec(rough, lp(2200 + 3000 * v, 2))
    ex = bump / np.sqrt(np.sum(bump ** 2)) + 0.55 * rough / np.sqrt(np.sum(rough ** 2))
    d = int(round(0.17 * P))
    ex = ex - 0.85 * np.concatenate([np.zeros(d), ex[:-d]])
    y = np.zeros(n + 16)
    off = int(m * 0.42)                                   # so that the sound begins at its time, not half a period later
    ex = ex[off:]
    ln = min(len(ex), n)
    y_in = np.zeros(n + 16)
    y_in[:ln] = ex[:ln]
    y_in -= y_in[:ln].mean() * (np.arange(n + 16) < ln)   # no thump of direct current
    i = 0
    while i < n:
        f = f0
        if slide:
            f1, a, b = slide
            u = np.clip((i / SR - a) / (b - a), 0, 1)
            f = f0 * (f1 / f0) ** (u * u * (3 - 2 * u))
        P = SR / f
        M_ = int(P - 3)
        h = np.convolve([s / 2, 1 - s, s / 2], lagrange(P - 1 - M_)) * 10 ** (-3 * P / (SR * t60))
        B = min(M_, n - i)
        out = y_in[i:i + B].copy()
        for k, hk in enumerate(h):
            j = i - M_ - k
            if j >= 0:
                out += hk * y[j:j + B]
            elif j + B > 0:
                out[-j:] += hk * y[0:j + B]
        y[i:i + B] = out
        i += B
    y = y[:n]
    tt = np.arange(n) / SR
    y *= np.where(tt < dur, 1, np.exp(-(tt - dur) / (0.16 if ring else 0.05 if dur > 0.28 else 0.014)))  # the hand comes back
    y = spec(y, hp(60, 1))
    y = fade(y / (np.sqrt(np.mean(y[:int(0.08 * SR)] ** 2)) + 1e-9) * 0.16, 0.0003, 0.03)
    _cache[key] = y
    return y


def body(x):
    """the wooden pear: broad low modes at 180 and 420 Hz, two higher ones that give the bark"""
    H = lambda f: (0.62 + 0.9 * bp(180, 4)(f) + 1.25 * bp(420, 3.2)(f) + 0.4 * bp(980, 2.0)(f) + 0.42 * bp(2600, 1.2)(f)) \
        * hp(95, 1)(f) * lp(9000, 1)(f)
    return spec(x, H)


def play_dombra(left, right):
    for i, e in enumerate(M['dombra']):
        notes = e['notes']
        up = e.get('up')
        order = notes[::-1] if up else notes
        gap = (0.0055 if up else 0.0075) if len(notes) <= 2 else 0.011
        takes = [(0, 0.0, -0.30, 1.0, 1.0)]
        if e.get('both'):                                 # a second player, a few milliseconds and cents away
            takes = [(0, 0.0, -0.42, 0.86, 1.0), (7, 0.009, 0.46, 0.74, 2 ** (3 / 1200))]
        elif i % 2:
            takes = [(0, 0.0, -0.12, 1.0, 1.0)]
        for sd, late, pan, g, det in takes:
            for k, nm in enumerate(order):
                low = nm in ('D3', 'F3', 'G3', 'A3', 'C3') and len(notes) > 1
                sl = None
                if e.get('slideTo'):
                    sl = (hz(e['slideTo']), *e['slideIn'])
                y = string(hz(nm) * det, e['dur'], e['v'], i + sd + k, bool(e.get('ring')), sl)
                (right if sd else left).add(y, e['t'] + late + k * gap, g * e['v'] ** 1.2 * (0.62 if low else 1.0) * min(1.15, (330 / hz(nm)) ** 0.4), pan)
            # nail over the strings and the deck
            c = rng('nail', i, sd).standard_normal(int(0.012 * SR)) * np.exp(-tm(0.012) / 0.0028)
            c = peak(spec(c, mul(bp(2700 if up else 2000, 0.9))))
            (right if sd else left).add(fade(c, 0.0002, 0.003), e['t'] + late, 0.07 * e['v'] * g * (1.5 if e.get('both') else 1), pan)


# ---- wood, hooves, glass, air ----------------------------------------------------------------------------------
def click(pitch, length, q=1.4, key='c'):
    t = tm(length + 0.01)
    return spec(rng('click', key, pitch).standard_normal(len(t)), bp(pitch, q)) * np.exp(-t / (length / 6.9)) * 1.1


def thump(f0, f1, length, shape=1.0):
    t = tm(length * 1.1)
    ph = TAU * np.cumsum(f0 * (f1 / f0) ** np.minimum(t / length, 1)) / SR
    return np.tanh(shape * np.sin(ph)) / np.tanh(shape) * np.exp(-t / (length / 5.5))


def mode(f, tau, d, ph=0.0):
    t = tm(d)
    return np.sin(TAU * f * t + ph) * np.exp(-t / tau)


def lay(*parts):
    """parts: (buffer, gain, start in seconds)"""
    n = max(int(s * SR) + len(b) for b, g, s in parts)
    y = np.zeros(n)
    for b, g, s in parts:
        i = int(s * SR)
        y[i:i + len(b)] += g * b
    return y


def knock(level=1.0, pitch=1.0, key='k'):
    """src/board/sounds.ts: hiss at 1900 Hz and a thump 190 -> 95 Hz; here with two modes of the board"""
    return fade(lay((click(1900 * pitch, 0.04, key=key), 0.55 * level, 0), (thump(190 * pitch, 95 * pitch, 0.13, 1.6), 0.75 * level, 0),
                    (mode(612 * pitch, 0.013, 0.09), 0.34 * level, 0), (mode(1130 * pitch, 0.008, 0.06), 0.2 * level, 0)), 0.0002)


def hoof(leg, v, big=False):
    p = [1.0, 1.09, 0.95, 1.05][leg % 4] * (0.72 if big else 0.9)
    return fade(lay((click(1250 * p, 0.03, 1.2, f'h{leg}'), 0.5 * (0.5 + 0.5 * v), 0), (thump(165 * p, 82 * p, 0.12, 1.4), 0.6, 0),
                    (mode(520 * p, 0.016, 0.1), 0.42, 0), (mode(890 * p, 0.010, 0.07), 0.22, 0),
                    (click(700 * p, 0.05, 1.0, f's{leg}'), 0.16, 0.012)), 0.0002)


def bell(f, tau=0.42, d=1.4):
    y = sum(a * mode(f * r, tau * k, d) for r, a, k in [(1, 1, 1), (2, 0.42, 0.7), (3.01, 0.16, 0.35), (5.43, 0.1, 0.12)])
    return fade(y * np.minimum(1, tm(d) / 0.0015), 0.0002, 0.05)


def ring_(f, d=0.75):
    t = tm(d)
    y = np.sin(TAU * f * t) + 0.35 * np.sin(TAU * 2 * f * t) * np.exp(-t / 0.08) + 0.11 * np.sin(TAU * 3 * f * t)
    return fade(y * np.minimum(1, t / 0.004) * np.exp(-t / 0.17), 0.0002, 0.05)


def smack():
    """a flat thing hits a pane of glass: slap, body, the short answer of the pane. Dry and over in 0.1 s"""
    t = tm(0.12)  # (the held breath of score.js begins 0.12 s after it)
    slap = spec(rng('slap').standard_normal(len(t)), mul(hp(350, 1), lp(6500, 1))) * np.exp(-t / 0.009)
    y = lay((peak(slap), 0.95, 0), (thump(170, 72, 0.18, 2.6), 1.15, 0), (mode(415, 0.018, 0.11), 0.4, 0),
            (mode(1180, 0.016, 0.11, 1), 0.3, 0), (mode(1960, 0.013, 0.1, 2), 0.24, 0), (mode(3140, 0.010, 0.08, 0.5), 0.16, 0))
    y = np.tanh(1.6 * y)
    tt = np.arange(len(y)) / SR
    return fade(y * np.where(tt < 0.095, 1, np.exp(-(tt - 0.095) / 0.006)), 0.0002, 0.006)


def squeak(full, dur):
    """a finger on wet glass: a thin saw whose pitch wavers and climbs as she slides faster"""
    t = tm(full)
    p = t / full
    r = rng('squeak')
    wob = np.interp(p, np.linspace(0, 1, 24), r.standard_normal(24))
    f = 1050 * 2 ** (0.75 * p ** 1.6 + 0.045 * wob + 0.012 * np.sin(TAU * 31 * t))
    ph = np.cumsum(f) / SR
    saw = sum(np.sin(TAU * k * ph) / k ** 1.3 for k in range(1, 7))
    grip = 0.62 + 0.38 * np.interp(p, np.linspace(0, 1, 38), r.uniform(-1, 1, 38))
    y = spec(saw * grip, mul(bp(2100, 1.0), lp(7000, 1))) * np.minimum(1, t / 0.05) * (0.55 + 0.45 * p)
    y = peak(y)[:int(dur * SR)]
    return fade(y, 0.01, 0.018)


def crack():
    t = tm(0.09)
    n = spec(rng('crack').standard_normal(len(t)), mul(hp(900, 1), lp(8000, 1)))
    g = np.exp(-t / 0.004) + 0.6 * np.exp(-np.maximum(t - 0.011, 0) / 0.006) * (t > 0.011) + 0.3 * np.exp(-np.maximum(t - 0.027, 0) / 0.008) * (t > 0.027)
    return fade(lay((peak(n * g), 0.6, 0), (knock(1.0, 1.18, 'cr'), 0.9, 0), (mode(760, 0.02, 0.1), 0.3, 0)), 0.0002)


def make_sfx(dry, room):
    G = dict(air=.16, capture=.68, woodSlide=.26, crack=.68, whistle=.26, smack=.44, squeak=.19, tok=.42, tip=.34, rush=.24,
             tick=.3, bell=.13, knock=.55, ring=.17, riser=.2, bigHoof=.72, tock=.5, landing=1.05, gleam=.30, wings=.42, feather=.10)
    for e in M['sfx']:
        k, t, v, pan = e['kind'], e['t'], e['v'], e['pan']
        g, bus = G[k] * v, room
        if k == 'air':
            y = sweepnoise(e['dur'], lambda p: 700 * 2 ** (1.2 * p), lambda p: np.sin(np.pi * np.minimum(1, 0.25 + p * 0.75)), 0.9, k)
            bus = dry
        elif k == 'capture':
            t2 = 0.07
            y = lay((knock(1.15), 1, 0), (click(3400, 0.05, key='snap'), 0.33, 0), (knock(0.5, 1.12, 'c2'), 1, t2))
        elif k == 'woodSlide':
            y = sweepnoise(e['dur'], lambda p: 520 * 2 ** (1.7 * p), lambda p: (0.35 + 0.65 * p) * (0.75 + 0.25 * np.sin(TAU * 9 * p)), 0.45, k)
            tone = np.sin(TAU * np.cumsum(260 * 2 ** (1.0 * np.arange(len(y)) / len(y))) / SR) * np.linspace(0.05, 0.3, len(y))
            y = fade(y + tone * 0.5, 0.02, 0.012)
        elif k == 'crack':
            y = crack()
        elif k == 'whistle':
            y = sweepnoise(e['dur'], lambda p: 900 * 2 ** (1.5 * p), lambda p: 0.12 + 0.88 * p ** 2.2, 0.28, k)
            y = fade(y, 0.02, 0.03)
            bus = dry
        elif k == 'smack':
            y = smack()
            bus = dry
            if e.get('far'):
                y = spec(np.concatenate([y, np.zeros(2000)]), lp(1500, 2)); bus = room
        elif k == 'squeak':
            y = squeak(e['full'], e['dur']); bus = dry
        elif k == 'tok':
            y = knock(1.0, 1.22, 'tok')
        elif k == 'tip':                                  # she falls over and rolls a little: knocks that come closer and fade
            d = e['dur']; parts = [(knock(0.8, 1.35, 'tip'), 1, 0)]
            q, gap, lv = 0.055, 0.045, 0.5
            while q < d - 0.02:
                parts.append((knock(lv, 1.5 + 0.2 * len(parts) % 0.5, f'r{len(parts)}'), 0.7, q)); q += gap; gap *= 0.86; lv *= 0.72
            y = lay(*parts); y = fade(y[:int((d + 0.03) * SR)], 0.0002, 0.02)
        elif k in ('rush', 'riser'):
            a, b, w = (380, 3.0, 0.7) if k == 'rush' else (420, 3.3, 0.55)
            y = sweepnoise(e['dur'], lambda p: a * 2 ** (b * p), lambda p: p ** (2.2 if k == 'rush' else 2.6), w, k)
        elif k == 'tick':
            y = fade(lay((click(2600, 0.02, key='t'), 0.7, 0), (mode(1300, 0.006, 0.04), 0.4, 0)), 0.0002)
        elif k == 'bell':
            y = bell(hz(e['note']) * 2)
        elif k == 'knock':
            y = knock(1.0, 0.84 if e.get('low') else 1.0, 'kn')
        elif k == 'ring':
            y = ring_(hz(e['note']), 0.9)
        elif k == 'bigHoof':
            y = lay((hoof(0, 1, True), 1, 0), (thump(120, 58, 0.2, 1.5), 0.5, 0), (click(1500, 0.035, 1.0, 'bh'), 0.75, 0), (mode(1130, 0.016, 0.1), 0.42, 0), (mode(1690, 0.010, 0.07), 0.26, 0))  # wood above 1 kHz: a phone plays nothing below 400 Hz
        elif k == 'tock':
            y = lay((knock(1.0, 0.62 if e.get('heavy') else 0.8, 'tk'), 1, 0), (thump(110, 60, 0.2 if e.get('heavy') else 0.1, 1.4), 0.5 if e.get('heavy') else 0.1, 0))
            y = spec(y, lp(3200, 1))
            if e.get('heavy'):
                y = lay((y, 1, 0), (click(1350, 0.04, 1.0, 'tw'), 0.6, 0), (mode(1080, 0.018, 0.1), 0.4, 0), (mode(1620, 0.011, 0.07), 0.24, 0))
        elif k == 'landing':
            y = np.tanh(1.5 * lay((knock(1.2, 0.9, 'ld'), 0.8, 0), (thump(150, 46, 0.34, 1.8), 0.85, 0), (peak(click(2300, 0.09, 0.7, 'ldn')), 0.55, 0), (peak(click(900, 0.2, 0.6, 'ldr')), 0.3, 0),
                                   (mode(147, 0.16, 0.42), 0.55, 0), (mode(220, 0.12, 0.36, 0.6), 0.5, 0), (mode(294, 0.09, 0.3, 1.1), 0.42, 0), (mode(440, 0.06, 0.2, 0.3), 0.28, 0)))  # wood and chest: what a phone can play
            y = fade(y, 0.0002, 0.03)
        elif k == 'gleam':                                # a glass is touched: D, A, D, one after the other, slightly out of true
            parts = [(click(5200, 0.012, 1.0, 'gl'), 0.8, 0)]
            for i, (nm, a) in enumerate([('D6', 1), ('A6', 0.8), ('D7', 0.6), ('A7', 0.25)]):
                f = hz(nm)
                y1 = (mode(f, 0.5, 1.7) + 0.8 * mode(f * 1.0022, 0.42, 1.7) + 0.22 * mode(f * 2.71, 0.1, 1.7)) * np.minimum(1, tm(1.7) / 0.002)
                parts.append((y1, 0.5 * a, 0.03 * i))
            y = fade(lay(*parts), 0.0002, 0.2)
        elif k == 'wings':                                # one beat of big wings: two pushes of air, then a cymbal made of air
            a = sweepnoise(0.42, lambda p: 900 * 2 ** (-1.3 * p), lambda p: np.minimum(1, p / 0.07) * np.exp(-p * 4.2), 0.8, 'w1')
            b = sweepnoise(0.40, lambda p: 700 * 2 ** (-1.2 * p), lambda p: np.minimum(1, p / 0.15) * np.exp(-p * 4.5), 0.8, 'w2')
            c = sweepnoise(1.1, lambda p: 7500 * 2 ** (-0.35 * p), lambda p: np.minimum(1, p / 0.05) * np.exp(-p * 4), 0.4, 'w3')
            y = lay((a, 1, 0), (b, 0.6, 0.3), (c, 0.36, 0.02))
        elif k == 'feather':
            y = bell(hz(e['note']), 0.35, 1.0) * np.minimum(1, tm(1.0) / 0.006)
        bus.add(y, t, g, pan)


# ---- bass, pulse, drum, clap, pad --------------------------------------------------------------------------------
def bass_note(f, d, v):
    t = tm(d + 0.09)
    y = np.sin(TAU * f * t) + 0.62 * np.sin(TAU * 2 * f * t + 0.3) * np.exp(-t / 0.5) + 0.30 * np.sin(TAU * 3 * f * t) * np.exp(-t / 0.2) + 0.12 * np.sin(TAU * 4 * f * t) * np.exp(-t / 0.09)
    y = np.tanh(1.3 * y) * np.minimum(1, t / 0.004) * np.exp(-t / 0.7) * np.where(t < d, 1, np.exp(-(t - d) / 0.022))
    return fade(y * v, 0.001, 0.01)


def pulse_note(v):
    f = hz('D2')
    t = tm(0.42)
    y = np.sin(TAU * f * t + 1.1 * np.exp(-t / 0.02)) + 0.6 * np.sin(TAU * 2 * f * t) + 0.42 * np.sin(TAU * 3 * f * t) + 0.3 * np.sin(TAU * 4 * f * t) + 0.18 * np.sin(TAU * 6 * f * t)
    y = np.tanh(1.2 * y) * (1 - np.exp(-(t / 0.004) ** 2)) * np.exp(-t / 0.085)
    return fade(lay((y, 1, 0), (mode(1180, 0.012, 0.08), 0.34, 0), (click(1700, 0.02, 1.2, 'pu'), 0.3, 0)) * v, 0.001, 0.05)  # a fingertip on wood, so that a phone has it too


def drum_hit(v):
    """a frame drum, soft hand: low skin, a little of its upper modes"""
    return fade(lay((thump(128, 66, 0.26, 1.3), 1, 0), (mode(212, 0.05, 0.2), 0.25, 0), (mode(340, 0.03, 0.15), 0.14, 0), (click(1500, 0.02, 0.8, 'dr'), 0.18, 0)), 0.0004) * v


def clap_wood(v):
    return fade(lay((mode(1020, 0.017, 0.12), 0.8, 0), (mode(1610, 0.012, 0.09), 0.5, 0), (click(2400, 0.035, 0.9, 'cl'), 0.7, 0), (click(2100, 0.05, 0.9, 'cl2'), 0.35, 0.011)), 0.0002) * v


def pad_chord(notes, d):
    t = tm(d + 0.35)
    L, R = np.zeros(len(t)), np.zeros(len(t))
    for i, nm in enumerate(notes):
        f = hz(nm)
        for det, l, r in [(-4, 1, 0.45), (4, 0.45, 1)]:
            ff = f * 2 ** (det / 1200)
            w = sum(np.sin(TAU * ff * k * t + i * 1.7 + k * det) / k ** 1.9 for k in (1, 2, 3, 4))
            L += l * w; R += r * w
    e = np.minimum(1, t / 0.12) * np.where(t < d - 0.02, 1, np.exp(-(t - d + 0.02) / 0.09))
    return fade(L * e / 6, 0.002, 0.04), fade(R * e / 6, 0.002, 0.04)


# ---- rooms ---------------------------------------------------------------------------------------------------------
def impulse(t60, key, pre=0.008, lo=250, hi=6500):
    t = tm(t60 * 1.2)
    out = []
    for ch in 'LR':
        x = rng('room', key, ch).standard_normal(len(t)) * np.exp(-6.9 * t / t60) * np.minimum(1, t / 0.006)
        x = spec(x, mul(hp(lo, 1), lp(hi, 1)))
        out.append(np.concatenate([np.zeros(int(pre * SR)), x / np.sqrt(np.sum(x ** 2))]))
    return np.array(out)


def reverb(x, ir):
    """a room for each part between two held breaths: what rang before a silence does not come back after it"""
    cuts = [0.0] + [a for a, b in M['silences']] + [DUR]
    y = np.zeros_like(x)
    for a, b in zip(cuts, cuts[1:]):
        i, j = int(a * SR), int(b * SR)
        part = np.zeros_like(x); part[:, i:j] = x[:, i:j]
        if np.any(part):
            y[:, i:j] += room_of(part, ir)[:, i:j]
    return y


def room_of(x, ir):
    nf = 1 << int(np.ceil(np.log2(N + ir.shape[1])))
    mono = 0.6 * x + 0.4 * x[::-1]
    return np.fft.irfft(np.fft.rfft(mono, nf) * np.fft.rfft(ir, nf), nf)[:, :N]


def write(path, x):
    import struct
    d = x.T.astype('<f4').tobytes()
    with open(path, 'wb') as f:
        f.write(b'RIFF' + struct.pack('<I', 36 + len(d)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 3, 2, SR, SR * 8, 8, 32) + b'data' + struct.pack('<I', len(d)) + d)


def main():
    B = {k: Bus() for k in ('dombraL', 'dombraR', 'hoof', 'hooffar', 'bass', 'pulse', 'drum', 'clap', 'pad', 'sfxdry', 'sfxroom')}
    play_dombra(B['dombraL'], B['dombraR'])
    for e in M['hoof']:
        y = hoof(e['leg'], e['v'])
        if e.get('far') is not None and e['far'] > 0:     # far away: only the low part is heard, and more of the room
            y = spec(np.concatenate([y, np.zeros(1500)]), lp(350 * 2 ** (4 * (1 - e['far'])), 1))
            B['hooffar'].add(y, e['t'], 1.7 * e['v'], e['pan'])
        else:
            B['hoof'].add(y, e['t'], e['v'] ** 1.2, e['pan'])
            if e.get('dust'):                             # the steppe under the hoof: gives the gallop its air
                d = spec(rng('dust', e['leg']).standard_normal(int(.07 * SR)), mul(hp(5000, 2), lp(12000, 1))) * np.exp(-tm(.07) / .016) * np.minimum(1, tm(.07) / .003)
                B['hoof'].add(fade(d), e['t'], 0.085 * e['dust'], -e['pan'])
    for e in M['bass']:
        B['bass'].add(bass_note(hz(e['note']), e['dur'], e['v']), e['t'])
    for e in M['pulse']:
        B['pulse'].add(pulse_note(e['v']), e['t'])
    for e in M['drum']:
        B['drum'].add(drum_hit(e['v']), e['t'])
    for e in M['clap']:
        B['clap'].add(clap_wood(e['v']), e['t'], 1, e['pan'])
    for e in M['pad']:
        l, r = pad_chord(e['notes'], e['dur'])
        i = int(round(e['t'] * SR)); n = min(len(l), N - i)
        B['pad'].x[0, i:i + n] += l[:n] * e['v']; B['pad'].x[1, i:i + n] += r[:n] * e['v']
    make_sfx(B['sfxdry'], B['sfxroom'])
    for b in B.values():                                  # held breaths: strings and wood are stopped, not only hidden
        for a, c in M['silences']:
            b.x[:, int(a * SR):int((c - 0.0005) * SR)] = 0

    small, hall = impulse(0.38, 'wood'), impulse(1.1, 'yurt', 0.014, 300, 5200)
    dom = body(B['dombraL'].x + B['dombraR'].x)
    SOFT = dict(dombra=.40, hoof=.30, drum=.25, clap=.25, bass=.32, sfx=.62)
    GAIN = dict(dombra=1.0, hoof=.8, bass=.22, pulse=.27, drum=.24, clap=.42, pad=.13, sfx=1.0)
    stems = {
        'dombra': dom + 0.12 * reverb(dom, small) + 0.08 * reverb(dom, hall),
        'hoof': B['hoof'].x + 0.16 * reverb(B['hoof'].x, small) + B['hooffar'].x + 0.45 * reverb(B['hooffar'].x, hall),
        'bass': B['bass'].x,
        'pulse': B['pulse'].x,
        'drum': B['drum'].x + 0.07 * reverb(B['drum'].x, hall),
        'clap': B['clap'].x + 0.22 * reverb(B['clap'].x, hall),
        'pad': spec(B['pad'].x, lp(2600, 1)) + 0.25 * reverb(B['pad'].x, hall),
        'sfx': B['sfxdry'].x + B['sfxroom'].x + 0.11 * reverb(B['sfxroom'].x, small) + 0.05 * reverb(B['sfxroom'].x, hall),
    }
    t = np.arange(N) / SR
    g = np.ones(N)                                        # held breaths, cut after the rooms (5 ms), and the end
    for a, b in M['silences']:
        g *= np.where(t < a - 0.005, 1, np.where(t < a, 0.5 + 0.5 * np.cos(np.pi * (t - a + 0.005) / 0.005), np.where(t < b - 0.0005, 0, 1)))
    a, b = M['end']
    g *= np.where(t < a, 1, np.where(t < b, 0.5 + 0.5 * np.cos(np.pi * (t - a) / (b - a)), 0))
    level = 10 ** (np.interp(t, *np.array(M['level']).T) / 20)
    os.makedirs(f'{HERE}/stems', exist_ok=True)
    for k, x in stems.items():
        x = spec(x, hp(28, 2)) * GAIN[k]
        if k in SOFT:                                     # wood gives a little: rounds the tips, so that the limiter need not duck the beat
            x = SOFT[k] * np.tanh(x / SOFT[k])
        x = x * g * (1 if k == 'sfx' else level)
        write(f'{HERE}/stems/{k}.wav', x)
    subprocess.check_call(['node', f'{HERE}/master.js'])


if __name__ == '__main__':
    main()
