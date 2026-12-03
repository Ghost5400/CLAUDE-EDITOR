// Renders overlay.html frame-by-frame (transparent) with headless Edge.
//   node render.mjs front|back                -> out/front.mov / out/back.mov (PNG codec, RGBA)
//   node render.mjs front --stills 0.6,22.9   -> stills/front_<t>.png
import puppeteer from 'puppeteer-core';
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const FPS = 30;
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const FFMPEG = execSync('python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"').toString().trim();

const args = process.argv.slice(2);
const layer = args[0] === 'back' ? 'back' : 'front';
const opt = k => args.includes(k) ? args[args.indexOf(k) + 1] : null;
const stillsArg = opt('--stills');
const rangeArg = opt('--range') ? opt('--range').split(',').map(Number) : null;

const browser = await puppeteer.launch({
  executablePath: EDGE, headless: true,
  args: ['--allow-file-access-from-files', '--force-device-scale-factor=1', '--hide-scrollbars', '--disable-gpu-vsync'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
page.on('pageerror', e => console.error('PAGE ERROR', e.message));
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.error('CONSOLE', m.text()); });
await page.goto(pathToFileURL(path.join(here, 'overlay.html')).href + '?layer=' + layer);
await page.waitForFunction('window.READY === true', { timeout: 60000 });
const DURATION = await page.evaluate('window.DURATION');
const seek = t => page.evaluate(x => window.seek(x), t);
const shot = () => page.screenshot({ type: 'png', omitBackground: true, optimizeForSpeed: true });

if (stillsArg) {
  fs.mkdirSync(path.join(here, 'stills'), { recursive: true });
  for (const t of stillsArg.split(',').map(Number).sort((a, b) => a - b)) {
    await seek(t);
    fs.writeFileSync(path.join(here, 'stills', `${layer}_${t.toFixed(2)}.png`), await shot());
  }
  console.log('stills done');
} else {
  fs.mkdirSync(path.join(here, 'out'), { recursive: true });
  const [a, b] = rangeArg || [0, DURATION];
  const n0 = Math.round(a * FPS), n1 = Math.round(b * FPS);
  const outFile = path.join(here, 'out', `${layer}.mov`);
  const ff = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png',
    '-framerate', String(FPS), '-i', '-', '-c:v', 'qtrle', '-pix_fmt', 'argb', outFile], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = n0; f < n1; f++) {
    await seek(f / FPS);
    const buf = await shot();
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`${layer} frame ${f}/${n1}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log('overlay written', outFile, ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
await browser.close();
