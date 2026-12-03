"""Camera work on the cut footage -> out/base.mov (1080x1920, 30fps): punch-ins, slow push-ins,
zoom-through after takeovers, shake on hits, final grade. All timings from cues.json."""
import subprocess, json, os, imageio_ffmpeg
HERE = os.path.dirname(os.path.abspath(__file__))
FF = imageio_ffmpeg.get_ffmpeg_exe()
c = json.load(open(os.path.join(HERE, 'cues.json')))
DUR, CUT = c['dur'], c['cut_dur']

z = ['1.05']
z += [f'if(gte(it,{t}),{a}*exp(-4*(it-{t})),0)' for t, a in c['punch']]                  # snap punch-ins
z += ['0.045*pow(sin(PI*(it+0.25)/8.56),2)']   # slow continuous 'breathing' push, one cycle per 4 bars (112 BPM)
z += [f'if(gte(it,{t}),0.30*exp(-6*(it-{t})),0)' for t in c['zoomin']]                    # zoom-through out of takeovers
Z = '+'.join(z)
def shake(ph):
    return '+'.join(f'if(between(it,{t},{t+0.45}),{a}*sin(it*93+{ph})*exp(-8*(it-{t})),0)' for t, a in c['shake']) or '0'
X = f"max(0,min(iw-iw/zoom,(iw-iw/zoom)/2+{shake(0)}))"
Y = f"max(0,min(ih-ih/zoom,(ih-ih/zoom)*0.42+{shake(1.3)}))"
vf = (f"[0:v]tpad=stop_mode=clone:stop_duration={DUR-CUT+0.5:.2f},"
      f"zoompan=z='{Z}':x='{X}':y='{Y}':d=1:s=1080x1920:fps=30,"
      f"eq=contrast=1.05:saturation=1.08:gamma=0.98,"
      f"colorbalance=rs=0.03:gs=0.0:bs=-0.04:rh=0.02:bh=-0.03,unsharp=5:5:0.35,setsar=1,trim=0:{DUR}[v]")
subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-stats', '-y', '-i', os.path.join(HERE, 'full.mov'),
                '-filter_complex', vf, '-map', '[v]', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '12',
                '-pix_fmt', 'yuv420p', os.path.join(HERE, 'out', 'base.mov')], check=True)
print('base done')
