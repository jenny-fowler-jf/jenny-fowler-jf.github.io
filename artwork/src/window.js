// The window seat: a deep window, linen curtains, cushions, a book and a cup of tea.
import * as THREE from 'three/webgpu';
import * as T from './textures.js';
import { Builder, cushion, lathe, mapUV, random, smooth, tube } from './kit.js';

export function buildWindow(b, L, M, x0, x1, string, open) {
  const X = L.window.x, C = L.ceiling, hw = .6, y0 = .98, y1 = 2.08, seatY = .5, sw = 1.62, sd = .5;
  const box = (m, w, h, d, x, y, z, tile = [1.4, 1.4]) => b.add(mapUV(new THREE.BoxGeometry(w, h, d), tile, 0, false), m, x, y, z);
  // wall with a hole in it, and a deep reveal
  const t = .24, z = -t / 2; box(M.plaster, X - hw - x0, C + .3, t, (x0 + X - hw) / 2, C / 2, z); box(M.plaster, x1 - X - hw, C + .3, t, (x1 + X + hw) / 2, C / 2, z);
  box(M.plaster, hw * 2, y0, t, X, y0 / 2, z); box(M.plaster, hw * 2, C + .3 - y1, t, X, (C + .3 + y1) / 2 - .0, z);
  const P = (w, h, d, x, y, zz, o) => b.board(M.pines[Math.floor(random() * 3)], w, h, d, x, y, zz, { r: .005, ...o });
  // frame and casements
  const fz = -.14; for (const s of [-1, 1]) P(.055, y1 - y0, .07, X + s * (hw - .027), (y0 + y1) / 2, fz, { grain: 1 }); P(hw * 2, .055, .07, X, y1 - .027, fz, { grain: 0 }); P(hw * 2, .055, .07, X, y0 + .027, fz, { grain: 0 });
  P(.07, y1 - y0 - .1, .06, X, (y0 + y1) / 2, fz + .008, { grain: 1 });
  // Opening a casement swings it outwards on the hinges at its outer edge.
  const room = b, hinge = (s) => { const at = new THREE.Vector3(X + s * .5525, 0, fz - .01), swing = new THREE.Matrix4().makeTranslation(at.x, 0, at.z).multiply(new THREE.Matrix4().makeRotationY(-s * 1.02)).multiply(new THREE.Matrix4().makeTranslation(-at.x, 0, -at.z)); return { board: (...a) => { const one = new Builder(); one.board(...a); for (const [m, list] of one.sets) for (const g of list) { g.applyMatrix4(swing); room.add(g, m); } } }; };
  for (const s of [-1, 1]) { const b = open ? hinge(s) : room, P = (w, h, d, x, y, zz, o) => b.board(M.pines[Math.floor(random() * 3)], w, h, d, x, y, zz, { r: .005, ...o }); const cx = X + s * .2925, cw = .52; for (const q of [-1, 1]) P(.038, y1 - y0 - .11, .04, cx + q * (cw / 2 - .019), (y0 + y1) / 2, fz + .012, { grain: 1 });
    for (const yy of [y0 + .075, y1 - .075]) P(cw, .038, .04, cx, yy, fz + .012, { grain: 0 }); P(.018, y1 - y0 - .16, .026, cx, (y0 + y1) / 2, fz + .008, { grain: 1, r: .004 });
    for (const k of [1 / 3, 2 / 3]) P(cw - .04, .018, .026, cx, y0 + .075 + (y1 - y0 - .15) * k, fz + .008, { grain: 0, r: .004 }); }
  b.add(new THREE.CylinderGeometry(.006, .006, .09, 12), M.brass, X + .03, 1.5, fz + .05, .3, 0, .3); b.add(new THREE.SphereGeometry(.011, 16, 12), M.brass, X + .03, 1.53, fz + .05);
  P(hw * 2 + .14, .032, .24, X, y0 - .012, -.02, { grain: 0, r: .01 });
  // Trim on the left only: the right side shows plain wall. That board is still made, but not added, so the wood grain everywhere else stays the same.
  for (const to of [b, new Builder()]) to.board(M.pines[Math.floor(random() * 3)], .085, y1 - y0 + .09, .022, X - hw - .042, (y0 + y1) / 2 + .04, .012, { r: .005, grain: 1 });
  P(hw * 2 + .2, .095, .026, X, y1 + .045, .013, { grain: 0 }); P(hw * 2 + .25, .022, .05, X, y1 + .1, .024, { grain: 0 });
  // seat
  P(sw + .05, .034, sd + .03, X, seatY - .017, sd / 2 + .01, { grain: 0, r: .012 }); P(sw, seatY - .034, .03, X, (seatY - .034) / 2, sd - .03, { grain: 0 });
  for (const s of [-1, 1]) P(.03, seatY - .034, sd, X + s * (sw / 2 - .015), (seatY - .034) / 2, sd / 2 - .02, { grain: 1 });
  for (let i = -1; i <= 1; i++) { const cx = X + i * .53, w = .49, h = .33, cy = .25; for (const s of [-1, 1]) { P(.055, h, .02, cx + s * (w / 2 - .027), cy, sd - .012, { grain: 1 }); P(w - .11, .055, .02, cx, cy + s * (h / 2 - .027), sd - .012, { grain: 0 }); } P(w - .13, h - .13, .012, cx, cy, sd - .013, { grain: 0, r: .006 }); b.add(new THREE.SphereGeometry(.014, 20, 16), M.brass, cx, cy + .137, sd + .008); }
  P(sw + .02, .075, .03, X, .037, sd - .02, { grain: 0 });
  // seat pad: a boxed cushion with a flat top, so everything can rest on it
  const padH = .1, padW = sw - .02, padD = sd - .01, padZ = sd / 2 + .008, top = seatY + padH, R0 = .026, pad = new THREE.BoxGeometry(padW, padH, padD, 160, 16, 50), pp = pad.attributes.position;
  for (let i = 0; i < pp.count; i++) { const half = [padW / 2, padH / 2, padD / 2], q = [pp.getX(i), pp.getY(i), pp.getZ(i)], inner = q.map((v, k) => Math.max(-half[k] + R0, Math.min(half[k] - R0, v))), d = q.map((v, k) => v - inner[k]), l = Math.hypot(...d) || 1, k = Math.min(1, R0 / l);
    const puff = (T.fbm(q[0] / 2 + 1, q[1] + q[2] + 1, 9, 6, 3, 31) - .5) * .012 * (q[2] > half[2] - .001 ? 1 : 0); pp.setXYZ(i, inner[0] + d[0] * k, inner[1] + d[1] * k, inner[2] + d[2] * k + puff); }
  b.add(smooth(mapUV(pad.toNonIndexed(), [.35, .35])), M.seat, X, seatY + padH / 2, padZ);
  for (const s of [-1, 1]) { const y = seatY + padH / 2 + s * (padH / 2 - .008), zz = padZ + padD / 2 - .006, x = padW / 2 - .012; b.add(tube([[X - x, y, zz - .4], [X - x, y, zz - .03], [X - x + .03, y, zz], [X, y, zz + .001], [X + x - .03, y, zz], [X + x, y, zz - .03], [X + x, y, zz - .4]], .0042, 300), M.seat); } // piping
  // Cushions: each is lowered until its bottom edge touches, then flattened into a broad base that presses into the seat, so there is no gap or shadow below.
  const pil = (m, w, x, zz, rz, rx, sd2, h = w, on = 0, thick = .16, sink = .03, waist = .07) => {
    const g = cushion(w, h, thick, sd2, { waist }), p = g.attributes.position, floor = top + on - .008, soft = .06, lean = Math.tan(rx), base = h * .5 * Math.sin(-rx); g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, (random() - .5) * .2, rz)));
    let low = 1; for (let i = 0; i < p.count; i++) low = Math.min(low, p.getY(i)); const up = floor - low - w * Math.abs(Math.sin(rz)) - sink;
    for (let i = 0; i < p.count; i++) { let y = p.getY(i) + up, zq = p.getZ(i); if (y < floor + soft) { const y2 = floor + soft * Math.exp((y - floor - soft) / soft), k = 1 - (y2 - floor) / soft; const side = Math.sign(zq - (y - up) * lean), wide = Math.sqrt(Math.max(0, 1 - Math.abs(p.getX(i) / (w * .5)) ** 6)); zq += (base + side * thick * .43 * wide - zq) * Math.min(1, k * 1.15); y = y2; } p.setXYZ(i, p.getX(i), y, zq); }
    b.add(smooth(g), m, x, 0, zz);
  };
  // The two at the back stand below the window sill, so nothing pushes into it.
  pil(M.cream, .36, X - .6, .115, .05, -.2, 11, .36, 0, .15); pil(M.blue, .335, X - .46, .262, -.05, -.26, 12, .335, 0, .15); pil(M.stripe, .305, X + .465, .255, .05, -.24, 13, .305, .012, .13); pil(M.sea, .36, X + .6, .115, -.05, -.2, 14, .36, 0, .15); pil(M.seat, .3, X + .53, .39, .035, -.24, 15, .2, .012, .11, .012, .025);
  // knitted throw over the edge
  const g = new THREE.PlaneGeometry(.34, .74, 40, 90), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const u = p.getX(i), s = .37 - p.getY(i), fold = Math.sin(u * 42 + Math.sin(s * 5) * .8) * .009 + (T.fbm(u + 1, s + 1, 7, 5, 3, 77) - .5) * .02; uv.setXY(i, u / .16, s / .16);
    const flat = .312, R = .05; let y, zz; if (s < flat) { y = Math.max(.003, .01 + fold * .6); zz = s; } else if (s < flat + R * 1.57) { const a = (s - flat) / R; y = Math.max(.003, .01 + fold * .6) - R + R * Math.cos(a); zz = flat + R * Math.sin(a); } else { y = .01 - R - (s - flat - R * 1.57); zz = flat + R + fold * .6 * Math.min(1, (s - flat - R * 1.57) * 12); } p.setXYZ(i, u * (1 + s * .12) + Math.sin(s * 7) * .006, y, zz + .01); }
  M.knit.side = THREE.DoubleSide; b.add(smooth(g.toNonIndexed()), M.knit, X + .52, top, .172);
  for (let i = 0; i < 26; i++) { const x = X + .52 + (i / 25 - .5) * .36; b.add(new THREE.CylinderGeometry(.0035, .0025, .055, 6), M.knit, x, top - .412, .544 + Math.sin((i / 25 - .5) * .34 * 42) * .006, 0, 0, (random() - .5) * .16); }
  // an open book
  const lean = .06, bk = [X - .06, top + .008, .34]; for (const s of [-1, 1]) { const q = new THREE.BoxGeometry(.15, .02, .21, 24, 1, 1), w = q.attributes.position; for (let i = 0; i < w.count; i++) { const u = w.getX(i) / .15 + .5, up = w.getY(i) > 0; w.setY(i, (up ? .006 + Math.sin(Math.min(1, u * 1.15) * Math.PI) * .017 + .004 : 0)); w.setX(i, s * u * .15); } if (s < 0) for (let i = 0; i < q.index.count; i += 3) { const a = q.index.getX(i); q.index.setX(i, q.index.getX(i + 1)); q.index.setX(i + 1, a); }
    b.add(smooth(q.toNonIndexed()), M.page, ...bk, lean, .22, 0);
    // lines of text, bent to follow the page
    for (let k = 0; k < 13; k++) { const line = new THREE.PlaneGeometry(1, .0034, 30, 1), v = line.attributes.position, last = k % 5 === 4 ? .5 : .88; line.rotateX(-Math.PI / 2);
      for (let i = 0; i < v.count; i++) { const along = v.getX(i) + .5, u = s > 0 ? .14 + along * (last - .14) : .88 - along * (k % 5 === 4 ? .38 : .74); v.setXYZ(i, s * u * .15, .0108 + Math.sin(Math.min(1, u * 1.15) * Math.PI) * .017, v.getZ(i) + k * .0135 - .08); }
      b.add(smooth(line.toNonIndexed()), M.ink, ...bk, lean, .22, 0); } }
  // tea
  const cup = [X + .2, top + .001, .415]; b.add(lathe([[0, 0], [.04, .002], [.068, .013], [.07, .016], [.04, .007], [0, .006]]), M.ceramic, ...cup); b.add(lathe([[0, .008], [.022, .008], [.034, .024], [.041, .058], [.043, .074], [.0405, .074], [.038, .057], [.03, .026], [0, .014]]), M.ceramic, ...cup); b.add(new THREE.CylinderGeometry(.0385, .0385, .001, 48), M.tea, cup[0], cup[1] + .062, cup[2]); b.add(new THREE.TorusGeometry(.02, .0045, 14, 30, 4.2), M.ceramic, cup[0] + .046, cup[1] + .044, cup[2], 0, 0, -2.1);
  // curtains
  const rodY = y1 + .15, hang = .147, hem = .915; // in front of the sill, ending just below it
  b.add(new THREE.CylinderGeometry(.009, .009, sw + .18, 16), M.brass, X, rodY, hang, 0, 0, Math.PI / 2); for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(.02, 20, 14), M.brass, X + s * (sw / 2 + .1), rodY, hang);
  // Pinch pleats: evenly spaced, gathered just below the top, opening into soft folds. All the fabric hangs in front of the pole and its top band covers it.
  const pleats = 6;
  for (const s of [-1, 1]) {
    const h = rodY + .01 - hem, q = new THREE.PlaneGeometry(1, 1, 264, 90), w = q.attributes.position, e = q.attributes.uv;
    for (let i = 0; i < w.count; i++) {
      const u = w.getX(i) + .5, v = (.5 - w.getY(i)) ** 1.6, down = v * h, n = Math.min(pleats - 1, Math.floor(u * pleats)), d = u * pleats - n - .5;
      const pinch = Math.exp(-(((down - .062) / .024) ** 2)), open = THREE.MathUtils.smoothstep(down, .06, .16), near = Math.exp(-((d / .27) ** 4));
      const across = (n + .5 + d * (1 - .5 * pinch * near)) / pleats + open * Math.sin(v * 3 + n * 1.9 + s) * .012 * Math.cos(Math.PI * d);
      const fingers = near * (.68 + .32 * Math.cos(d * Math.PI * 2 * 5)), fold = (1 - Math.abs(2 * d) ** 2.6) * (.85 + .2 * Math.sin(n * 2.4 + s));
      e.setXY(i, u * 2.2, down * 2.6);
      w.setXYZ(i, (across - .5) * .27 * (1 - .16 * Math.sin(v * Math.PI)), -down, .014 + (1 - open) * fingers * (.04 - .008 * pinch) + open * fold * (.062 + .014 * v));
    }
    b.add(smooth(q.toNonIndexed()), M.curtain, X + s * (hw + .105), rodY + .022, hang);
  }
  string(X - hw - .02, y1 + .035, X + hw + .02, y1 + .035, .06, 3, .06, .09);
}
