// Procedural materials: every texture is calculated here, so nothing is copied from photos.
import * as THREE from 'three/webgpu';
import { rng, noise, fbm } from './noise.js';
export { rng, noise, fbm };
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x) => Math.min(1, Math.max(0, x));
const hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

// fn(u, v) returns { c: [r,g,b] 0-255, h: height, r: roughness }
export function makeMaterial(w, h, fn, { bump = 1, ...props } = {}) {
  const col = new Uint8Array(w * h * 4), rough = new Uint8Array(w * h * 4), nor = new Uint8Array(w * h * 4), hh = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, p = fn(x / w, y / h);
    col[i * 4] = p.c[0]; col[i * 4 + 1] = p.c[1]; col[i * 4 + 2] = p.c[2]; col[i * 4 + 3] = 255;
    rough[i * 4 + 1] = clamp(p.r) * 255; rough[i * 4 + 3] = 255; hh[i] = p.h;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, dx = (hh[y * w + (x + 1) % w] - hh[y * w + (x + w - 1) % w]) * bump, dy = (hh[((y + 1) % h) * w + x] - hh[((y + h - 1) % h) * w + x]) * bump;
    const l = 1 / Math.hypot(dx, dy, 1);
    nor[i * 4] = (-dx * l * .5 + .5) * 255; nor[i * 4 + 1] = (-dy * l * .5 + .5) * 255; nor[i * 4 + 2] = (l * .5 + .5) * 255; nor[i * 4 + 3] = 255;
  }
  const tex = (d, srgb) => { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return new THREE.MeshStandardMaterial({ map: tex(col, true), normalMap: tex(nor), roughnessMap: tex(rough), roughness: 1, metalness: 0, ...props });
}

// One tile of wood is 1.6 m along the grain (u) and 0.5 m across (v).
export function wood(light, dark, knotColour, { knots = 7, seed = 1, rough = .55, wear = .5 } = {}) {
  const L = hex(light), D = hex(dark), K = hex(knotColour), random = rng(seed);
  const spots = Array.from({ length: knots }, () => ({ x: random(), y: random(), r: .012 + random() * .022 }));
  return makeMaterial(1536, 512, (u, v) => {
    let warp = 0, knot = 0;
    for (const k of spots) {
      let dx = Math.abs(u - k.x), dy = v - k.y; dx = Math.min(dx, 1 - dx) * 1.6; dy = (dy > .5 ? dy - 1 : dy < -.5 ? dy + 1 : dy) * .5;
      const d = Math.hypot(dx * .55, dy) / k.r;
      warp += Math.sign(dy || 1) * Math.exp(-d * .55) * k.r * 9; knot = Math.max(knot, clamp(1.25 - d * 1.5));
      if (d < 1.6) warp += Math.sin(d * 9) * .03;
    }
    const across = v * 9 + fbm(u, v, 3, 4, 3, seed) * 3.2 + warp * 3;
    const ring = Math.pow(.5 + .5 * Math.sin(across * Math.PI * 2), 2.2);
    const fibre = fbm(u, v, 10, 190, 3, seed + 5), pores = Math.pow(fbm(u, v, 26, 256, 2, seed + 9), 5) * 4;
    const age = fbm(u, v, 3, 3, 4, seed + 20);
    let t = clamp(ring * .42 + (fibre - .5) * .75 + (age - .5) * wear * 1.6 + pores * .35);
    const c = L.map((l, i) => mix(mix(l, D[i], t), K[i], knot * .62));
    return { c, h: -ring * .5 - fibre * 1.3 - pores - knot * .7 + age * 1.5, r: rough + (fibre - .5) * .25 + ring * .06 };
  }, { bump: .55 });
}
export const plaster = (colour) => { const C = hex(colour); return makeMaterial(1024, 1024, (u, v) => {
  const a = fbm(u, v, 4, 4, 5, 3), b = fbm(u + .1 * a, v, 14, 22, 4, 8), f = fbm(u, v, 160, 160, 2, 4);
  const k = 1 + (a - .5) * .07 + (b - .5) * .05; return { c: C.map((c) => Math.min(255, c * k)), h: b * 7 + a * 9 + f * .7, r: .88 };
}, { bump: .38 }); };
export const stone = () => makeMaterial(1024, 1024, (u, v) => {
  const a = fbm(u, v, 5, 5, 6, 31), b = fbm(u, v, 24, 24, 5, 32), pit = Math.pow(clamp(fbm(u, v, 60, 60, 3, 33) * 1.55 - .5), 2), vein = Math.pow(1 - Math.abs(fbm(u, v, 6, 9, 4, 34) - .5) * 2, 14);
  const k = .97 + (a - .5) * .2 + (b - .5) * .1 - pit * .14; return { c: [Math.min(255, 248 * k + vein * 2), 241 * k - vein * 3, 228 * k - vein * 12], h: b * 9 + a * 6 - pit * 8, r: .9 };
}, { bump: .6 });
export const linen = (colour, stripes) => { const C = hex(colour); return makeMaterial(512, 512, (u, v) => {
  const n = 96, wx = Math.abs(Math.sin(u * n * Math.PI)), wy = Math.abs(Math.sin(v * n * Math.PI)), over = (Math.floor(u * n) + Math.floor(v * n)) % 2 ? wx : wy;
  const slub = fbm(u, v, 6, 90, 2, 41) * .5 + fbm(u, v, 90, 6, 2, 42) * .5; let c = C;
  if (stripes) { const s = (v * stripes.n) % 1; if (s > .36 && s < .64) c = hex(stripes.c); }
  const k = .8 + over * .14 + (slub - .5) * .5 + .06; return { c: c.map((x) => Math.min(255, x * k)), h: over * 1.6 + slub * 2, r: .95 };
}, { bump: .8 }); };
export const brick = () => makeMaterial(512, 512, (u, v) => { const a = fbm(u, v, 6, 6, 5, 51); return { c: [128 * (.5 + a), 104 * (.5 + a), 90 * (.5 + a)], h: a * 12, r: .95 }; }, { bump: .6 });

/** A faded, hand-knotted rug in blues and greens. */
export function rug() {
  const pal = { ink: [38, 66, 82], teal: [74, 116, 118], sage: [148, 166, 144], sky: [140, 168, 178], cream: [222, 214, 194] };
  const W = 1536, H = 768;
  const tri = (x) => Math.abs(((x % 1) + 1) % 1 - .5) * 2;
  return makeMaterial(W, H, (u, v) => {
    const jx = u + (fbm(u, v, 30, 30, 2, 61) - .5) * .004, jy = v + (fbm(u, v, 30, 30, 2, 62) - .5) * .006;
    const ex = Math.min(jx, 1 - jx) * 2.6, ey = Math.min(jy, 1 - jy) * 1.3, e = Math.min(ex, ey);
    let c = pal.ink;
    if (e < .035) c = pal.ink; else if (e < .05) c = pal.cream;
    else if (e < .19) { const along = ex < ey ? jy * 1.3 : jx * 2.6, q = tri(along * 6.5), d = Math.abs((e - .12) / .07); c = d + q < .95 ? (d + q < .5 ? pal.cream : pal.sky) : pal.teal; if (d > .9) c = pal.ink; }
    else if (e < .205) c = pal.cream; else if (e < .235) c = pal.sage; else if (e < .245) c = pal.ink;
    else {
      const x = (jx - .5) * 2.6, y = (jy - .5) * 1.3, X = ((x / .56 + .5) % 1 + 1) % 1 - .5, Y = y / .56, d = Math.abs(X) + Math.abs(Y) * .92, star = Math.abs(X) * 1.9 + Math.abs(Y) * .5, star2 = Math.abs(X) * .5 + Math.abs(Y) * 1.9;
      c = pal.teal; if (d < .5) c = pal.ink; if (d < .47) c = pal.sage; if (d < .37) c = pal.ink; if (Math.min(star, star2) < .3) c = pal.cream; if (Math.min(star, star2) < .22) c = pal.sky; if (d < .09) c = pal.ink;
      if (d > .5) { const f = Math.abs(((x * 9) % 1 + 1) % 1 - .5) + Math.abs(((y * 9) % 1 + 1) % 1 - .5); if (f < .17) c = pal.cream; else if (f < .3) c = pal.sky; }
    }
    const wear = fbm(u, v, 9, 5, 5, 63), pile = fbm(u, v, 384, 192, 2, 64), row = fbm(u, v, 4, 200, 2, 65), fade = clamp((wear - .42) * 1.7);
    return { c: c.map((q, i) => clamp((mix(q, [196, 190, 172][i], fade * .6) * (.78 + pile * .34 + (row - .5) * .2)) / 255) * 255), h: pile * 6 + row * 2, r: 1 };
  }, { bump: .6 });
}
