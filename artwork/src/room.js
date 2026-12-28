import * as THREE from 'three/webgpu';
import * as T from './textures.js';
import { Builder, cushion, lathe, leaf, mapUV, random, smooth, stoneBlock, tube } from './kit.js';
import { buildWindow } from './window.js';
import { layouts, bookcase, FRONT, CAMERA } from './layouts.js';

const std = (color, roughness = .6, props = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...props });
let cache;
function materials() {
  if (cache) return cache;
  const pine = T.wood(0xe6caa2, 0xc09870, 0x86592f, { knots: 5, seed: 4, rough: .52, wear: .35 });
  const tint = (m, c) => { const n = m.clone(); n.color.set(c); return n; };
  const stone = T.stone();
  return cache = {
    pine, pines: [pine, tint(pine, 0xf4ece0), tint(pine, 0xe9ddcd)], backs: [tint(pine, 0xf1e6d6), tint(pine, 0xe8dbc8), tint(pine, 0xf6ecde)],
    beam: T.wood(0xcfa676, 0x9c744a, 0x65432a, { knots: 7, seed: 9, rough: .72, wear: .7 }),
    floors: ['#efe6d8', '#e4d9c8', '#f6efe4', '#dbcfbd'].map((c) => tint(pine, c)),
    plaster: T.plaster(0xf7f2e8), ceiling: T.plaster(0xf3eee4), stones: ['#ffffff', '#f3ece0', '#e9e3d9', '#f8f0e2', '#ddd8cf', '#efe2cd'].map((c) => tint(stone, c)),
    mortar: tint(stone, 0xe2d9ca), brick: T.brick(), brass: std(0xc79a4b, .28, { metalness: 1 }), iron: std(0x1d1b1a, .55, { metalness: .6 }),
    ceramic: std(0xe9e4d8, .35), blueGlaze: std(0x5f8794, .25), leaf: std(0x7f977f, .7, { side: THREE.DoubleSide }), leaf2: std(0x5f7d66, .7, { side: THREE.DoubleSide }), stem: std(0x75654c, .8),
    wax: std(0xf3ead6, .5), bark: T.wood(0x9a7753, 0x5b4029, 0x3a2718, { knots: 9, seed: 21, rough: .95 }), curtain: Object.assign(T.linen(0xf6f0e3), { side: THREE.DoubleSide }), wire: std(0x4f4a35, .6), rug: T.rug(), linenShade: T.linen(0xf2e8d2), white: std(0xf4f0e6, .5), tea: std(0x7c3f17, .12),
    seat: T.linen(0x93aa98), blue: T.linen(0x5b7f92), cream: T.linen(0xe9e2d2), sea: T.linen(0x8fb0b4), stripe: T.linen(0xe6e0d0, { n: 7, c: 0x5c8390 }), knit: T.linen(0x3f5a78), page: std(0xf1e8d4, .9), ink: std(0x9b9286, .9),
  };
}

// Versions: the everyday room; "garland", with nothing hanging along the bookcase; and "summer", which also has the fire out and the window open.
export function buildRoom(name, pass, version) {
  const summer = version === 'summer', nowhere = new Builder();
  const evening = pass === 'evening';
  const L = layouts[name], M = materials(), scene = new THREE.Scene(), b = new Builder();
  const glow = (color, intensity) => { const m = std(0x000000, 1); m.emissive = new THREE.Color(color); m.emissiveIntensity = evening ? intensity : 0; if (!evening) m.color.set(0xf6e9cd); return m; };
  const reach = L.fire ? 1.6 : 3.4, [x0, x1] = [L.image[0] - reach, L.image[1] + reach], C = L.ceiling;

  // shell
  const box = (m, w, h, d, x, y, z, tile = [1.4, 1.4]) => b.add(mapUV(new THREE.BoxGeometry(w, h, d), tile, 0, false), m, x, y, z);
  if (!L.window) box(M.plaster, x1 - x0, C + .2, .1, (x0 + x1) / 2, C / 2, -.05);
  box(M.plaster, .1, C + .4, 9, x0, C / 2, 4.5); box(M.plaster, .1, C + .4, 9, x1, C / 2, 4.5);
  box(M.ceiling, x1 - x0, .05, 9, (x0 + x1) / 2, C + .17, 4.5);
  for (let x = x0, i = 0; x < x1; i++) { // floorboards running towards you
    const w = .15 + random() * .05; let z = -.2 - random() * 1.5;
    while (z < 6) { const l = 1.3 + random(); b.board(M.floors[Math.floor(random() * 4)], w - .003, .02, l - .003, x + w / 2, -.01 - random() * .0008, z + l / 2, { r: .0025, grain: 2 }); z += l; }
    x += w;
  }
  b.board(M.beam, x1 - x0, .15, .16, (x0 + x1) / 2, C + .075, .1, { r: .014, grain: 0 }); // wall beam
  for (let x = L.image[0] + .1; x < L.image[1] + .5; x += .92) b.board(M.beam, .13 + random() * .02, .15, 7, x + random() * .05, C + .085, 3.5, { r: .014, grain: 2 });
  // skirting
  if (name !== 'phone') b.board(M.white, x1 - x0, .11, .02, (x0 + x1) / 2, .055, .01, { r: .005 });

  // ---------- bookcase ----------
  const B = bookcase(L), bx = L.book.x, bw = L.book.w, D = FRONT, pine = () => M.pines[Math.floor(random() * 3)];
  for (const s of [B.left + B.side / 2, B.right - B.side / 2]) {
    b.board(pine(), B.side - .012, B.top + .06, D - .02, s, (B.top + .06) / 2, D / 2 - .01, { grain: 1 });
    b.board(pine(), B.side, B.top + .03, .024, s, (B.top + .03) / 2, D - .01, { grain: 1, r: .006 });
    b.board(pine(), .010, B.top - B.base, .010, s, (B.top + B.base) / 2, D + .004, { grain: 1, r: .004 });
  }
  for (let x = B.inner[0] - .02, i = 0; x < B.inner[1] + .02; i++) { const w = .105 + random() * .02; b.board(M.backs[i % 3], w - .002, B.top, .014, x + w / 2, B.top / 2, .02, { grain: 1, r: .005 }); x += w; }
  for (let i = 0; i <= 3; i++) {
    const y = B.base + i * L.book.row - B.board / 2, iw = B.inner[1] - B.inner[0];
    b.board(pine(), iw + .01, B.board - .004, D - .04, bx, y, D / 2 - .012, { grain: 0 });
    b.board(pine(), iw + .002, B.board, .026, bx, y, D - .012, { grain: 0, r: .009 });
  }
  b.board(pine(), bw + .03, B.base - B.board + .003, .03, bx, (B.base - B.board) / 2, D + .004, { grain: 0, r: .006 });
  b.board(pine(), bw + .05, .022, .045, bx, B.base - B.board - .004, D + .004, { grain: 0, r: .009 });
  // cornice
  b.board(pine(), bw + .01, .07, .03, bx, B.top + .035, D - .004, { grain: 0, r: .004 });
  b.board(pine(), bw + .05, .022, D + .05, bx, B.top + .08, D / 2 + .012, { grain: 0, r: .01 });
  b.board(pine(), bw + .09, .03, D + .09, bx, B.top + .106, D / 2 + .03, { grain: 0, r: .012 });

  // fairy lights
  const bulb = glow(0xffc583, 24), string = (ax, ay, bx2, by, z, loops, sag, gap = .085, b2 = b) => {
    const pts = [], n = loops * 16; for (let i = 0; i <= n; i++) { const t = i / n, q = (t * loops) % 1; pts.push([ax + (bx2 - ax) * t, ay + (by - ay) * t - sag * 4 * q * (1 - q) + Math.sin(i * 1.7) * .003, z + Math.sin(i * 2.3) * .004]); }
    b2.add(tube(pts, .0022, n * 3), M.wire); const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), count = Math.floor(curve.getLength() / gap);
    for (let i = 1; i < count; i++) { const p = curve.getPointAt(i / count), tilt = (random() - .5) * .7; b2.add(new THREE.CylinderGeometry(.0052, .0052, .016, 10), M.wire, p.x, p.y - .008, p.z, 0, 0, tilt); const g = new THREE.SphereGeometry(.0125, 16, 12); g.scale(1, 1.45, 1); b2.add(g, bulb, p.x + Math.sin(tilt) * .028, p.y - .031, p.z + .004, 0, 0, tilt); }
  };
  string(B.left - .02, B.top + .072, B.right + .02, B.top + .072, D + .035, Math.round(bw / .5), .055, .085, version ? nowhere : b); // still worked out when hidden, so everything after it stays the same
  if (version && evening) for (let i = 0, n = Math.round(bw / .24); i <= n; i++) { const l = new THREE.PointLight(0xffc583, (summer ? .16 : .45) * bw / 2.62 / (n + 1), 0, 2); l.position.set(B.left + bw * i / n, B.top + .035, D + .06); scene.add(l); } // the garland's own lights (in summer, just a soft glow)

  // ---------- fireplace ----------
  if (L.fire) {
    const f = L.fire.x, w = 1.42, ow = .78, oh = .7, my = 1.03;
    box(M.plaster, w, C - my + .2, D, f, (C + my) / 2 + .05, D / 2);
    for (const s of [-1, 1]) box(M.mortar, (w - ow) / 2 - .012, my, D - .012, f + s * (ow / 2 + (w - ow) / 4 + .004), my / 2, D / 2 - .006);
    box(M.mortar, w - .02, my - oh, D - .012, f, (my + oh) / 2, D / 2 - .006);
    // stones, in uneven courses
    let y = .045, seed = 1;
    const course = (a, c, y, h) => { let x = a; while (x < c - .02) { let sw = .13 + random() * .16; if (c - x - sw < .1) sw = c - x; b.add(stoneBlock(sw - .012, h - .012, .09 + random() * .022, seed++), M.stones[Math.floor(random() * 6)], f + x + sw / 2, y + h / 2, D - .012); x += sw; } };
    while (y < oh - .05) { let h = .095 + random() * .055; if (oh - y - h < .07) h = oh - y; course(-w / 2, -ow / 2, y, h); course(ow / 2, w / 2, y, h); y += h; }
    for (let x = -w / 2, n = 11, i = 0; i < n; i++, x += w / n) b.add(stoneBlock(w / n - .011, .185 + random() * .012, .11, seed++), M.stones[Math.floor(random() * 6)], f + x + w / n / 2, oh + .095, D - .008, 0, 0, (random() - .5) * .03);
    course(-w / 2, w / 2, oh + .195, my - oh - .195);
    // firebox
    const dark = M.brick; box(dark, ow + .04, oh, .02, f, oh / 2, .012, [.5, .5]);
    for (let r = 0; r < 11; r++) for (let i = -1; i < 5; i++) b.board(dark, .19, .056, .02, f - ow / 2 + i * .2 + (r % 2) * .1 + .1, .035 + r * .064, .03, { r: .005, tile: [.5, .5] });
    for (const s of [-1, 1]) for (let r = 0; r < 11; r++) for (let i = 0; i < 3; i++) b.board(dark, .02, .056, .13, f + s * (ow / 2 - .004), .035 + r * .064, .08 + i * .14 - (r % 2) * .05, { r: .005, tile: [.5, .5] });
    box(dark, ow, .02, .3, f, oh + .012, .16, [.5, .5]);
    b.add(stoneBlock(w + .16, .055, .5, 90), M.stones[1], f, .024, D + .2);
    for (let i = 0; i < 1; i++) b.add(stoneBlock(ow - .01, .04, .32, 91), M.mortar, f, .03, .18);
    // grate and logs
    for (let i = -3; i <= 3; i++) b.add(new THREE.CylinderGeometry(.007, .007, .13, 10), M.iron, f + i * .075, .115, .305);
    for (const yy of [.075, .175]) b.add(new THREE.CylinderGeometry(.008, .008, .52, 10), M.iron, f, yy, .305, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(.011, .013, .24, 12), M.iron, f + s * .27, .12, .31); b.add(new THREE.SphereGeometry(.02, 20, 14), M.brass, f + s * .27, .25, .31); }
    const log = (r, l, sd) => { const g = new THREE.CylinderGeometry(r, r * .93, l, 28, 26), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), q = 1 + (T.fbm(a / 6.283 + .5, p.getY(i) + 1, 14, 9, 3, sd) - .5) * .34; p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q); } return smooth(mapUV(g, [.3, .3])); };
    b.add(log(.043, .5, 1), M.bark, f, .115, .2, .1, 0, Math.PI / 2 - .04); b.add(log(.038, .46, 2), M.bark, f - .02, .13, .12, 0, .2, Math.PI / 2 + .05); b.add(log(.036, .42, 3), M.bark, f + .03, .185, .165, 0, -.35, Math.PI / 2 + .12);
    const ember = summer ? M.bark : glow(0xff4a10, 9); for (let i = 0; i < 46; i++) b.add(new THREE.IcosahedronGeometry(.007 + random() * .013, 1), i % 3 ? ember : M.bark, f + (random() - .5) * .46, .058 + random() * .022, .09 + random() * .19, random() * 3, random() * 3);
    if (evening && !summer) for (const [dx, yy, z, p] of [[-.1, .26, .17, 1.5], [.09, .3, .16, 1.7], [0, .16, .27, .9]]) { const l = new THREE.PointLight(0xff9348, p, 0, 2); l.position.set(f + dx, yy, z); scene.add(l); }
    // mantel: one thick old beam
    b.board(M.pine, w + .2, .125, .27, f, my + .0625, D + .055, { r: .016, grain: 0 });
    for (const s of [-1, 1]) b.board(M.pine, .1, .13, .15, f + s * .55, my - .06, D + .06, { r: .014, grain: 1 });
    // things on the mantel
    const top = my + .125, mz = D + .06, lampZ = D + .125; // the shade must clear the chimney behind it
    b.add(lathe([[0, 0], [.048, 0], [.075, .03], [.082, .07], [.06, .125], [.03, .16], [.027, .178], [.034, .19], [.029, .19], [.02, .17]]), M.blueGlaze, f - .66, top, mz - .02);
    for (let i = 0; i < 9; i++) { // eucalyptus
      const a = (i / 9 - .5) * 1.9 + (random() - .5) * .2, h = .26 + random() * .15, pts = [0, .35, .7, 1].map((t) => [f - .66 + Math.sin(a) * h * t * t * .85, top + .15 + h * t * (1 - .25 * Math.abs(a) * t), mz - .02 + Math.sin(i * 2.1) * .07 * t]);
      b.add(tube(pts, .0022, 20), M.stem); const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      for (let k = 2; k < 12; k++) for (const s of [-1, 1]) { const p = curve.getPointAt(k / 12), sz = .05 * (1 - k / 22); b.add(leaf(sz, sz * .72), k % 3 ? M.leaf : M.leaf2, p.x, p.y, p.z, random() * .8 - .2, random() * 6, s * (1 + random() * .4) - a * .4); }
    }
    b.add(lathe([[0, 0], [.05, 0], [.052, .012], [.078, .05], [.086, .085], [.07, .13], [.03, .158], [.017, .165], [.017, .2], [0, .2]].map((p) => p.map((q) => q * .82))), M.ceramic, f + .57, top, lampZ);
    const shade = Object.assign(M.linenShade.clone(), { side: THREE.DoubleSide }); if (evening) { shade.emissiveMap = shade.map; shade.emissive = new THREE.Color(0xffc489); shade.emissiveIntensity = 1.5; } b.add(mapUV(new THREE.CylinderGeometry(.074, .118, .17, 72, 1, true), [.35, .35]), shade, f + .57, top + .243, lampZ);
    for (const [r, y] of [[.074, .328], [.118, .158]]) { const hem = new THREE.TorusGeometry(r, .0024, 10, 90); hem.rotateX(Math.PI / 2); b.add(hem, shade, f + .57, top + y, lampZ); }
    if (evening) { const l = new THREE.PointLight(0xffc07c, .5, 0, 2); l.position.set(f + .57, top + .39, mz); scene.add(l); }
    // candles short enough to stay below the map
    for (const [dx, h] of [[.3, .085], [.37, .058]]) { b.add(lathe([[0, 0], [.032, 0], [.03, .008], [.009, .016], [.007, h - .03], [.014, h - .02], [.014, h], [0, h]]), M.brass, f + dx, top, mz + .02); b.add(new THREE.CylinderGeometry(.0095, .0095, .085, 20), M.wax, f + dx, top + h + .04, mz + .02); }
  }
  if (name !== 'phone') { const rw = name === 'wide' ? 3.3 : 2.9, rx = name === 'wide' ? 0 : .35; const g = new THREE.BoxGeometry(rw, .012, 1.25); const uv = g.attributes.uv; b.add(g, M.rug, rx, .007, 1.45); }

  if (L.window) buildWindow(b, L, M, x0, x1, string, summer);
  b.add(new THREE.BoxGeometry(x1 - x0, .02, 9), M.beam, (x0 + x1) / 2, -.034, 4.3); // dark layer under the floorboards, so no light shows through the gaps
  b.finish(scene);

  // ---------- light ----------
  if (!evening) {
    const soft = new THREE.RectAreaLight(0xf2f6ff, 8.5, 3.6, 2.4); soft.position.set(x0 + 1.2, 1.9, 5.2); soft.lookAt(.4, .8, 0); scene.add(soft);
    const sun = new THREE.SpotLight(0xffe6c4, 175, 0, .3, .25, 2), from = new THREE.Vector3(L.image[0] - reach + .7, C - .12, 6.1), to = new THREE.Vector3(L.fire ? L.fire.x + .55 : .1, 1.02, FRONT); sun.position.copy(from); sun.target.position.copy(to); sun.radius = .035; scene.add(sun, sun.target);
    const gobo = new Builder(), dark = std(0x222222, 1), at = from.clone().lerp(to, .42), dir = to.clone().sub(from).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    for (const i of [-1.5, -.5, .5, 1.5]) gobo.add(new THREE.BoxGeometry(.03, 1.6, .02), dark, i * .23); for (const i of [-1.5, -.5, .5, 1.5]) gobo.add(new THREE.BoxGeometry(1.6, .03, .02), dark, 0, i * .3);
    for (const s of [-1, 1]) { gobo.add(new THREE.BoxGeometry(1, 2.4, .02), dark, s * .845); gobo.add(new THREE.BoxGeometry(2.4, 1, .02), dark, 0, s * .95); }
    for (let i = 0; i < 70; i++) gobo.add(leaf(.07 + random() * .05, .035 + random() * .02), dark, -.36 + random() * random() * .8, .46 - random() * random() * .85, .03, 0, 0, random() * 6);
    const holder = new THREE.Group(); gobo.finish(holder); holder.position.copy(at); holder.quaternion.copy(q); holder.traverse((o) => { if (o.material) o.material.side = THREE.DoubleSide; }); scene.add(holder);
    const fill = new THREE.RectAreaLight(0xfff4e4, 3.2, 5, 2.4); fill.position.set(2.5, 1.6, 6.8); fill.lookAt(0, .8, 0); scene.add(fill);
  }
  if (evening) { const lamp = new THREE.RectAreaLight(0xffd6a6, 2.3, 2.4, 1.6); lamp.position.set((L.image[0] + L.image[1]) / 2 + 1, 1.75, 5.6); lamp.lookAt((L.image[0] + L.image[1]) / 2, .85, 0); scene.add(lamp); } // a lamp behind you
  scene.environment = env(evening ? .012 : .55); scene.background = null;

  if (pass === 'mask') { // white where you see through the window, black everywhere else
    const black = std(0x000000, 1), white = std(0x000000, 1); white.emissive = new THREE.Color(1, 1, 1); black.side = white.side = THREE.DoubleSide;
    scene.traverse((o) => { if (o.isMesh) o.material = black; }); for (const o of [...scene.children]) if (o.isLight) scene.remove(o);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), white); pane.position.set(L.window.x, 1.4, summer ? -1.4 : -.6); scene.add(pane); scene.environment = env(0);
  }
  const [l, r, bot, topY] = L.image, camera = new THREE.PerspectiveCamera(2 * Math.atan((topY - bot) / 2 / CAMERA) * 180 / Math.PI, (r - l) / (topY - bot), .1, 40);
  camera.position.set((l + r) / 2, (bot + topY) / 2, FRONT + CAMERA); camera.lookAt((l + r) / 2, (bot + topY) / 2, 0); camera.updateMatrixWorld();
  return { scene, camera, width: Math.round((r - l) * L.ppm), height: Math.round((topY - bot) * L.ppm) };
}
export function env(level) {
  const w = 16, h = 8, d = new Float32Array(w * h * 4); for (let i = 0; i < w * h; i++) { const y = Math.floor(i / w) / h; d.set([level * (1 - .1 * y), level * (1 - .06 * y), level, 1], i * 4); }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
