// render.mjs — render a frame range of a Three.js scene.html in headless Chrome.
// Used locally AND on GitHub Actions (see .github/workflows/render.yml).
//
// Env vars:
//   SCENE   scene folder name under scenes/   (default: test-globe)
//   FPS     frames per second                (default: 24)
//   DUR     duration in seconds              (default: 8)
//   START   first frame index (inclusive)    (default: 0)
//   END     last frame index (exclusive)     (default: FPS*DUR)
//   WIDTH   viewport width                   (default: 810)
//   HEIGHT  viewport height                  (default: 1440)
//   OUT     output frames folder             (default: frames)
//   CHROME_PATH  optional explicit Chrome executable (local use)
//
// Scene contract: scene.html must set window.__ready = true when loaded and
// expose window.renderFrame(tSeconds) which draws exactly one frame at time t.
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const SCENE = process.env.SCENE || 'test-globe';
const FPS = parseFloat(process.env.FPS || '24');
const DUR = parseFloat(process.env.DUR || '8');
const WIDTH = parseInt(process.env.WIDTH || '810', 10);
const HEIGHT = parseInt(process.env.HEIGHT || '1440', 10);
const OUT = process.env.OUT || 'frames';
const total = Math.round(FPS * DUR);
const START = parseInt(process.env.START || '0', 10);
const END = parseInt(process.env.END || String(total), 10);

const sceneFile = path.join(dir, 'scenes', SCENE, 'scene.html');
if (!fs.existsSync(sceneFile)) {
  console.error('Scene not found:', sceneFile);
  process.exit(1);
}
console.log(`scene=${SCENE} fps=${FPS} dur=${DUR} frames ${START}..${END - 1} of ${total} ${WIDTH}x${HEIGHT}`);

const launchOpts = {
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader',
         '--enable-unsafe-swiftshader', '--hide-scrollbars',
         '--force-color-profile=srgb', '--allow-file-access-from-files'],
};
if (process.env.CHROME_PATH) launchOpts.executablePath = process.env.CHROME_PATH;

const browser = await puppeteer.launch(launchOpts);
const page = await browser.newPage();
await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
page.on('console', m => console.log('[page]', m.type(), m.text()));
page.on('pageerror', e => { console.log('[pageerror]', e.message); });
await page.goto('file://' + sceneFile, { waitUntil: 'load', timeout: 180000 });
await page.waitForFunction('window.__ready === true', { timeout: 120000 });

const cdp = await page.createCDPSession();
const outDir = path.join(dir, OUT);
fs.mkdirSync(outDir, { recursive: true });
const t0 = Date.now();
for (let i = START; i < END; i++) {
  const f = path.join(outDir, `f${String(i).padStart(5, '0')}.jpg`);
  if (!fs.existsSync(f)) {
    await page.evaluate((tt) => window.renderFrame(tt), i / FPS);
    const { data } = await cdp.send('Page.captureScreenshot',
      { format: 'jpeg', quality: 92, captureBeyondViewport: false, fromSurface: true });
    fs.writeFileSync(f, Buffer.from(data, 'base64'));
  }
  if ((i - START) % 24 === 0) {
    console.log(`frame ${i}/${total} elapsed ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
}
console.log(`done chunk ${START}..${END - 1} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
await browser.close();
