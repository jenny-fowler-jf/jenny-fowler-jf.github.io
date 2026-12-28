// Building blocks: boards, stones, cushions and other shapes.
import * as THREE from 'three/webgpu';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { fbm, noise, rng } from './textures.js';

let next = rng(20261225);
export const random = () => next();
export const restartRandom = () => { next = rng(20261225); }; // every picture starts from the same pattern
const TILE = { wood: [1.6, .5], plain: [1, 1] };

/** Gives a shape life-size texture coordinates, with wood grain running along its longest side. */
export function mapUV(geometry, tile = [1, 1], grain, offset = true) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry, p = g.attributes.position, uv = new Float32Array(p.count * 2);
  g.computeBoundingBox(); const s = g.boundingBox.getSize(new THREE.Vector3()).toArray();
  const long = grain ?? s.indexOf(Math.max(...s)), ou = offset ? random() : 0, ov = offset ? random() : 0;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    const n = b.clone().sub(a).cross(c.clone().sub(a)).toArray().map(Math.abs), k = n.indexOf(Math.max(...n));
    let ax = [0, 1, 2].filter((q) => q !== k); if (ax[1] === long) ax.reverse();
    [a, b, c].forEach((q, j) => { const v = q.toArray(); uv[(i + j) * 2] = v[ax[0]] / tile[0] + ou + k * .13; uv[(i + j) * 2 + 1] = v[ax[1]] / tile[1] + ov + k * .37; });
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
export class Builder {
  constructor() { this.sets = new Map(); }
  add(geometry, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    let g = geometry.index ? geometry.toNonIndexed() : geometry;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
    if (!this.sets.has(material)) this.sets.set(material, []); this.sets.get(material).push(g); return this;
  }
  /** A bevelled board, placed by its centre. */
  board(m, w, h, d, x, y, z, { r = .004, grain, rot = [0, 0, 0], tile = TILE.wood } = {}) {
    return this.add(mapUV(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), tile, grain), m, x, y, z, ...rot);
  }
  finish(scene) { for (const [m, list] of this.sets) { const mesh = new THREE.Mesh(mergeGeometries(list), m); scene.add(mesh); } }
}
/** A rough-hewn stone: a rounded block, dented by noise. */
export function stoneBlock(w, h, d, seed) {
  const g = new RoundedBoxGeometry(w, h, d, 7, Math.min(w, h, d) * .3), p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = (fbm((x + seed * .37) % 1 + 1, (y + z * .7 + seed * .61) % 1 + 1, 11, 11, 3, seed) - .5) * .034;
    p.setXYZ(i, x + n.getX(i) * q, y + n.getY(i) * q, z + n.getZ(i) * q);
  }
  // rounded boxes have separate faces, so join them before smoothing
  const uv = mapUV(g, [.5, .5]); return smooth(uv);
}
export function smooth(g) {
  const p = g.attributes.position, map = new Map(), key = (i) => `${Math.round(p.getX(i) * 2e4)},${Math.round(p.getY(i) * 2e4)},${Math.round(p.getZ(i) * 2e4)}`;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); const n = b.clone().sub(a).cross(c.clone().sub(a)); for (let j = 0; j < 3; j++) { const k = key(i + j); if (!map.has(k)) map.set(k, new THREE.Vector3()); map.get(k).add(n); } }
  const n = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const v = map.get(key(i)).clone().normalize(); v.toArray(n, i * 3); }
  g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); return g;
}
/** A plump cushion with soft creases. */
export function cushion(w, h, d, seed, { tile = [.35, .35], sag = .012, waist = .07 } = {}) {
  const g = new THREE.SphereGeometry(1, 72, 48), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const f = (q) => Math.sign(q) * Math.pow(Math.abs(q), .36);
    const m = Math.max(Math.abs(x), Math.abs(y), 1e-4), l = Math.hypot(x, y), X = x / m * l, Y = y / m * l;
    const edge = 1 - Math.pow(Math.max(Math.abs(X), Math.abs(Y)), 4);
    const pinch = 1 - waist * (1 - X * X) * Y * Y - waist * (1 - Y * Y) * X * X;
    const crease = (fbm(X * .5 + .5, Y * .5 + .5, 5, 5, 4, seed) - .5) * sag * 2 + Math.sin(Math.atan2(Y, X) * 4 + seed) * sag * .4 * l;
    p.setXYZ(i, X * w / 2 * pinch, Y * h / 2 * pinch, f(z) * d / 2 * (.12 + .88 * Math.pow(Math.max(edge, 0), .5)) + Math.sign(z) * crease * Math.min(1, edge * 2));
    uv.setXY(i, X * w / 2 / tile[0], Y * h / 2 / tile[1]);
  }
  return smooth(g.toNonIndexed());
}
export const lathe = (points, segments = 64) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments);
export const tube = (points, r, seg = 60) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), seg, r, 8);
export function leaf(l, w) {
  const g = new THREE.PlaneGeometry(w, l, 4, 6), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = p.getY(i) / l + .5, x = p.getX(i) / w * 2; p.setXYZ(i, x * w / 2 * Math.pow(Math.sin(Math.PI * Math.min(1, t * .9 + .06)), .7), t * l, -x * x * w * .15 + Math.sin(t * 2.6) * l * .16); }
  return smooth(g.toNonIndexed());
}
