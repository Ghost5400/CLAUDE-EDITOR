"""Final composite: base video (zoom punches / shake / grade) + overlay.mov + voice/BGM/SFX mix.
usage: python compose.py [out.mp4] [--preview START DUR]"""
import subprocess, sys, os, imageio_ffmpeg

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FF = imageio_ffmpeg.get_ffmpeg_exe()
SRC = os.path.join(ROOT, 'REEL.mp4')
BGM = os.path.join(ROOT, 'Yeat - Money So Big (Instrumental_TikTok Remix).m4a')
OVL = os.path.join(HERE, 'out', 'overlay.mov')
SFX = os.path.join(HERE, 'out', 'sfx.wav')
OUT = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else os.path.join(ROOT, 'REEL_EDIT_FINAL.mp4')

DUR = 71.6
BGM_OFFSET = 24.79          # music silence-break lands on "...one DAY" (22.77s) and after "Bye" (69.76s)
PUNCH = [5.59, 13.99, 25.11, 29.59, 34.71, 37.99, 42.31, 46.43, 54.25, 56.87, 67.51]

z = ['1.04', '0.16*exp(-5*it)']
z += [f'if(gte(it,{t}),0.06*exp(-7*(it-{t})),0)' for t in PUNCH]
z += ['if(between(it,18.6,22.77),0.12*(it-18.6)/4.17,0)', 'if(gte(it,22.77),0.15*exp(-5*(it-22.77)),0)',
      'if(between(it,65.8,69.76),0.08*(it-65.8)/3.96,0)', 'if(gte(it,69.76),0.14*exp(-5*(it-69.76)),0)']
Z = '+'.join(z)
def shake(axis_phase):
    return '+'.join(f'if(between(it,{t},{t+0.5}),{a}*sin(it*{w}+{axis_phase})*exp(-8*(it-{t})),0)'
                    for t, a, w in [(22.77, 22, 95), (69.76, 20, 90), (0.48, 10, 100)])
X = f"max(0,min(iw-iw/zoom,(iw-iw/zoom)/2+{shake(0)}))"
Y = f"max(0,min(ih-ih/zoom,(ih-ih/zoom)/2+{shake(1.3)}))"

vf = (f"[0:v]tpad=stop_mode=clone:stop_duration=1.3,scale=1440:2560:flags=lanczos,"
      f"zoompan=z='{Z}':x='{X}':y='{Y}':d=1:s=1080x1920:fps=30,"
      f"eq=contrast=1.07:saturation=1.18:gamma=0.98,unsharp=5:5:0.4,setsar=1[base];"
      f"[base][1:v]overlay=format=auto:shortest=0[vout]")
af = (f"[0:a]aresample=48000,apad=whole_dur={DUR},highpass=f=80,"
      f"acompressor=threshold=-22dB:ratio=3:attack=5:release=120:makeup=3,asplit=2[voice][vsc];"
      f"[2:a]aresample=48000,atrim=0:{DUR},asetpts=PTS-STARTPTS,volume=0.40,afade=t=out:st={DUR-0.6}:d=0.6[b];"
      f"[b][vsc]sidechaincompress=threshold=0.035:ratio=5:attack=15:release=350[bd];"
      f"[3:a]volume=0.5[s];"
      f"[voice][bd][s]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.93,"
      f"loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[aout]")

pre = []
if '--preview' in sys.argv:
    i = sys.argv.index('--preview'); s, d = sys.argv[i+1], sys.argv[i+2]
    pre = ['-ss', s, '-t', d]

cmd = [FF, '-hide_banner', '-loglevel', 'error', '-stats', '-y',
       '-i', SRC, '-i', OVL, '-ss', str(BGM_OFFSET), '-i', BGM, '-i', SFX,
       '-filter_complex', vf + ';' + af, '-map', '[vout]', '-map', '[aout]', '-t', str(DUR), *pre,
       '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '30',
       '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', OUT]
print(' '.join(cmd[:4]), '...', OUT)
subprocess.run(cmd, check=True)
print('done', OUT)
