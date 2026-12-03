"""Person matte (rembg u2net_human_seg) for the 'text behind you' windows.
Reads out/base.mov (1080x1920) and writes out/matte.mov (gray, full length, black outside windows)."""
import subprocess, sys, json, os, numpy as np, imageio_ffmpeg
from PIL import Image, ImageFilter
from rembg import new_session, remove

HERE = os.path.dirname(os.path.abspath(__file__))
FF = imageio_ffmpeg.get_ffmpeg_exe()
W, H, FPS = 1080, 1920, 30
cfg = json.load(open(os.path.join(HERE, 'cues.json')))
WINS = cfg['behind']            # [[t0, t1], ...] seconds
DUR = cfg['dur']
N = int(round(DUR * FPS))
sess = new_session('u2net_human_seg')

def frames(t0, n):
    p = subprocess.Popen([FF, '-hide_banner', '-loglevel', 'error', '-ss', f'{t0:.4f}', '-i', os.path.join(HERE, 'out', 'base.mov'),
                          '-frames:v', str(n), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    for _ in range(n):
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        yield np.frombuffer(b, np.uint8).reshape(H, W, 3)
    p.stdout.close(); p.wait()

need = {}
for a, b in WINS:
    f0, f1 = int(a * FPS), int(np.ceil(b * FPS))
    prev = None
    for i, fr in enumerate(frames(f0 / FPS, f1 - f0)):
        small = Image.fromarray(fr).resize((540, 960), Image.BILINEAR)
        m = np.asarray(remove(small, session=sess, only_mask=True, post_process_mask=True), np.float32)
        prev = m if prev is None else prev * 0.35 + m * 0.65          # temporal smoothing vs flicker
        mi = Image.fromarray(prev.clip(0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
        mi = mi.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(2.2))
        need[f0 + i] = mi.tobytes()
        if i % 20 == 0: print(f'matte {a:.2f}-{b:.2f}: {i}/{f1-f0}', flush=True)

out = subprocess.Popen([FF, '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', f'{W}x{H}',
                        '-framerate', str(FPS), '-i', '-', '-c:v', 'libx264', '-qp', '0', '-pix_fmt', 'yuv420p',
                        os.path.join(HERE, 'out', 'matte.mov')], stdin=subprocess.PIPE)
black = bytes(W * H)
for f in range(N):
    out.stdin.write(need.get(f, black))
out.stdin.close(); out.wait()
print('matte done', len(need), 'frames')
