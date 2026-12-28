// Seasonal decorations, each on a clear background. Sizes are in metres, like the room.
// A job is "deco.name" for daytime, or "deco.name-night" with the lights and candles glowing.
import * as THREE from 'three/webgpu';
import * as T from './textures.js';
import { Builder, cushion, lathe, leaf, random, smooth, tube } from './kit.js';
import { env } from './room.js';

const std = (color, roughness = .6, props = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...props });
const pick = (list) => list[Math.floor(random() * list.length)], spread = (n) => (random() - .5) * n;
const both = { side: THREE.DoubleSide };

// ---------- things to build with ----------
/** A leaf with a wavy outline: "maple" has five points, "oak" has soft lobes. */
function autumnLeaf(size, kind) {
  const outline = (a) => { const up = Math.cos(a); // a = 0 is the tip
    if (kind === 'oak') return (.5 + .5 * Math.abs(up) ** 1.5) * (.86 + .14 * Math.cos(a * 11));
    let r = .34; for (const [at, long, wide] of [[0, 1, .3], [.95, .86, .27], [-.95, .86, .27], [1.9, .56, .25], [-1.9, .56, .25]]) r = Math.max(r, long * Math.max(0, 1 - Math.abs(a - at) / wide * .62) + .02 * Math.cos(a * 26)); return r; };
  const rings = 5, around = 84, pos = [], uv = [], index = [], curl = .1 + random() * .28, twist = spread(.5);
  for (let i = 0; i <= rings; i++) for (let j = 0; j <= around; j++) { const a = (j / around) * 2 * Math.PI - Math.PI, r = outline(a) * i / rings, x = Math.sin(a) * r, y = Math.cos(a) * r; pos.push(x * size, y * size, (r * r * curl - Math.abs(x) * .12 + x * y * twist) * size); uv.push(x / 2.2 + .5, y / 2.2 + .5); }
  for (let i = 0; i < rings; i++) for (let j = 0; j < around; j++) { const a = i * (around + 1) + j, b = a + around + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index); return smooth(g.toNonIndexed());
}
const leafSkin = (hex, tip, seed) => { const A = [hex >> 16 & 255, hex >> 8 & 255, hex & 255], B = [tip >> 16 & 255, tip >> 8 & 255, tip & 255];
  return Object.assign(T.makeMaterial(256, 256, (u, v) => { const x = u - .5, y = v - .5, r = Math.hypot(x, y) * 2.2, a = Math.atan2(x, y), n = T.fbm(u, v, 6, 6, 4, seed); let vein = 0; for (const at of [0, .95, -.95, 1.9, -1.9]) vein = Math.max(vein, Math.exp(-(((a - at) * r * 22) ** 2))); const side = Math.max(0, Math.cos((r * 9 - Math.abs(a) * 5) * 3)) ** 14 * .35; const t = Math.min(1, Math.max(0, r * .75 + (n - .5) * 1.1)), k = .82 + n * .3 + (vein * .22 + side * .12) * (1 - r * .5); return { c: A.map((q, i) => Math.min(255, (q + (B[i] - q) * t) * k)), h: vein * 3 + n * 2, r: .62 }; }, { bump: .5 }), both); };
let cache;
function materials() {
  return cache ??= {
    golds: [leafSkin(0xe0a63a, 0xb9632a, 1), leafSkin(0xd98a2e, 0x9c4526, 2), leafSkin(0xe8bd55, 0xc98432, 3), leafSkin(0xc4662d, 0x853420, 4), leafSkin(0xb9a04a, 0xc88a34, 5)],
    needles: [std(0x4d6b48, .6), std(0x3d5c42, .6), std(0x64805a, .6)], twig: std(0x6b5138, .85), eucalyptus: [std(0x8ba48c, .65, both), std(0x72917c, .65, both)],
    gold: std(0xd0a350, .24, { metalness: 1 }), berry: std(0x9c2f33, .28), rust: std(0xb3552a, .35), wax: std(0xead9b8, .5), wire: std(0x4f4a35, .6),
    pumpkin: [skin(0xd77a2c, 31), skin(0xefe2c6, 32), skin(0x9bad93, 33)], stalk: std(0x8b7a4e, .85),
    red: cable(0x9a2a34), green: cable(0x3a6650), cream: cable(0xf3ead8), redRib: rib(0x9a2a34), greenRib: rib(0x3a6650), creamRib: rib(0xf3ead8), glaze: std(0xf3e9d6, .3),
    rubber: std(0x5a6b4c, .4), tan: std(0xa67c52, .6), trim: std(0xe8dcc2, .5), sole: std(0x3a342c, .8), dark: std(0x1c1814, 1), inside: Object.assign(std(0xb9925f, .9), both), brass: std(0xc79a4b, .3, { metalness: 1 }), cord: std(0xe9dcc2, .8),
    flags: [T.linen(0x9db59f), T.linen(0xf1e8d6), T.linen(0xe6e0d0, { n: 7, c: 0x5c8390 }), T.linen(0xe0a08a), T.linen(0x86aebd), T.linen(0xf0d9a0)].map((m) => Object.assign(m, both)),
    shell: T.makeMaterial(256, 256, (u, v) => { const n = T.fbm(u, v, 9, 7, 4, 61), k = n > .54 ? 1 : .42; return { c: [176 * k, 112 * k, 58 * k], h: 0, r: .16 }; }, { bump: 0 }), lens: std(0x23343a, .05, { metalness: .5 }),
    tin: std(0x7fb0c0, .32), tinCream: std(0xf3e9d3, .35), spade: std(0xd9785e, .36), handle: T.wood(0xe0c194, 0xb58c5c, 0x7c5230, { knots: 1, seed: 5 }), sand: T.makeMaterial(256, 256, (u, v) => { const n = T.fbm(u, v, 90, 90, 3, 63), k = .8 + n * .35; return { c: [226 * k, 199 * k, 152 * k], h: n * 6, r: 1 }; }, { bump: .3 }), ribbon: std(0xeadcc0, .55, both), cone: std(0x7a5638, .8),
  };
}
const skin = (hex, seed) => T.makeMaterial(512, 512, (u, v) => { const a = T.fbm(u, v, 5, 4, 5, seed), p = T.fbm(u, v, 60, 40, 3, seed + 9), k = .84 + a * .3 + (p - .5) * .12; return { c: [(hex >> 16 & 255) * k, (hex >> 8 & 255) * k * (.94 + a * .12), (hex & 255) * k].map((q) => Math.min(255, q)), h: p * 2 + a * 3, r: .42 + p * .2 }; }, { bump: .4 });

// a knitted cable: two strands that twist round each other, with plain stitches between
const cable = (hex) => T.makeMaterial(768, 1024, (u, v) => { const f = T.fbm(u, v, 170, 170, 2, 43), cols = 5, x = u * cols, near = x - Math.floor(x) - .5, turn = v * 8 * 2 * Math.PI, strand = (s) => { const mid = s * .2 * Math.sin(turn / 2), d = (near - mid) / .17, over = .5 + .5 * s * Math.cos(turn / 2); return Math.abs(d) < 1 ? Math.sqrt(1 - d * d) * (.72 + .28 * over) : 0; };
  const rope = Math.max(strand(1), strand(-1)), slant = Math.abs(Math.sin((v * 74 + near * 5) * Math.PI)), purl = Math.abs(Math.sin(v * 60 * Math.PI)) * Math.abs(Math.sin(u * cols * 6 * Math.PI)), h = rope > 0 ? .3 + rope * .6 + slant * .12 : purl * .26, k = .7 + h * .34 + (f - .5) * .16; return { c: [(hex >> 16 & 255) * k, (hex >> 8 & 255) * k, (hex & 255) * k].map((q) => Math.min(255, q)), h: h * 26 + f * 3, r: .96 }; }, { bump: .8 });
const rib = (hex) => T.makeMaterial(512, 512, (u, v) => { const f = T.fbm(u, v, 150, 150, 2, 44), n = 11, w = Math.abs(Math.sin(u * n * Math.PI)) ** .7, s = Math.abs(Math.sin((v * 20 + Math.abs(u * n % 1 - .5)) * Math.PI)), k = .64 + w * .34 + s * .08 * w + (f - .5) * .18; return { c: [(hex >> 16 & 255) * k, (hex >> 8 & 255) * k, (hex & 255) * k].map((q) => Math.min(255, q)), h: w * 22 + s * 3 + f * 2, r: .96 }; }, { bump: .8 });

/** A sprig of fir pointing along an angle, with needles all round. */
function fir(b, M, x, y, z, angle, long, lift = 0) {
  const m = pick(M.needles), up = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3(Math.cos(angle), Math.sin(angle), lift).normalize(), n = Math.round(long * 620);
  b.add(tube([[0, 0, 0], way.clone().multiplyScalar(long / 2).add(new THREE.Vector3(0, 0, long * .04)).toArray(), way.clone().multiplyScalar(long).toArray()], .0013, 5), M.twig, x, y, z);
  const side = new THREE.Vector3().crossVectors(way, new THREE.Vector3(.13, .2, 1)).normalize(), front = new THREE.Vector3().crossVectors(side, way);
  for (let i = 0; i < n; i++) { const t = (i + random()) / n, roll = random() * 6.283, d = way.clone().multiplyScalar(.75).addScaledVector(side, Math.cos(roll) * .85).addScaledVector(front, Math.sin(roll) * .6).normalize(), l = .024 * (1.08 - t * .55) * (.8 + random() * .4);
    const g = new THREE.CylinderGeometry(.0003, .00115, l, 4, 1, true); g.translate(0, l / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d)); b.add(g, m, x + way.x * long * t, y + way.y * long * t, z + way.z * long * t); }
}
const ball = (b, m, r, x, y, z) => b.add(new THREE.SphereGeometry(r, 28, 20), m, x, y, z);
const bulb = (b, M, lit, x, y, z) => { const g = new THREE.SphereGeometry(.0078, 16, 12); g.scale(1, 1.45, 1); b.add(g, lit, x, y, z, 0, 0, spread(1.6)); b.add(new THREE.CylinderGeometry(.0036, .0036, .009, 8), M.wire, x, y + .013, z - .002); };
const cone = (b, M, x, y, z, turn) => { for (let k = 0; k < 7; k++) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + k * .4, r = .017 * Math.sin((k + 1.2) / 8 * Math.PI) + .002, g = new THREE.SphereGeometry(.0062, 8, 6); g.scale(1, .45, 1.15); const c = Math.cos(turn), s = Math.sin(turn), px = Math.cos(a) * r, py = (k - 3) * .0068; b.add(g, M.cone, x + px * c - py * s, y + px * s + py * c, z + Math.sin(a) * r, .3, -a, turn); } };
/** Greenery along a line. "at" gives the middle of the garland at each distance. */
function greenery(b, M, lit, long, at, { loose = 1, thick = 1, big = 1 } = {}) {
  for (let s = 0; s < long; s += .0085 / big ** 2.4) { const [x, y] = at(s), dir = random() < .5 ? 0 : Math.PI; fir(b, M, x + spread(.02), y + spread(.03) * thick, .012 + random() * .03, dir + spread(1.7 * big) * loose, (.05 + random() * .032) * big, random() * .5); }
  for (let s = 0; s < long; s += .021) { const [x, y] = at(s), z = .05 + random() * .02, size = (.03 + random() * .014) * big; b.add(leaf(size, size * .74), pick(M.eucalyptus), x + spread(.03), y + spread(.06) * thick, z, spread(1), random() * 6, spread(5)); }
  let i = 0; for (let s = .03; s < long; s += .0625, i++) { const [x, y] = at(s), dy = spread(.045) * thick; [() => ball(b, M.gold, .0165 * big, x, y + dy, .066), () => { for (let k = 0; k < 4; k++) ball(b, M.berry, .0062, x + spread(.028), y + dy + spread(.026), .07 + random() * .008); }, () => ball(b, M.glaze, .014 * big, x, y + dy, .066), () => cone(b, M, x, y + dy, .07, spread(3))][i % 4](); }
  for (let s = .01; s < long; s += .06) { const [x, y] = at(s); bulb(b, M, lit, x + spread(.02), y + spread(.07) * thick, .078); }
}
function pumpkin(b, M, m, r, x, y, z, tall = .76, ribs = 10) {
  const g = new THREE.SphereGeometry(1, 140, 80), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), a = Math.atan2(Z, X), rib = .87 + .13 * Math.abs(Math.cos(a * ribs / 2)) ** .55, w = Math.hypot(X, Z), q = rib + (1 - rib) * (1 - w), dent = .3 * Math.exp(-((w / .3) ** 2)) * Math.sign(Y); p.setXYZ(i, X * r * q, (Y * (1 - (1 - q) * .5) - dent) * r * tall, Z * r * q); }
  const turn = random() * 6; b.add(smooth(g.toNonIndexed()), m, x, y + r * tall * .93, z, 0, turn, spread(.08));
  const top = y + r * tall * 1.52; b.add(tube([[0, -.1 * r, 0], [0, r * .16, 0], [r * .08, r * .34, r * .05], [r * .24, r * .44, r * .08]], r * .085, 16), M.stalk, x, top, z); b.add(new THREE.ConeGeometry(r * .2, r * .14, 7), M.stalk, x, top, z);
}
/** A soft shape between a left and a right edge, both drawn from top to bottom. "deep" is how thick it is along the way. */
function between(left, right, deep, { tile = [1, 1.6], n = 90, m = 64 } = {}) {
  const [L, R] = [left, right].map((e) => new THREE.CatmullRomCurve3(e.map((p) => new THREE.Vector3(...p, 0)))), pos = [], uv = [], index = [];
  for (let i = 0; i <= n; i++) { const t = i / n, l = L.getPoint(t), r = R.getPoint(t), z = deep(t); for (let j = 0; j <= m; j++) { const a = j / m * 2 * Math.PI, k = (1 - Math.cos(a)) / 2; pos.push(l.x + (r.x - l.x) * k, l.y + (r.y - l.y) * k, Math.sin(a) * z); uv.push(a / Math.PI * tile[0], -t * tile[1]); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, q = a + m + 1; index.push(a, q, a + 1, q, q + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index); return smooth(g.toNonIndexed());
}
const round = (t, end) => Math.sqrt(Math.max(0, 1 - Math.max(0, (t - end) / (1 - end)) ** 2.2));
/** Hangs from its back corner, so the leg leans, the heel rounds out behind and the toe points down. */
function stocking(b, M, body, cuff, x, tilt) {
  const put = (g, m, z = 0) => b.add(g, m, x, 0, .03 + z, 0, 0, tilt);
  put(between([[.004, -.03], [-.018, -.09], [-.04, -.143], [-.058, -.172], [-.066, -.198], [-.056, -.224], [-.034, -.247], [-.012, -.272], [.01, -.294], [.036, -.303]], [[.082, -.055], [.066, -.1], [.053, -.14], [.049, -.168], [.054, -.196], [.064, -.224], [.071, -.252], [.069, -.28], [.057, -.297], [.036, -.303]], (t) => .034 * round(t, .72) + .0005, { tile: [1, 2.1] }), body);
  put(between([[-.003, .001], [-.006, -.003], [-.02, -.035], [-.032, -.066], [-.031, -.07]], [[.09, -.033], [.095, -.037], [.085, -.07], [.074, -.103], [.071, -.106]], (t) => .041 * (.8 + .2 * Math.sin(Math.min(1, Math.max(0, t)) * Math.PI) ** .35), { tile: [1, .5], n: 40 }), cuff, .001);
  put(tube([[.004, -.012, 0], [-.004, .022, .003], [.004, .05, .004], [.012, .024, .003], [.01, -.012, 0]], .0026, 30), cuff);
}
/** A solid built from level slices, each [height, back, front, half width], from the top down. */
function slices(list, { n = 120, m = 96, square = .86, bend } = {}) {
  const at = new THREE.CatmullRomCurve3(list.map(([y, b, f]) => new THREE.Vector3(b, y, f)), false, 'centripetal'), wide = new THREE.CatmullRomCurve3(list.map(([y, , , w], i) => new THREE.Vector3(w, y, 0)), false, 'centripetal'), pos = [], uv = [], index = [], pow = (q) => Math.sign(q) * Math.abs(q) ** square;
  for (let i = 0; i <= n; i++) { const t = i / n, q = at.getPoint(t), w = wide.getPoint(t).x, long = (q.z - q.x) / .11; for (let j = 0; j <= m; j++) { const a = j / m * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), k = bend ? bend(q.y, a) : 0;
    pos.push((q.x + q.z) / 2 + pow(c) * ((q.z - q.x) / 2 + k), q.y, pow(s) * (w * (1 + Math.max(0, long - 1) * .13 * c) + k)); uv.push(j / m * 3, q.y * 9); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, q = a + m + 1; index.push(a, a + 1, q, q, a + 1, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(index); return smooth(g.toNonIndexed());
}
/** One welly, standing with its toe turned towards us. */
function welly(b, M, x, z, turn) {
  const put = (g, m) => b.add(g, m, x, 0, z, 0, turn, 0), near = (y, at, size) => Math.exp(-(((y - at) / size) ** 2));
  // soft creases where the ankle bends, a seam round the foot
  const bend = (y, a) => { const front = Math.max(0, Math.cos(a)), fold = y - .012 * Math.cos(a); return -.0032 * near(fold, .138, .006) * (.35 + front) + .0024 * near(fold, .126, .007) * front - .003 * near(fold, .112, .006) * (.3 + front) + .0016 * near(y, .2, .03) * Math.sin(a * 2 + 1); };
  put(slices([[.312, -.058, .058, .054], [.27, -.057, .056, .053], [.215, -.054, .051, .049], [.165, -.049, .046, .043], [.128, -.047, .05, .04], [.102, -.05, .07, .041], [.084, -.054, .1, .0435], [.068, -.057, .13, .046], [.05, -.059, .147, .047], [.032, -.059, .151, .047], [.018, -.058, .151, .047]], { bend }), M.rubber);
  put(slices([[.318, -.0535, .0535, .0495], [.319, -.058, .058, .054], [.314, -.061, .061, .057], [.302, -.061, .061, .057], [.299, -.057, .057, .053]], { n: 24 }), M.tan);
  put(slices([[.318, -.0535, .0535, .0495], [.27, -.052, .052, .048], [.23, -.05, .05, .046]], { n: 12 }), M.inside);
  put(slices([[.034, -.0595, .152, .0475], [.031, -.063, .156, .051], [.016, -.063, .157, .0515], [.012, -.06, .154, .049]], { n: 24 }), M.sole); // welt
  put(slices([[.016, -.062, -.006, .047], [0, -.06, -.01, .045]], { n: 6, square: .6 }), M.sole); put(slices([[.016, .022, .153, .048], [.004, .024, .152, .047], [0, .028, .146, .044]], { n: 8 }), M.sole);
  put(slices([[.276, -.0585, .0585, .0545], [.275, -.0605, .0605, .0565], [.262, -.06, .06, .056], [.261, -.058, .058, .054]], { n: 12 }), M.tan); // strap
  const buckle = new THREE.TorusGeometry(.012, .0022, 10, 4); buckle.rotateZ(Math.PI / 4); buckle.translate(.012, .2685, .0585); put(buckle, M.brass);
}

// ---------- the decorations: each returns its edges [left, right, bottom, top] ----------
const repeat = (b, P) => ({ add: (g, m, x = 0, ...rest) => { for (const s of [-P, 0, P]) if (x + s > -.12 && x + s < P + .12) b.add(g.clone(), m, x + s, ...rest); return b; } });
const all = {
  // Garlands and bunting for the bookcase repeat, so they fit any width.
  'christmas-garland'(b, M, lit) { const P = .7; greenery(repeat(b, P), M, lit, P, (s) => [s, .108 + Math.sin(s / P * 2 * Math.PI) * .01], { thick: 1.5, big: 1.32 }); return [0, P, 0, .215]; },
  'autumn-garland'(b, M, lit) { const P = .7, r = repeat(b, P); for (let s = 0; s < P; s += .0062) { const size = .034 + random() * .024; r.add(autumnLeaf(size, random() < .6 ? 'maple' : 'oak'), pick(M.golds), s, .108 + spread(.105), .01 + random() * .05, spread(1.1), spread(1.1), random() * 6.28); }
    for (let s = .02; s < P; s += .07) for (let k = 0; k < 5; k++) ball(r, k % 5 ? M.rust : M.glaze, .0062, s + spread(.03), .108 + spread(.06), .085); for (let s = .045; s < P; s += .14) cone(r, M, s, .108 + spread(.05), .082, spread(3)); for (let s = .015; s < P; s += .058) bulb(r, M, lit, s, .108 + spread(.13), .094); return [0, P, 0, .215]; },
  'christmas-mantel'(b, M, lit) { const W = 1.62, at = (s) => { const q = (s / W * 3) % 1; return [s - W / 2, -.035 - .055 * 4 * q * (1 - q) + .02]; }; greenery(b, M, lit, W, at, { loose: .9, thick: .9 }); for (const x of [-W / 2, -W / 6, W / 6, W / 2]) bow(b, M, x, .0, .085, .72); return [-.9, .9, -.17, .085]; },
  'christmas-stockings'(b, M) { stocking(b, M, M.red, M.creamRib, -.205, .02); stocking(b, M, M.cream, M.greenRib, 0, -.03); stocking(b, M, M.green, M.creamRib, .205, .015); return [-.29, .315, -.32, .055]; },
  'christmas-wreath'(b, M, lit) { const R = .145; greenery(b, M, lit, R * 6.283, (s) => [Math.sin(s / R) * R, Math.cos(s / R) * R], { loose: 1.9, thick: .8 }); bow(b, M, 0, -R + .01, .1, 1.35); return [-.235, .235, -.285, .235]; },
  'autumn-pumpkins'(b, M) { pumpkin(b, M, M.pumpkin[0], .066, -.03, 0, -.015); pumpkin(b, M, M.pumpkin[1], .05, .074, 0, .02, .68, 12); pumpkin(b, M, M.pumpkin[2], .036, -.108, 0, .035, .72); pumpkin(b, M, M.pumpkin[0], .027, .017, 0, .075, .8); scatter(b, M, 14, .3, .07); return [-.185, .185, -.012, .17]; },
  'autumn-wellies'(b, M) { welly(b, M, -.075, .03, -.72); welly(b, M, .055, -.045, -.5); for (const [x, z] of [[-.165, .02], [-.15, .07], [.06, .12], [.1, .1], [.165, .08], [.15, .1]]) scatter(b, M, 1, .015, z, x); return [-.205, .215, -.04, .345]; },
  'summer-bunting'(b, M) { const P = .84, r = repeat(b, P), n = 6, gap = P / n, y = (x) => .163 - .012 * Math.sin(x / P * 2 * Math.PI) ** 2, pts = []; for (let i = -4; i <= 88; i++) pts.push([i * P / 84, y(i * P / 84), .004]); b.add(tube(pts, .0026, 260), M.cord);
    for (let i = 0; i < n; i++) { const g = new THREE.PlaneGeometry(1, 1, 24, 28), p = g.attributes.position, uv = g.attributes.uv, X = (i + .5) * gap, W = gap * .9, H = .128, s = random() * 6; for (let k = 0; k < p.count; k++) { const u = p.getX(k), v = .5 - p.getY(k), w = 1 - v * .985, x = u * W * w; uv.setXY(k, x / .3 + i * .37, v * H / .3); p.setXYZ(k, x, y(X + x) - y(X) - v * H, .006 + Math.sin(u * w * 7 + s) * .007 * (.3 + v) + Math.sin(v * 3 + s) * .006); } r.add(smooth(g.toNonIndexed()), M.flags[i], X, y(X), 0, 0, 0, spread(.05));
      r.add(new THREE.BoxGeometry(W, .012, .003), M.cord, X, y(X) - .003, .013, 0, 0, Math.atan2(y(X + .02) - y(X - .02), .04)); } return [0, P, 0, .215]; },
  'summer-sunglasses'(b, M) { for (const s of [-1, 1]) { const g = new THREE.TorusGeometry(.031, .0046, 16, 72); g.scale(1.16, 1, 1); b.add(g, M.shell, s * .042, .04, 0, -.12); const l = new THREE.SphereGeometry(.031, 48, 32); l.scale(1.16, 1, .12); b.add(l, M.lens, s * .042, .04, 0, -.12); b.add(tube([[s * .077, .05, 0], [s * .083, .05, -.012], [s * .078, .042, -.07], [s * .068, .012, -.12]], .0034, 40), M.shell); }
    b.add(tube([[-.011, .046, .001], [0, .0525, .003], [.011, .046, .001]], .0036, 24), M.shell); return [-.095, .095, -.006, .084]; },
  'summer-bucket'(b, M) { const wall = (y) => .062 + y * .2; b.add(lathe([[0, .004], [.06, 0], [.063, .006], [wall(.06), .06]]), M.tin, -.04); b.add(lathe([[wall(.06), .06], [wall(.115), .115]]), M.tinCream, -.04); b.add(lathe([[wall(.115), .115], [wall(.165), .165], [.101, .168], [.103, .174], [.099, .179], [.094, .174], [.09, .14]]), M.tin, -.04);
    const heap = new THREE.SphereGeometry(.09, 48, 24, 0, 6.3, 0, 1.57); heap.scale(1, .34, 1); b.add(heap, M.sand, -.04, .163); b.add(tube([[-.1, .163, .012], [-.098, .14, .05], [-.06, .108, .096], [0, .096, .108], [.06, .108, .096], [.098, .14, .05], [.1, .163, .012]], .003, 60), M.brass, -.04);
    for (const s of [-1, 1]) ball(b, M.brass, .008, -.04 + s * .1, .163, .012);
    const put = (g, m) => { g.translate(0, 0, 0); b.add(g, m, .128, .004, .06, -.1, -.25, -.16); }; const blade = new THREE.PlaneGeometry(.082, .112, 24, 24), p = blade.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / .041, v = .5 - p.getY(i) / .112; p.setXYZ(i, p.getX(i) * (v > .6 ? Math.sqrt(Math.max(.02, 1 - ((v - .6) / .42) ** 2.6)) : 1), p.getY(i) + .056, u * u * .014 * (v > .6 ? Math.max(.02, 1 - ((v - .6) / .42) ** 2.6) : 1)); } const back = blade.clone(); back.translate(0, 0, -.004); M.spade.side = THREE.DoubleSide; put(smooth(blade.toNonIndexed()), M.spade); put(smooth(back.toNonIndexed()), M.spade);
    put(tube([[0, .085, 0], [0, .13, -.002]], .0105, 12), M.spade); put(tube([[0, .125, -.002], [0, .2, -.003], [0, .262, -.003]], .0075, 24), M.handle); put(tube([[-.032, .3, -.003], [-.028, .272, -.003], [0, .26, -.003], [.028, .272, -.003], [.032, .3, -.003]], .0065, 40), M.spade); put(tube([[-.034, .3, -.003], [.034, .3, -.003]], .0078, 16), M.spade); return [-.2, .22, -.035, .325]; },
  'autumn-branch'(b, M) { const twig = (points, r) => { b.add(tube(points, r, 40), M.twig); const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), n = Math.round(c.getLength() * 170); for (let i = 3; i < n; i++) { const p = c.getPointAt(i / n), size = .024 + random() * .022; b.add(autumnLeaf(size, 'maple'), pick(M.golds), p.x + spread(.1), p.y + .02 - random() * .085, p.z + spread(.05), spread(1.2), spread(1.2), Math.PI + spread(1.8)); } };
    twig([[.52, .42, 0], [.3, .33, .02], [.08, .27, 0], [-.16, .2, .02]], .0075); twig([[.36, .355, 0], [.27, .24, .02], [.2, .1, .03]], .0045); twig([[.12, .28, 0], [.02, .19, .02], [-.03, .1, .02]], .0035); twig([[.5, .3, -.02], [.42, .16, 0], [.37, -.03, 0]], .005); twig([[.2, .3, 0], [.05, .36, 0], [-.12, .37, 0]], .004); return [-.475, .475, -.423, .423]; },
};
function scatter(b, M, n, w, z, x = 0) { for (let i = 0; i < n; i++) b.add(autumnLeaf(.02 + random() * .014, random() < .6 ? 'maple' : 'oak'), pick(M.golds), x + spread(w), .008 + random() * .007, z + random() * .05, -1.15 + spread(.5), spread(.6), random() * 6); }
function bow(b, M, x, y, z, k) {
  for (const s of [-1, 1]) { b.add(tube([[0, 0, 0], [s * .026 * k, .021 * k, .006], [s * .05 * k, .015 * k, .01], [s * .046 * k, -.008 * k, .012], [s * .02 * k, -.004 * k, .01], [0, 0, .004]], .0062 * k, 40), M.ribbon, x, y, z); b.add(cushion(.02 * k, .085 * k, .006, 3 + s), M.ribbon, x + s * .019 * k, y - .044 * k, z - .002, 0, 0, s * .34); }
  b.add(cushion(.02 * k, .02 * k, .02, 6), M.ribbon, x, y, z + .008);
}

export function buildDecoration(job) {
  const night = job.endsWith('-night'), name = job.replace(/-night$/, ''), b = new Builder(), scene = new THREE.Scene(), M = materials();
  const lit = std(night ? 0x000000 : 0xf3d9a4, night ? 1 : .2); if (night) { lit.emissive = new THREE.Color(0xffa24e); lit.emissiveIntensity = 7; } else { lit.emissive = new THREE.Color(0xffc070); lit.emissiveIntensity = .45; }
  const [l, r, y0, y1] = all[name](b, M, lit); b.finish(scene);
  const S = Math.max(r - l, y1 - y0), cx = (l + r) / 2, cy = (y0 + y1) / 2, floor = /wellies|bucket/.test(name), fire = night && name === 'autumn-wellies',
    key = new THREE.RectAreaLight(fire ? 0xffa765 : night ? 0xffd2a0 : 0xfff3e2, floor ? (fire ? 34 : night ? 9 : 21) : night ? 1.5 : 4.8, S * (floor ? 1.3 : 2.4), S * (floor ? 1.3 : 2)); // things on the floor get light from one side, so they look round
  key.position.set(cx + S * (fire ? 2.6 : floor ? -2.7 : -2.2), cy + S * 1.5, S * (floor ? 1.9 : 3)); key.lookAt(cx, cy, 0); scene.add(key);
  scene.environment = env((night ? .1 : .6) * (floor && !night ? .5 : 1)); scene.background = null;
  const dist = S * 7, camera = new THREE.PerspectiveCamera(2 * Math.atan((y1 - y0) / 2 / dist) * 180 / Math.PI, (r - l) / (y1 - y0), .01, 200); const down = floor ? .157 : 0; camera.position.set(cx, cy + Math.sin(down) * dist, Math.cos(down) * dist); camera.lookAt(cx, cy, 0); camera.updateMatrixWorld(); // the floor is seen from a little above
  const height = Math.round((y1 - y0) * 860); return { scene, camera, height, width: Math.round(height * (r - l) / (y1 - y0)) };
}
