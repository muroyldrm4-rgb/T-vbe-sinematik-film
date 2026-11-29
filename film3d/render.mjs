// Kullanım:
//   node render.mjs                     -> out/tovbe_3d.mp4 (ses dahil)
//   node render.mjs --stills 3,12,24,33 -> out/kare_<sn>.jpg (kontrol kareleri)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(root, 'out');
fs.mkdirSync(outDir, { recursive: true });
const args = process.argv.slice(2);
const stillsArg = args.includes('--stills') ? args[args.indexOf('--stills') + 1] : null;

const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) {
    if (req.url === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(fs.readFileSync(path.join(root, 'index.html'))); }
    res.writeHead(404); return res.end();
  }
  res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' });
  res.end(fs.readFileSync(p));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 400, height: 700 } });
page.on('console', (m) => { if (m.type() === 'error') console.error('[sayfa]', m.text()); });
page.on('pageerror', (e) => console.error('[sayfa hatası]', e.message));
await page.goto(url);
await page.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
const film = await page.evaluate(() => window.FILM);

const grab = async (f) => Buffer.from((await page.evaluate((f) => window.renderFrame(f), f)).split(',')[1], 'base64');

if (stillsArg) {
  for (const s of stillsArg.split(',').map(Number)) {
    const t0 = Date.now();
    fs.writeFileSync(path.join(outDir, `kare_${s}.jpg`), await grab(Math.round(s * film.FPS)));
    console.log(`kare ${s}s (${Date.now() - t0} ms)`);
  }
} else {
  const audio = path.join(outDir, 'ses.wav');
  execFileSync('node', [path.join(root, 'audio.mjs'), audio], { stdio: 'inherit' });
  const mp4 = path.join(outDir, 'tovbe_3d.mp4');
  const ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(film.FPS), '-c:v', 'mjpeg', '-i', '-',
    '-i', audio,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', mp4], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < film.frames; f++) {
    const buf = await grab(f);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 60 === 0) console.log(`kare ${f}/${film.frames}  (${((Date.now() - t0) / 1000).toFixed(0)} sn)`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log('✅', path.relative(root, mp4));
}
await browser.close();
server.close();
