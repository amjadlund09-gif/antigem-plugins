'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out');
fs.rmSync(ROOT, { recursive: true, force: true });
fs.mkdirSync(ROOT, { recursive: true });
function resolve(p) {
  p = String(p);
  if (p.startsWith('~/')) return path.join(ROOT, p.slice(2));
  return p;
}
const io = {
  async writeFile({ path: p, data, encoding }) {
    const full = resolve(p);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, data, encoding === 'base64' ? 'base64' : 'utf8');
    return { path: full };
  },
  async readFile({ path: p, encoding }) {
    const full = resolve(p);
    return fs.readFileSync(full, encoding === 'base64' ? undefined : 'utf8');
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

function parseGLB(buf) {
  assert.equal(buf.readUInt32LE(0), 0x46546C67, 'glb magic');
  assert.equal(buf.readUInt32LE(4), 2, 'glb version');
  assert.equal(buf.readUInt32LE(8), buf.length, 'glb length');
  let at = 12;
  let json = null;
  while (at < buf.length) {
    const len = buf.readUInt32LE(at), type = buf.readUInt32LE(at + 4);
    const data = buf.subarray(at + 8, at + 8 + len);
    if (type === 0x4E4F534A) json = JSON.parse(data.toString('utf8').trim());
    at += 8 + len;
  }
  assert(json, 'json chunk');
  assert.equal(json.asset.version, '2.0');
  assert(json.meshes[0].primitives.length > 0);
  for (const p of json.meshes[0].primitives) {
    assert(json.accessors[p.attributes.POSITION]);
    assert(json.accessors[p.indices]);
    assert(json.materials[p.material]);
  }
  return json;
}

(async () => {
  const kinds = ['car', 'chair', 'table', 'house', 'tree', 'robot', 'mug', 'sword', 'lamp', 'rocket', 'plane', 'human', 'cube', 'sphere', 'torus', 'abstract'];
  for (const kind of kinds) {
    const m = forge.buildModel({ prompt: 'a ' + kind, kind });
    assert(m.triangles > 0, kind + ' has triangles');
    assert(m.vertices > 0, kind + ' has vertices');
    const glb = forge.exportGLB(m);
    parseGLB(Buffer.from(glb));
    console.log('OK kind', kind, m.triangles, 'tris', m.groups.length, 'materials', glb.length, 'glb bytes');
  }
  for (const style of ['sports', 'sedan', 'suv', 'pickup', 'race']) {
    const m = forge.buildModel({ prompt: 'a ' + style + ' car', kind: 'car', style });
    assert(m.triangles > 500);
    console.log('OK car style', style, m.triangles, 'tris', m.bounds.size);
  }

  const res = await forge.runTool('blender_model', {
    prompt: 'a red sports car', kind: 'car', style: 'sports', camera: 'orbit', export_downloads: false
  }, io);
  assert(res.success);
  for (const key of ['glb', 'obj', 'mtl', 'stl', 'blender_python', 'preview_html', 'scene_json', 'readme']) {
    assert(res.files[key], 'file ' + key);
    assert(fs.existsSync(res.files[key]), 'exists ' + key);
  }
  parseGLB(fs.readFileSync(res.files.glb));
  console.log('OK toolModel ->', res.folder);
  console.log('files', res.files);

  const cam = await forge.runTool('blender_camera', {
    model_path: res.folder + '/scene.json', camera: 'turntable', duration: 5, export_downloads: false
  }, io);
  assert(cam.success);
  assert.equal(cam.camera, 'turntable');
  assert(fs.existsSync(cam.files.preview_html));
  const scene = JSON.parse(fs.readFileSync(cam.files.scene_json, 'utf8'));
  assert.equal(scene.camera, 'turntable');
  console.log('OK toolCamera ->', cam.camera, cam.files.preview_html);

  const script = await forge.runTool('blender_script', {
    prompt: 'a wooden chair', kind: 'chair', camera: 'dolly', export_downloads: false
  }, io);
  assert(script.success && fs.existsSync(script.files.blender_python));
  console.log('OK toolScript ->', script.files.blender_python);

  const preview = await forge.runTool('blender_preview', {
    model_path: res.folder + '/scene.json', camera: 'crane', export_downloads: false
  }, io);
  assert(preview.success && fs.existsSync(preview.files.preview_html));
  console.log('OK toolPreview ->', preview.files.preview_html);

  const android = await forge.runTool('blender_android', { task: 'repackage', config: 'full' });
  assert(android.success && android.commands.length);
  console.log('OK toolAndroid ->', android.commands.join(' && '));

  const catalog = await forge.runTool('blender_catalog', {});
  assert(catalog.success && catalog.models.length >= 10 && catalog.cameras.length === 9);
  assert(catalog.render && catalog.render.views.length === 6);
  console.log('OK toolCatalog ->', catalog.models.length, 'models', catalog.cameras.length, 'cameras', catalog.render.views.length, 'render views');

  const render = await forge.runTool('blender_render', {
    model_path: res.folder + '/scene.json', view: 'all', format: 'both',
    width: 320, height: 240, gif_size: 200, gif_frames: 6, gif_fps: 8,
    background: 'transparent', export_downloads: false
  }, io);
  assert(render.success, 'render success');
  assert(render.render.views.length === 6);
  for (const view of render.render.views) assert(render.files['render_' + view + '_png'], 'missing render ' + view);
  assert(fs.existsSync(render.files.render_gif));
  const png = fs.readFileSync(render.files.render_hero_png);
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  const gif = fs.readFileSync(render.files.render_gif);
  assert.equal(gif.toString('ascii', 0, 6), 'GIF89a');
  console.log('OK toolRender ->', render.render.views.length, 'PNGs,', gif.length, 'byte GIF');

  const selftest = await forge.runTool('blender_selftest', {}, io);
  assert(selftest.success && selftest.checks.all_ok);
  console.log('OK toolSelftest ->', JSON.stringify(selftest.checks));

  console.log('ALL TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
