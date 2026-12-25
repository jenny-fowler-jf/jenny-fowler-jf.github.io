// The window seat: a deep window, linen curtains, cushions, a book and a cup of tea.
import * as THREE from 'three/webgpu';
import * as T from './textures.js';
import { cushion, lathe, mapUV, random, smooth } from './kit.js';

export function buildWindow(b, L, M, x0, x1, string) {
  const X = L.window.x, C = L.ceiling, hw = .6, y0 = .98, y1 = 2.08, seatY = .5, sw = 1.62, sd = .5;
  const box = (m, w, h, d, x, y, z, tile = [1.4, 1.4]) => b.add(mapUV(new THREE.BoxGeometry(w, h, d), tile, 0, false), m, x, y, z);
  // wall with a hole in it, and a deep reveal
  const t = .24, z = -t / 2; box(M.plaster, X - hw - x0, C + .3, t, (x0 + X - hw) / 2, C / 2, z); box(M.plaster, x1 - X - hw, C + .3, t, (x1 + X + hw) / 2, C / 2, z);
  box(M.plaster, hw * 2, y0, t, X, y0 / 2, z); box(M.plaster, hw * 2, C + .3 - y1, t, X, (C + .3 + y1) / 2 - .0, z);
  const P = (w, h, d, x, y, zz, o) => b.board(M.pines[Math.floor(random() * 3)], w, h, d, x, y, zz, { r: .005, ...o });
  // frame and casements
  const fz = -.14; for (const s of [-1, 1]) P(.055, y1 - y0, .07, X + s * (hw - .027), (y0 + y1) / 2, fz, { grain: 1 }); P(hw * 2, .055, .07, X, y1 - .027, fz, { grain: 0 }); P(hw * 2, .055, .07, X, y0 + .027, fz, { grain: 0 });
  P(.07, y1 - y0 - .1, .06, X, (y0 + y1) / 2, fz + .008, { grain: 1 });
  for (const s of [-1, 1]) { const cx = X + s * .2925, cw = .52; for (const q of [-1, 1]) P(.038, y1 - y0 - .11, .04, cx + q * (cw / 2 - .019), (y0 + y1) / 2, fz + .012, { grain: 1 });
    for (const yy of [y0 + .075, y1 - .075]) P(cw, .038, .04, cx, yy, fz + .012, { grain: 0 }); P(.018, y1 - y0 - .16, .026, cx, (y0 + y1) / 2, fz + .008, { grain: 1, r: .004 });
    for (const k of [1 / 3, 2 / 3]) P(cw - .04, .018, .026, cx, y0 + .075 + (y1 - y0 - .15) * k, fz + .008, { grain: 0, r: .004 }); }
  b.add(new THREE.CylinderGeometry(.006, .006, .09, 12), M.brass, X + .03, 1.5, fz + .05, .3, 0, .3); b.add(new THREE.SphereGeometry(.011, 16, 12), M.brass, X + .03, 1.53, fz + .05);
  P(hw * 2 + .14, .032, .24, X, y0 - .012, -.02, { grain: 0, r: .01 });
  for (const s of [-1, 1]) P(.085, y1 - y0 + .09, .022, X + s * (hw + .042), (y0 + y1) / 2 + .04, .012, { grain: 1 }); P(hw * 2 + .2, .095, .026, X, y1 + .045, .013, { grain: 0 }); P(hw * 2 + .25, .022, .05, X, y1 + .1, .024, { grain: 0 });
  // seat
  P(sw + .05, .034, sd + .03, X, seatY - .017, sd / 2 + .01, { grain: 0, r: .012 }); P(sw, seatY - .034, .03, X, (seatY - .034) / 2, sd - .03, { grain: 0 });
  for (const s of [-1, 1]) P(.03, seatY - .034, sd, X + s * (sw / 2 - .015), (seatY - .034) / 2, sd / 2 - .02, { grain: 1 });
  for (let i = -1; i <= 1; i++) { const cx = X + i * .53, w = .49, h = .33, cy = .25; for (const s of [-1, 1]) { P(.055, h, .02, cx + s * (w / 2 - .027), cy, sd - .012, { grain: 1 }); P(w - .11, .055, .02, cx, cy + s * (h / 2 - .027), sd - .012, { grain: 0 }); } P(w - .13, h - .13, .012, cx, cy, sd - .013, { grain: 0, r: .006 }); b.add(new THREE.SphereGeometry(.014, 20, 16), M.brass, cx, cy + .137, sd + .008); }
  P(sw + .02, .075, .03, X, .037, sd - .02, { grain: 0 });
  // seat cushion, with piping
  const sc = cushion(sw - .04, sd - .03, .13, 5, { sag: .005 }); sc.rotateX(-Math.PI / 2); b.add(sc, M.seat, X, seatY + .05, sd / 2 + .012);
  const pil = (m, w, x, y, zz, rz, rx, sd2, h = w) => b.add(cushion(w, h, .17, sd2), m, x, y, zz, rx, (random() - .5) * .2, rz);
  const py = seatY + .1; pil(M.cream, .44, X - .6, py + .2, .14, .12, -.28, 11); pil(M.blue, .4, X - .43, py + .175, .235, -.13, -.32, 12); pil(M.stripe, .36, X + .42, py + .165, .15, .1, -.3, 13); pil(M.sea, .43, X + .62, py + .2, .17, -.14, -.28, 14); pil(M.seat, .3, X + .53, py + .115, .3, .16, -.38, 15, .24);
  // knitted throw over the edge
  const g = new THREE.PlaneGeometry(.34, .74, 40, 90), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const u = p.getX(i), s = .37 - p.getY(i), fold = Math.sin(u * 42 + Math.sin(s * 5) * .8) * .009 + (T.fbm(u + 1, s + 1, 7, 5, 3, 77) - .5) * .02; uv.setXY(i, u / .16, s / .16);
    const flat = .345, R = .05; let y, zz; if (s < flat) { y = .013 + fold * .7; zz = s; } else if (s < flat + R * 1.57) { const a = (s - flat) / R; y = .013 - R + R * Math.cos(a) + fold * .7; zz = flat + R * Math.sin(a); } else { y = .013 - R - (s - flat - R * 1.57); zz = flat + R + fold; } p.setXYZ(i, u * (1 + s * .12) + Math.sin(s * 7) * .006, y, zz + .01); }
  M.knit.side = THREE.DoubleSide; b.add(smooth(g.toNonIndexed()), M.knit, X + .27, seatY + .112, .17);
  for (let i = 0; i < 26; i++) { const x = X + .27 + (i / 25 - .5) * .375; b.add(new THREE.CylinderGeometry(.0035, .0025, .055, 6), M.knit, x, seatY + .112 - .379, .575 + Math.sin((i / 25 - .5) * .34 * 42) * .008, 0, 0, (random() - .5) * .16); }
  // an open book
  const bk = [X - .1, seatY + .117, .34]; for (const s of [-1, 1]) { const q = new THREE.BoxGeometry(.15, .02, .21, 24, 1, 1), w = q.attributes.position; for (let i = 0; i < w.count; i++) { const u = w.getX(i) / .15 + .5, up = w.getY(i) > 0; w.setY(i, (up ? .006 + Math.sin(Math.min(1, u * 1.15) * Math.PI) * .017 + .004 : 0)); w.setX(i, s * u * .15); } if (s < 0) for (let i = 0; i < q.index.count; i += 3) { const a = q.index.getX(i); q.index.setX(i, q.index.getX(i + 1)); q.index.setX(i + 1, a); }
    b.add(smooth(q.toNonIndexed()), M.page, ...bk, .16, .22, 0);
    for (let k = 0; k < 13; k++) b.add(new THREE.BoxGeometry(.105 - (k % 5 === 4 ? .04 : 0), .0006, .0035), M.ink, bk[0] + s * .073 * Math.cos(.22) + (k * .0135 - .08) * Math.sin(.22), bk[1] + .0285 - (k * .0135 - .08) * .16, bk[2] - s * .073 * Math.sin(.22) + (k * .0135 - .08), .16, .22, 0); }
  // tea
  const cup = [X + .055 + .02, seatY + .118, .4]; b.add(lathe([[0, 0], [.04, .002], [.068, .013], [.07, .016], [.04, .007], [0, .006]]), M.ceramic, ...cup); b.add(lathe([[0, .008], [.022, .008], [.034, .024], [.041, .058], [.043, .074], [.0405, .074], [.038, .057], [.03, .026], [0, .014]]), M.ceramic, ...cup); b.add(new THREE.CylinderGeometry(.0385, .0385, .001, 48), M.tea, cup[0], cup[1] + .062, cup[2]); b.add(new THREE.TorusGeometry(.02, .0045, 14, 30, 4.2), M.ceramic, cup[0] + .046, cup[1] + .044, cup[2], 0, 0, -2.1);
  // curtains
  const rodY = y1 + .15; b.add(new THREE.CylinderGeometry(.009, .009, sw + .18, 16), M.brass, X, rodY, .085, 0, 0, Math.PI / 2); for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(.02, 20, 14), M.brass, X + s * (sw / 2 + .1), rodY, .085);
  for (const s of [-1, 1]) { const h = rodY - seatY - .02, q = new THREE.PlaneGeometry(1, h, 160, 50), w = q.attributes.position, e = q.attributes.uv; for (let i = 0; i < w.count; i++) { const u = w.getX(i) + .5, v = .5 - w.getY(i) / h, tie = 1 - .16 * Math.sin(v * Math.PI), amp = .024 * (.55 + .5 * v); e.setXY(i, u * 2.2, v * h * 2.6); w.setXYZ(i, (u - .5) * .27 * tie + Math.sin(u * 50 + 1) * .005, -v * h, Math.sin(u * 44 + Math.sin(v * 3 + s) * .5) * amp + Math.sin(u * 17 + s * 2) * .01); } b.add(smooth(q.toNonIndexed()), M.curtain, X + s * (hw + .105), rodY + .012, .085); }
  string(X - hw - .02, y1 + .035, X + hw + .02, y1 + .035, .06, 3, .06, .09);
}
