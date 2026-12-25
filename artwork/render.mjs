// Renders the 3D scenes in a hidden Chrome. Usage: node render.mjs laptop.day laptop.evening --scale=1 --samples=96
// To redo only part of a picture, add @left,top,width,height in pixels, then run: node patch.mjs
import { createServer } from 'node:http'; import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'; import { join } from 'node:path'; import { tmpdir } from 'node:os';
import esbuild from 'esbuild'; import puppeteer from 'puppeteer-core';
const args = process.argv.slice(2), opt = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('='))), list = args.filter((a) => !a.startsWith('--'));
const here = import.meta.dirname, js = (await esbuild.build({ entryPoints: [join(here, 'src/main.js')], bundle: true, format: 'esm', write: false, target: 'esnext', loader: { '.json': 'json' }, external: ['react', '@react-three/fiber'] })).outputFiles[0].text;
const server = createServer((q, s) => { const u = new URL(q.url, 'http://x');
  if (u.pathname === '/main.js') return s.setHeader('content-type', 'text/javascript').end(js);
  if (u.pathname.startsWith('/weights/')) return s.end(readFileSync(join(here, 'node_modules/oidn-weights', u.pathname.slice(9).replace(/[^\w.]/g, ''))));
  if (u.pathname === '/save') { const c = []; q.on('data', (d) => c.push(d)).on('end', () => { const n = u.searchParams.get('name').replace(/[^\w.-]/g, ''); writeFileSync(join(here, 'out', n + '.f32'), Buffer.concat(c)); writeFileSync(join(here, 'out', n + '.json'), JSON.stringify({ w: +u.searchParams.get('w'), h: +u.searchParams.get('h') })); s.end('ok'); }); return; }
  s.setHeader('content-type', 'text/html').end('<!doctype html><body><script type=module src=/main.js></script>'); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const profile = mkdtempSync(join(tmpdir(), 'bookcase-'));
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', userDataDir: profile, headless: true, protocolTimeout: 36e5, args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--disable-frame-rate-limit', '--disable-gpu-vsync'] });
try { const page = await browser.newPage(); page.on('console', (m) => console.log('  ', /deprecated|trackTimestamp/.test(m.text()) ? '' : m.text().slice(0, 400))); page.on('pageerror', (e) => console.log('ERR', e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction('window.ready', { timeout: 60000 });
  for (const job of list) console.log(job, JSON.stringify(await page.evaluate((o) => window.renderJob(o), { job, scale: +(opt.scale ?? 1), samples: +(opt.samples ?? 64), bounces: +(opt.bounces ?? 5) })));
} finally { await browser.close(); server.close(); try { rmSync(profile, { recursive: true, force: true }); } catch {} }
