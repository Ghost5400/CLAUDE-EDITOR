"""Final mux: Remotion video (stream copy, no re-encode) + MAIN's own voice (tight cut) + SFX bed (+ optional ducked music).
usage: python compose.py [--no-music | --music path.mp3 --music-offset 2.608]  -> ../../DAY3_REEL_FINAL.mp4"""
import subprocess, sys, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))     # day3-edit
ROOT = os.path.dirname(HERE)
VID = os.path.join(HERE, 'remotion', 'out', 'day3_video.mp4')
OUT = os.path.join(ROOT, 'DAY3_REEL_FINAL.mp4')
DUR = 69.4
opt = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
music = None if '--no-music' in sys.argv else opt('--music', os.path.join(ROOT, 'assets', 'music_slim_shady.mp3'))
moff = float(opt('--music-offset', 2.608))      # downbeat on the Linux reveal (6.58 s) - see remotion/src/kit.tsx

ins = ['-i', VID, '-i', os.path.join(HERE, 'an', 'voice.wav'), '-i', os.path.join(HERE, 'an', 'sfx.wav')]
af = (f"[1:a]aresample=48000,apad=whole_dur={DUR},highpass=f=70,equalizer=f=3200:t=q:w=1.2:g=2.5,"
      f"acompressor=threshold=-20dB:ratio=2.5:attack=8:release=150:makeup=2,asplit=2[voice][vsc];"
      f"[2:a]aresample=48000,volume=0.32[s];")
if music:
    ins += ['-ss', str(moff), '-i', music]
    af += (f"[3:a]aresample=48000,atrim=0:{DUR},asetpts=PTS-STARTPTS,equalizer=f=2000:t=q:w=1.0:g=-4,volume=0.25,afade=t=in:d=0.05,afade=t=out:st={DUR-1.6}:d=1.6[b];"
           f"[b][vsc]sidechaincompress=threshold=0.025:ratio=8:attack=10:release=260:makeup=1[bd];"
           f"[voice][bd][s]amix=inputs=3:normalize=0:duration=first,")
else:
    af += "[vsc]anullsink;[voice][s]amix=inputs=2:normalize=0:duration=first,"
af += "alimiter=limit=0.93,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[aout]"
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-stats', '-y', *ins, '-filter_complex', af,
                '-map', '0:v', '-map', '[aout]', '-t', str(DUR), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k',
                '-movflags', '+faststart', OUT], check=True)
print('done', OUT)
