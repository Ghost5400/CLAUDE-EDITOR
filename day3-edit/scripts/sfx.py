"""Day 3 SFX bed -> an/sfx.wav (48k stereo). Synth helpers reused from Day 1 (CLAUDE-EDITOR/reel-edit/sfx.py) + Day 2 extras.
All times on the tight-cut reel timeline (see remotion/src/Day3.tsx)."""
import numpy as np, wave, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(os.path.dirname(HERE), 'CLAUDE-EDITOR', 'reel-edit', 'sfx.py')
src = open(SRC, encoding='utf-8').read().split('# ---------------- CUES')[0].replace('DUR = 71.6', 'DUR = 69.4')
exec(src)

def crack(gain=0.7):
    n = int(SR * 0.5); x = np.zeros(n)
    for k in range(9):
        s = int(SR * (k * 0.018 + rng.random() * 0.01)); m = int(SR * 0.04)
        b = rng.standard_normal(m) * env_exp(m, 120); b = b - onepole_lp(b, 3500)
        x[s:s + m] += b * (1 - k / 12)
    tail = rng.standard_normal(n); tail = (tail - onepole_lp(tail, 5000)) * env_exp(n, 9) * 0.25
    return np.tanh((x + tail) * 2) * gain * 0.6

def beep(f=440, d=0.16, gain=0.25):
    n = int(SR * d); t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * 2 * t) * 0.3
    return onepole_lp(x, 2400) * np.minimum(1, (d - t) * 60) * np.minimum(1, t * 400) * gain

def static(d=0.16, gain=0.3):
    n = int(SR * d); x = rng.standard_normal(n); x = x - onepole_lp(x, 2000)
    gate = (rng.random(n // 400 + 1) > 0.35).repeat(400)[:n]
    return x * gate * gain * np.minimum(1, (d - np.arange(n) / SR) * 40)

# beat grid (must match remotion/src/kit.tsx): 104.55 BPM, downbeat on the Linux reveal at 6.58 s
P, B0 = 60 / 104.55, 6.58
E = P / 2
def snap(t):
    k = (t - B0) / P; b = B0 + round(k) * P
    return b if abs(b - t) <= 0.2 else B0 + round(k * 2) / 2 * P
def card_in(t, g=0.22): t = max(0.05, snap(t)); put(t - 0.05, whoosh(0.32, True, g)); put(t + 0.12, pop(560, g * 0.6))
def card_out(t, g=0.14): put(snap(t), whoosh(0.28, False, g))

# ---------------- CUES ----------------
# hook
card_in(0.05, 0.26); put(B0 - 11 * P, whoosh(0.22, True, 0.16)); put(B0 - 10 * P, pop(820, 0.18)); put(B0 - 10 * P + 0.05, chime((1568.0,), 0, 0.08, 0.4))
put(2.42, stamp(0.45)); put(2.44, chime((1318.5, 1568.0), 0.05, 0.1, 0.6)); card_out(3.1)
# montage: riser into the cuts, hits on each eighth-note cut
put(B0 - 11 * E - 0.85, riser(0.85, 0.22))
for k in (11, 9, 7): t0 = B0 - k * E; put(t0, impact(0.35, 0.5)); put(t0, whoosh(0.18, True, 0.18)); put(t0 + 0.02, tick(0.12))
t4 = B0 - 5 * E; put(t4 - 0.06, static(0.14, 0.28)); put(t4, impact(0.7, 1.0)); put(t4 + 0.02, beep(196, 0.12, 0.12))
put(t4 + 0.12, crack(0.55)); put(t4 + 0.2, stamp(0.6))
t5 = B0 - 3 * E; put(t5 - 0.06, static(0.12, 0.22)); put(t5, whoosh(0.3, True, 0.2))
put(B0 - 0.48, riser(0.48, 0.2)); put(B0 - 0.08, static(0.1, 0.2))
put(B0, impact(1.0, 1.5)); put(B0 + 0.02, chime((1046.5, 1318.5, 1568.0, 2093.0), 0.05, 0.13, 0.9)); put(B0 + 0.02, whoosh(0.45, False, 0.25))
put(snap(6.85), whoosh(0.25, True, 0.14))                        # day chip
# demo chips (beat-snapped like the graphics)
put(snap(7.4) - 0.05, whoosh(0.25, True, 0.16)); put(snap(7.4) + 0.1, pop(700, 0.12))
for t0 in (9.2, 11.2, 12.25, 14.2): put(snap(t0), tick(0.14)); put(snap(t0) + 0.02, pop(820, 0.08))
put(snap(16.0), whoosh(0.25, False, 0.1))
# checklist / better than windows / RAM
card_in(19.3); [put(t0, pop(880 + 120 * i, 0.16)) for i, t0 in enumerate((21.94, 22.34, 22.82))]
put(23.36, stamp(0.45)); put(23.9, whoosh(0.18, True, 0.12)); put(24.0, chime((1568.0,), 0, 0.1, 0.5)); card_out(24.3, 0.1)
card_in(24.35, 0.18); put(24.9, riser(0.6, 0.06)); put(25.6, pop(500, 0.14)); card_out(26.75)
# day 4
put(snap(28.6) - 0.4, riser(0.4, 0.2)); put(snap(28.6), impact(0.6, 1.0)); put(snap(28.6), whoosh(0.4, True, 0.24)); card_in(28.62, 0.18)
put(29.05, pop(620, 0.16)); put(32.12, stamp(0.4)); card_out(33.2)
# terminal
card_in(33.7, 0.2)
for t0, dur in ((34.0, 0.35), (35.6, 0.35), (38.66, 0.25), (41.0, 0.25), (42.55, 0.35)):
    for i in range(int(dur / 0.04)): put(t0 + i * 0.04, tick(0.07))
for t0 in (35.5, 38.3, 40.2, 42.1): put(t0, chime((1318.5,), 0, 0.08, 0.4))
put(43.4, chime((1046.5, 1568.0), 0.05, 0.1, 0.6)); card_out(43.9)
put(snap(44.5), whoosh(0.25, True, 0.14)); put(snap(46.9), whoosh(0.22, False, 0.1))
# 30-day grid
card_in(47.15); [put(47.5 + i * 0.09, tick(0.05)) for i in range(10)]; put(48.6, pop(900, 0.18)); card_out(50.75)
# receipt
card_in(50.9, 0.18); [put(51.2 + i * 0.25, tick(0.1)) for i in range(3)]; put(53.1, stamp(0.7)); put(53.12, impact(0.4, 0.6)); card_out(53.85)
# tokens
card_in(54.0); put(55.28, whoosh(0.5, False, 0.12)); put(58.3, riser(0.9, 0.16)); put(59.2, pop(760, 0.18))
for i in range(3): put(62.2 + i * 0.12, pop(900 + 100 * i, 0.14))
card_out(63.45); put(snap(63.6), whoosh(0.25, True, 0.12))
# end card
put(snap(67.1) - 0.4, riser(0.4, 0.2)); put(snap(67.1), impact(0.6, 1.1)); card_in(67.1, 0.2)
put(67.5, chime((1046.5, 1318.5, 1568.0), 0.05, 0.12, 0.8)); put(67.86, pop(700, 0.14)); put(68.6, pop(1100, 0.2))

bed = bed[:int(SR * DUR)]
peak = np.max(np.abs(bed)); bed = bed / max(peak, 1e-9) * 0.9
st = np.stack([bed, np.concatenate([np.zeros(int(SR * .006)), bed[:-int(SR * .006)]]) * 0.92 + bed * 0.08], 1)
with wave.open(os.path.join(HERE, 'an', 'sfx.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())
print('sfx ok, peak', round(float(peak), 3))
