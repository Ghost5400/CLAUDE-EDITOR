"""Day 3 prep: tight-cut MAIN.mp4 (pauses > 0.3 s shrunk to ~0.14 s) -> remotion/public/main.mp4 (1080x1920, 30 fps, with
original audio) + an/voice.wav, and muted 1080x1920 B-roll snippets -> remotion/public/b_*.mp4.  Cut map -> an/cut_map.json."""
import subprocess, json, os, re
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # day3-edit
ROOT = os.path.dirname(HERE)
PUB = os.path.join(HERE, 'remotion', 'public'); AN = os.path.join(HERE, 'an')
os.makedirs(PUB, exist_ok=True)
FF = 'ffmpeg'
SRC = os.path.join(ROOT, 'MAIN.mp4')
END = 83.30
KEEP_PAD = 0.07

# ---- silences in the narration
r = subprocess.run([FF, '-hide_banner', '-i', os.path.join(AN, 'MAIN.wav'), '-af', 'silencedetect=noise=-32dB:d=0.28',
                    '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', r)]
en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', r)]
segs, a = [], 0.0
for s, e in zip(st, en):
    if e - s < 0.30 or s >= END: continue
    segs.append((a, s + KEEP_PAD)); a = e - KEEP_PAD
segs.append((a, END))
segs = [(round(x, 3), round(y, 3)) for x, y in segs if y - x > 0.05]

GRADE = "eq=contrast=1.06:saturation=1.07:gamma=0.98,colorbalance=rs=0.025:bs=-0.03:rh=0.015:bh=-0.02,unsharp=5:5:0.3"
fc = []
for i, (x, y) in enumerate(segs):
    fc.append(f"[0:v]trim={x}:{y},setpts=PTS-STARTPTS,fps=30[v{i}]")
    fc.append(f"[0:a]atrim={x}:{y},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={y-x-0.015:.3f}:d=0.015[a{i}]")
fc.append(''.join(f'[v{i}][a{i}]' for i in range(len(segs))) + f'concat=n={len(segs)}:v=1:a=1[vc][ac]')
fc.append(f"[vc]scale=1080:1920:flags=lanczos,{GRADE},setsar=1,format=yuv420p[vo]")
fc.append("[ac]asplit=2[a1][a2]")
subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-stats', '-y', '-i', SRC, '-filter_complex', ';'.join(fc),
                '-map', '[vo]', '-map', '[a1]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '13', '-g', '15',
                '-c:a', 'aac', '-b:a', '256k', os.path.join(PUB, 'main.mp4'),
                '-map', '[a2]', '-c:a', 'pcm_s16le', '-ar', '48000', os.path.join(AN, 'voice.wav')], check=True)
t, marks = 0.0, []
for x, y in segs:
    marks.append(dict(t=round(t, 3), src=x, src_end=y)); t += y - x
json.dump(dict(segs=marks, dur=round(t, 3)), open(os.path.join(AN, 'cut_map.json'), 'w'), indent=1)
print(f'main cut: {len(segs)} segments, {t:.2f}s (from {END}s)')

# ---- B-roll snippets (muted). name: (clip, in, dur, landscape?)
BROLL = {
    'bios':   ('VID_20261203_141624', 1.70, 1.4, True),
    'gparted':('VID_20261203_141123', 29.2, 1.6, False),
    'logs':   ('VID_20261203_142311', 22.8, 1.6, False),
    'pcie':   ('VID_20261203_141402', 0.30, 1.6, False),
    'install':('VID_20261203_142311', 44.2, 2.0, False),
}
for name, (clip, ss, d, land) in BROLL.items():
    vf = ("crop=ih*9/16:ih," if land else "") + f"fps=30,scale=1080:1920:flags=lanczos,{GRADE},setsar=1,format=yuv420p"
    subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', '-ss', str(ss), '-i', os.path.join(ROOT, clip + '.mp4'),
                    '-t', str(d), '-an', '-vf', vf, '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-g', '10',
                    os.path.join(PUB, f'b_{name}.mp4')], check=True)
    print('broll', name)
