import puppeteer from 'puppeteer-core';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true,
  args: ['--allow-file-access-from-files', '--force-device-scale-factor=1'] });
const p = await b.newPage();
await p.setViewport({ width: 1080, height: 1920 });
await p.goto(pathToFileURL(path.join(here, 'thumb.html')).href);
await p.waitForFunction('window.READY === true');
await p.screenshot({ path: path.join(here, '..', '..', 'REEL_THUMBNAIL.png'), type: 'png' });
await b.close();
console.log('saved');
