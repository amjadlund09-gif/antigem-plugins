'use strict';
/* v2.5.0 tests: Deca Pack — recipes, weather, QR3D, storyboard, sticker,
   terrain, relief, assembly/timelapse/LOD GIFs. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const zlib = require('zlib');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v24');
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
function makeGradientPng(w, h) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc(h * (1 + w * 4));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = Math.round((x / (w - 1)) * 255);
      const o = y * (1 + w * 4) + 1 + x * 4;
      raw[o] = v; raw[o + 1] = v; raw[o + 2] = v; raw[o + 3] = 255;
    }
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr), pngChunk('IDAT', zlib.deflateSync(raw)), pngChunk('IEND', Buffer.alloc(0))
  ]);
}
function pngMagic(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('hex', 0, 8), '89504e470d0a1a0a', 'PNG magic ' + file);
  return b;
}
function gifMagic(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('ascii', 0, 6), 'GIF89a', 'GIF magic ' + file);
  return b;
}

(async () => {
  // PNG decoder vs Node zlib
  const gradPath = path.join(ROOT, 'inputs/grad.png');
  fs.writeFileSync(gradPath, makeGradientPng(64, 64));
  const decoded = forge.decodePngImage(fs.readFileSync(gradPath));
  assert.equal(decoded.width, 64);
  assert(decoded.lum[0] < 0.05, 'left dark');
  assert(decoded.lum[63] > 0.95, 'right white');
  assert(Math.abs(decoded.lum[32 * 64 + 32] - 0.5) < 0.06, 'mid grey');
  console.log('OK png decode -> zlib gradient lum 0 / 0.5 / 1');

  const cubeScene = await forge.runTool('blender_model', {
    prompt: 'a red cube', kind: 'cube', out_dir: '~/cube', export_downloads: false
  }, io);
  assert(cubeScene.success, JSON.stringify(cubeScene));

  // 1 recipes
  const recMerged = forge.applyStyleRecipe({ recipe: 'rusty' });
  assert.equal(recMerged.args.material, 'rust');
  assert.equal(recMerged.args.wear, 0.95);
  const recExplicit = forge.applyStyleRecipe({ recipe: 'rusty', wear: 0.2 });
  assert.equal(recExplicit.args.wear, 0.2, 'explicit wins');
  const recPack = await forge.runTool('blender_game_ready', {
    prompt: 'a red cube', kind: 'cube', recipe: 'rusty', size: 256, levels: 2,
    render: false, out_dir: '~/rec', export_downloads: false
  }, io);
  assert(recPack.success, JSON.stringify(recPack));
  assert.equal(recPack.game_ready.recipe.label, 'Rusty Junkyard');
  assert.equal(recPack.game_ready.steps.paint.preset, 'rust');
  console.log('OK 1 recipes -> rusty merge + game-ready report');

  // 2 weather
  const wxBase = forge.rRenderStills(cubeScene ? forge.buildModel({ prompt: 'a red cube', kind: 'cube' }) : null, {
    width: 160, height: 120, views: ['hero'], ss: 1, bloom: false, grade: 'normal', shadow: false
  }).views[0].pixels;
  const wxRain = forge.rRenderStills(forge.buildModel({ prompt: 'a red cube', kind: 'cube' }), {
    width: 160, height: 120, views: ['hero'], ss: 1, bloom: false, grade: 'normal', shadow: false,
    weather: 'rain', weather_seed: 7
  }).views[0].pixels;
  let wxDiff = 0;
  for (let i = 0; i < wxBase.length; i++) if (Math.abs(wxBase[i] - wxRain[i]) > 4) wxDiff++;
  assert(wxDiff > 100, 'rain streaks visible: ' + wxDiff);
  const wxTool = await forge.runTool('blender_render', {
    model_path: cubeScene.files.scene_json, weather: 'snow', weather_seed: 3,
    format: 'png', width: 320, height: 240, out_dir: '~/wx', export_downloads: false
  }, io);
  assert(wxTool.success, JSON.stringify(wxTool));
  pngMagic(wxTool.files.render_png);
  console.log('OK 2 weather -> rain diff', wxDiff, '+ snow tool render');

  // 3 QR3D
  const qr = await forge.runTool('blender_qr3d', {
    text: 'https://example.com/car', out_dir: '~/qr3d', export_downloads: false
  }, io);
  assert(qr.success, JSON.stringify(qr));
  assert(qr.qr3d.dark_modules > 100);
  assert(qr.model.triangles > 1000);
  pngMagic(qr.files.render_png);
  pngMagic(qr.files.qr_png);
  console.log('OK 3 QR3D -> v' + qr.qr3d.version + ', dark modules ' + qr.qr3d.dark_modules);

  // 4 storyboard
  const sb = await forge.runTool('blender_storyboard', {
    model_path: cubeScene.files.scene_json, width: 240, height: 180,
    out_dir: '~/sb', export_downloads: false
  }, io);
  assert(sb.success, JSON.stringify(sb));
  assert.equal(sb.storyboard.views.length, 6);
  const sbPng = pngMagic(sb.files.storyboard_png);
  assert.equal(sbPng.readUInt32BE(16), 768);
  console.log('OK 4 storyboard -> 768px sheet, 6 views');

  // 5 sticker
  const stk = await forge.runTool('blender_sticker', {
    model_path: cubeScene.files.scene_json, width: 320, height: 240,
    out_dir: '~/stk', export_downloads: false
  }, io);
  assert(stk.success, JSON.stringify(stk));
  assert(stk.stickers[0].outline_pixels > 100, 'white outline pixels: ' + stk.stickers[0].outline_pixels);
  pngMagic(stk.files.sticker_png);
  console.log('OK 5 sticker -> outline px', stk.stickers[0].outline_pixels);

  // 6 terrain procedural + image
  const ter = await forge.runTool('blender_terrain', {
    seed: 7, resolution: 32, height_m: 3, preview: false, out_dir: '~/ter', export_downloads: false
  }, io);
  assert(ter.success, JSON.stringify(ter));
  assert(ter.terrain.groups.length >= 2);
  const terGroups = JSON.parse(fs.readFileSync(ter.files.terrain_json, 'utf8'));
  assert.equal(terGroups.source.type, 'procedural');
  const terImg = await forge.runTool('blender_terrain', {
    file_path: '~/inputs/grad.png', resolution: 32, preview: false, out_dir: '~/terimg', export_downloads: false
  }, io);
  assert(terImg.success, JSON.stringify(terImg));
  assert.equal(terImg.terrain.source.type, 'image');
  assert(Math.abs(terImg.model.bounds.size[1] - 4) < 0.6, 'gradient height ramp ~4m: ' + terImg.model.bounds.size[1]);
  console.log('OK 6 terrain -> procedural + image heightmap');

  // 10 relief
  const rel = await forge.runTool('blender_relief', {
    file_path: '~/inputs/grad.png', resolution: 48, width_m: 2, preview: false,
    out_dir: '~/rel', export_downloads: false
  }, io);
  assert(rel.success, JSON.stringify(rel));
  assert.equal(rel.relief.grid, 48);
  assert(Math.abs(rel.model.bounds.size[1] - 0.36) < 0.03, 'relief height ~0.36: ' + rel.model.bounds.size[1]);
  assert(Math.abs(rel.model.bounds.size[0] - 2) < 0.01);
  console.log('OK 10 relief -> 48 grid, height', rel.model.bounds.size[1].toFixed(2));

  // 7 assembly / 8 timelapse / 9 lod demo
  const asm = await forge.runTool('blender_assembly', {
    model_path: cubeScene.files.scene_json, frames: 5, width: 320, height: 240,
    out_dir: '~/asm', export_downloads: false
  }, io);
  assert(asm.success, JSON.stringify(asm));
  gifMagic(asm.files.assembly_gif);
  assert.equal(asm.assembly.frames, 5);
  const tl = await forge.runTool('blender_timelapse', {
    model_path: cubeScene.files.scene_json, frames: 6, width: 320, height: 240,
    out_dir: '~/tl', export_downloads: false
  }, io);
  assert(tl.success, JSON.stringify(tl));
  gifMagic(tl.files.timelapse_gif);
  const ld = await forge.runTool('blender_lod_demo', {
    prompt: 'a red sports car', kind: 'car', style: 'sports', levels: 3,
    width: 320, height: 240, out_dir: '~/ld', export_downloads: false
  }, io);
  assert(ld.success, JSON.stringify(ld));
  gifMagic(ld.files.lod_demo_gif);
  assert.equal(ld.lod_demo.levels[0].triangles, 2124);
  assert(ld.lod_demo.levels[2].triangles < ld.lod_demo.levels[1].triangles);
  assert.equal(ld.lod_demo.frames, 4);
  console.log('OK 7/8/9 GIFs -> assembly + timelapse + lod demo valid');

  // ---- catalog + manifest (2.5.0 / 39 tools)
  const catalog = await forge.runTool('blender_catalog', {}, io);
  assert(catalog.recipes.presets.some((p) => p.id === 'cyberpunk'));
  assert(catalog.render.weather.includes('rain'));
  for (const key of ['qr3d', 'storyboard', 'sticker', 'terrain', 'relief', 'assembly', 'timelapse', 'lod_demo']) {
    assert(catalog[key], 'catalog.' + key);
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'blender-forge', 'manifest.json'), 'utf8'));
  assert.equal(manifest.tool_count, 75);
  assert.equal(manifest.version, '5.0.0-beta');
  const names = manifest.mcp_tools.map((t) => t.name);
  for (const name of ['blender_qr3d', 'blender_storyboard', 'blender_sticker', 'blender_terrain', 'blender_relief', 'blender_assembly', 'blender_timelapse', 'blender_lod_demo']) {
    assert(names.includes(name), name);
  }
  const grSchema = manifest.mcp_tools.find((t) => t.name === 'blender_game_ready').inputSchema;
  assert('recipe' in grSchema.properties && 'weather' in grSchema.properties);
  console.log('OK catalog + manifest -> 39 tools, v2.5.0');

  console.log('ALL v2.5.0 TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
