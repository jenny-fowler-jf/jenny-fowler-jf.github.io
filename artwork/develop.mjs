// Turns rendered light into pictures, like developing a photo. Quick look: node develop.mjs laptop
import { readFileSync } from 'node:fs'; import { join } from 'node:path'; import { createRequire } from 'node:module';
const sharp = createRequire(join(import.meta.dirname, '../package.json'))('sharp');
export const load = (n) => { const f = join(import.meta.dirname, 'out', n), { w, h } = JSON.parse(readFileSync(f + '.json')), b = readFileSync(f + '.f32'); return { w, h, d: new Float32Array(b.buffer, b.byteOffset, b.length / 4) }; };
// a filmic curve: soft highlights, gentle contrast
const curve = (x) => { x = Math.max(0, x); return (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); };
export function develop(layers, { exposure = 1, saturation = 1 } = {}) {
  const { w, h } = layers[0].img, out = Buffer.alloc(w * h * 3);
  for (let i = 0; i < w * h; i++) { const c = [0, 0, 0]; for (const { img, gain } of layers) for (let k = 0; k < 3; k++) c[k] += img.d[i * 4 + k] * gain[k] * exposure;
    const l = c[0] * .21 + c[1] * .72 + c[2] * .07; for (let k = 0; k < 3; k++) out[i * 3 + k] = 255 * Math.min(1, Math.pow(Math.min(1, curve((l + (c[k] - l) * saturation) * .8)), 1 / 2.2)); }
  return sharp(out, { raw: { width: w, height: h, channels: 3 } });
}
export const looks = {
  day: { day: [1, 1, 1], evening: [.05, .05, .05], exposure: 1.02 },
  golden: { day: [.6, .46, .37], evening: [.34, .36, .4], exposure: 1.1 },
  night: { day: [.045, .06, .095], evening: [.82, .86, .98], exposure: 1.1, saturation: .86 },
};
// Summer evenings are lighter, and there is no fire to brighten the room.
export const summerLooks = { ...looks, golden: { ...looks.golden, evening: [.4, .42, .46], exposure: 1.2 }, night: { day: [.07, .09, .13], evening: [1, 1.02, 1.1], exposure: 1.4, saturation: .86 } };
if (process.argv[1] === import.meta.filename) { const n = process.argv[2], day = load(n + '.day'); let eve; try { eve = load(n + '.evening'); } catch {}
  for (const [k, g] of Object.entries(looks)) if (eve || k === 'day') await develop([{ img: day, gain: g.day }, ...(eve ? [{ img: eve, gain: g.evening }] : [])], g).png().toFile(join(import.meta.dirname, 'out', `${n}-${k}.png`)); }
