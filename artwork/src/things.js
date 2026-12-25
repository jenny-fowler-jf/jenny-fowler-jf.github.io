// Single items rendered on a clear background: room objects and book spines.
import * as THREE from 'three/webgpu';
import * as T from './textures.js';
import { feature } from 'topojson-client';
import world from 'world-atlas/land-110m.json';
import { Builder, lathe, mapUV, smooth, tube } from './kit.js';
import { env } from './room.js';

const std = (color, roughness = .6, props = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...props });
const polygons = feature(world, world.objects.land).features.flatMap((f) => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates);
function mapTexture(W, H, sea, land, line, framed) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), m = framed ? W * .045 : 0;
  g.fillStyle = framed ? '#e9dcbc' : sea; g.fillRect(0, 0, W, H); g.save(); g.translate(m, m); const w = W - m * 2, h = H - m * 2; g.fillStyle = sea; g.fillRect(0, 0, w, h); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  const top = framed ? 84 : 90, bot = framed ? -62 : -90, P = ([x, y]) => [(x + 180) / 360 * w, (top - y) / (top - bot) * h];
  const trace = () => { g.beginPath(); for (const poly of polygons) for (const ring of poly) { { let off = 0; const run = ring.map(([x, y], i) => { if (i && Math.abs(x - ring[i - 1][0]) > 180) off += x < ring[i - 1][0] ? 360 : -360; return [x + off, y]; }); if (Math.abs(off) > 1) run.push([run.at(-1)[0], -90], [run[0][0], -90]); for (const s of [-360, 0, 360]) { run.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](...P([x + s, y]))); g.closePath(); } } } };
  for (const [lw, a] of [[W / 90, .1], [W / 160, .16], [W / 320, .25]]) { trace(); g.lineWidth = lw; g.strokeStyle = `rgba(70,105,105,${a})`; g.stroke(); }
  trace(); g.fillStyle = land; g.fill('evenodd'); g.lineWidth = W / 1100; g.strokeStyle = line; g.stroke();
  g.strokeStyle = 'rgba(95,75,45,.34)'; g.lineWidth = W / 1500; for (let x = -180; x <= 180; x += 15) { g.beginPath(); g.moveTo(...P([x, 90])); g.lineTo(...P([x, -90])); g.stroke(); } for (let y = -75; y <= 75; y += 15) { g.beginPath(); g.moveTo(...P([-180, y])); g.lineTo(...P([180, y])); g.stroke(); }
  g.restore();
  if (framed) { g.strokeStyle = '#6d5533'; g.lineWidth = 3; g.strokeRect(m, m, w, h); g.lineWidth = 1.5; g.strokeRect(m * .55, m * .55, W - m * 1.1, H - m * 1.1); const n = 48; for (let i = 0; i < n; i += 2) { g.fillStyle = '#6d5533'; g.fillRect(m + i * w / n, m * .78, w / n, m * .22); g.fillRect(m + i * w / n, H - m, w / n, m * .22); }
    const cx = W * .135, cy = H * .73, R = W * .05; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? R * .6 : R; for (const s of [-1, 1]) { g.fillStyle = s > 0 ? '#7a4a35' : '#e9dcbc'; g.strokeStyle = '#6d5533'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a + s * .4) * r * .28, cy - Math.cos(a + s * .4) * r * .28); g.lineTo(cx + Math.sin(a) * r, cy - Math.cos(a) * r); g.closePath(); g.fill(); g.stroke(); } } }
  const d = g.getImageData(0, 0, W, H), q = d.data; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, k = .86 + T.fbm(x / W, y / H, 7, 5, 5, 71) * .26 + (T.fbm(x / W, y / H, 200, 130, 2, 72) - .5) * .08; q[i] *= k; q[i + 1] *= k * .99; q[i + 2] *= k * .95; }
  const flip = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) flip.set(q.subarray(y * W * 4, (y + 1) * W * 4), (H - 1 - y) * W * 4);
  const t = new THREE.DataTexture(flip, W, H, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
const brass = std(0xc79a4b, .3, { metalness: 1 });
const leather = (hex) => T.makeMaterial(512, 512, (u, v) => { const a = T.fbm(u, v, 5, 5, 4, 81), p = T.fbm(u, v, 46, 46, 3, 82), k = .8 + a * .34 + (p - .5) * .2; return { c: [(hex >> 16 & 255) * k, (hex >> 8 & 255) * k, (hex & 255) * k], h: p * 3, r: .42 + p * .2 }; }, { bump: .45 });

const things = {
  globe(b) {
    const wood = T.wood(0xb58352, 0x7c5230, 0x4b2f1b, { knots: 1, seed: 3 });
    const ball = new THREE.SphereGeometry(.115, 96, 64); ball.rotateY(-1.7); ball.rotateZ(-.41); b.add(ball, std(0xffffff, .38, { map: mapTexture(2048, 1024, '#a9c3bd', '#d9c391', '#8a6a3c') }), 0, .225);
    const ring = new THREE.TorusGeometry(.13, .0055, 12, 90, Math.PI * 1.08); ring.rotateZ(-.41 - Math.PI / 2 - .12); b.add(ring, brass, 0, .225);
    for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(.009, 20, 14), brass, Math.sin(.41) * s * .124, .225 + Math.cos(.41) * s * .124);
    b.add(mapUV(lathe([[0, 0], [.075, 0], [.078, .01], [.066, .02], [.03, .03], [.014, .045], [.012, .07], [.019, .08], [.01, .094], [0, .096]]), [1.6, .5]), wood);
    return [-.155, .155, -.02, .375];
  },
  map(b) {
    const wood = T.wood(0xb98a58, 0x7d5633, 0x4a2f1a, { knots: 2, seed: 6 }), W = .78, H = .5; b.add(new THREE.BoxGeometry(W - .05, H - .05, .008), std(0xffffff, .85, { map: mapTexture(2048, 1280, '#c6d0c0', '#dcc695', '#7d6238', true) }), 0, 0, 0);
    for (const s of [-1, 1]) { b.board(wood, W, .034, .028, 0, s * (H / 2 - .017), .008, { r: .007 }); b.board(wood, .034, H, .028, s * (W / 2 - .017), 0, .008, { r: .007 }); b.board(brass, W - .07, .005, .01, 0, s * (H / 2 - .037), .012, { r: .002 }); b.board(brass, .005, H - .07, .01, s * (W / 2 - .037), 0, .012, { r: .002 }); }
    return [-W / 2 - .01, W / 2 + .01, -H / 2 - .01, H / 2 + .01];
  },
  suitcase(b) {
    const tan = leather(0xb98355), dark = leather(0x70452b), P = (m, w, h, d, x, y, z, r) => b.board(m, w, h, d, x, y, z, { r, tile: [.25, .25] });
    P(tan, .4, .25, .13, 0, .13, 0, .02); P(dark, .404, .006, .134, 0, .165, 0, .002); for (const s of [-1, 1]) { P(dark, .03, .256, .137, s * .115, .13, 0, .003); P(brass, .036, .03, .012, s * .115, .15, .07, .003); P(brass, .022, .016, .014, s * .115, .15, .073, .002); for (const t of [-1, 1]) P(dark, .05, .05, .137, s * .178, .13 + t * .102, 0, .014); }
    b.add(tube([[-.055, .255, 0], [-.05, .285, 0], [0, .296, 0], [.05, .285, 0], [.055, .255, 0]], .0085, 40), dark); for (const s of [-1, 1]) P(brass, .022, .012, .03, s * .055, .257, 0, .003);
    P(leather(0xe6dac0), .062, .05, .002, .012, .1, .0665, .0008); P(leather(0x6e98a5), .056, .02, .002, .012, .108, .0675, .0008);
    return [-.215, .215, -.015, .315];
  },
  goggles(b) {
    const rubber = std(0x2f6577, .42), strap = std(0x7fb1b9, .5), lens = std(0x2b5f74, .06, { metalness: .55 });
    const oval = (cx, r, tr, m, z, sx = 1.32) => { const g = new THREE.TorusGeometry(r, tr, 18, 72); g.scale(sx, 1, 1.6); b.add(g, m, cx, .055, z, 0, 0, cx > 0 ? -.13 : .13); };
    for (const s of [-1, 1]) { oval(s * .046, .025, .0068, rubber, 0); oval(s * .046, .0255, .003, strap, .011); const g = new THREE.SphereGeometry(.026, 48, 32); g.scale(1.3, 1, .28); b.add(g, lens, s * .046, .055, .002, 0, 0, -s * .13); }
    b.add(tube([[-.014, .058, .004], [0, .066, .009], [.014, .058, .004]], .0042, 20), rubber);
    for (const o of [0, .008]) b.add(tube([[-.079, .062, -.004], [-.076, .11, -.008], [-.04 - o, .2, -.006], [0, .247 + o * .7, 0], [.04 + o, .2, -.006], [.076, .11, -.008], [.079, .062, -.004]], .0038, 90), strap);
    b.add(new THREE.SphereGeometry(.011, 24, 18), brass, 0, .25, .012); b.add(new THREE.CylinderGeometry(.005, .005, .03, 12), brass, 0, .25, 0, Math.PI / 2);
    return [-.092, .092, .01, .275];
  },
  // Pale spines, tinted with each book's own colour on the website.
  spines(b) {
    const skins = [T.makeMaterial(512, 1024, (u, v) => { const p = T.fbm(u, v, 40, 80, 3, 91), a = T.fbm(u, v, 3, 6, 5, 92), k = .93 + (a - .5) * .12 + (p - .5) * .12; return { c: [250 * k, 247 * k, 242 * k], h: p * 6, r: .42 + p * .2 }; }, { bump: .6 }),
      T.makeMaterial(512, 1024, (u, v) => { const n = 110, o = (Math.floor(u * n) + Math.floor(v * n * 2)) % 2 ? Math.abs(Math.sin(u * n * Math.PI)) : Math.abs(Math.sin(v * n * 2 * Math.PI)), a = T.fbm(u, v, 3, 6, 5, 93), k = .88 + o * .07 + (a - .5) * .1; return { c: [250 * k, 248 * k, 243 * k], h: o * 2.4, r: .9 }; }, { bump: .7 }),
      T.makeMaterial(512, 1024, (u, v) => { const a = T.fbm(u, v, 4, 8, 5, 94), k = .92 + (a - .5) * .1; return { c: [250 * k, 249 * k, 246 * k], h: a * 5, r: .45 }; }, { bump: .5 })];
    const kinds = [{ m: 0, bands: [.17, .335, .665, .83], bulge: .34 }, { m: 1, bands: [], bulge: .2 }, { m: 2, bands: [], bulge: .1 }, { m: 0, bands: [.12, .88], bulge: .28 }];
    kinds.forEach(({ m, bands, bulge }, i) => { const g = new THREE.PlaneGeometry(1, 3, 90, 420), p = g.attributes.position, uv = g.attributes.uv;
      for (let k = 0; k < p.count; k++) { const u = p.getX(k) * 2, v = p.getY(k) / 3 + .5; let z = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6))) * bulge; const hinge = Math.exp(-Math.pow((Math.abs(u) - .86) / .05, 2)) * (m === 2 ? .012 : .05); z -= hinge;
        for (const q of bands) z += Math.exp(-Math.pow((v - q) / .0095, 4)) * .075 * (1 - Math.pow(Math.abs(u), 6)); const e = Math.min(v, 1 - v); z -= Math.exp(-e / .006) * .07; p.setZ(k, z + .01); uv.setXY(k, uv.getX(k) + i * .23, uv.getY(k) + i * .31); }
      b.add(smooth(g.toNonIndexed()), skins[m], i * 1.1, 0, 0); });
    return [-.5, 3.8, -1.5, 1.5];
  },
};
export function buildThing(name) {
  const b = new Builder(), scene = new THREE.Scene(), [l, r, y0, y1] = things[name](b); b.finish(scene);
  const big = name === 'spines', S = big ? 3 : Math.max(r - l, y1 - y0), cx = (l + r) / 2, cy = (y0 + y1) / 2;
  const key = new THREE.RectAreaLight(0xfff6ea, big ? 7 : 4.6, S * 2.4, S * 2); key.position.set(cx - S * 2.2, cy + S * 1.5, S * 3); key.lookAt(cx, cy, 0); scene.add(key);
  scene.environment = env(big ? .16 : .62); scene.background = null;
  const dist = S * 7, camera = new THREE.PerspectiveCamera(2 * Math.atan((y1 - y0) / 2 / dist) * 180 / Math.PI, (r - l) / (y1 - y0), .01, 200); camera.position.set(cx, cy, dist); camera.updateMatrixWorld();
  const height = big ? 900 : { map: 620, globe: 520, suitcase: 420, goggles: 460 }[name]; return { scene, camera, height, width: Math.round(height * (r - l) / (y1 - y0)) };
}
