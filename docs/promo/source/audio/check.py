#!/usr/bin/env python3
"""Measures the finished sound against score.js. Usage: python3 -I check.py"""
import json, os, subprocess, sys
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000
sys.path.insert(0, H)
import make as mk
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-'], capture_output=True).stdout
    return np.frombuffer(r, '<f4').reshape(-1, 2).T.astype(float)
db = lambda x: 10 * np.log10(np.mean(np.square(x)) + 1e-20)
seg = lambda x, a, b: x[..., int(a * SR):int(b * SR)]
x = load(f'{H}/music.wav'); mono = x.mean(0)
print('length', x.shape[1] / SR, 'first/last sample', x[:, 0], x[:, -1], 'max', np.abs(x).max(), 'dc', x.mean(1))
print('silences (dB):', [(a, b, round(db(seg(x, a + .002, b - .002)), 1)) for a, b in mk.M['silences']], 'end 27.95-28:', round(db(seg(x, 27.95, 28)), 1))
print('\nONSETS of the mix against the score (ms); rise in dB')
want = {}
for e in mk.M['sfx']:
    if e['kind'] in ('capture','crack','smack','tok','bell','knock','ring','bigHoof','tock','landing','gleam','tick'): want.setdefault(e['t'], []).append(e['kind'])
for l in ('dombra', 'hoof', 'clap', 'drum'):
    for e in mk.M[l]: want.setdefault(e['t'], []).append(l)
bad = []; off = []
hop = 48
hf = mk.spec(mono, mk.hp(150, 2))
for t in sorted(want):
    s0 = int(t * SR) - 1440
    if s0 < 0: continue
    e = np.array([db(hf[s:s + 96]) for s in range(s0, int(t * SR) + 1440, hop)])
    d = np.array([e[k] - e[max(0, k - 5):k].min() if k else 0 for k in range(len(e))])
    k = int(np.argmax(d)); o = (s0 + k * hop + 96) / SR - t; off.append(o * 1000)
    if abs(o) > .010 or d[k] < 5: bad.append((round(t, 3), '+'.join(sorted(set(want[t]))), round(o * 1000), round(d[k], 1)))
off = np.array(off); print(f'{len(off)} events, median {np.median(off):.1f} ms, 90% within {np.percentile(np.abs(off), 90):.1f} ms; off by >10 ms or weak:', bad)
print('\nTUNING of single dombra strings (cents)')
out = []
for nm in ('D3', 'F3', 'G3', 'A3', 'D4', 'F4', 'G4', 'A4', 'C5', 'D5'):
    y = mk.string(mk.hz(nm), 1.2, .7, 1); f0 = mk.hz(nm)
    s = seg(y, .08, 1.0); w = s * np.hanning(len(s)); X = np.abs(np.fft.rfft(w, 1 << 21)); f = np.fft.rfftfreq(1 << 21, 1 / SR)
    r = []
    for h in (1, 2, 3):
        m = (f > f0 * h * .97) & (f < f0 * h * 1.03); r.append(1200 * np.log2(f[m][np.argmax(X[m])] / f0 / h))
    t60 = -60 / ((db(seg(y, .7, .8)) - db(seg(y, .2, .3))) / .5)
    out.append(f"{nm} {r[0]:+.1f}/{r[1]:+.1f}/{r[2]:+.1f} T60 {t60:.1f}s")
print('; '.join(out))
print('\nTHE TWO BIG HITS')
for n, t in (('smack 1.3', 1.3), ('smack 18.0', 18.0), ('drop 21.0', 21.0)):
    s = seg(x, t, t + .1); print(f'  {n}: 100 ms {db(s):.1f} dB, peak {20*np.log10(np.abs(s).max()):.1f}')
a, b = seg(x, 0.3, 1.8), seg(x, 17.0, 18.5)
print('S1 against its repeat: 0.8-1.4 correlation', round(np.corrcoef(seg(mono, .8, 1.4), seg(mono, 17.5, 18.1))[0, 1], 3))
print('\nCLICKS: jumps in the 2nd difference far above their surroundings, away from events')
d2 = np.abs(np.diff(mono, 2)); L = 480; loc = np.convolve(d2, np.ones(L) / L, 'same') + 2e-5
ts = np.array(sorted(want) + [e['t'] for e in mk.M['sfx']]); c = np.where(d2 > 14 * loc)[0] / SR
c = [round(v, 4) for v in c if np.min(np.abs(ts - v)) > .02 and not any(abs(v - q) < .02 for q in ts + .009)]
print(' ', len(c), c[:30])
print('\nSPECTRUM, share per band in dB (rel. to whole)  <120 120-300 300-1k 1k-3k 3k-8k >8k | stereo corr | rms')
for n, (a, b) in json.loads(subprocess.check_output(['node', '-e', f"console.log(JSON.stringify(require('{H}/../film/score.js').S))"])).items():
    s = seg(x, a, b); X = np.abs(np.fft.rfft(s)) ** 2; f = np.fft.rfftfreq(s.shape[1], 1 / SR); T = X.sum()
    print(f'  {n:11}', ' '.join(f"{10*np.log10(X[:, (f>=u)&(f<v)].sum()/T+1e-12):6.1f}" for u, v in ((0,120),(120,300),(300,1000),(1000,3000),(3000,8000),(8000,24000))), '|', round(np.corrcoef(s)[0, 1], 2), '|', round(db(s), 1))
e = mk.spec(mono, mk.mul(mk.hp(250, 2), mk.lp(6000, 1))); q = np.array([[db(e[int((21 + b * .5 + i * .125) * SR):int((21 + b * .5 + i * .125 + .05) * SR)]) for i in range(4)] for b in range(10)])
v = np.array([[db(e[int((21 + b * .5 + i * .125 - .02) * SR):int((21 + b * .5 + i * .125) * SR)]) for i in range(4)] for b in range(1, 10)])
dd = mk.spec(load(f'{H}/stems/dombra.wav').mean(0), mk.mul(mk.hp(250, 2), mk.lp(6000, 1))); print('\n(dombra alone', np.array([[db(dd[int((21 + b * .5 + i * .125) * SR):int((21 + b * .5 + i * .125 + .05) * SR)]) for i in range(4)] for b in range(10)]).mean(0).round(1), ')')
print('GALLOP: the four sixteenths of a beat (250-6000 Hz, dB), first 50 ms:', q.mean(0).round(1), ' just before each:', v.mean(0).round(1))
E = [db(seg(x, i * .25, i * .25 + .25)) for i in range(112)]
print('\nLOUDNESS per 1/8 bar (0.25 s):'); print('\n'.join(f'{i/4:5.1f} ' + ' '.join(f'{v:6.1f}' for v in E[i:i + 8]) for i in range(0, 112, 8)))
