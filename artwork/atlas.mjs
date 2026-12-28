// Draws the world map for the atlas: node atlas.mjs
// Outlines: Natural Earth (public domain), from the world-atlas package.
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import * as topojson from 'topojson-client';
import { HEIGHT, MAP, WIDTH, spot } from '../src/lib/atlas.ts';

const pictures = new URL('../src/themes/cottage/pictures/', import.meta.url);
const world = JSON.parse(fs.readFileSync(new URL('./node_modules/world-atlas/countries-50m.json', import.meta.url)));
const { EDGE: E, WEST, EAST, NORTH, SOUTH } = MAP, right = WIDTH - E, bottom = HEIGHT - E, n = (v) => v.toFixed(1);
const put = ([lon, lat], shift) => { const { x, y } = spot(Math.max(lat, -80), lon + shift); return `${n(x)} ${n(y)}`; };
// Russia, Fiji and Antarctica cross the 180 degree line, so keep counting past it instead of jumping back to -180.
const unwrap = (points) => { let add = 0; return points.map(([lon, lat], i) => { if (i) { const jump = lon - points[i - 1][0]; if (jump > 180) add -= 360; if (jump < -180) add += 360; } return [lon + add, lat]; }); };
const area = (rings, shift) => rings.map((ring) => `M${unwrap(ring).map((p) => put(p, shift)).join('L')}Z`).join('');
// Lines, leaving out the seam where the data is cut at 180 degrees.
const line = (mesh, shift) => mesh.coordinates.map((raw) => {
  const points = unwrap(raw), cut = (p) => Math.abs(Math.abs(p[0]) - 180) < 0.1;
  let d = '', pen = false;
  points.forEach((p, i) => { const seam = i && cut(p) && cut(points[i - 1]); d += `${pen && !seam ? 'L' : 'M'}${put(p, shift)}`; pen = true; });
  return d;
}).join('');
const both = (draw) => draw(0) + draw(-360) + draw(360);

// Neighbouring countries get different soft colours.
const shapes = world.objects.countries.geometries, near = topojson.neighbors(shapes), tints = ['#d9b77a', '#a9b283', '#cf9f7c', '#c9bd8f', '#b8a07a', '#9fae98'], chosen = [];
shapes.forEach((_, i) => { const taken = near[i].map((j) => chosen[j]); const order = tints.map((_, k) => (k + i) % tints.length); chosen[i] = order.find((k) => !taken.includes(k)) ?? order[0]; });
const land = shapes.map((shape, i) => { const { geometry: g } = topojson.feature(world, shape); if (!g) return ''; const polygons = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; return `<path fill="${tints[chosen[i]]}" d="${both((s) => polygons.map((p) => area(p, s)).join(''))}"/>`; }).join('');
const coast = both((s) => line(topojson.mesh(world, world.objects.countries, (a, b) => a === b), s));
const borders = both((s) => line(topojson.mesh(world, world.objects.countries, (a, b) => a !== b), s));

let grid = '', frame = '';
for (let lon = -210; lon <= 160; lon += 15) { const { x } = spot(0, lon); grid += `M${n(x)} ${E}V${bottom}`; }
for (let lat = -45; lat <= 75; lat += 15) { const { y } = spot(lat, 0); grid += `M${E} ${n(y)}H${right}`; }
const dash = (at, step, from, to) => { let d = ''; for (let i = from; i < to; i += step * 2) d += at(i, Math.min(i + step, to)); return d; };
frame += dash((a, b) => { const x = spot(0, a).x, w = spot(0, b).x - x; return `M${n(x)} ${E - 7}h${n(w)}v5h${n(-w)}zM${n(x)} ${bottom + 2}h${n(w)}v5h${n(-w)}z`; }, 5, WEST, EAST);
frame += dash((a, b) => { const y = spot(b, 0).y, h = spot(a, 0).y - y; return `M${E - 7} ${n(y)}h5v${n(h)}h-5zM${right + 2} ${n(y)}h5v${n(h)}h-5z`; }, 5, SOUTH + 1, NORTH);

const c = spot(-32, 78), turn = (count, draw, from = 0) => Array.from({ length: count }, (_, i) => `<g transform="rotate(${from + (i * 360) / count})">${draw}</g>`).join('');
const point = (length, w) => `<path d="M0 ${-length}L${w} ${-w}L0 0Z" fill="#f3e3bd"/><path d="M0 ${-length}L${-w} ${-w}L0 0Z" fill="#5a3b25"/>`;
const rose = `<g transform="translate(${n(c.x)} ${n(c.y)})" stroke="#5a3b25" stroke-width=".7" stroke-linejoin="round">
  <circle r="33" fill="#efdcb2" fill-opacity=".55"/><circle r="29.5" fill="none"/>${turn(32, '<path d="M0 -33V-29.5"/>')}
  ${turn(8, point(25, 3), 22.5)}${turn(4, point(33, 5), 45)}${turn(4, point(44, 7))}<circle r="3.4" fill="#a04a35"/>
  <text y="-48" text-anchor="middle" font-size="13" stroke="none" fill="#5a3b25">N</text></g>`;
const rays = turn(32, '<path d="M0 -46V-1400"/>');
const sea = (name, lat, lon, size) => { const { x, y } = spot(lat, lon); return `<text text-anchor="middle" font-size="${size}">${name.split('|').map((t, i) => `<tspan x="${n(x)}" y="${n(y + i * size * 1.25)}">${t}</tspan>`).join('')}</text>`; };
const font = fs.readFileSync(new URL('../node_modules/@fontsource/playfair-display/files/playfair-display-latin-400-italic.woff2', import.meta.url)).toString('base64');
const paper = fs.readFileSync(new URL('paper.webp', pictures)).toString('base64');

const html = `<style>@font-face{font-family:P;src:url(data:font/woff2;base64,${font})}body{margin:0}svg{display:block;font-family:P}</style>
<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" fill="none">
<defs>
  <clipPath id="map"><path d="M${E} ${E}H${right}V${bottom}H${E}Z"/></clipPath>
  <clipPath id="land"><path d="${both((s) => shapes.map((shape) => { const { geometry: g } = topojson.feature(world, shape); return g ? (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map((p) => area(p, s)).join('') : ''; }).join(''))}"/></clipPath>
  <radialGradient id="old" cx=".5" cy=".5" r=".72"><stop offset=".45" stop-color="#8a5a28" stop-opacity="0"/><stop offset="1" stop-color="#7a4a1c" stop-opacity=".22"/></radialGradient>
  <filter id="wash" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="4" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .12  0 1.5 0 0 -.55"/></filter>
  <filter id="soft"><feGaussianBlur stdDeviation="2.6"/></filter>
  <pattern id="paper" width="300" height="300" patternUnits="userSpaceOnUse"><image href="data:image/webp;base64,${paper}" width="300" height="300"/></pattern>
</defs>
<path fill="#efe0bd" d="M0 0H${WIDTH}V${HEIGHT}H0Z"/>
<g clip-path="url(#map)">
  <path fill="#cbdcd2" d="M0 0H${WIDTH}V${HEIGHT}H0Z"/>
  <g transform="translate(${n(c.x)} ${n(c.y)})" stroke="#6b5232" stroke-width=".45" opacity=".34">${rays}</g>
  <path d="${grid}" stroke="#6b5232" stroke-width=".5" opacity=".42"/>
  <g stroke-linejoin="round"><path d="${coast}" stroke="#6f9a98" stroke-width="13" opacity=".2"/><path d="${coast}" stroke="#5f8c8c" stroke-width="7.5" opacity=".24"/><path d="${coast}" stroke="#4d7a7c" stroke-width="3.4" opacity=".34"/></g>
  ${land}
  <g clip-path="url(#land)"><path d="${coast}" stroke="#80501f" stroke-width="7" opacity=".42" filter="url(#soft)"/><path d="${grid}" stroke="#6b5232" stroke-width=".4" opacity=".22"/></g>
  <path d="${borders}" stroke="#6b4526" stroke-width=".55" stroke-dasharray="1.6 1.3" opacity=".75"/>
  <path d="${coast}" stroke="#54371f" stroke-width=".65" stroke-linejoin="round"/>
  <g fill="#3f5f60" opacity=".85" letter-spacing="2">${sea('Pacific|Ocean', 14, -160, 17)}${sea('Atlantic|Ocean', 31, -46, 14)}${sea('Indian|Ocean', 0, 78, 14)}${sea('Southern Ocean', -52.5, 28, 11)}</g>
  ${rose}
</g>
<path fill="#5a3b25" d="${frame}"/><g stroke="#5a3b25"><path stroke-width="1" d="M${E} ${E}H${right}V${bottom}H${E}ZM${E - 9} ${E - 9}H${right + 9}V${bottom + 9}H${E - 9}Z"/><path stroke-width="2.4" d="M${E - 13} ${E - 13}H${right + 13}V${bottom + 13}H${E - 13}Z"/></g>
<path fill="#000" filter="url(#wash)" opacity=".26" d="M0 0H${WIDTH}V${HEIGHT}H0Z"/>
<path fill="url(#paper)" style="mix-blend-mode:multiply" opacity=".9" d="M0 0H${WIDTH}V${HEIGHT}H0Z"/>
<path fill="url(#old)" d="M0 0H${WIDTH}V${HEIGHT}H0Z"/>
</svg>`;
const chrome = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
try {
  const page = await chrome.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 2 });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const file = await sharp(await page.screenshot()).webp({ quality: 80 }).toFile(new URL('atlas-map.webp', pictures).pathname.slice(1).replaceAll('%20', ' '));
  console.log(`atlas-map.webp ${file.width} x ${file.height}, ${Math.round(file.size / 1024)} KB`);
} finally { await chrome.close(); }
