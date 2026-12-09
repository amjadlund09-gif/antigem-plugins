'use strict';
const path = require('path');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v28');
const fs = require('fs');
const assert = require('assert');
fs.rmSync(ROOT, { recursive: true, force: true });
fs.mkdirSync(ROOT, { recursive: true });
const resolve = (p) => String(p).startsWith('~/') ? path.join(ROOT, p.slice(2)) : String(p);
const io = {
  async writeFile({ path: p, data, encoding }) { const full = resolve(p); fs.mkdirSync(path.dirname(full), { recursive: true }); fs.writeFileSync(full, data, encoding === 'base64' ? 'base64' : 'utf8'); return { path: full }; },
  async readFile({ path: p, encoding }) { return fs.readFileSync(resolve(p), encoding === 'base64' ? undefined : 'utf8'); },
  async copyFile({ from, to }) { const a = resolve(from), b = resolve(to); fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); return { path: b }; },
  async stat({ path: p }) { const s = fs.statSync(resolve(p)); return { path: resolve(p), size: s.size, isFile: s.isFile(), isDirectory: s.isDirectory() }; }
};

(async () => {
  const PLUGIN = path.join(__dirname, '..', '..', 'blender-forge');
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8'));
  assert.equal(manifest.version, '9.0.0');
  assert.equal(manifest.tool_count, 98);
  assert.equal(manifest.mcp_tools.length, 98);
  const toolNames = manifest.mcp_tools.map((t) => t.name);
  assert.equal(new Set(toolNames).size, 98);
  for (const name of ['blender_architecture', 'blender_procedural', 'blender_character', 'blender_vehicle', 'blender_motion', 'blender_materialfx', 'blender_meshcheck', 'blender_printx', 'blender_level', 'blender_panel', 'blender_recipe']) {
    assert(toolNames.includes(name), 'manifest tool ' + name);
  }
  const modelSchema = manifest.mcp_tools.find((t) => t.name === 'blender_model').inputSchema.properties;
  for (const kind of ['building', 'interior', 'stairs', 'fence', 'cave', 'furniture']) {
    assert(modelSchema.kind.enum.includes(kind), 'manifest kind ' + kind);
  }

  const r1 = await forge.runTool('blender_architecture', { action: 'building', prompt: 'a two floor apartment building', building: { floors: 2, bays: 2, height: 3, roof: 'flat' }, out_dir: '~/bld', export_downloads: false }, io);
  console.log('ARCH building', r1.success, r1.model && r1.model.kind, r1.model && r1.model.triangles);
  const r2 = await forge.runTool('blender_architecture', { action: 'interior', prompt: 'a cozy living room', interior: { width: 5, height: 2.6, depth: 4, furniture: [{ type: 'sofa', x: 0, z: 0, w: 2, h: 0.45, d: 0.95 }] }, out_dir: '~/int', export_downloads: false }, io);
  console.log('ARCH interior', r2.success, r2.model && r2.model.kind, r2.model && r2.model.triangles);
  const r3 = await forge.runTool('blender_architecture', { action: 'stairs', prompt: 'a spiral staircase', stairs: { steps: 10, kind: 'spiral', railing: true }, out_dir: '~/st', export_downloads: false }, io);
  console.log('ARCH stairs', r3.success, r3.model && r3.model.kind, r3.model && r3.model.triangles);
  const r4 = await forge.runTool('blender_architecture', { action: 'fence', prompt: 'a stone fence', fence: { posts: 6, panels: 2, length: 6 }, out_dir: '~/fn', export_downloads: false }, io);
  console.log('ARCH fence', r4.success, r4.model && r4.model.kind, r4.model && r4.model.triangles);

  const r5 = await forge.runTool('blender_procedural', { action: 'rope', prompt: 'a hanging rope', points: [[0, 0, 0], [0, 1, 0], [0, 2, 0]], out_dir: '~/rope', export_downloads: false }, io);
  console.log('PROC rope', r5.success, r5.model && r5.model.kind, r5.model && r5.model.triangles);
  const r6 = await forge.runTool('blender_procedural', { action: 'gear', prompt: 'a big gear', teeth: 16, radius: 0.6, out_dir: '~/gear', export_downloads: false }, io);
  console.log('PROC gear', r6.success, r6.model && r6.model.kind, r6.model && r6.model.triangles);
  const r7 = await forge.runTool('blender_procedural', { action: 'kitbash', prompt: 'a kitbash wall', pieces: [], out_dir: '~/kb', export_downloads: false }, io);
  console.log('PROC kitbash', r7.success, r7.model && r7.model.kind, r7.model && r7.model.triangles);

  const r8 = await forge.runTool('blender_character', { action: 'pose', prompt: 'a robot character', kind: 'robot', pose: 'wave', out_dir: '~/chr', export_downloads: false }, io);
  console.log('CHAR pose', r8.success, r8.model && r8.model.kind, r8.model && r8.model.triangles);
  const r9 = await forge.runTool('blender_character', { action: 'expressions', prompt: 'a robot character', kind: 'robot', expression: 'smile', out_dir: '~/chr2', export_downloads: false }, io);
  console.log('CHAR expr', r9.success, r9.model && r9.model.kind);
  const r10 = await forge.runTool('blender_character', { action: 'wardrobe', prompt: 'a robot character', kind: 'robot', outfit: 'ninja', out_dir: '~/chr3', export_downloads: false }, io);
  console.log('CHAR wardrobe', r10.success, r10.model && r10.model.kind);
  const r11 = await forge.runTool('blender_character', { action: 'creature', prompt: 'a dragon creature', kind: 'dragon', parts: [{ type: 'wings', color: '#38BDF8', scale: 1.4 }], out_dir: '~/chr4', export_downloads: false }, io);
  console.log('CHAR creature', r11.success, r11.model && r11.model.kind, r11.model && r11.model.triangles);

  const r12 = await forge.runTool('blender_vehicle', { action: 'conversion', prompt: 'a red sports car', kind: 'car', color: '#D62828', accent_color: '#F28C28', out_dir: '~/veh', export_downloads: false }, io);
  console.log('VEH conversion', r12.success, r12.model && r12.model.kind, r12.model && r12.model.triangles);
  const r13 = await forge.runTool('blender_vehicle', { action: 'damage', prompt: 'a red sports car', kind: 'car', out_dir: '~/veh2', export_downloads: false }, io);
  console.log('VEH damage', r13.success, r13.model && r13.model.kind, r13.model && r13.model.triangles);

  const r14 = await forge.runTool('blender_motion', { action: 'walkrun', prompt: 'a robot walk cycle', kind: 'robot', animation: 'walk', out_dir: '~/mot', export_downloads: false }, io);
  console.log('MOT walkrun', r14.success, r14.animation && r14.animation.name, r14.animation && r14.animation.keys && r14.animation.keys.length);

  const r15 = await forge.runTool('blender_materialfx', { action: 'blend', prompt: 'a red car', kind: 'car', mode: 'noise', strength: 0.5, preset_a: 'original', preset_b: 'neon', out_dir: '~/mat', export_downloads: false }, io);
  console.log('MAT blend', r15.success, r15.effect);
  const r16 = await forge.runTool('blender_materialfx', { action: 'vertexao', prompt: 'a red car', kind: 'car', strength: 0.5, out_dir: '~/mat2', export_downloads: false }, io);
  console.log('MAT vao', r16.success, r16.effect);
  const r17 = await forge.runTool('blender_materialfx', { action: 'sky', prompt: 'a red car', kind: 'car', sky: 'sunset', out_dir: '~/mat3', export_downloads: false }, io);
  console.log('MAT sky', r17.success, r17.effect);
  const r18 = await forge.runTool('blender_materialfx', { action: 'volumetric', prompt: 'a red car', kind: 'car', mode: 'god_rays', out_dir: '~/mat4', export_downloads: false }, io);
  console.log('MAT vol', r18.success, r18.effect);
  const r19 = await forge.runTool('blender_materialfx', { action: 'lens', prompt: 'a red car', kind: 'car', lens: 'anamorphic', out_dir: '~/mat5', export_downloads: false }, io);
  console.log('MAT lens', r19.success, r19.effect);

  const r20 = await forge.runTool('blender_meshcheck', { action: 'uv', prompt: 'a red car', kind: 'car', out_dir: '~/mc', export_downloads: false }, io);
  console.log('MESH uv', r20.success, r20.report);
  const r21 = await forge.runTool('blender_meshcheck', { action: 'gltf', prompt: 'a red car', kind: 'car', out_dir: '~/mc2', export_downloads: false }, io);
  console.log('MESH gltf', r21.success, r21.report);

  const r22 = await forge.runTool('blender_printx', { action: 'resin', prompt: 'a low-poly dog', kind: 'dog', out_dir: '~/pr', export_downloads: false }, io);
  console.log('PRINT resin', r22.success, r22.print);
  const r23 = await forge.runTool('blender_printx', { action: 'mold', prompt: 'a low-poly dog', kind: 'dog', out_dir: '~/pr2', export_downloads: false }, io);
  console.log('PRINT mold', r23.success, r23.print);

  const r24 = await forge.runTool('blender_level', { action: 'navmesh', prompt: 'a low-poly world', kind: 'world', out_dir: '~/lv', export_downloads: false }, io);
  console.log('LEVEL navmesh', r24.success, Object.keys(r24.files));
  const r25 = await forge.runTool('blender_level', { action: 'dungeon', prompt: 'a dungeon', kind: 'cave', out_dir: '~/lv2', export_downloads: false }, io);
  console.log('LEVEL dungeon', r25.success, Object.keys(r25.files));

  const r26 = await forge.runTool('blender_panel', { prompt: 'a low-poly red sports car', kind: 'car', out_dir: '~/pnl', export_downloads: false }, io);
  console.log('PANEL', r26.success, Object.keys(r26.files));
  const r27 = await forge.runTool('blender_recipe', { prompt: 'a low-poly red sports car', io: io, steps: [{ tool: 'blender_model', args: { prompt: 'a low-poly red sports car' } }], out_dir: '~/rcp', export_downloads: false }, io);
  console.log('RECIPE', r27.success, r27.recipe);

  const r28 = await forge.runTool('blender_procedural', { action: 'boolean', prompt: 'a red sports car', kind: 'car', cutters: [{ 0: [-1, 1], 1: [-1, 1], 2: [-1, 1] }], out_dir: '~/bool', export_downloads: false }, io);
  console.log('PROC boolean', r28.success, r28.model && r28.model.triangles);
})().catch((e) => { console.error('ERR', e && e.stack || e); process.exit(1); });
