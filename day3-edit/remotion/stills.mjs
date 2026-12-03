// node stills.mjs 0.6,4.2,...  -> out/stills/s_<t>.png and out/sheet.png (one bundle, many stills)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path'; import fs from 'node:fs'; import {execFileSync} from 'node:child_process';
const ts = process.argv[2].split(',').map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const comp = await selectComposition({serveUrl, id: 'Day3', chromiumOptions: {gl: 'angle'}});
fs.mkdirSync('out/stills', {recursive: true});
const files = [];
for (const t of ts) {
  const f = `out/stills/s_${t.toFixed(2)}.png`;
  await renderStill({composition: comp, serveUrl, output: f, frame: Math.round(t * 30), chromiumOptions: {gl: 'angle'}});
  files.push(f);
}
const args = ['-v', 'error', '-y'];
files.forEach(f => args.push('-i', f));
const cols = Math.min(6, files.length), rows = Math.ceil(files.length / cols);
const fc = files.length < 2 ? '' : files.map((f, i) => `[${i}:v]scale=360:640,drawtext=text='${ts[i].toFixed(2)}':fontcolor=cyan:fontsize=26:x=6:y=6:fontfile=out/arialbd.ttf[v${i}]`).join(';')
  + ';' + files.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${files.length}:layout=` +
  files.map((_, i) => `${(i % cols) * 360}_${Math.floor(i / cols) * 640}`).join('|') + `:fill=black[o]`;
args.push('-filter_complex', fc, '-map', '[o]', 'out/sheet.png');
execFileSync('ffmpeg', args); console.log('sheet ok');
