'use strict';
/* v2.2.0 tests: smooth shading (weld + smooth normals, scene preservation). */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v21');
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
  for (const mesh of json.meshes) for (const prim of mesh.primitives) tris += json.accessors[prim.indices].count / 3;
  return tris;
}
function pngMagic(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('hex', 0, 8), '89504e470d0a1a0a', 'PNG magic ' + file);
  return b;
}

(async () => {
  // ---- units: default faceted vs smooth
  const cube = forge.buildModel({ prompt: 'a red cube', kind: 'cube' });
  const sCube = forge.buildModel({ prompt: 'a red cube', kind: 'cube', smooth: true });
  assert.equal(cube.vertices, 36, 'faceted cube soup');
  assert.equal(cube.smooth, false);
  assert.equal(sCube.vertices, 8, 'welded cube corners');
  assert.equal(sCube.triangles, 12);
  assert.equal(sCube.smooth, true);
  // smooth normals: at least one corner normal is diagonal (not axis-aligned)
  const g0 = sCube.groups[0];
  let diagonal = false;
  for (let i = 0; i < g0.normals.length; i += 3) {
    const nz = [g0.normals[i], g0.normals[i + 1], g0.normals[i + 2]].filter((v) => Math.abs(v) > 0.05).length;
    if (nz >= 2) diagonal = true;
  }
  assert(diagonal, 'smooth normals are averaged (diagonal at corners)');
  const car = forge.buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports' });
  const sCar = forge.buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports', smooth: true });
  assert(sCar.triangles <= car.triangles && sCar.triangles > 2000, 'car tris preserved-ish: ' + sCar.triangles);
  assert(sCar.vertices < car.vertices / 2, 'car verts welded: ' + car.vertices + ' -> ' + sCar.vertices);
  assert.deepEqual(sCar.bounds.size, car.bounds.size, 'silhouette/bounds unchanged');
  console.log('OK smooth units -> cube 36->8 verts, car', car.vertices, '->', sCar.vertices);

  // ---- toolModel writes smooth into scene.json; default stays false
  const smoothModel = await forge.runTool('blender_model', {
    prompt: 'a red cube', kind: 'cube', smooth: true, out_dir: '~/smooth-cube', export_downloads: false
  }, io);
  assert(smoothModel.success, JSON.stringify(smoothModel));
  assert.equal(smoothModel.model.smooth, true);
  const sScene = JSON.parse(fs.readFileSync(smoothModel.files.scene_json, 'utf8'));
  assert.equal(sScene.smooth, true);
  assert.equal(glbTriangles(fs.readFileSync(smoothModel.files.glb)), 12);
  const plain = await forge.runTool('blender_model', {
    prompt: 'a red cube', kind: 'cube', out_dir: '~/plain-cube', export_downloads: false
  }, io);
  const pScene = JSON.parse(fs.readFileSync(plain.files.scene_json, 'utf8'));
  assert(!pScene.smooth, 'default faceted');
  console.log('OK toolModel smooth -> scene.json smooth:true');

  // ---- preservation chain: scene -> paint -> render keeps smooth
  const painted = await forge.runTool('blender_paint', {
    model_path: smoothModel.files.scene_json, material: 'gold',
    out_dir: '~/smooth-paint', export_downloads: false
  }, io);
  assert(painted.success, JSON.stringify(painted));
  const paintScene = JSON.parse(fs.readFileSync(painted.files.scene_json, 'utf8'));
  assert.equal(paintScene.smooth, true, 'paint preserves smooth');
  const rendered = await forge.runTool('blender_render', {
    model_path: painted.files.scene_json, format: 'png', view: 'hero', width: 320, height: 240,
    out_dir: '~/smooth-render', export_downloads: false
  }, io);
  assert(rendered.success, JSON.stringify(rendered));
  pngMagic(rendered.files.render_png);
  const rebuilt = forge.buildModel({ prompt: paintScene.prompt, kind: paintScene.kind, color: paintScene.color, smooth: paintScene.smooth });
  assert.equal(rebuilt.smooth, true, 'rebuild from scene fields keeps smooth');
  assert.equal(rebuilt.vertices, 8, 'rebuilt cube still welded');
  console.log('OK smooth preserved -> paint + render + rebuild');

  // ---- game_ready with smooth
  const gr = await forge.runTool('blender_game_ready', {
    prompt: 'a red cube', kind: 'cube', smooth: true, size: 256, levels: 2,
    render: false, out_dir: '~/smooth-gr', export_downloads: false
  }, io);
  assert(gr.success, JSON.stringify(gr));
  assert.equal(gr.game_ready.model.smooth, true);
  assert(fs.existsSync(gr.files.baked_glb));
  assert.equal(gr.game_ready.steps.lod.levels[0].triangles, 12);
  console.log('OK game_ready smooth -> report + baked GLB');

  // ---- import smooth alias (STL cube -> welded smooth groups in scene)
  fs.writeFileSync(path.join(ROOT, 'inputs/cube.stl'), Buffer.from(forge.exportSTL(cube)));
  const imp = await forge.runTool('blender_import', {
    file_path: '~/inputs/cube.stl', smooth: true, pivot: 'none',
    out_dir: '~/smooth-import', export_downloads: false
  }, io);
  assert(imp.success, JSON.stringify(imp));
  const impScene = JSON.parse(fs.readFileSync(imp.files.scene_json, 'utf8'));
  assert(Array.isArray(impScene.imported_groups));
  const impVerts = impScene.imported_groups.reduce((n, g) => n + g.positions.length / 3, 0);
  assert.equal(impVerts, 8, 'imported cube welded to 8 corners, got ' + impVerts);
  console.log('OK import smooth alias -> 36 soup verts welded to 8');

  // ---- catalog + manifest (2.2.0 / 31 tools, smooth props)
  const catalog = await forge.runTool('blender_catalog', {}, io);
  assert(catalog.smooth && catalog.smooth.note.includes('smooth:true'));
  assert(catalog.workflows.some((w) => w.startsWith('Smooth:')));
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'blender-forge', 'manifest.json'), 'utf8'));
  assert.equal(manifest.tool_count, 75);
  assert.equal(manifest.version, '5.0.0-beta');
  for (const name of ['blender_model', 'blender_game_ready', 'blender_lod', 'blender_import', 'blender_random']) {
    const schema = manifest.mcp_tools.find((t) => t.name === name).inputSchema;
    assert('smooth' in schema.properties, name + ' has smooth prop');
    assert.equal(schema.properties.smooth.type, 'boolean');
  }
  console.log('OK catalog + manifest -> v2.2.0, smooth props present');

  console.log('ALL v2.2.0 TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
