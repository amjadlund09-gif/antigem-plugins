'use strict';
/* v2.7.0 tests: smart smooth (angle-based smoothing, sharp edges preserved). */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v26');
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
function axisAligned(model) {
  for (const g of model.groups) {
    for (let i = 0; i < g.normals.length; i += 3) {
      const mx = Math.max(Math.abs(g.normals[i]), Math.abs(g.normals[i + 1]), Math.abs(g.normals[i + 2]));
      if (mx < 0.99) return false;
    }
  }
  return true;
}
function anyDiagonal(model) {
  for (const g of model.groups) {
    for (let i = 0; i < g.normals.length; i += 3) {
      const comps = [g.normals[i], g.normals[i + 1], g.normals[i + 2]].filter((v) => Math.abs(v) > 0.05).length;
      if (comps >= 2) return true;
    }
  }
  return false;
}

(async () => {
  // ---- units: cube sharp vs global smooth
  const cube = forge.buildModel({ prompt: 'a red cube', kind: 'cube' });
  const gCube = forge.buildModel({ prompt: 'a red cube', kind: 'cube', smooth: true });
  const sCube = forge.buildModel({ prompt: 'a red cube', kind: 'cube', smart_smooth: true });
  assert.equal(cube.vertices, 36);
  assert.equal(gCube.vertices, 8);
  assert.equal(sCube.vertices, 24, 'smart cube splits per face');
  assert.equal(sCube.triangles, 12);
  assert.equal(sCube.smartSmooth, 35);
  assert.equal(axisAligned(sCube), true, 'smart cube normals stay axis-aligned');
  assert.equal(anyDiagonal(gCube), true, 'global smooth cube corners are diagonal');
  console.log('OK smart cube -> 24 verts, axis-aligned normals');

  // ---- angle threshold behaviour
  const s10 = forge.buildModel({ kind: 'sphere', prompt: 'a sphere', smart_smooth: true, smooth_angle: 10 });
  const s60 = forge.buildModel({ kind: 'sphere', prompt: 'a sphere', smart_smooth: true, smooth_angle: 60 });
  assert.equal(s10.smartSmooth, 10);
  assert(s10.vertices > s60.vertices, 'tighter angle splits more: ' + s10.vertices + ' > ' + s60.vertices);
  const car = forge.buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports' });
  const carG = forge.buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports', smooth: true });
  const carS = forge.buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports', smart_smooth: true });
  assert(carS.vertices > carG.vertices && carS.vertices < car.vertices,
    'car verts between global and faceted: ' + carG.vertices + ' < ' + carS.vertices + ' < ' + car.vertices);
  assert.deepEqual(carS.bounds.size, car.bounds.size);
  console.log('OK smart car ->', carS.vertices, 'verts (global', carG.vertices + ')');

  // precedence: smart beats global smooth when both set
  const both = forge.buildModel({ prompt: 'a red cube', kind: 'cube', smooth: true, smart_smooth: true });
  assert.equal(both.vertices, 24, 'smart wins over global smooth');
  console.log('OK precedence -> smart_smooth beats smooth:true');

  // ---- toolModel scene persistence + paint chain
  const smart = await forge.runTool('blender_model', {
    prompt: 'a red sports car', kind: 'car', style: 'sports', smart_smooth: true, smooth_angle: 40,
    out_dir: '~/smart-car', export_downloads: false
  }, io);
  assert(smart.success, JSON.stringify(smart));
  assert.equal(smart.model.smooth, true);
  const scene = JSON.parse(fs.readFileSync(smart.files.scene_json, 'utf8'));
  assert.equal(scene.smart_smooth, 40);
  assert.equal(scene.smooth, true);
  const painted = await forge.runTool('blender_paint', {
    model_path: smart.files.scene_json, material: 'gold', out_dir: '~/smart-paint', export_downloads: false
  }, io);
  assert(painted.success, JSON.stringify(painted));
  const pScene = JSON.parse(fs.readFileSync(painted.files.scene_json, 'utf8'));
  assert.equal(pScene.smart_smooth, 40, 'paint preserves smart angle');
  const rendered = await forge.runTool('blender_render', {
    model_path: painted.files.scene_json, format: 'png', width: 320, height: 240,
    out_dir: '~/smart-render', export_downloads: false
  }, io);
  assert(rendered.success, JSON.stringify(rendered));
  const png = fs.readFileSync(rendered.files.render_png);
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  console.log('OK tool chain -> scene smart_smooth=40 preserved through paint+render');

  // ---- game_ready smart
  const gr = await forge.runTool('blender_game_ready', {
    prompt: 'a red cube', kind: 'cube', smart_smooth: true, size: 256, levels: 2,
    render: false, out_dir: '~/smart-gr', export_downloads: false
  }, io);
  assert(gr.success, JSON.stringify(gr));
  assert.equal(gr.game_ready.model.smooth, true);
  assert(fs.existsSync(gr.files.baked_glb));
  console.log('OK game_ready smart -> smooth report + baked GLB');

  // ---- catalog + manifest (2.7.0 / 47 tools)
  const catalog = await forge.runTool('blender_catalog', {}, io);
  assert(catalog.smooth.note.includes('smart_smooth'));
  assert(catalog.workflows.some((w) => w.startsWith('Smart smooth:')));
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'blender-forge', 'manifest.json'), 'utf8'));
  assert.equal(manifest.tool_count, 75);
  assert.equal(manifest.version, '5.0.0-beta');
  for (const name of ['blender_model', 'blender_game_ready', 'blender_lod', 'blender_import']) {
    const schema = manifest.mcp_tools.find((t) => t.name === name).inputSchema;
    assert('smart_smooth' in schema.properties && 'smooth_angle' in schema.properties, name + ' smart props');
  }
  console.log('OK catalog + manifest -> v2.7.0, smart props present');

  console.log('ALL v2.7.0 TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
