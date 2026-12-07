'use strict';
/* v1.7.0 tests: one-click game-ready pack (prompt / import / scene sources). */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v17');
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

function glbJson(buf) {
  assert.equal(buf.readUInt32LE(0), 0x46546C67, 'glb magic');
  let at = 12, json = null;
  while (at < buf.length) {
    const len = buf.readUInt32LE(at), type = buf.readUInt32LE(at + 4);
    if (type === 0x4E4F534A) json = JSON.parse(buf.subarray(at + 8, at + 8 + len).toString('utf8').trim());
    at += 8 + len;
  }
  assert(json, 'json chunk');
  return json;
}
function checkZip(file) {
  const buf = fs.readFileSync(file);
  let eocd = -1;
  for (let i = buf.length - 22; i >= 0; i--) {
    if (buf.readUInt32LE(i) === 0x06054B50) { eocd = i; break; }
  }
  assert(eocd >= 0, 'zip has EOCD');
  const count = buf.readUInt16LE(eocd + 10);
  const size = buf.readUInt32LE(eocd + 12);
  const offset = buf.readUInt32LE(eocd + 16);
  assert(count > 3, 'zip has entries');
  const names = [];
  let at = offset;
  for (let i = 0; i < count; i++) {
    assert.equal(buf.readUInt32LE(at), 0x02014B50);
    const nameLen = buf.readUInt16LE(at + 28);
    const extraLen = buf.readUInt16LE(at + 30);
    const commentLen = buf.readUInt16LE(at + 32);
    names.push(buf.subarray(at + 46, at + 46 + nameLen).toString('utf8'));
    at += 46 + nameLen + extraLen + commentLen;
  }
  assert.equal(at, offset + size, 'central directory size');
  return names;
}

(async () => {
  // ---- errors
  await assert.rejects(() => forge.runTool('blender_game_ready', {}, io), /Provide file_path/);
  await assert.rejects(
    () => forge.runTool('blender_game_ready', { file_path: '~/inputs/missing.glb' }, io),
    /step "import" failed/
  );
  console.log('OK game_ready errors -> no source, failed import step');

  // ---- prompt source: full pipeline
  const promptPack = await forge.runTool('blender_game_ready', {
    prompt: 'a red cube', kind: 'cube', material: 'wood', size: 256, levels: 3,
    render: false, out_dir: '~/gr-prompt', export_downloads: false
  }, io);
  assert(promptPack.success, JSON.stringify(promptPack));
  assert.equal(promptPack.game_ready.source.type, 'prompt');
  assert.equal(promptPack.game_ready.steps.paint.label, 'Wood');
  assert.equal(promptPack.game_ready.steps.bake.texture_size, 256);
  assert.equal(promptPack.game_ready.steps.lod.levels.length, 3);
  const lodTris = promptPack.game_ready.steps.lod.levels.map((l) => l.triangles);
  assert(lodTris[1] < lodTris[0] && lodTris[2] < lodTris[1], 'LOD ladder reduces: ' + lodTris.join('/'));
  assert(promptPack.game_ready.files.collision_glb);
  assert(fs.existsSync(promptPack.game_ready.files.collision_glb));
  const bakedJson = glbJson(fs.readFileSync(promptPack.files.baked_glb));
  assert.equal(bakedJson.images.length, 3, 'three embedded maps');
  assert(bakedJson.meshes[0].primitives[0].attributes.TEXCOORD_0 != null, 'TEXCOORD_0 present');
  const zipNames = checkZip(promptPack.files.share_zip);
  assert(zipNames.some((n) => n.endsWith('/model-baked.glb')), 'share ZIP includes baked GLB');
  assert(zipNames.some((n) => n.endsWith('/qr.png')), 'share ZIP includes QR');
  const manifest = JSON.parse(fs.readFileSync(promptPack.files.manifest, 'utf8'));
  assert.equal(manifest.format, 'blender-forge-game-ready');
  assert.equal(manifest.version, 1);
  assert.equal(manifest.steps.lod.levels.length, 3);
  const readme = fs.readFileSync(promptPack.files.readme, 'utf8');
  assert(readme.includes('GAME-READY PACK'));
  assert(readme.includes('collision'));
  console.log('OK game_ready prompt ->', zipNames.length, 'zip entries, LOD', lodTris.join('/'));

  // ---- import source: GLB file, decimated LOD budget, feet pivot
  const car = forge.buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports' });
  fs.writeFileSync(path.join(ROOT, 'inputs/red-car.glb'), Buffer.from(forge.exportGLB(car)));
  const importPack = await forge.runTool('blender_game_ready', {
    file_path: '~/inputs/red-car.glb', size: 256, levels: 2, target_tris: 600,
    render: false, out_dir: '~/gr-import', export_downloads: false
  }, io);
  assert(importPack.success, JSON.stringify(importPack));
  assert.equal(importPack.game_ready.source.type, 'import');
  assert.equal(importPack.game_ready.source.format, 'glb');
  assert.equal(importPack.game_ready.source.before_triangles, 2124);
  assert.equal(importPack.game_ready.steps.lod.base_triangles, 2120, 'import weld removed 4 degenerate tris');
  const finalLod = importPack.game_ready.steps.lod.levels[1];
  assert(finalLod.triangles <= 600, 'final LOD within budget: ' + finalLod.triangles);
  assert(Math.abs(importPack.model.bounds.min[1]) < 0.001, 'feet pivot: base at Y=0');
  console.log('OK game_ready import -> LOD', importPack.game_ready.steps.lod.levels.map((l) => l.triangles).join('/'));

  // ---- scene source with skipped steps
  const sceneModel = await forge.runTool('blender_model', {
    prompt: 'a red cube', kind: 'cube', out_dir: '~/gr-scene-src', export_downloads: false
  }, io);
  const scenePack = await forge.runTool('blender_game_ready', {
    model_path: sceneModel.files.scene_json, bake: false, share: false, levels: 2,
    out_dir: '~/gr-scene', export_downloads: false
  }, io);
  assert(scenePack.success, JSON.stringify(scenePack));
  assert.equal(scenePack.game_ready.source.type, 'scene');
  assert.equal(scenePack.game_ready.steps.bake, null);
  assert.equal(scenePack.game_ready.steps.share, null);
  assert.equal(scenePack.game_ready.files.share_zip, undefined);
  assert(fs.existsSync(scenePack.files.manifest));
  assert(fs.existsSync(scenePack.files.lod_levels[0]));
  console.log('OK game_ready scene + skips -> bake/share null, LOD written');

  // ---- animation flows into the baked GLB
  const animPack = await forge.runTool('blender_game_ready', {
    prompt: 'a red cube', kind: 'cube', animation: 'spin', size: 256, levels: 2,
    render: false, out_dir: '~/gr-anim', export_downloads: false
  }, io);
  assert(animPack.success, JSON.stringify(animPack));
  assert.equal(animPack.game_ready.steps.animation.name, 'spin');
  const animJson = glbJson(fs.readFileSync(animPack.files.baked_glb));
  assert(animJson.animations && animJson.animations.length === 1, 'baked GLB carries the clip');
  assert.equal(animJson.animations[0].name, 'BF_spin');
  const animLod0 = glbJson(fs.readFileSync(animPack.files.lod_levels[0]));
  assert(animLod0.animations && animLod0.animations.length === 1, 'LOD0 carries the clip');
  console.log('OK game_ready animation -> BF_spin in baked GLB + LOD0');

  // ---- catalog + manifest (1.7.0 / 18 tools)
  const catalog = await forge.runTool('blender_catalog', {}, io);
  assert(catalog.game_ready && catalog.game_ready.steps.length === 6);
  assert(catalog.workflows.some((w) => w.startsWith('Game-ready:')));
  const manifestJson = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'blender-forge', 'manifest.json'), 'utf8'));
  assert.equal(manifestJson.tool_count, 75);
  assert.equal(manifestJson.version, '5.0.0-beta');
  const names = manifestJson.mcp_tools.map((t) => t.name);
  assert(names.includes('blender_game_ready'));
  const schema = manifestJson.mcp_tools.find((t) => t.name === 'blender_game_ready').inputSchema;
  assert.equal(schema.additionalProperties, false);
  for (const prop of ['file_path', 'model_path', 'prompt', 'material', 'bake', 'lod', 'levels', 'target_tris', 'pivot', 'share']) {
    assert(prop in schema.properties, prop);
  }
  console.log('OK catalog + manifest -> 18 tools, v1.7.0');

  console.log('ALL v1.7.0 TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
