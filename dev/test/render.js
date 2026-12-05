'use strict';
/* Minimal software rasterizer to eyeball Blender Forge models without a GPU. */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const forge = require('../worker.js');

function crc32(buf) {
  let c, crc = 0xFFFFFFFF;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xFF;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(width, height, rgb) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 3 + 1)] = 0;
    rgb.copy(raw, y * (width * 3 + 1) + 1, y * width * 3, (y + 1) * width * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))
  ]);
}

function hexRgb(h) {
  const s = String(h).replace('#', '');
  return [parseInt(s.slice(0, 2), 16) / 255, parseInt(s.slice(2, 4), 16) / 255, parseInt(s.slice(4, 6), 16) / 255];
}
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

function render(model, width, height, camera) {
  const b = model.bounds;
  const S = Math.max(b.size[0], b.size[1], b.size[2]) || 1;
  const c = b.center;
  const presets = {
    static: [c[0] + S * 1.25, c[1] + S * 0.52, c[2] + S * 1.55],
    orbit: [c[0] + S * 1.62, c[1] + S * 0.52, c[2] + S * 0.65],
    top: [c[0], c[1] + S * 2.45, c[2] + 0.001],
    isometric: [c[0] + S * 1.75, c[1] + S * 1.45, c[2] + S * 1.75],
    front: [c[0] + S * 2.2, c[1] + S * 0.55, c[2] + 0.001]
  };
  const eye = presets[camera] || presets.static;
  const target = c.slice();
  const up = [0, 1, 0];
  const z = norm(sub(eye, target));
  const x = norm(cross(up, z));
  const y = cross(z, x);
  const aspect = width / height;
  const fov = 42 * Math.PI / 180;
  const f = 1 / Math.tan(fov / 2);
  const near = S * 0.01, far = S * 30;
  const proj = (p) => {
    const d = sub(p, eye);
    const cx = dot(d, x), cy = dot(d, y), cz = dot(d, z);
    return [f / aspect * cx / -cz, f * cy / -cz, (far + near) / (near - far) + (2 * far * near) / (near - far) / -cz];
  };
  const zbuf = new Float32Array(width * height).fill(Infinity);
  const img = Buffer.alloc(width * height * 3);
  for (let i = 0; i < width * height; i++) {
    const yy = Math.floor(i / width) / height;
    img[i * 3] = 13 + 10 * (1 - yy); img[i * 3 + 1] = 18 + 14 * (1 - yy); img[i * 3 + 2] = 27 + 20 * (1 - yy);
  }
  const L1 = norm([0.55, 0.95, 0.70]);
  const L2 = norm([-0.80, 0.35, -0.55]);
  for (const g of model.groups) {
    const base = hexRgb(g.color);
    const alpha = g.alpha == null ? 1 : g.alpha;
    for (let t = 0; t < g.indices.length; t += 3) {
      const ia = g.indices[t] * 3, ib = g.indices[t + 1] * 3, ic = g.indices[t + 2] * 3;
      const a = [g.positions[ia], g.positions[ia + 1], g.positions[ia + 2]];
      const bb = [g.positions[ib], g.positions[ib + 1], g.positions[ib + 2]];
      const cc = [g.positions[ic], g.positions[ic + 1], g.positions[ic + 2]];
      const n = norm(cross(sub(bb, a), sub(cc, a)));
      const diff = 0.34 + 0.22 * Math.max(n[1], 0) + 0.78 * Math.max(dot(n, L1), 0) + 0.22 * Math.max(dot(n, L2), 0);
      let shade = diff;
      if (g.emissive) shade += g.emissive * 0.8;
      const col = base.map((v) => Math.min(1, Math.pow(v * shade, 1 / 2.2)));
      const pa = proj(a), pb = proj(bb), pc = proj(cc);
      const ax = (pa[0] * 0.5 + 0.5) * width, ay = (1 - (pa[1] * 0.5 + 0.5)) * height;
      const bx = (pb[0] * 0.5 + 0.5) * width, by = (1 - (pb[1] * 0.5 + 0.5)) * height;
      const cx2 = (pc[0] * 0.5 + 0.5) * width, cy2 = (1 - (pc[1] * 0.5 + 0.5)) * height;
      const minX = Math.max(0, Math.floor(Math.min(ax, bx, cx2))), maxX = Math.min(width - 1, Math.ceil(Math.max(ax, bx, cx2)));
      const minY = Math.max(0, Math.floor(Math.min(ay, by, cy2))), maxY = Math.min(height - 1, Math.ceil(Math.max(ay, by, cy2)));
      const den = (by - cy2) * (ax - cx2) + (cx2 - bx) * (ay - cy2);
      if (Math.abs(den) < 1e-9) continue;
      for (let py = minY; py <= maxY; py++) {
        for (let px = minX; px <= maxX; px++) {
          const w0 = ((by - cy2) * (px - cx2) + (cx2 - bx) * (py - cy2)) / den;
          const w1 = ((cy2 - ay) * (px - cx2) + (ax - cx2) * (py - cy2)) / den;
          const w2 = 1 - w0 - w1;
          if (w0 < -0.001 || w1 < -0.001 || w2 < -0.001) continue;
          const z = pa[2] * w0 + pb[2] * w1 + pc[2] * w2;
          const idx = py * width + px;
          if (z < zbuf[idx]) {
            zbuf[idx] = z;
            const o = idx * 3;
            const a2 = alpha;
            img[o] = Math.round((col[0] * a2 + img[o] / 255 * (1 - a2)) * 255);
            img[o + 1] = Math.round((col[1] * a2 + img[o + 1] / 255 * (1 - a2)) * 255);
            img[o + 2] = Math.round((col[2] * a2 + img[o + 2] / 255 * (1 - a2)) * 255);
          }
        }
      }
    }
  }
  return png(width, height, img);
}

const out = path.join(__dirname, 'render');
fs.mkdirSync(out, { recursive: true });
const cases = [
  { name: 'car-static', args: { prompt: 'a red sports car', camera: 'static' }, camera: 'static' },
  { name: 'car-front', args: { prompt: 'a blue sedan car', camera: 'front' }, camera: 'front' },
  { name: 'suv-iso', args: { prompt: 'a yellow SUV', camera: 'isometric' }, camera: 'isometric' },
  { name: 'robot', args: { prompt: 'a friendly blue robot', camera: 'static' }, camera: 'static' },
  { name: 'house', args: { prompt: 'a small cottage', camera: 'isometric' }, camera: 'isometric' },
  { name: 'chair', args: { prompt: 'a wooden chair', camera: 'static' }, camera: 'static' },
  { name: 'tree', args: { prompt: 'a low-poly pine tree', camera: 'static' }, camera: 'static' },
  { name: 'mug', args: { prompt: 'a white coffee mug', camera: 'static' }, camera: 'static' },
  { name: 'table', args: { prompt: 'an oak table', camera: 'static' }, camera: 'static' },
  { name: 'sword', args: { prompt: 'a fantasy sword', camera: 'static' }, camera: 'static' },
  { name: 'lamp', args: { prompt: 'a floor lamp', camera: 'static' }, camera: 'static' },
  { name: 'rocket', args: { prompt: 'a retro rocket', camera: 'static' }, camera: 'static' },
  { name: 'plane', args: { prompt: 'a small plane', camera: 'static' }, camera: 'static' },
  { name: 'human', args: { prompt: 'a low-poly person', camera: 'static' }, camera: 'static' }
];
for (const c of cases) {
  const model = forge.buildModel(c.args);
  const buf = render(model, 720, 520, c.camera);
  fs.writeFileSync(path.join(out, c.name + '.png'), buf);
  console.log(c.name, model.triangles, 'tris', buf.length, 'bytes');
}
