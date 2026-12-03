"""Final composite: base + back text + person cut-out (matte) + front overlay; voice + ducked BGM + SFX.
usage: python compose.py [out.mp4] [--preview START DUR]"""
import subprocess, sys, os, json, imageio_ffmpeg
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
FF = imageio_ffmpeg.get_ffmpeg_exe()
O = lambda f: os.path.join(HERE, 'out', f)
OUT = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else os.path.join(ROOT, 'DAY2_REEL_FINAL_v2.mp4')
DUR = json.load(open(os.path.join(HERE, 'cues.json')))['dur']
BGM_OFFSET = 98.28       # track's 0.5s silence lands on "Windows" (33.88s), beat slams back on "Linux" (34.40s)
VOICE_OFFSET = 2.42      # reel_audio.wav (clean) : reel t=0 is source 2.40s; clean track lags camera by 20 ms

vf = ("[0:v]format=yuv420p,split=2[b0][b1];"
      "[2:v]format=gray,scale=1080:1920[m];"
      "[b1][m]alphamerge[person];"
      "[b0][1:v]overlay=format=auto[bb];"
      "[bb][person]overlay=format=auto[bp];"
      "[bp][3:v]overlay=format=auto,format=yuv420p[vout]")
af = (f"[4:a]aresample=48000,apad=whole_dur={DUR},highpass=f=70,"
      f"equalizer=f=3200:t=q:w=1.2:g=2.5,"
      f"acompressor=threshold=-20dB:ratio=2.5:attack=8:release=150:makeup=2,asplit=2[voice][vsc];"
      f"[5:a]aresample=48000,atrim=0:{DUR},asetpts=PTS-STARTPTS,volume=0.40,afade=t=out:st={DUR-1.4}:d=1.4[b];"
      f"[b][vsc]sidechaincompress=threshold=0.035:ratio=5:attack=15:release=300[bd];"
      f"[6:a]aresample=48000,volume=0.42[s];"
      f"[voice][bd][s]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.93,"
      f"loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[aout]")
pre = []
if '--preview' in sys.argv:
    i = sys.argv.index('--preview'); pre = ['-ss', sys.argv[i + 1], '-t', sys.argv[i + 2]]
cmd = [FF, '-hide_banner', '-loglevel', 'error', '-stats', '-y',
       '-i', O('base.mov'), '-i', O('back.mov'), '-i', O('matte.mov'), '-i', O('front.mov'),
       '-ss', str(VOICE_OFFSET), '-i', os.path.join(ROOT, 'reel_audio.wav'), '-ss', str(BGM_OFFSET), '-i', os.path.join(ROOT, 'MUSIC.m4a'), '-i', O('sfx.wav'),
       '-filter_complex', vf + ';' + af, '-map', '[vout]', '-map', '[aout]', '-t', str(DUR), *pre,
       '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '30',
       '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', OUT]
print('->', OUT)
subprocess.run(cmd, check=True)
print('done', OUT)
