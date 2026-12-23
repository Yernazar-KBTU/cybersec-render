#!/usr/bin/env python3
"""Synthesize SFX + soft music bed and mix them with narration.
usage: python audio_mix.py WORKDIR   (needs WORKDIR/timeline.json, narration.wav)
writes WORKDIR/mix.wav (48 kHz mono float32 -> int16) and WORKDIR/sfx.json
"""
import json
import sys
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
FPS = 30
rng = np.random.default_rng(7)
W = Path(sys.argv[1])
T = json.loads((W / 'timeline.json').read_text())
CUES = T['cues']
LINES = {l['id']: l for l in T['lines']}
DUR = T['durationInFrames'] / FPS
N = int(round(DUR * SR))


def tt(d):
    return np.arange(int(d * SR)) / SR


def filt(x, kind, f):
    return sosfilt(butter(2, f, btype=kind, fs=SR, output='sos'), x)


def noise(n):
    return rng.standard_normal(n)


def norm(y):
    return y / (np.abs(y).max() + 1e-9)


def fade_in(y, ms=3):
    k = min(len(y), int(SR * ms / 1000))
    y[:k] *= np.linspace(0, 1, k)
    return y


# ------------------------------------------------------------------ sounds
def s_pop(p=1.0):
    t = tt(0.13)
    f = 620 * p * np.exp(-t * 20) + 230 * p
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 28)
    return fade_in(norm(y))


def s_ding(p=1.0):
    t = tt(1.0)
    f0 = 1046.5 * p
    y = np.sin(2 * np.pi * f0 * t) * np.exp(-t * 4.2) + 0.4 * np.sin(2 * np.pi * f0 * 2.76 * t) * np.exp(-t * 7) + 0.18 * np.sin(2 * np.pi * f0 * 5.4 * t) * np.exp(-t * 12)
    return fade_in(norm(y), 2)


def s_whoosh(p=1.0, d=0.5):
    n = int(d * SR)
    x = noise(n)
    s = np.linspace(0, 1, n)
    a = filt(x, 'band', [250 * p, 800 * p])
    b = filt(x, 'band', [800 * p, 2200 * p])
    c = filt(x, 'band', [2200 * p, min(7000 * p, 20000)])
    y = a * np.clip(1 - 2 * s, 0, 1) + b * (1 - np.abs(2 * s - 1)) + c * np.clip(2 * s - 1, 0, 1)
    return norm(y * np.sin(np.pi * s) ** 1.6)


def s_thud(p=1.0):
    t = tt(0.4)
    f = 120 * p * np.exp(-t * 9) + 45 * p
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + 0.35 * filt(noise(len(t)), 'low', 500) * np.exp(-t * 35)
    return fade_in(norm(y), 2)


def s_click(p=1.0):
    t = tt(0.06)
    y = filt(noise(len(t)), 'band', [900 * p, 4000 * p]) * np.exp(-t * 110) + 0.5 * np.sin(2 * np.pi * 1800 * p * t) * np.exp(-t * 90)
    return norm(y)


def s_tick(p=1.0):
    t = tt(0.035)
    y = filt(noise(len(t)), 'band', [2500, 7000]) * np.exp(-t * 220) + np.sin(2 * np.pi * 3200 * p * t) * np.exp(-t * 160)
    return norm(y)


def s_stamp(p=1.0):
    t = tt(0.3)
    y = 0.9 * s_thud(0.8)[: len(t)] + 0.7 * norm(filt(noise(len(t)), 'band', [700, 3200]) * np.exp(-t * 40))
    return norm(y)


def s_buzz(p=1.0):
    out = np.zeros(int(0.36 * SR))
    for k, st in enumerate([0.0, 0.18]):
        t = tt(0.14)
        f = 165 if k == 0 else 140
        y = np.tanh(3 * np.sin(2 * np.pi * f * t)) * 0.7 + 0.3 * np.sin(2 * np.pi * 2 * f * t)
        y = filt(y, 'low', 1800) * np.minimum(1, t / 0.01) * np.minimum(1, (0.14 - t) / 0.02)
        i = int(st * SR)
        out[i : i + len(y)] += y
    return norm(out)


def s_splash(p=1.0):
    t = tt(0.7)
    y = filt(noise(len(t)), 'high', 1100) * np.exp(-t * 6) * (1 - np.exp(-t * 90))
    for k in range(7):
        st = rng.uniform(0.02, 0.4)
        d = 0.06
        tb = tt(d)
        f = rng.uniform(500, 1100) * (1 + tb * 8)
        b = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tb / d)
        i = int(st * SR)
        y[i : i + len(b)] += 0.25 * b
    return norm(y)


def s_crash(p=1.0):
    t = tt(1.1)
    y = 0.6 * norm(filt(noise(len(t)), 'low', 2600) * np.exp(-t * 3.5))
    for st in [0.0, 0.09, 0.2, 0.33, 0.5]:
        th = s_thud(rng.uniform(0.7, 1.2)) * rng.uniform(0.5, 1)
        i = int(st * SR)
        n = min(len(th), len(y) - i)
        y[i : i + n] += th[:n]
    for k in range(10):
        c = s_click(rng.uniform(0.6, 1.4)) * 0.4
        i = int(rng.uniform(0.05, 0.7) * SR)
        y[i : i + len(c)] += c
    return norm(y)


def s_snip(p=1.0):
    y = np.zeros(int(0.16 * SR))
    for st in [0.0, 0.085]:
        t = tt(0.05)
        c = filt(noise(len(t)), 'band', [3000, 9000]) * np.exp(-t * 130)
        i = int(st * SR)
        y[i : i + len(c)] += c
    return norm(y)


def s_boing(p=1.0):
    t = tt(0.5)
    f = (170 + 170 * (1 - np.exp(-t * 14)) + 35 * np.sin(2 * np.pi * 13 * t) * np.exp(-t * 4)) * p
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5.5)
    return fade_in(norm(y))


def s_zip(p=1.0):
    t = tt(0.32)
    rate = 45 + 120 * t
    gate = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * np.cumsum(rate) / SR))
    y = filt(noise(len(t)), 'band', [1500, 6000]) * gate * np.sin(np.pi * t / 0.32)
    return norm(y)


SOUNDS = {'pop': s_pop, 'ding': s_ding, 'whoosh': s_whoosh, 'thud': s_thud, 'click': s_click, 'tick': s_tick, 'stamp': s_stamp, 'buzz': s_buzz, 'splash': s_splash, 'crash': s_crash, 'snip': s_snip, 'boing': s_boing, 'zip': s_zip}


# ------------------------------------------------------------------ cue list
def C(name, off=0):
    return CUES[name] + off / FPS


def LS(i):
    return LINES[i]['start']


ev = []  # (time sec, sound, gain, pitch)


def add(t, snd, g=0.4, p=1.0):
    ev.append((round(t, 3), snd, g, p))


# plan: [[cue or seconds, offset frames, sound, gain, pitch], ...]; without a plan every cue gets a soft varied sound
plan = W / 'sfx_plan.json'
if plan.exists():
    for e in json.loads(plan.read_text()):
        t0 = C(e[0], e[1]) if isinstance(e[0], str) else e[0] + e[1] / FPS
        add(t0, e[2], e[3] if len(e) > 3 else 0.35, e[4] if len(e) > 4 else 1.0)
else:
    PITCH = [1.0, 1.122, 1.26, 1.335, 1.5]
    for k, c in enumerate(CUES):
        add(C(c), 'pop', 0.3, PITCH[k % 5])
add(LINES[list(LINES)[-1]]['start'] + 12 / FPS, 'ding', 0.35, 1.1)
# scene transitions
for s in T['scenes'][1:]:
    add(s['startF'] / FPS - 8 / FPS, 'whoosh', 0.2, 1.0)

sfx = np.zeros(N + SR)
for t0, snd, g, p in sorted(ev):
    y = SOUNDS[snd](p) * g
    i = int(t0 * SR)
    if i < 0:
        continue
    n = min(len(y), len(sfx) - i)
    sfx[i : i + n] += y[:n]
sfx = sfx[:N] * 0.6
(W / 'sfx.json').write_text(json.dumps([{'t': e[0], 'sound': e[1], 'gain': e[2], 'pitch': e[3]} for e in sorted(ev)], ensure_ascii=False, indent=0))


# ------------------------------------------------------------------ music bed (original, synthesized)
def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


BPM = 92
beat = 60 / BPM
bar = 4 * beat
CHORDS = [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]]  # C, Am, F, G
mus = np.zeros(N + 4 * SR)
nb = int(DUR / bar) + 2


def addm(i, x):
    """add a note to the music bed, clipped at its end (the last bars may run past it)"""
    n = min(len(x), len(mus) - i)
    if n > 0:
        mus[i : i + n] += x[:n]


for b in range(nb):
    ch = CHORDS[b % 4]
    t0 = b * bar
    # pad
    tp = tt(bar + 0.6)
    envp = np.minimum(1, tp / 0.5) * np.minimum(1, np.maximum(0, (bar + 0.6 - tp) / 0.6))
    pad = sum(np.sin(2 * np.pi * midi(m + 12) * tp) + 0.25 * np.sin(2 * np.pi * midi(m + 12) * 1.004 * tp) for m in ch) * envp * 0.16
    # bass on beats 1 and 3
    for k in [0, 2]:
        tb = tt(beat * 1.8)
        bs = np.sin(2 * np.pi * midi(ch[0] - 12) * tb) * np.exp(-tb * 2.2) * np.minimum(1, tb / 0.01) * 0.45
        i = int((t0 + k * beat) * SR)
        addm(i, bs)
    # plucked arpeggio, eighth notes
    seq = [ch[0] + 24, ch[1] + 24, ch[2] + 24, ch[1] + 24, ch[2] + 24, ch[0] + 36, ch[2] + 24, ch[1] + 24]
    for k, m in enumerate(seq):
        tq = tt(0.6)
        pl = (np.sin(2 * np.pi * midi(m) * tq) + 0.3 * np.sin(4 * np.pi * midi(m) * tq)) * np.exp(-tq * 7) * np.minimum(1, tq / 0.004) * 0.22
        i = int((t0 + k * beat / 2) * SR)
        addm(i, pl)
    i = int(t0 * SR)
    addm(i, pad)
mus = filt(mus[:N], 'low', 4200)
fadein = np.minimum(1, np.arange(N) / (2.0 * SR))
fadeout = np.minimum(1, (N - np.arange(N)) / (3.0 * SR))
mus *= fadein * fadeout


# ------------------------------------------------------------------ narration + ducking
def read_wav(p):
    with wave.open(str(p)) as w:
        assert w.getframerate() == SR, w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(1)
    return x


nar = read_wav(W / 'narration.wav')
nar = np.pad(nar, (0, max(0, N - len(nar))))[:N]
# ducking by line spans, not by loudness: loudness ducking let the music swell in every pause between words
# (heard as a pumping noise after each phrase). Now the music stays 8 dB down through a whole line and through
# short pauses between lines, and comes back up, with 0.35 s ramps, only in pauses longer than about 1.2 s.
R = 100  # envelope rate, Hz
m = int(np.ceil(DUR * R)) + 2
env = np.zeros(m)
spans = []
for l in sorted(T['lines'], key=lambda l: l['start']):
    s, e = l['start'] - 0.25, l['end'] + 0.35
    if spans and s - spans[-1][1] < 1.2:
        spans[-1][1] = max(spans[-1][1], e)
    else:
        spans.append([s, e])
for s, e in spans:
    env[max(0, int(s * R)):min(m, int(np.ceil(e * R)))] = 1
env = np.convolve(env, np.ones(35) / 35, mode='same')
duck = 10 ** (-8 * np.interp(np.arange(N, dtype=np.float32) / SR, np.arange(m) / R, env) / 20)

target = 10 ** (-28 / 20)
mus *= target / (np.sqrt(np.mean(mus ** 2)) + 1e-9)
mix = nar + sfx + mus * duck
peak = np.abs(mix).max()
if peak > 0.97:
    mix = np.tanh(mix / peak * 1.4) / np.tanh(1.4) * 0.97
out = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open(str(W / 'mix.wav'), 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(out.tobytes())
print(f'mix.wav {N / SR:.2f}s, {len(ev)} sfx, peak before {peak:.2f}, music rms -28 dBFS, 8 dB down under each line')
