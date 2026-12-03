"""Tone-map the HDR iPhone footage and cut it down to the tight edit -> cut.mp4 (1440x2560, 30fps)."""
import subprocess, json, imageio_ffmpeg, os
FF = imageio_ffmpeg.get_ffmpeg_exe()
SRC = '../DAY2.MOV'
# (in, out, note) in source seconds
SEGS = [(2.40, 51.30, 'full uncut talk from Okay so')]
SEGS_OLD = [
 (2.45, 4.92, 'okay so this is day 2 of using claude'),
 (6.58, 7.94, 'we have made a lot of changes'),
 (10.45, 14.74, 'this was the previous website ... new look'),
 (15.20, 18.55, 'a lot of problems, lagging too much'),
 (19.60, 21.30, 'load was very slow'),
 (21.74, 22.74, 'we have improved a lot'),
 (23.44, 27.86, 'my website was not loading well in (mobile)'),
 (27.86, 29.64, 'we also improved the UI UX design'),
 (34.26, 36.98, 'I am also thinking to switch from windows to linux'),
 (40.54, 42.32, 'it is helping me switch from windows to linux'),
 (42.40, 45.94, 'we will try switching within two days'),
 (46.64, 48.94, 'yeah thats what day 2 was about'),
 (49.40, 50.42, 'lets see how it goes'),
]
TM = ("zscale=t=linear:npl=300,format=gbrpf32le,zscale=p=bt709,tonemap=reinhard:param=0.6:desat=0,"
      "zscale=t=bt709:m=bt709:r=tv,format=yuv420p,eq=contrast=1.1:saturation=1.12")
fc = []
for i, (a, b, _) in enumerate(SEGS):
    d = b - a
    fc.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,fps=30[v{i}]")
    fc.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={d-0.03:.3f}:d=0.03[a{i}]")
fc.append(''.join(f'[v{i}][a{i}]' for i in range(len(SEGS))) + f'concat=n={len(SEGS)}:v=1:a=1[vc][ac]')
fc.append(f"[vc]{TM},scale=1440:2560:flags=lanczos,setsar=1[vo]")
subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-stats', '-y', '-i', SRC, '-filter_complex', ';'.join(fc),
    '-map', '[vo]', '-map', '[ac]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '13', '-pix_fmt', 'yuv420p',
    '-c:a', 'pcm_s16le', '-ar', '48000', 'full.mov'], check=True)
t = 0; marks = []
for a, b, n in SEGS:
    marks.append(dict(t=round(t, 3), src=a, note=n)); t += b - a
json.dump(dict(segs=marks, dur=round(t, 3)), open('full_map.json', 'w'), indent=1)
print('cut duration', round(t, 2))
