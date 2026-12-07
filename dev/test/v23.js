'use strict';
/* v2.4.0 tests: Graphics Pack — soft shadows, bloom, grades, env world,
   edge wear, clearcoat, DOF, fog, 4K bake + bleed. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v23');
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
function still(model, opts) {
  return forge.rRenderStills(model, Object.assign({
    width: 320, height: 240, background: 'studio', views: ['hero'], ss: 1, grade: 'normal', bloom: false
  }, opts || {})).views[0].pixels;
}
function countDiff(a, b, thresh) {
  let n = 0;
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > (thresh || 4)) n++;
  return n;
}
function glbJson(input) {
  const buf = Buffer.from(input);
  let at = 12, json = null;
  while (at < buf.length) {
    const len = buf.readUInt32LE(at), type = buf.readUInt32LE(at + 4);
    if (type === 0x4E4F534A) json = JSON.parse(buf.subarray(at + 8, at + 8 + len).toString('utf8').trim());
    at += 8 + len;
  }
  assert(json, 'json chunk');
  return json;
}

(async () => {
  const ball = forge.buildModel({ prompt: 'a sphere', kind: 'sphere', color: '#D62828' });
  const cube = forge.buildModel({ prompt: 'a red cube', kind: 'cube' });

  // 2 soft shadows (sphere sits on the ground plane)
  const noShadow = still(ball, { shadow: false });
  const softShadow = still(ball, { shadow: true });
  const shadowDiff = countDiff(softShadow, noShadow, 4);
  assert(shadowDiff > 200, 'soft shadow visible around sphere: ' + shadowDiff);
  console.log('OK 2 soft shadows ->', shadowDiff, 'darkened channel values');

  // 3 bloom unit + still
  const px = new Uint8Array(32 * 32 * 4);
  for (let i = 0; i < px.length; i += 4) px[i + 3] = 255;
  const c = (16 * 32 + 16) * 4;
  px[c] = px[c + 1] = px[c + 2] = 255;
  const before = px[(16 * 32 + 18) * 4];
  forge.rApplyBloom(px, 32, 32, {});
  assert(px[(16 * 32 + 18) * 4] > before, 'bloom spreads light to neighbours');
  const bloomOff = still(ball, { bloom: false });
  const bloomOn = still(ball, { bloom: true });
  assert(countDiff(bloomOn, bloomOff, 4) > 20, 'bloom changes still');
  console.log('OK 3 bloom -> neighbour glow + still diff');

  // 4 grades
  const normal = still(ball, { grade: 'normal' });
  const vivid = still(ball, { grade: 'vivid' });
  const noir = still(ball, { grade: 'noir' });
  const avgDiff = (p) => { let r = 0, b = 0, n = 0; for (let i = 0; i < p.length; i += 4) { r += p[i]; b += p[i + 2]; n++; } return r / n - b / n; };
  assert(avgDiff(vivid) > avgDiff(normal), 'vivid boosts red saturation');
  let noirEqual = true;
  for (let i = 0; i < noir.length; i += 4) if (Math.abs(noir[i] - noir[i + 2]) > 1) { noirEqual = false; break; }
  assert(noirEqual, 'noir is monochrome');
  assert.equal(forge.normalizeRenderGrade('ACES'), 'filmic');
  console.log('OK 4 grades -> vivid saturates, noir monochrome');

  // 8 DOF + 9 fog (opt-in)
  const plain = still(ball, { shadow: false });
  const dof = still(ball, { shadow: false, dof: true });
  assert(countDiff(dof, plain, 4) > 200, 'dof blurs off-focus areas');
  const foggy = still(ball, { shadow: false, fog_density: 0.25 });
  assert(countDiff(foggy, plain, 4) > 1000, 'fog hazes the image');
  console.log('OK 8/9 DOF + fog -> both change the still');

  // 5 env world in scene.py + 7 clearcoat in scene.py
  const ccModel = forge.buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports' });
  forge.applyMaterialLab(ccModel, { preset: 'chrome', clearcoat: true });
  const py = forge.exportBlenderPython(ccModel, { camera: 'orbit' });
  assert(py.includes('BF_SkyRamp'), 'gradient sky world nodes');
  assert(py.includes('Coat Weight') && py.includes('clearcoat'), 'clearcoat inputs in Blender scene');
  console.log('OK 5 env world -> BF_SkyRamp in scene.py');

  // 7 clearcoat in GLB
  const ccJson = glbJson(forge.exportGLB(ccModel));
  assert(ccJson.extensionsUsed.includes('KHR_materials_clearcoat'));
  const ccMat = ccJson.materials.find((mt) => mt.extensions && mt.extensions.KHR_materials_clearcoat);
  assert(ccMat && ccMat.extensions.KHR_materials_clearcoat.clearcoatFactor === 1);
  console.log('OK 7 clearcoat -> GLB KHR_materials_clearcoat factor 1');

  // 6 edge wear + bleed (wood cube)
  const woodCube = forge.buildModel({ prompt: 'a wooden cube', kind: 'cube', color: '#8B5A2B' });
  forge.applyMaterialLab(woodCube, { preset: 'wood' });
  const clean = forge.bakeTextures(woodCube, { size: 256, wear: 0, padding: 0.3 });
  const worn = forge.bakeTextures(woodCube, { size: 256, wear: 1, padding: 0.3 });
  let wearDiff = 0;
  for (let i = 0; i < clean.baseColorPng.length; i++) if (clean.baseColorPng[i] !== worn.baseColorPng[i]) wearDiff++;
  assert(wearDiff > 500, 'wear changes many texels: ' + wearDiff);
  // bleed: padding row (y=2) of first cell must show pattern variation, not one flat colour
  const atlas = worn.atlas;
  const rowColors = new Set();
  for (let x = 0; x < atlas.cell; x++) {
    const i = (2 * atlas.size + x) * 4;
    rowColors.add(atlas.baseColor[i] + ',' + atlas.baseColor[i + 1] + ',' + atlas.baseColor[i + 2]);
  }
  assert(rowColors.size > 3, 'padding bleed varies (pattern continuation), distinct=' + rowColors.size);
  console.log('OK 6 wear+bleed ->', wearDiff, 'bytes differ, padding colours', rowColors.size);

  // 10 4K bake (plain cube, wear off for speed)
  const t0 = Date.now();
  const baked4k = forge.bakeTextures(cube, { size: 4096, wear: 0 });
  assert.equal(baked4k.atlas.requestedSize, 4096);
  assert(baked4k.atlas.size >= 4096);
  assert.equal(baked4k.baseColorPng[0], 137);
  console.log('OK 10 4K bake ->', baked4k.atlas.size, 'px in', Date.now() - t0, 'ms');

  // ---- tool-level: render grade/dof/fog + bake wear/clearcoat via runTool
  const cubeScene = await forge.runTool('blender_model', {
    prompt: 'a red sphere', kind: 'sphere', color: '#D62828', out_dir: '~/ball', export_downloads: false
  }, io);
  const graded = await forge.runTool('blender_render', {
    model_path: cubeScene.files.scene_json, grade: 'cinematic', format: 'png', view: 'hero',
    width: 320, height: 240, out_dir: '~/graded', export_downloads: false
  }, io);
  assert(graded.success, JSON.stringify(graded));
  assert.equal(graded.render.grade, 'cinematic');
  assert.equal(graded.render.bloom, true);
  const bakedTool = await forge.runTool('blender_bake', {
    model_path: cubeScene.files.scene_json, material: 'wood', clearcoat: true, wear: 1, size: 256,
    out_dir: '~/baked-cc', export_downloads: false
  }, io);
  assert(bakedTool.success, JSON.stringify(bakedTool));
  const bakedJson = glbJson(fs.readFileSync(bakedTool.files.glb));
  assert(bakedJson.extensionsUsed && bakedJson.extensionsUsed.includes('KHR_materials_clearcoat'), 'baked GLB clearcoat');
  console.log('OK tools -> render grade field + bake clearcoat/wear');

  // ---- catalog + manifest (2.4.0 / 31 tools)
  const catalog = await forge.runTool('blender_catalog', {}, io);
  assert(catalog.render.grades.includes('noir'));
  assert(catalog.bake.sizes.includes(4096));
  assert(catalog.bake.wear.includes('Edge wear'));
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'blender-forge', 'manifest.json'), 'utf8'));
  assert.equal(manifest.tool_count, 75);
  assert.equal(manifest.version, '5.0.0-beta');
  const bakeSchema = manifest.mcp_tools.find((t) => t.name === 'blender_bake').inputSchema;
  assert('wear' in bakeSchema.properties && 'clearcoat' in bakeSchema.properties);
  assert(bakeSchema.properties.size.enum.includes(4096));
  const renderSchema = manifest.mcp_tools.find((t) => t.name === 'blender_render').inputSchema;
  for (const prop of ['grade', 'bloom', 'dof', 'fog', 'fog_density']) assert(prop in renderSchema.properties, prop);
  console.log('OK catalog + manifest -> v2.4.0, graphics props present');

  console.log('ALL v2.4.0 TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
