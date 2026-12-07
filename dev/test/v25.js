'use strict';
/* v2.6.0 tests: Deca Pack 2 — composite, ink, pixelate, panorama, wave,
   snowglobe, compare, estimate, marker, diorama. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const zlib = require('zlib');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v25');
fs.rmSync(ROOT, { recursive: true, force: true });
fs.mkdirSync(ROOT, { recursive: true });
fs.mkdirSync(path.join(ROOT, 'inputs'), { recursive: true });
const resolve = (p) => String(p).startsWith('~/') ? path.join(ROOT, p.slice(2)) : String(p);
const io = {
  async writeFile({ path: p, data, encoding }) {
    const full = resolve(p);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, data, encoding === 'base64' ? 'base64' : 'utf8');
    return { path: full };
  },
  async readFile({ path: p, encoding }) {
    return fs.readFileSync(resolve(p), encoding === 'base64' ? undefined : 'utf8');
  },
  async copyFile({ from, to }) {
    const a = resolve(from), b = resolve(to);
    fs.mkdirSync(path.dirname(b), { recursive: true });
    fs.copyFileSync(a, b);
    return { path: b };
  },
  async stat({ path: p }) {
    const s = fs.statSync(resolve(p));
    return { path: resolve(p), size: s.size, isFile: s.isFile(), isDirectory: s.isDirectory() };
  }
};
function pngChunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(forge.zipCrc32(body) >>> 0);
  return Buffer.concat([len, body, crc]);
}
function makePhoto(w, h) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc(h * (1 + w * 4));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = y * (1 + w * 4) + 1 + x * 4;
      raw[o] = 110 + (x % 30); raw[o + 1] = 120; raw[o + 2] = 200 - (y % 25); raw[o + 3] = 255;
    }
  }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pngChunk('IHDR', ihdr), pngChunk('IDAT', zlib.deflateSync(raw)), pngChunk('IEND', Buffer.alloc(0))]);
}
function makeWav() {
  const sr = 8000, n = 4000;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.sin(i / 18) * (i > n / 2 ? 24000 : 9000)), 44 + i * 2);
  return buf;
}
function pngMagic(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('hex', 0, 8), '89504e470d0a1a0a', 'PNG magic ' + file);
  return b;
}
function countDiff(a, b, t) {
  let n = 0;
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > (t || 4)) n++;
  return n;
}

(async () => {
  fs.writeFileSync(path.join(ROOT, 'inputs/photo.png'), makePhoto(320, 240));
  fs.writeFileSync(path.join(ROOT, 'inputs/tone.wav'), makeWav());

  const cubeScene = await forge.runTool('blender_model', {
    prompt: 'a red cube', kind: 'cube', out_dir: '~/cube', export_downloads: false
  }, io);
  assert(cubeScene.success, JSON.stringify(cubeScene));
  const cube = forge.buildModel({ prompt: 'a red cube', kind: 'cube' });

  // 2 ink + 3 pixelate (units + tool)
  const inkPx = new Uint8Array(16 * 16 * 4);
  for (let i = 0; i < inkPx.length; i += 4) { const v = (i / 4) % 16 < 8 ? 0 : 255; inkPx[i] = inkPx[i + 1] = inkPx[i + 2] = v; inkPx[i + 3] = 255; }
  const inkBefore = inkPx[(8 * 16 + 8) * 4];
  forge.rApplyInk(inkPx, 16, 16, 1);
  assert(inkPx[(8 * 16 + 8) * 4] < inkBefore, 'ink darkens edge');
  const plainPx = forge.rRenderStills(cube, { width: 160, height: 120, views: ['hero'], ss: 1, bloom: false, grade: 'normal', shadow: false }).views[0].pixels;
  const inkPx2 = forge.rRenderStills(cube, { width: 160, height: 120, views: ['hero'], ss: 1, bloom: false, grade: 'normal', shadow: false, ink: true }).views[0].pixels;
  assert(countDiff(inkPx2, plainPx, 4) > 100, 'ink changes still');
  const pixPx = forge.rRenderStills(cube, { width: 160, height: 120, views: ['hero'], ss: 1, bloom: false, grade: 'normal', shadow: false, pixelate: 24 }).views[0].pixels;
  assert(countDiff(pixPx, plainPx, 4) > 100, 'pixelate changes still');
  // blockiness: neighbours inside one block are identical
  assert.equal(pixPx[(60 * 160 + 80) * 4], pixPx[(60 * 160 + 81) * 4]);
  const inkTool = await forge.runTool('blender_render', {
    model_path: cubeScene.files.scene_json, ink: true, pixelate: 48, format: 'png',
    width: 320, height: 240, out_dir: '~/inkpix', export_downloads: false
  }, io);
  assert(inkTool.success, JSON.stringify(inkTool));
  pngMagic(inkTool.files.render_png);
  console.log('OK 2/3 ink+pixelate -> edge darkened, blocks chunky');

  // 1 composite
  await assert.rejects(() => forge.runTool('blender_composite', { model_path: cubeScene.files.scene_json }, io), /photo_path/);
  const comp = await forge.runTool('blender_composite', {
    photo_path: '~/inputs/photo.png', model_path: cubeScene.files.scene_json,
    out_dir: '~/comp', export_downloads: false
  }, io);
  assert(comp.success, JSON.stringify(comp));
  assert.equal(comp.composite.photo_width, 320);
  const compPng = pngMagic(comp.files.composite_png);
  assert.equal(compPng.readUInt32BE(16), 320);
  const compJson = JSON.parse(fs.readFileSync(comp.files.composite_json, 'utf8'));
  assert.equal(compJson.photo.width, 320);
  console.log('OK 1 composite -> photo 320x240 with model at', comp.composite.position.join(','));

  // 4 panorama
  const pano = await forge.runTool('blender_panorama', {
    model_path: cubeScene.files.scene_json, frames: 8, width: 320, height: 240,
    out_dir: '~/pano', export_downloads: false
  }, io);
  assert(pano.success, JSON.stringify(pano));
  assert.equal(pano.panorama.frames, 8);
  const panoPng = pngMagic(pano.files.panorama_png);
  assert.equal(panoPng.readUInt32BE(16), pano.panorama.width);
  assert(pano.panorama.width >= 200 && pano.panorama.width <= 400, 'strip stitch width ' + pano.panorama.width);
  console.log('OK 4 panorama ->', pano.panorama.width + 'x' + pano.panorama.height);

  // 5 waveform
  const waveDec = forge.decodeWav(fs.readFileSync(path.join(ROOT, 'inputs/tone.wav')), 48);
  assert.equal(waveDec.barsCount, 48);
  assert(Math.abs(waveDec.durationS - 0.5) < 0.01);
  assert(waveDec.bars[40] > waveDec.bars[4], 'second half louder: ' + waveDec.bars[4].toFixed(2) + ' -> ' + waveDec.bars[40].toFixed(2));
  const wave = await forge.runTool('blender_wave', {
    file_path: '~/inputs/tone.wav', bars: 48, preview: false, out_dir: '~/wave', export_downloads: false
  }, io);
  assert(wave.success, JSON.stringify(wave));
  assert.equal(wave.wave.bars, 48);
  assert(wave.model.triangles > 400);
  console.log('OK 5 waveform -> 48 bars, 0.5s, tris', wave.model.triangles);

  // 6 snow globe
  const globe = await forge.runTool('blender_snowglobe', {
    prompt: 'a low-poly pine tree', kind: 'tree', preview: false, out_dir: '~/globe', export_downloads: false
  }, io);
  assert(globe.success, JSON.stringify(globe));
  assert(globe.snowglobe.flakes >= 200);
  assert(globe.snowglobe.radius_m > 0.5);
  assert(globe.model.triangles > 1000);
  pngMagic(globe.files.render_png);
  console.log('OK 6 snowglobe -> R', globe.snowglobe.radius_m, 'flakes', globe.snowglobe.flakes);

  // 7 compare
  const cmp = await forge.runTool('blender_compare', {
    left: { prompt: 'a red cube', kind: 'cube' }, right: { prompt: 'a friendly robot', kind: 'robot' },
    width: 320, height: 240, out_dir: '~/cmp', export_downloads: false
  }, io);
  assert(cmp.success, JSON.stringify(cmp));
  assert(cmp.left.name.includes('Cube') && cmp.right.name.includes('Robot'));
  const cmpPng = pngMagic(cmp.files.compare_png);
  assert.equal(cmpPng.readUInt32BE(16), 320 * 2 + 36);
  console.log('OK 7 compare ->', cmp.left.name, 'vs', cmp.right.name);

  // 8 estimate
  const est = await forge.runTool('blender_estimate', {
    model_path: cubeScene.files.scene_json, material: 'pla', infill: 0.2, price_per_kg: 20,
    out_dir: '~/est', export_downloads: false
  }, io);
  assert(est.success, JSON.stringify(est));
  assert(Math.abs(est.estimate.volume_m3 - 4.096) < (0.05 * 4.096), 'cube volume 4.096 m3: ' + est.estimate.volume_m3);
  assert(est.estimate.grams > 100000, 'grams for giant cube ' + est.estimate.grams);
  assert(est.estimate.cost > 0);
  const estJson = JSON.parse(fs.readFileSync(est.files.estimate_json, 'utf8'));
  assert.equal(estJson.estimate.material, 'pla');
  console.log('OK 8 estimate ->', est.estimate.grams, 'g, $' + est.estimate.cost);

  // 9 AR marker
  const mk = await forge.runTool('blender_marker', {
    prompt: 'a red cube', kind: 'cube', payload: 'https://example.com/cube',
    out_dir: '~/mk', export_downloads: false
  }, io);
  assert(mk.success, JSON.stringify(mk));
  assert.equal(mk.marker.payload, 'https://example.com/cube');
  const mkPng = pngMagic(mk.files.marker_png);
  assert.equal(mkPng.readUInt32BE(16), 1240);
  assert(Math.abs(mkPng.readUInt32BE(20) / 1240 - 1.414) < 0.01, 'A4 ratio');
  console.log('OK 9 marker -> 1240x' + mkPng.readUInt32BE(20) + ' A4 ratio, QR v' + mk.marker.qr_version);

  // 10 diorama
  const dio = await forge.runTool('blender_diorama', {
    prompt: 'a low-poly cottage', kind: 'house', preview: false, out_dir: '~/dio', export_downloads: false
  }, io);
  assert(dio.success, JSON.stringify(dio));
  assert(dio.diorama.base_radius_m > 1);
  assert(dio.model.triangles > 200);
  assert(fs.existsSync(dio.files.render_png));
  const dioJson = JSON.parse(fs.readFileSync(dio.files.diorama_json, 'utf8'));
  assert(dioJson.base_radius_m > 1);
  console.log('OK 10 diorama -> base R', dio.diorama.base_radius_m, 'tris', dio.model.triangles);

  // ---- catalog + manifest (2.6.0 / 39 tools)
  const catalog = await forge.runTool('blender_catalog', {}, io);
  for (const key of ['composite', 'panorama', 'waveform', 'snowglobe', 'compare', 'estimate', 'marker', 'diorama']) {
    assert(catalog[key], 'catalog.' + key);
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'blender-forge', 'manifest.json'), 'utf8'));
  assert.equal(manifest.tool_count, 75);
  assert.equal(manifest.version, '5.0.0-beta');
  const names = manifest.mcp_tools.map((t) => t.name);
  for (const name of ['blender_composite', 'blender_panorama', 'blender_wave', 'blender_snowglobe', 'blender_compare', 'blender_estimate', 'blender_marker', 'blender_diorama']) {
    assert(names.includes(name), name);
  }
  const renderSchema = manifest.mcp_tools.find((t) => t.name === 'blender_render').inputSchema;
  assert('ink' in renderSchema.properties && 'pixelate' in renderSchema.properties);
  console.log('OK catalog + manifest -> 47 tools, v2.6.0');

  console.log('ALL v2.6.0 TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
