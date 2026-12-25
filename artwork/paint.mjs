// Paints the lake view and the flames, pixel by pixel. Usage: node paint.mjs
import { fbm, noise, rng } from './src/noise.js'; import { createRequire } from 'node:module'; import { join } from 'node:path';
const sharp = createRequire(join(import.meta.dirname, '../package.json'))('sharp'), out = (f) => join(import.meta.dirname, 'out', f);
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), cl = (x) => Math.min(1, Math.max(0, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const phases = {
  day: { top: [104, 152, 196], low: [218, 230, 233], haze: [186, 204, 212], near: [84, 108, 66], rock: [146, 140, 116], cloud: [250, 250, 248], light: 1, water: [92, 128, 142] },
  golden: { top: [112, 132, 168], low: [250, 200, 146], haze: [226, 178, 150], near: [92, 82, 50], rock: [170, 120, 84], cloud: [255, 206, 170], light: .95, water: [128, 118, 124] },
  night: { top: [9, 14, 30], low: [30, 42, 66], haze: [26, 37, 58], near: [9, 15, 19], rock: [18, 25, 38], cloud: [34, 44, 64], light: .5, water: [12, 20, 34] },
};
const W = 1000, H = 1000, HOR = .60; // the water line, measured from the top
const ridges = [ { y: .335, a: .17, f: 3, d: .84, s: 5 }, { y: .40, a: .16, f: 4, d: .62, s: 12 }, { y: .475, a: .13, f: 5, d: .38, s: 23 }, { y: .55, a: .07, f: 7, d: .16, s: 37 } ];
const heights = ridges.map((r) => Float32Array.from({ length: W }, (_, x) => { const u = x / W; let h = fbm(u, .5, r.f, 3, 7, r.s); h = Math.pow(h, 1.15); return r.y - (h - .42) * r.a * 2.1 + (r.s === 37 ? -Math.abs(u - .62) * .06 : 0); }));
const random = rng(77), trees = Array.from({ length: 11 }, (_, i) => ({ x: i < 5 ? random() * .22 : .78 + random() * .26, h: .24 + random() * .3, w: .1 + random() * .05, s: i })).sort((a, b) => a.h - b.h);
const land = (x, y, P) => { // colour above the water line
  const u = x / W; let c = mix(P.top, P.low, Math.pow(cl(y / .5), .8)); const cloud = ss(.5, .74, fbm(u + 1, y * 1.6 + 1, 4, 9, 6, 90)) * (1 - ss(.25, .48, y)); c = mix(c, P.cloud, cloud * .72);
  ridges.forEach((r, i) => { const top = heights[i][x]; if (y < top) return; const xx = Math.min(W - 2, x + 2), slope = (heights[i][xx] - heights[i][Math.max(0, x - 2)]) * 130, t = fbm(u, y, 40, 44, 5, r.s + 3), t2 = fbm(u + y * .4, y, 9, 13, 5, r.s + 8), wood = ss(.45, .62, fbm(u, y * 2, 10, 14, 4, r.s + 14)) * ss(0, .1, y - top) ;
    let g = mix(P.rock, P.near, ss(.3, .62, t2 + (y - top) * 1.6)); g = mix(g, P.near.map((q) => q * .55), wood * .75); const l = .78 + slope * .16 + (t - .5) * .62; c = mix(g.map((q) => q * l), P.haze, r.d * (1 - (y - top) * .5)); });
  return c;
};
for (const [name, P] of Object.entries(phases)) {
  const px = Buffer.alloc(W * H * 3), refl = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = y / H, u = x / W; let c;
    if (v < HOR) c = land(x, v, P); else {
      const depth = (v - HOR) / (1 - HOR), rip = (fbm(u, Math.pow(depth, .55) * .9, 7, 90, 4, 55) - .5), k = Math.min(W - 1, Math.max(0, Math.round(x + rip * 60 * depth)));
      c = land(k, cl(HOR - (v - HOR) * .95 + rip * .09 * (0.2 + depth)), P); c = mix(c, P.water, .2 + depth * .38); const sp = ss(.6, .78, noise(u * 26, Math.pow(depth, .5) * 130, 26, 130, 8)) * (1 - depth) * .3; c = mix(c, P.low, sp);
      const bank = .965 - Math.abs(u - .5) * .14 + (fbm(u, .3, 30, 3, 4, 61) - .5) * .05; if (v > bank) c = mix(P.near, P.near.map((q) => q * .5), fbm(u, v, 90, 90, 4, 62)).map((q) => q * .9);
    }
    for (const t of trees) { const base = 1.0, k = (base - v) / t.h; if (k < 0 || k > 1) continue; const layer = (k * 15 + noise(u * 70, 3, 70, 5, t.s) * .8) % 1, half = t.w * (1 - k) * (.62 + .5 * (1 - layer)) * (.8 + noise(u * 120, v * 90, 120, 90, t.s + 4) * .5) * .62 + .002; const d = Math.abs(u - t.x); if (d < half) { const l = .42 + noise(u * 160, v * 200, 160, 200, t.s) * .55 + (u - t.x) / t.w * -.25; c = mix(P.near.map((q, i) => q * l * [.62, .78, .78][i]), P.haze, .1); } }
    if (name === 'night' && v < .45) { if (noise(x * .71, y * .71, 9999, 9999, 3) > .9985 && v < heights[0][x] - .02) c = [220, 224, 230]; }
    px.set(c.map((q) => 255 * cl(q / 255)), (y * W + x) * 3);
  }
  await sharp(px, { raw: { width: W, height: H, channels: 3 } }).blur(1.5).png().toFile(out(`lake-${name}.png`));
}
// flames: turbulent noise pulled upwards, coloured like hot gas
const FW = 460, FH = 520; for (let f = 0; f < 3; f++) { const px = Buffer.alloc(FW * FH * 4);
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const u = x / FW, t = 1 - y / FH, sh = f * 3.7;
    const wx = (fbm(u + .3, t * .55 + sh, 5, 6, 4, 11) - .5) * .42 * (t + .12), X = u + wx, tong = fbm(X + 1, t * .32 + sh, 9, 5, 4, 7 + f), fine = fbm(X + 1, t * .5 + sh, 20, 9, 4, 19 + f);
    const body = 1 - Math.pow(Math.abs(X - .5) * 2.3, 1.7), tall = Math.pow(ss(.28, .74, tong), 1.1), hgt = (.16 + tall * .92) * Math.max(0, body) + .03; let q = cl((hgt - t) * 2.3) * cl(body * 1.8) * ss(0, .05, t); q *= .12 + 1.35 * ss(.3, .72, fine); q *= 1 - ss(.62, .98, t);
    const hot = cl(q * 1.35 - t * .5 - .06); const c = [255, 78 + 160 * Math.pow(hot, .8), 14 + 170 * Math.pow(hot, 2.4)]; px.set([...c, 255 * Math.pow(cl(q * 1.5), 1.1)], (y * FW + x) * 4); }
  await sharp(px, { raw: { width: FW, height: FH, channels: 4 } }).blur(1.1).png().toFile(out(`flames-${f}.png`)); }
const L = await Promise.all(['day', 'golden', 'night'].map((n) => sharp(out(`lake-${n}.png`)).resize(400).toBuffer())), F = await Promise.all([0, 1, 2].map((n) => sharp(out(`flames-${n}.png`)).resize({ height: 400 }).toBuffer()));
await sharp({ create: { width: 2320, height: 400, channels: 3, background: '#2a1a12' } }).composite([...L.map((input, i) => ({ input, left: i * 405, top: 0 })), ...F.map((input, i) => ({ input, left: 1240 + i * 358, top: 0 }))]).png().toFile(out('paint.png'));
