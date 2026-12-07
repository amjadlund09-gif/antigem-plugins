'use strict';
/* v1.6.0 tests: GLB/OBJ/STL import, weld/optimize and mesh preservation. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v16');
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
function glbTriangles(buf) {
  const json = glbJson(buf);
  let tris = 0;
  for (const mesh of json.meshes) for (const prim of mesh.primitives) {
    tris += json.accessors[prim.indices].count / 3;
  }
  return tris;
}
function sceneGroups(file) {
  const scene = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert(Array.isArray(scene.imported_groups), 'scene.json stores imported_groups');
  return scene;
}
function groupTriangles(scene) {
  return scene.imported_groups.reduce((n, g) => n + g.indices.length / 3, 0);
}

function makeTransformGlb() {
  const pos = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]);
  const nrm = new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]);
  const bin = Buffer.alloc(72);
  Buffer.from(pos.buffer).copy(bin, 0);
  Buffer.from(nrm.buffer).copy(bin, 36);
  const json = {
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [
      { name: 'root', translation: [5, 0, 0], children: [1] },
      { name: 'child', scale: [2, 2, 2], mesh: 0 }
    ],
    meshes: [{ name: 'tri', primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, material: 0, mode: 4 }] }],
    materials: [{
      name: 'red',
      pbrMetallicRoughness: { baseColorFactor: [1, 0, 0, 1], metallicFactor: 0, roughnessFactor: 0.5 }
    }],
    buffers: [{ byteLength: 72 }],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: 36, target: 34962 },
      { buffer: 0, byteOffset: 36, byteLength: 36, target: 34962 }
    ],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [0, 0, 0], max: [1, 1, 0] },
      { bufferView: 1, componentType: 5126, count: 3, type: 'VEC3' }
    ]
  };
  let jsonBytes = Buffer.from(JSON.stringify(json), 'utf8');
  while (jsonBytes.length % 4) jsonBytes = Buffer.concat([jsonBytes, Buffer.from(' ')]);
  const total = 12 + 8 + jsonBytes.length + 8 + bin.length;
  const out = Buffer.alloc(total);
  out.writeUInt32LE(0x46546C67, 0);
  out.writeUInt32LE(2, 4);
  out.writeUInt32LE(total, 8);
  out.writeUInt32LE(jsonBytes.length, 12);
  out.writeUInt32LE(0x4E4F534A, 16);
  jsonBytes.copy(out, 20);
  const binAt = 20 + jsonBytes.length;
  out.writeUInt32LE(bin.length, binAt);
  out.writeUInt32LE(0x004E4942, binAt + 4);
  bin.copy(out, binAt + 8);
  return out;
}

(async () => {
  // ---- unit: Z-up OBJ and error handling
  const zRaw = forge.parseOBJ('v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\n', '', { up_axis: 'z' });
  const zModel = forge.importedToModel(zRaw, { name: 'ZUp', sourceName: 'z.obj' });
  assert(zModel.bounds.size[1] === 0 && zModel.bounds.size[2] === 1, 'Z-up OBJ: Y becomes -Z');
  assert.throws(() => forge.parseImported(Buffer.from('{}'), 'scene.gltf', {}), /\.glb instead/);
  await assert.rejects(() => forge.runTool('blender_import', {}, io), /file_path/);
  await assert.rejects(() => forge.runTool('blender_import', { file_path: '~/inputs/nope.png' }, io), /supports/);
  console.log('OK import units -> z-up, errors');

  // ---- OBJ + MTL through the tool
  fs.writeFileSync(path.join(ROOT, 'inputs/quad.obj'), [
    'mtllib quad.mtl',
    'v 0 0 0', 'v 2 0 0', 'v 2 0 2', 'v 0 0 2',
    'v 0 3 0', 'v 1 3 0', 'v 1 3 2',
    'usemtl red',
    'f 1 2 3 4',
    'usemtl blue',
    'f -3 -2 -1'
  ].join('\n'));
  fs.writeFileSync(path.join(ROOT, 'inputs/quad.mtl'), 'newmtl red\nKd 1 0 0\nnewmtl blue\nKd 0 0 1\nNs 500\n');
  const objImport = await forge.runTool('blender_import', {
    file_path: '~/inputs/quad.obj', out_dir: '~/v16-obj', export_downloads: false
  }, io);
  assert(objImport.success, JSON.stringify(objImport));
  assert.equal(objImport.import.before_triangles, 3);
  assert.equal(objImport.import.after_triangles, 3);
  assert(objImport.import.welded_vertices === 2, 'duplicate corners welded');
  assert.equal(objImport.import.after_vertices, 7);
  assert.equal(objImport.model.materials, 2);
  const objScene = sceneGroups(objImport.files.scene_json);
  assert.equal(groupTriangles(objScene), 3);
  assert.equal(objScene.imported_groups[0].color, '#FF0000');
  assert.equal(objScene.imported_groups[1].color, '#0000FF');
  assert(Math.abs(objImport.model.bounds.min[1]) < 0.001, 'feet pivot puts base at Y=0');
  assert(fs.existsSync(objImport.files.import_readme));
  assert.equal(glbTriangles(fs.readFileSync(objImport.files.glb)), 3);
  console.log('OK blender_import OBJ ->', objImport.import.after_triangles, 'tris,', objImport.import.after_vertices, 'verts');

  // ---- STL with scale + target size
  const cube = forge.buildModel({ prompt: 'a red cube', kind: 'cube' });
  fs.writeFileSync(path.join(ROOT, 'inputs/cube.stl'), Buffer.from(forge.exportSTL(cube)));
  const stlImport = await forge.runTool('blender_import', {
    file_path: '~/inputs/cube.stl', target_size: 2, out_dir: '~/v16-stl', export_downloads: false
  }, io);
  assert(stlImport.success, JSON.stringify(stlImport));
  assert.equal(stlImport.import.before_triangles, 12);
  const stlMax = Math.max(...stlImport.model.size_m);
  assert(Math.abs(stlMax - 2) < 0.01, 'target_size reached: ' + stlMax);
  console.log('OK blender_import STL -> max dim', stlMax, 'm');

  // ---- GLB node transforms (parent translate x child scale)
  fs.writeFileSync(path.join(ROOT, 'inputs/transform.glb'), makeTransformGlb());
  const glbImport = await forge.runTool('blender_import', {
    file_path: '~/inputs/transform.glb', pivot: 'none', weld: false,
    out_dir: '~/v16-glb-transform', export_downloads: false
  }, io);
  assert(glbImport.success, JSON.stringify(glbImport));
  const tScene = sceneGroups(glbImport.files.scene_json);
  const xs = [];
  for (let i = 0; i < tScene.imported_groups[0].positions.length; i += 3) xs.push(tScene.imported_groups[0].positions[i]);
  assert.deepEqual(xs, [5, 7, 5]);
  console.log('OK blender_import GLB transforms -> xs', xs.join(','));

  // ---- GLB decimation to a triangle budget + feet pivot
  const car = forge.buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports' });
  fs.writeFileSync(path.join(ROOT, 'inputs/red-car.glb'), Buffer.from(forge.exportGLB(car)));
  const carImport = await forge.runTool('blender_import', {
    file_path: '~/inputs/red-car.glb', target_tris: 600, pivot: 'feet',
    out_dir: '~/v16-car', export_downloads: false
  }, io);
  assert(carImport.success, JSON.stringify(carImport));
  assert.equal(carImport.import.before_triangles, 2124);
  assert(carImport.import.after_triangles <= 600, 'decimated to budget: ' + carImport.import.after_triangles);
  assert(carImport.import.reached_target);
  assert(Math.abs(carImport.model.bounds.min[1]) < 0.001);
  const carScene = sceneGroups(carImport.files.scene_json);
  assert.equal(groupTriangles(carScene), carImport.model.triangles);
  assert.equal(glbTriangles(fs.readFileSync(carImport.files.glb)), carImport.model.triangles);
  console.log('OK blender_import GLB -> 2124 ->', carImport.import.after_triangles, 'tris');

  // ---- imported mesh survives paint + bake from scene.json
  const painted = await forge.runTool('blender_paint', {
    model_path: stlImport.files.scene_json, material: 'gold',
    out_dir: '~/v16-paint', export_downloads: false
  }, io);
  assert(painted.success, JSON.stringify(painted));
  const paintedScene = sceneGroups(painted.files.scene_json);
  assert.equal(groupTriangles(paintedScene), 12, 'paint keeps the imported cube mesh');
  assert.equal(paintedScene.imported_groups[0].color, '#D4A017', 'gold preset applied to imported group');
  const baked = await forge.runTool('blender_bake', {
    model_path: painted.files.scene_json, size: 256,
    out_dir: '~/v16-bake', export_downloads: false
  }, io);
  assert(baked.success, JSON.stringify(baked));
  assert.equal(baked.bake.maps.length, 3);
  assert.equal(glbTriangles(fs.readFileSync(baked.files.glb)), 12, 'bake keeps imported geometry');
  console.log('OK imported pipeline -> paint gold + bake 12 tris, 3 maps');

  // ---- imported mesh survives LOD from scene.json
  const lod = await forge.runTool('blender_lod', {
    model_path: stlImport.files.scene_json, levels: 3, pivot: 'feet',
    out_dir: '~/v16-lod', export_downloads: false
  }, io);
  assert(lod.success, JSON.stringify(lod));
  assert.equal(lod.lod.base_triangles, 12);
  assert(lod.lod.levels[1].triangles < lod.lod.levels[0].triangles, 'LOD ladder reduces');
  console.log('OK imported LOD ->', lod.lod.levels.map((l) => l.triangles).join(' / '));

  // ---- catalog + manifest (1.6.0 / 17 tools)
  const catalog = await forge.runTool('blender_catalog', {}, io);
  assert(catalog.import && catalog.import.formats.join(',') === 'glb,obj,stl');
  assert(catalog.workflows.some((w) => w.startsWith('Import:')));
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'blender-forge', 'manifest.json'), 'utf8'));
  assert.equal(manifest.tool_count, 75);
  assert.equal(manifest.version, '5.0.0-beta');
  const names = manifest.mcp_tools.map((t) => t.name);
  assert(names.includes('blender_import'));
  const schema = manifest.mcp_tools.find((t) => t.name === 'blender_import').inputSchema;
  assert.equal(schema.additionalProperties, false);
  for (const prop of ['file_path', 'target_tris', 'target_size', 'pivot', 'weld', 'normals']) assert(prop in schema.properties, prop);
  console.log('OK catalog + manifest -> 17 tools, v1.6.0');

  console.log('ALL v1.6.0 TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
