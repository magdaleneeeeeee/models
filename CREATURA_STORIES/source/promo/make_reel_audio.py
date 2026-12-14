#!/usr/bin/env python3
"""Royalty-free sound for the hinge reel, synthesised from scratch (no samples).
   music_bed.wav  — calm, neutral lo-fi bed: electric-piano chords, soft bass, light drums
                    (drums enter at `drums_at` seconds), 48 kHz stereo
   sfx_air.wav    — soft, filtered air whoosh for transitions (no harsh top end)
   sfx_pop.wav    — gentle 'message received' bloop
   sfx_tick.wav   — tiny soft tick for kinetic text
   sfx_ping.wav   — two-note bell 'ping' for the subscribe tap
Usage: python3 make_reel_audio.py <out_dir> <seconds> [drums_at]"""
import sys, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
out = sys.argv[1]; DUR = float(sys.argv[2]); DRUMS = float(sys.argv[3]) if len(sys.argv) > 3 else 0
os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(11)

def save(name, x):
    x = np.atleast_2d(x)
    if x.shape[0] == 1: x = np.vstack([x, x])
    x = x / max(1e-9, np.abs(x).max()) * 0.89
    d = (x.T * 32767).astype('<i2')
    with wave.open(os.path.join(out, name), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())

def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def hz(n): return 440.0 * 2 ** ((n - 69) / 12)

# ── music bed ─────────────────────────────────────────────────────────────
BPM = 84; beat = 60 / BPM; bar = 4 * beat
N = int(SR * (DUR + 3)); L = np.zeros(N); R = np.zeros(N)

def add(buf, x, t):
    i = int(t * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]; buf[i:i + len(x)] += x

def epiano(f, dur=2.6, vel=1.0):
    t = np.arange(int(SR * dur)) / SR
    env = np.exp(-t * 1.6) * (1 - np.exp(-t * 300))
    x = (np.sin(2 * np.pi * f * t) + 0.22 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3)
         + 0.05 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 6))
    x *= 1 + 0.12 * np.sin(2 * np.pi * 4.5 * t)          # soft tremolo
    return x * env * vel

# Fmaj9 – Am7 – Dm9 – Bbmaj7(#11-ish), warm and neutral
CH = [[53, 57, 60, 64, 67], [57, 60, 64, 67, 71], [50, 57, 60, 64, 65], [46, 53, 57, 60, 64]]
BASS = [41, 45, 38, 46]
b = 0; t = 0.0
while t < DUR + 1:
    ch = CH[b % 4]
    for k, n in enumerate(ch):                         # chord on 1, light re-hit on the "and" of 2
        g = 0.16 if k else 0.12
        pan = 0.35 + 0.3 * (k / len(ch))
        x = epiano(hz(n), 2.8, g); add(L, x * (1 - pan), t + 0.012 * k); add(R, x * pan, t + 0.012 * k)
        if k:
            x2 = epiano(hz(n), 1.4, g * 0.45); add(L, x2 * (1 - pan), t + 1.5 * beat); add(R, x2 * pan, t + 1.5 * beat)
    tb = np.arange(int(SR * beat * 1.9)) / SR
    bs = np.sin(2 * np.pi * hz(BASS[b % 4]) * tb) * np.exp(-tb * 1.2) * (1 - np.exp(-tb * 200)) * 0.38
    add(L, bs, t); add(R, bs, t); add(L, bs * 0.7, t + 2.5 * beat); add(R, bs * 0.7, t + 2.5 * beat)
    if t >= DRUMS - 0.01:
        for q in range(4):
            tq = t + q * beat
            if q in (0, 2):   # soft kick
                tk = np.arange(int(SR * 0.3)) / SR
                fk = 48 + 70 * np.exp(-tk * 28)
                kk = np.sin(2 * np.pi * np.cumsum(fk) / SR) * np.exp(-tk * 9) * 0.45
                add(L, kk, tq); add(R, kk, tq)
            if q in (1, 3):   # brushed rim
                tr = int(SR * 0.12)
                rn = bp(rng.standard_normal(tr), 900, 4000) * np.exp(-np.arange(tr) / SR * 35) * 0.10
                add(L, rn, tq); add(R, rn * 0.9, tq)
            for e in (0, 1):  # shaker 8ths, swung
                th = int(SR * 0.05)
                hn = hp(rng.standard_normal(th), 6000) * np.exp(-np.arange(th) / SR * 70) * (0.035 if e else 0.05)
                d = tq + e * beat * 0.58
                add(L, hn * 0.8, d); add(R, hn, d)
    t += bar; b += 1

mix = np.vstack([L, R])
ir_t = np.arange(int(SR * 1.6)) / SR
ir = rng.standard_normal((2, len(ir_t))) * np.exp(-ir_t * 3.2)
wet = np.vstack([fftconvolve(mix[c], ir[c])[:N] for c in range(2)]) * 0.012
mix = lp(mix + wet, 7000)
mix = mix[:, : int(SR * DUR)]
fade = int(SR * 1.5); mix[:, -fade:] *= np.linspace(1, 0, fade)
mix[:, : int(SR * 0.6)] *= np.linspace(0, 1, int(SR * 0.6))
save('music_bed.wav', mix)

# ── sfx ───────────────────────────────────────────────────────────────────
n = int(SR * 0.55); tt = np.arange(n) / SR
air = lp(hp(rng.standard_normal(n), 220), 1600, 4)
env = np.sin(np.pi * np.clip(tt / 0.55, 0, 1)) ** 2.2
pan = np.linspace(0.25, 0.75, n)
save('sfx_air.wav', np.vstack([air * env * (1 - pan), air * env * pan]))

n = int(SR * 0.22); tt = np.arange(n) / SR
f = 520 + 380 * np.exp(-tt * 30)
pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 22) * (1 - np.exp(-tt * 900))
save('sfx_pop.wav', lp(pop, 3000))

n = int(SR * 0.06); tt = np.arange(n) / SR
tick = np.sin(2 * np.pi * 1800 * tt) * np.exp(-tt * 120)
save('sfx_tick.wav', tick)

n = int(SR * 1.4); tt = np.arange(n) / SR
def bell(fr, t0):
    x = np.zeros(n); m = tt >= t0; u = tt[m] - t0
    x[m] = (np.sin(2 * np.pi * fr * u) + 0.35 * np.sin(2 * np.pi * fr * 2.01 * u) * np.exp(-u * 4)) * np.exp(-u * 4.5) * (1 - np.exp(-u * 2000))
    return x
save('sfx_ping.wav', bell(hz(88), 0) * 0.8 + bell(hz(95), 0.11))
print('ok', out)
