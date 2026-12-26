// Pre-renders the light-theme background textures (SVG filters in
// src/design/theme/textures/*.svg) into WebP images.
//
// Why: an SVG filter (feTurbulence + lighting) is re-rasterised on the main
// thread every time it is painted at a new size or after a theme switch —
// 200–500 ms on a laptop, seconds on a phone. A WebP decodes in a few ms.
//
// Needs a Chromium browser (Edge or Chrome) for exact SVG-filter rendering;
// WebP encoding uses @napi-rs/canvas (already a dependency).
//   node scripts/render-theme-textures.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createCanvas, loadImage } from '@napi-rs/canvas';

const DIR = fileURLToPath(new URL('../src/design/theme/textures/', import.meta.url));
const BROWSERS = [
  process.env.CHROME_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const browser = BROWSERS.find((p) => existsSync(p));
if (!browser) throw new Error('No Chromium browser found; set CHROME_PATH');

const url = (f) => pathToFileURL(join(DIR, f)).href;
const page = (w, h, body, css = '') => `<!doctype html><html><head><style>
  html, body { margin: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: transparent; }
  ${css}
</style></head><body>${body}</body></html>`;

// name, width, height, html, webp quality, alpha?
const JOBS = [
  ['paper', 700, 700, page(700, 700, '<div class="t"></div>', `.t { width: 700px; height: 700px;
     background: url("${url('paper.svg')}") 0 0 / 700px 700px, #f6f6f4; background-blend-mode: multiply; }`), 80],
  ['clouds-far', 1200, 760, page(1200, 760, `<img src="${url('clouds-far.svg')}" width="1200" height="760">`), 78, true],
  ['clouds-near', 1600, 900, page(1600, 900, `<img src="${url('clouds-near.svg')}" width="1600" height="900">`), 78, true],
  ['silk-a', 1000, 1000, page(1000, 1000, `<img src="${url('silk-a.svg')}" width="1000" height="1000">`), 80],
  ['silk-b', 1000, 1000, page(1000, 1000, `<img src="${url('silk-b.svg')}" width="1000" height="1000">`), 80],
  // marble: one big untiled sheet, rotated so the veins run diagonally, baked
  // into a cover image (no tile seams, no rotated oversized layer at runtime)
  ['marble', 1920, 1200, page(1920, 1200,
    `<div class="m">${readFileSync(join(DIR, 'marble.svg'), 'utf8').replace('width="900" height="900"', 'width="2600" height="2600"')}</div>`, `
     body { background: #f7f7f6; position: relative; }
     .m { position: absolute; left: 50%; top: 50%; width: 2600px; height: 2600px;
          transform: translate(-50%, -50%) rotate(-24deg); }
     .m svg { display: block; }`), 80],
  ['arch', 1000, 1500, page(1000, 1500, `<img src="${url('arch.svg')}" width="1000" height="1500">`), 82, true],
];

const tmp = mkdtempSync(join(tmpdir(), 'ubt-tex-'));
const kb = (f) => `${Math.round(statSync(f).size / 1024)} KB`;
try {
  for (const [name, w, h, html, quality] of JOBS) {
    const htmlFile = join(tmp, `${name}.html`);
    const png = join(tmp, `${name}.png`);
    writeFileSync(htmlFile, html);
    execFileSync(browser, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
      '--default-background-color=00000000', '--allow-file-access-from-files',
      '--virtual-time-budget=4000', `--window-size=${w},${h}`, `--screenshot=${png}`, pathToFileURL(htmlFile).href,
    ], { stdio: 'ignore', timeout: 60000 });
    const img = await loadImage(readFileSync(png));
    const canvas = createCanvas(w, h);
    canvas.getContext('2d').drawImage(img, 0, 0, w, h);
    const out = join(DIR, `${name}.webp`);
    writeFileSync(out, await canvas.encode('webp', quality));
    console.log(`${name}.webp ${w}x${h} ${kb(out)}`);
  }

  // Small thumbnails for the appearance picker (2x of 120x58).
  const TW = 240, TH = 116;
  const thumb = async (name, draw) => {
    const c = createCanvas(TW, TH);
    await draw(c.getContext('2d'));
    const out = join(DIR, `thumb-${name}.webp`);
    writeFileSync(out, await c.encode('webp', 82));
    console.log(`thumb-${name}.webp ${kb(out)}`);
  };
  const load = (f) => loadImage(readFileSync(join(DIR, f)));
  await thumb('paper', async (x) => x.drawImage(await load('paper.webp'), 0, 0, 480, 480));
  await thumb('marble', async (x) => x.drawImage(await load('marble.webp'), 0, 0, 480, 300));
  await thumb('silk', async (x) => x.drawImage(await load('silk-a.webp'), 0, 0, 400, 400));
  await thumb('clouds', async (x) => {
    const g = x.createLinearGradient(0, 0, 0, TH);
    g.addColorStop(0, '#bccadc'); g.addColorStop(1, '#e9eef4');
    x.fillStyle = g; x.fillRect(0, 0, TW, TH);
    x.globalAlpha = 0.8; x.drawImage(await load('clouds-far.webp'), 0, 0, 380, 240);
    x.globalAlpha = 1; x.drawImage(await load('clouds-near.webp'), -160, -110, 560, 315);
  });
  await thumb('classic', async (x) => {
    const g = x.createLinearGradient(0, 0, 0, TH);
    g.addColorStop(0, '#ecedef'); g.addColorStop(1, '#f6f6f5');
    x.fillStyle = g; x.fillRect(0, 0, TW, TH);
    x.drawImage(await load('arch.webp'), TW - 100, -6, 92, 138);
  });
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
