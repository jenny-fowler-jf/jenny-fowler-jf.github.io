// Blends re-rendered parts (made with render.mjs job@left,top,width,height) into the full renders, with soft edges. Their edges should match the full render.
import { readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'; import { join } from 'node:path'; import { load } from './develop.mjs';
const out = join(import.meta.dirname, 'out'), soft = 14;
for (const f of readdirSync(out).filter((f) => /\.part-.*\.f32$/.test(f))) {
  const [, name, x0, y0] = f.match(/^(.*)\.part-(\d+)-(\d+)-/), full = load(name), part = load(f.slice(0, -4)), before = [0, 0];
  const d = Float32Array.from(full.d); for (let y = 0; y < part.h; y++) for (let x = 0; x < part.w; x++) { const i = ((y + +y0) * full.w + x + +x0) * 4, j = (y * part.w + x) * 4, edge = Math.min(x, part.w - 1 - x, y, +y0 + part.h >= full.h ? 1e9 : part.h - 1 - y), a = Math.min(1, edge / soft);
    for (let k = 0; k < 3; k++) { if (edge < soft) { before[0] += d[i + k]; before[1] += part.d[j + k]; } d[i + k] = d[i + k] * (1 - a) + part.d[j + k] * a; } }
  const ratio = before[1] / before[0]; if (!(ratio > .9 && ratio < 1.1)) { console.log(name, 'part does not match, left alone. Brightness ratio', ratio); continue; }
  writeFileSync(join(out, name + '.f32'), Buffer.from(d.buffer)); for (const e of ['.f32', '.json']) rmSync(join(out, f.slice(0, -4) + e)); console.log(name, 'patched', ratio.toFixed(3));
}
