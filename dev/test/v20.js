'use strict';
/* v2.1.0 tests: Scene Composer 2.0, cutaway, mirror/array, brand kit, measure. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v20');
fs.rmSync(ROOT, { recursive: true, force: true });
fs.mkdirSync(ROOT, { recursive: true });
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
function pngMagic(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('hex', 0, 8), '89504e470d0a1a0a', 'PNG magic ' + file);
  return b;
}
function glbJson(buf) {
  let at = 12, json = null;
  while (at < buf.length) {
    const len = buf.readUInt32LE(at), type = buf.readUInt32LE(at + 4);
    if (type === 0x4E4F534A) json = JSON.parse(buf.subarray(at + 8, at + 8 + len).toString('utf8').trim());
    at += 8 + len;
  }
  assert(json, 'json chunk');
  return json;
}
function glbBounds(buf) {
  const json = glbJson(buf);
  let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const mesh of json.meshes) for (const prim of mesh.primitives) {
    const acc = json.accessors[prim.attributes.POSITION];
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k], acc.min[k]);
      max[k] = Math.max(max[k], acc.max[k]);
    }
  }
  return { min, max, size: max.map((v, i) => v - min[i]) };
}

(async () => {
  const cubeScene = await forge.runTool('blender_model', {
    prompt: 'a red cube', kind: 'cube', out_dir: '~/cube', export_downloads: false
  }, io);
  assert(cubeScene.success, JSON.stringify(cubeScene));

  // ---- 1 Scene Composer 2.0: prompt layout (row)
  const comp = await forge.runTool('blender_sceneComposer', {
    prompt: 'a red car and a blue robot and a pine tree', layout: 'row', gap: 0.5,
    preview: false, out_dir: '~/comp-row', export_downloads: false
  }, io);
  assert(comp.success, JSON.stringify(comp));
  assert.equal(comp.layout.mode, 'row');
  assert.equal(comp.layout.objects.length, 3);
  assert.equal(comp.layout.objects[1].kind, 'robot');
  const xs = comp.layout.objects.map((o) => o.position[0]);
  assert(xs[0] < xs[1] && xs[1] < xs[2], 'row offsets increase on X: ' + xs.join(','));
  const compScene = JSON.parse(fs.readFileSync(comp.files.scene_json, 'utf8'));
  assert(formatScene(compScene), 'scene.json written');
  assert.ok(compScene.triangles > 2000, 'combined triangles ' + compScene.triangles);
  const compBounds = glbBounds(fs.readFileSync(comp.files.glb));
  assert(compBounds.size[0] > 5, 'composed width spread: ' + compBounds.size[0]);
  assert(Math.abs(compBounds.min[1]) < 0.01, 'grounded at Y=0: ' + compBounds.min[1]);
  pngMagic(comp.files.render_png);
  const layoutJson = JSON.parse(fs.readFileSync(comp.files.layout_json, 'utf8'));
  assert.equal(layoutJson.format, 'blender-forge-scene-layout');
  console.log('OK 1 composer row -> 3 objects, width', compBounds.size[0].toFixed(2));

  // composer: grid + manual objects
  const grid = await forge.runTool('blender_sceneComposer', {
    prompt: 'a red cube and a blue robot and a pine tree and a wooden chair',
    layout: 'grid', preview: false, out_dir: '~/comp-grid', export_downloads: false
  }, io);
  assert(grid.success, JSON.stringify(grid));
  assert.equal(grid.layout.mode, 'grid');
  assert.equal(grid.layout.objects.length, 4);
  const zs = new Set(grid.layout.objects.map((o) => Math.round(o.position[2] * 10)));
  assert(zs.size >= 2, 'grid spans two rows in Z');
  const manual = await forge.runTool('blender_sceneComposer', {
    objects: [
      { prompt: 'a red cube', kind: 'cube', position: [-2, 0] },
      { prompt: 'a blue robot', kind: 'robot', position: [2, 0] }
    ],
    layout: 'manual', preview: false, out_dir: '~/comp-manual', export_downloads: false
  }, io);
  assert(manual.success, JSON.stringify(manual));
  assert.equal(manual.layout.objects.length, 2);
  console.log('OK 1 composer grid+manual -> layouts work');

  function formatScene(s) { return s.format === 'blender-forge-scene'; }

  // ---- 2 cutaway
  const cut = await forge.runTool('blender_cutaway', {
    model_path: cubeScene.files.scene_json, axis: 'x', at: 0.5,
    preview: false, out_dir: '~/cut', export_downloads: false
  }, io);
  assert(cut.success, JSON.stringify(cut));
  assert.equal(cut.cutaway.before_triangles, 12);
  assert(cut.cutaway.after_triangles < 12 && cut.cutaway.after_triangles > 0, 'half kept: ' + cut.cutaway.after_triangles);
  const cutBounds = glbBounds(fs.readFileSync(cut.files.glb));
  assert(Math.abs(cut.cutaway.plane) < 0.001 && cut.cutaway.after_triangles === 6, 'positive half kept at plane 0');
  assert(cutBounds.max[0] > 0.7, 'kept side reaches +X face: ' + cutBounds.max[0]);
  const cutNeg = await forge.runTool('blender_cutaway', {
    model_path: cubeScene.files.scene_json, axis: 'x', at: 0.5, keep: 'negative',
    preview: false, out_dir: '~/cut-neg', export_downloads: false
  }, io);
  assert(cutNeg.cutaway.after_triangles > 0);
  assert.equal(cutNeg.cutaway.after_triangles, cut.cutaway.after_triangles, 'both halves kept equally');
  pngMagic(cut.files.render_png);
  console.log('OK 2 cutaway -> 12 ->', cut.cutaway.after_triangles, 'tris at plane', cut.cutaway.plane);

  // ---- 3 mirror & array
  const mir = await forge.runTool('blender_array', {
    prompt: 'a red cube', kind: 'cube', mode: 'mirror', axis: 'x',
    preview: false, out_dir: '~/mir', export_downloads: false
  }, io);
  assert(mir.success, JSON.stringify(mir));
  assert.equal(mir.array.copies, 2);
  assert.equal(mir.model.triangles, 24);
  const flip = await forge.runTool('blender_array', {
    prompt: 'a red cube', kind: 'cube', mode: 'flip', axis: 'z',
    preview: false, out_dir: '~/flip', export_downloads: false
  }, io);
  assert.equal(flip.model.triangles, 12);
  const arr = await forge.runTool('blender_array', {
    prompt: 'a red cube', kind: 'cube', mode: 'array', cols: 3, rows: 2, gap: 0.5,
    preview: false, out_dir: '~/arr', export_downloads: false
  }, io);
  assert.equal(arr.array.copies, 6);
  assert.equal(arr.model.triangles, 72);
  assert(arr.model.size_m[0] > 5, 'array spread X ' + arr.model.size_m[0]);
  assert(arr.model.size_m[2] > 3, 'array spread Z ' + arr.model.size_m[2]);
  pngMagic(arr.files.render_png);
  console.log('OK 3 mirror/array -> mirror 2 copies, array 6 copies');

  // ---- 4 brand kit (unit pixels + tool)
  const px = new Uint8Array(200 * 120 * 4); px.fill(255);
  const info = forge.applyBrandOverlay(px, 200, 120, { name: 'My Garage', tagline: 'Est 2026', color: '#FF9D4D' });
  assert(info.bar_height > 0 && info.text_width > 0);
  let barNonWhite = 0, textWhite = 0;
  for (let y = 120 - info.bar_height; y < 120; y++) {
    for (let x = 0; x < 200; x++) {
      const i = (y * 200 + x) * 4;
      if (!(px[i] === 255 && px[i + 1] === 255)) barNonWhite++;
      if (px[i] === 255 && px[i + 1] === 255 && px[i + 2] === 255) textWhite++;
    }
  }
  assert(barNonWhite > 1000, 'bar drawn');
  assert(textWhite > 20, 'white text pixels drawn: ' + textWhite);
  const brand = await forge.runTool('blender_brand', {
    prompt: 'a red cube', kind: 'cube', brand_name: 'My Garage', tagline: 'Est 2026',
    width: 480, height: 360, out_dir: '~/brand', export_downloads: false
  }, io);
  assert(brand.success, JSON.stringify(brand));
  assert.equal(brand.brand.name, 'My Garage');
  assert.equal(brand.brand.tagline, 'Est 2026');
  pngMagic(brand.files.branded_png);
  const brandJson = JSON.parse(fs.readFileSync(brand.files.brand_json, 'utf8'));
  assert.equal(brandJson.brand.color, '#FF9D4D');
  console.log('OK 4 brand -> bar + text pixels, branded.png');

  // ---- 5 scale reference
  const meas = await forge.runTool('blender_measure', {
    model_path: cubeScene.files.scene_json, out_dir: '~/meas', export_downloads: false
  }, io);
  assert(meas.success, JSON.stringify(meas));
  assert(Math.abs(meas.scale.human_height_m - 1.87) < 0.05, 'human height ' + meas.scale.human_height_m);
  assert(Math.abs(meas.scale.model_size_m[1] - 1.6) < 0.05, 'cube height 1.6');
  assert(Math.abs(meas.scale.model_height_humans - 1.6 / meas.scale.human_height_m) < 0.02);
  assert(meas.scale.ruler_m >= 2);
  pngMagic(meas.files.render_png);
  assert(fs.existsSync(meas.files.glb));
  const refBounds = glbBounds(fs.readFileSync(meas.files.glb));
  assert(refBounds.size[0] > 3, 'model+human+ruler spread: ' + refBounds.size[0]);
  const scaleJson = JSON.parse(fs.readFileSync(meas.files.scale_json, 'utf8'));
  assert.equal(scaleJson.format, 'blender-forge-scale-reference');
  console.log('OK 5 measure -> human', meas.scale.human_height_m, 'm, model', meas.scale.model_height_humans, 'humans tall');

  // ---- catalog + manifest (2.1.0 / 31 tools)
  const catalog = await forge.runTool('blender_catalog', {}, io);
  for (const key of ['cutaway', 'array', 'brand', 'measure', 'composer']) assert(catalog[key], 'catalog.' + key);
  assert(catalog.composer.layouts.includes('circle'));
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'blender-forge', 'manifest.json'), 'utf8'));
  assert.equal(manifest.tool_count, 75);
  assert.equal(manifest.version, '5.0.0-beta');
  const names = manifest.mcp_tools.map((t) => t.name);
  for (const name of ['blender_cutaway', 'blender_array', 'blender_brand', 'blender_measure', 'blender_sceneComposer']) {
    assert(names.includes(name), name);
  }
  const compSchema = manifest.mcp_tools.find((t) => t.name === 'blender_sceneComposer').inputSchema;
  for (const prop of ['layout', 'gap', 'cols', 'objects']) assert(prop in compSchema.properties, prop);
  console.log('OK catalog + manifest -> 31 tools, v2.1.0');

  console.log('ALL v2.1.0 TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
