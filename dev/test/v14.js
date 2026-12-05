'use strict';
/* v1.4.0 tests: animation, material lab and batch asset packs. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v14');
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
  assert.equal(buf.readUInt32LE(4), 2, 'glb version');
  assert.equal(buf.readUInt32LE(8), buf.length, 'glb length');
  let at = 12, json = null;
  while (at < buf.length) {
    const len = buf.readUInt32LE(at), type = buf.readUInt32LE(at + 4);
    const data = buf.subarray(at + 8, at + 8 + len);
    if (type === 0x4E4F534A) json = JSON.parse(data.toString('utf8').trim());
    at += 8 + len;
  }
  assert(json, 'json chunk');
  return json;
}
function checkHtml(html) {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert(scripts.length >= 1, 'preview has a script');
  for (const m of scripts) new Function(m[1]);
}
function checkPython(file) {
  execFileSync('python3', ['-m', 'py_compile', file]);
}

(async () => {
  // ---- animation
  const anim = await forge.runTool('blender_animation', {
    prompt: 'a red sports car', kind: 'car', style: 'sports',
    animation: 'spin', duration: 3, fps: 24,
    out_dir: '~/v14-car', export_downloads: false
  }, io);
  assert(anim.success, JSON.stringify(anim));
  assert.equal(anim.animation.name, 'spin');
  assert(anim.animation.keyframes > 10);
  assert(fs.existsSync(anim.files.animation_json));
  assert(fs.existsSync(anim.files.glb));
  const animGlb = glbJson(fs.readFileSync(anim.files.glb));
  assert(animGlb.animations && animGlb.animations.length === 1, 'one glb animation');
  assert.equal(animGlb.animations[0].name, 'BF_spin');
  assert(animGlb.animations[0].channels.length >= 1);
  assert(animGlb.animations[0].samplers.length >= 1);
  checkPython(anim.files.blender_python);
  const animPy = fs.readFileSync(anim.files.blender_python, 'utf8');
  assert(animPy.includes('BlenderForge_AnimRoot'));
  assert(animPy.includes('BF_spin') === false); // action name is dynamic, not the literal
  checkHtml(fs.readFileSync(anim.files.preview_html, 'utf8'));
  const animScene = JSON.parse(fs.readFileSync(anim.files.scene_json, 'utf8'));
  assert.equal(animScene.animation.name, 'spin');
  console.log('OK blender_animation ->', anim.animation.keyframes, 'keys,', animGlb.animations[0].channels.length, 'GLB channels');

  // ---- material lab (also preserves the animation from scene.json)
  const paint = await forge.runTool('blender_paint', {
    model_path: anim.files.scene_json,
    material: 'gold',
    parts: { wheels: 'black', windows: '#88CCFF' },
    out_dir: '~/v14-gold', export_downloads: false
  }, io);
  assert(paint.success, JSON.stringify(paint));
  assert.equal(paint.material.preset, 'gold');
  assert(paint.material.parts.length >= 2);
  assert(paint.animation && paint.animation.name === 'spin', 'animation preserved');
  checkPython(paint.files.blender_python);
  checkHtml(fs.readFileSync(paint.files.preview_html, 'utf8'));
  const paintGlb = glbJson(fs.readFileSync(paint.files.glb));
  const gold = paintGlb.materials.find((m) => m.name === 'BF_paint');
  assert(gold && gold.pbrMetallicRoughness.metallicFactor === 1, 'gold metallic');
  assert(paintGlb.animations && paintGlb.animations[0].name === 'BF_spin', 'glb animation kept');
  const paintScene = JSON.parse(fs.readFileSync(paint.files.scene_json, 'utf8'));
  assert.equal(paintScene.materials.preset, 'gold');
  assert(paintScene.materials.parts.length >= 2);
  console.log('OK blender_paint ->', paint.material.label, paint.material.parts.map((p) => p.part + '=' + p.color).join(', '));

  // ---- batch pack
  const batch = await forge.runTool('blender_batch', {
    prompts: ['a red sports car', 'a friendly blue robot', 'a low-poly pine tree'],
    name: 'v14-pack', out_dir: '~/v14-pack',
    material: 'wood', animation: 'hover',
    thumb_width: 240, thumb_height: 180,
    export_downloads: false
  }, io);
  assert(batch.success, JSON.stringify(batch));
  assert.equal(batch.pack.created, 3);
  assert.equal(batch.pack.failed, 0);
  assert(fs.existsSync(batch.files.contact_sheet));
  assert(fs.existsSync(batch.files.manifest));
  assert(fs.existsSync(batch.files.gallery));
  const sheet = fs.readFileSync(batch.files.contact_sheet);
  assert.equal(sheet.toString('hex', 0, 8), '89504e470d0a1a0a');
  const manifest = JSON.parse(fs.readFileSync(batch.files.manifest, 'utf8'));
  assert.equal(manifest.items.length, 3);
  assert.equal(manifest.total_triangles, batch.pack.total_triangles);
  for (const item of batch.items) {
    for (const key of ['glb', 'preview_html', 'blender_python', 'scene_json', 'thumb_png']) {
      assert(item.files[key], item.name + ' missing ' + key);
      assert(fs.existsSync(item.files[key]), item.name + ' not on disk: ' + key);
    }
    checkPython(item.files.blender_python);
    const g = glbJson(fs.readFileSync(item.files.glb));
    assert(g.animations && g.animations[0].name === 'BF_hover', item.name + ' animation');
  }
  const gallery = fs.readFileSync(batch.files.gallery, 'utf8');
  assert(gallery.includes('v14-pack'));
  assert(gallery.includes('data:image/png;base64,'));
  console.log('OK blender_batch ->', batch.pack.created, 'models,', batch.pack.total_triangles, 'tris,', fs.statSync(batch.files.contact_sheet).size, 'byte contact sheet');

  // ---- catalog exposes the new systems
  const catalog = await forge.runTool('blender_catalog', {}, io);
  assert(catalog.animations.length >= 10);
  assert(catalog.materials.length >= 15);
  assert(catalog.batch.max_items === 30);
  console.log('OK catalog ->', catalog.animations.length, 'animations,', catalog.materials.length, 'materials');

  console.log('ALL v1.4.0 TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
