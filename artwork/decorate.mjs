// Turns rendered decorations into pictures for the website.
// First: node render.mjs deco.christmas-wreath deco.christmas-wreath-night --samples=64   Then: node decorate.mjs
import { existsSync, mkdirSync, readdirSync } from 'node:fs'; import { join } from 'node:path'; import { createRequire } from 'node:module';
import { load } from './develop.mjs';
const here = import.meta.dirname, sharp = createRequire(join(here, '../package.json'))('sharp');
const curve = (x) => (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), srgb = (x) => 255 * Math.min(1, Math.pow(Math.min(1, curve(Math.max(0, x))), 1 / 2.2));
for (const file of readdirSync(join(here, 'out')).filter((f) => /^deco\.[\w-]+\.json$/.test(f))) {
  const name = file.slice(5, -5), [set, ...rest] = name.split('-'), folder = join(here, '../src/decorations', set); mkdirSync(folder, { recursive: true });
  const { w, h, d } = load('deco.' + name), o = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) { for (let k = 0; k < 3; k++) o[i * 4 + k] = srgb(d[i * 4 + k]); o[i * 4 + 3] = 255 * Math.min(1, Math.max(0, d[i * 4 + 3])); }
  await sharp(o, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 84, alphaQuality: 90 }).toFile(join(folder, rest.join('-') + '.webp'));
}
console.log('Decorations updated');
