// Develops the renders into the pictures the website uses. Usage: node publish.mjs
import { mkdirSync, existsSync } from 'node:fs'; import { join } from 'node:path'; import { createRequire } from 'node:module';
import { load, develop, looks, summerLooks } from './develop.mjs'; import { layouts } from './src/layouts.js'; import { fbm } from './src/noise.js';
const here = import.meta.dirname, sharp = createRequire(join(here, '../package.json'))('sharp'), out = (f) => join(here, 'out', f), to = join(here, '../src/themes/cottage/pictures'), objects = join(here, '../src/content/objects'); mkdirSync(to, { recursive: true });
const curve = (x) => (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), srgb = (x) => 255 * Math.min(1, Math.pow(Math.min(1, curve(Math.max(0, x))), 1 / 2.2));
for (const name of Object.keys(layouts)) for (const version of ['', '.garland', '.summer']) { // the seasonal versions come from versions.sh
  if (!existsSync(out(name + '.evening' + version + '.f32'))) continue;
  const day = load(name + '.day' + version), eve = load(name + '.evening' + version), L = layouts[name], panes = name + '.mask' + (version === '.summer' ? version : ''), mask = L.window && existsSync(out(panes + '.f32')) ? load(panes) : null;
  for (const [phase, g] of Object.entries(version === '.summer' ? summerLooks : looks)) {
    const image = develop([{ img: day, gain: g.day }, { img: eve, gain: g.evening }], g), { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
    if (mask && mask.w === info.width) { const ppm = info.width / (L.image[1] - L.image[0]), size = Math.round(1.32 * ppm), lx = Math.round((L.window.x - .66 - L.image[0]) * ppm), ly = Math.round((L.image[3] - 2.17) * ppm), lake = await sharp(out(`lake-${phase}.png`)).resize(size, size).removeAlpha().raw().toBuffer();
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const i = (y + ly) * info.width + x + lx, m = Math.min(1, Math.max(0, mask.d[i * 4])); if (m > .004) for (let k = 0; k < 3; k++) data[i * 3 + k] = data[i * 3 + k] * (1 - m) + lake[(y * size + x) * 3 + k] * m; } }
    await sharp(data, { raw: { width: info.width, height: info.height, channels: 3 } }).sharpen({ sigma: .6, m1: .4, m2: .8 }).webp({ quality: 82, effort: 5 }).toFile(join(to, `room-${name}-${phase}${version.replace('.', '-')}.webp`));
  }
}
for (const version of ['', '.summer']) if (existsSync(out('wide.mask' + version + '.f32'))) { const m = load('wide.mask' + version), L = layouts.wide, ppm = m.w / (L.image[1] - L.image[0]), [a, b, c, d] = L.window.glass, box = { left: Math.round((a - L.image[0]) * ppm), top: Math.round((L.image[3] - d) * ppm), width: Math.round((b - a) * ppm), height: Math.round((d - c) * ppm) }, px = Buffer.alloc(m.w * m.h * 4);
  for (let i = 0; i < m.w * m.h; i++) px[i * 4 + 3] = 255 * Math.min(1, Math.max(0, m.d[i * 4]));
  await sharp(px, { raw: { width: m.w, height: m.h, channels: 4 } }).extract(box).webp({ quality: 80 }).toFile(join(to, `window-panes${version.replace('.', '-')}.webp`)); } // the sun only shows through these
const cut = (n) => { const { w, h, d } = load('thing.' + n), o = Buffer.alloc(w * h * 4); for (let i = 0; i < w * h; i++) { for (let k = 0; k < 3; k++) o[i * 4 + k] = srgb(d[i * 4 + k]); o[i * 4 + 3] = 255 * Math.min(1, Math.max(0, d[i * 4 + 3])); } return sharp(o, { raw: { width: w, height: h, channels: 4 } }); };
for (const n of ['globe', 'map', 'suitcase', 'goggles']) await cut(n).webp({ quality: 86 }).toFile(join(objects, n + '.webp'));
const s = load('thing.spines'), unit = s.w / 4.3; for (let i = 0; i < 4; i++) { // brighten so the tint stays true
  const crop = { left: Math.round((i * 1.1 + .012) * unit), top: 4, width: Math.round(.976 * unit), height: s.h - 8 }, img = await cut('spines').extract(crop).removeAlpha().greyscale().linear(1.14, 0).resize(240, 720, { fit: 'fill' }).png().toBuffer();
  await sharp(img).webp({ quality: 84 }).toFile(join(to, `spine-${i}.webp`)); await sharp(img).rotate(90).webp({ quality: 84 }).toFile(join(to, `spine-${i}-flat.webp`)); }
for (let f = 0; f < 3; f++) await sharp(out(`flames-${f}.png`)).webp({ quality: 82 }).toFile(join(to, `flames-${f}.webp`));
const P = 512, paper = Buffer.alloc(P * P * 3); for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { const k = .955 + (fbm(x / P, y / P, 4, 4, 5, 3) - .5) * .07 + (fbm(x / P, y / P, 170, 170, 2, 5) - .5) * .06; paper.set([252 * k, 244 * k, 226 * k], (y * P + x) * 3); } await sharp(paper, { raw: { width: P, height: P, channels: 3 } }).webp({ quality: 80 }).toFile(join(to, 'paper.webp'));
// Leather for book covers: a repeating pebbled grain, lit from the top left
{ const N = 512, height = (x, y) => { const a = fbm(x / N, y / N, 58, 58, 2, 21), b = fbm(x / N, y / N, 118, 118, 2, 22); return Math.pow(Math.abs(a - .5) * 2, .6) * 1.1 + b * .5; }, hide = Buffer.alloc(N * N), at = (x, y) => height((x + N) % N, (y + N) % N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const light = (at(x + 1, y) - at(x - 1, y)) + (at(x, y + 1) - at(x, y - 1)); hide[y * N + x] = Math.max(0, Math.min(255, 214 + light * 46 + (fbm(x / N, y / N, 3, 3, 3, 23) - .5) * 44)); }
  await sharp(hide, { raw: { width: N, height: N, channels: 1 } }).webp({ quality: 80 }).toFile(join(to, 'leather.webp')); }
console.log('Pictures updated');
