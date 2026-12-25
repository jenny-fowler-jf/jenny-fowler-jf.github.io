// Repeatable random noise, the raw ingredient of every texture.

export function rng(seed) {
  let h = seed >>> 0;
  return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 2147483629); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// value noise that repeats every px, py cells
export function noise(x, y, px, py, s = 0) {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), m = (a, n) => ((a % n) + n) % n;
  const a = hash(m(x0, px), m(y0, py), s), b = hash(m(x0 + 1, px), m(y0, py), s), c = hash(m(x0, px), m(y0 + 1, py), s), d = hash(m(x0 + 1, px), m(y0 + 1, py), s);
  return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
}
export function fbm(u, v, fx, fy, oct = 4, s = 0) {
  let t = 0, a = 0.5, n = 0;
  for (let i = 0; i < oct; i++) { t += a * noise(u * fx, v * fy, fx, fy, s + i * 17); n += a; a *= 0.5; fx *= 2; fy *= 2; }
  return t / n;
}
