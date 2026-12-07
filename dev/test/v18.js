'use strict';
/* v1.8.0 tests: Unity/Godot/Unreal/Three.js platform presets. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v18');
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
function glbBoundsCentre(buf) {
  const json = glbJson(buf);
  let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const mesh of json.meshes) for (const prim of mesh.primitives) {
    const acc = json.accessors[prim.attributes.POSITION];
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k], acc.min[k]);
      max[k] = Math.max(max[k], acc.max[k]);
    }
  }
  return [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
}

(async () => {
  // ---- unit: presets, aliases, overrides
  assert.equal(forge.normalizePlatform('UE5'), 'unreal');
  assert.equal(forge.normalizePlatform('Three JS'), 'threejs');
  assert.equal(forge.normalizePlatform('webgl'), 'threejs');
  assert.equal(forge.normalizePlatform('nonsense'), 'generic');
  assert.equal(forge.normalizePlatform(undefined), 'generic');
  const unreal = forge.platformPreset('unreal');
  assert.equal(unreal.levels, 5);
  assert.equal(unreal.bake_size, 2048);
  assert.equal(unreal.pivot, 'feet');
  assert(unreal.units.includes('centimetres'));
  const three = forge.platformPreset('threejs');
  assert.equal(three.pivot, 'center');
  assert.equal(three.levels, 3);
  assert.equal(three.collision, false);
  const merged = forge.applyPlatformPreset({ platform: 'godot', levels: 2 });
  assert.equal(merged.args.levels, 2, 'explicit levels win');
  assert.equal(merged.args.pivot, 'feet', 'preset pivot fills in');
  assert.equal(merged.args.size, 1024, 'preset bake size fills in');
  assert.equal(merged.preset.id, 'godot');
  const catalogPresets = forge.platformCatalog();
  assert.deepEqual(catalogPresets.map((p) => p.id), ['generic', 'unity', 'godot', 'unreal', 'threejs']);
  console.log('OK platform units -> presets, aliases, overrides');

  // ---- errors
  await assert.rejects(() => forge.runTool('blender_platform', {}, io), /Provide platform/);
  console.log('OK platform errors -> missing platform');

  // ---- profile-only mode
  const profile = await forge.runTool('blender_platform', {
    platform: 'godot', out_dir: '~/plat-profile'
  }, io);
  assert(profile.success, JSON.stringify(profile));
  assert.equal(profile.platform.id, 'godot');
  assert.equal(profile.game_ready, undefined);
  const profileJson = JSON.parse(fs.readFileSync(profile.files.platform_json, 'utf8'));
  assert.equal(profileJson.format, 'blender-forge-platform');
  assert.equal(profileJson.platform.id, 'godot');
  assert.equal(profileJson.platform.pivot, 'feet');
  const profileReadme = fs.readFileSync(profile.files.readme, 'utf8');
  assert(profileReadme.includes('Godot 4'));
  assert(profileReadme.includes('StaticBody3D'));
  console.log('OK blender_platform profile-only -> platform.json + PLATFORM.txt');

  // ---- full pipeline through blender_platform (threejs defaults)
  const threePack = await forge.runTool('blender_platform', {
    platform: 'threejs', prompt: 'a red cube', kind: 'cube',
    render: false, out_dir: '~/plat-three', export_downloads: false
  }, io);
  assert(threePack.success, JSON.stringify(threePack));
  assert.equal(threePack.platform.id, 'threejs');
  assert.equal(threePack.platform.pivot, 'center');
  assert.equal(threePack.game_ready.steps.lod.levels.length, 3, 'preset levels=3');
  assert.equal(threePack.game_ready.steps.bake.texture_size, 1024, 'preset bake 1024');
  assert.equal(threePack.game_ready.steps.lod.collision, null, 'preset collision=false');
  const centre = glbBoundsCentre(fs.readFileSync(threePack.files.lod_levels[0]));
  assert(Math.abs(centre[0]) < 0.01 && Math.abs(centre[1]) < 0.01 && Math.abs(centre[2]) < 0.01,
    'centre pivot: lod0 centred at origin ' + centre.join(','));
  const threeReadme = fs.readFileSync(threePack.files.readme, 'utf8');
  assert(threeReadme.includes('Platform : Three.js / Web (threejs)'));
  console.log('OK blender_platform threejs -> 3 LODs, 1024px, centred pivot');

  // ---- platform arg inside blender_game_ready (unreal), explicit wins
  const unrealPack = await forge.runTool('blender_game_ready', {
    platform: 'unreal', prompt: 'a red cube', kind: 'cube', levels: 2, size: 256,
    render: false, out_dir: '~/plat-unreal', export_downloads: false
  }, io);
  assert(unrealPack.success, JSON.stringify(unrealPack));
  assert.equal(unrealPack.game_ready.platform.id, 'unreal');
  assert.equal(unrealPack.game_ready.platform.levels, 2, 'report shows effective levels');
  assert.equal(unrealPack.game_ready.steps.lod.levels.length, 2, 'explicit levels win over preset 5');
  assert.equal(unrealPack.game_ready.steps.bake.texture_size, 256, 'explicit size wins over preset 2048');
  assert(unrealPack.game_ready.platform.notes.some((n) => n.includes('centimetres')));
  const unrealCentre = glbBoundsCentre(fs.readFileSync(unrealPack.files.lod_levels[0]));
  assert(unrealCentre[1] > 0.3 && unrealCentre[1] < 1.2, 'feet pivot: model sits above Y=0, centre Y=' + unrealCentre[1]);
  console.log('OK game_ready platform=unreal -> explicit overrides preserved');

  // ---- unknown platform falls back to generic
  const junkPack = await forge.runTool('blender_game_ready', {
    platform: 'banana', prompt: 'a red cube', kind: 'cube', size: 256, levels: 2,
    render: false, out_dir: '~/plat-junk', export_downloads: false
  }, io);
  assert(junkPack.success, JSON.stringify(junkPack));
  assert.equal(junkPack.game_ready.platform.id, 'generic');
  console.log('OK unknown platform -> generic fallback');

  // ---- catalog + manifest (1.8.0 / 19 tools)
  const catalog = await forge.runTool('blender_catalog', {}, io);
  assert(catalog.platforms && catalog.platforms.presets.length === 5);
  assert(catalog.platforms.presets.some((p) => p.id === 'unreal' && p.bake_size === 2048));
  assert(catalog.workflows.some((w) => w.startsWith('Platform:')));
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'blender-forge', 'manifest.json'), 'utf8'));
  assert.equal(manifest.tool_count, 75);
  assert.equal(manifest.version, '5.0.0-beta');
  const names = manifest.mcp_tools.map((t) => t.name);
  assert(names.includes('blender_platform'));
  assert(names.includes('blender_game_ready'));
  const grSchema = manifest.mcp_tools.find((t) => t.name === 'blender_game_ready').inputSchema;
  assert('platform' in grSchema.properties, 'game_ready accepts platform');
  const platSchema = manifest.mcp_tools.find((t) => t.name === 'blender_platform').inputSchema;
  assert.equal(platSchema.additionalProperties, false);
  assert('platform' in platSchema.properties && 'preset' in platSchema.properties);
  console.log('OK catalog + manifest -> 19 tools, v1.8.0');

  console.log('ALL v1.8.0 TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
