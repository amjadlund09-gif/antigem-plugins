'use strict';
/* Verifies the chrome.runtime.onMessage envelope and all camera presets. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, 'out-listener');
fs.rmSync(ROOT, { recursive: true, force: true });
fs.mkdirSync(ROOT, { recursive: true });
const resolve = (p) => String(p).startsWith('~/') ? path.join(ROOT, p.slice(2)) : p;

let listener = null;
global.chrome = {
  runtime: { onMessage: { addListener: (fn) => { listener = fn; } } },
  antigem: {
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
  }
};

const forge = require('../worker.js');
assert(listener, 'listener registered');

function call(tool, args) {
  return new Promise((resolvePromise, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout ' + tool)), 20000);
    const ret = listener({ type: 'mcp_tool_call', tool, args }, {}, (response) => {
      clearTimeout(timer);
      resolvePromise(response);
    });
    assert.equal(ret, true, 'listener keeps the channel open');
  });
}

(async () => {
  const ok = await call('blender_catalog', {});
  assert.equal(ok.isError, false);
  assert(ok.structuredContent && ok.structuredContent.success);
  assert(Array.isArray(ok.content) && ok.content[0].type === 'text');
  assert.equal(ok.structuredContent.cameras.length, 9);
  console.log('OK envelope success, catalog', ok.structuredContent.models.length, 'models');

  const bad = await call('blender_camera', {});
  assert.equal(bad.isError, true);
  assert(bad.error && /Provide model_path/.test(bad.error));
  assert(bad.content && bad.content[0].type === 'text');
  console.log('OK envelope error ->', bad.error);

  const cameras = ok.structuredContent.cameras.map((p) => p.id);
  for (const camera of cameras) {
    const res = await call('blender_model', {
      prompt: 'a red sports car', kind: 'car', camera,
      out_dir: '~/camera-' + camera, export_downloads: false,
      format: 'glb'
    });
    assert.equal(res.isError, false, camera + ' failed');
    const scene = res.structuredContent;
    assert.equal(scene.camera, camera);
    assert(scene.files.blender_python && scene.files.preview_html && scene.files.glb);
    execFileSync('python3', ['-m', 'py_compile', scene.files.blender_python]);
    const html = fs.readFileSync(scene.files.preview_html, 'utf8');
    for (const p of ok.structuredContent.cameras) assert(html.includes(p.label), camera + ' html missing ' + p.label);
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert(scripts.length >= 1, camera + ' html scripts missing');
    for (const m of scripts) new Function(m[1]);
    assert(html.includes("'" + camera + "'") || html.includes('"' + camera + '"'), camera + ' selected in html');
    console.log('OK camera', camera, scene.model.triangles, 'tris', fs.statSync(scene.files.preview_html).size, 'html bytes');
  }

  const turntable = await call('blender_camera', {
    model_path: path.join(ROOT, 'camera-orbit/scene.json'),
    camera: 'turntable', duration: 4, export_downloads: false
  });
  assert.equal(turntable.isError, false);
  assert.equal(turntable.structuredContent.camera, 'turntable');
  const sceneJson = JSON.parse(fs.readFileSync(turntable.structuredContent.files.scene_json, 'utf8'));
  assert.equal(sceneJson.camera, 'turntable');
  assert.equal(sceneJson.duration, 4);
  console.log('OK camera update ->', sceneJson.camera, sceneJson.duration + 's');

  const st = await call('blender_selftest', {});
  assert.equal(st.isError, false);
  assert(st.structuredContent.checks.all_ok);
  console.log('OK selftest', JSON.stringify(st.structuredContent.checks));

  console.log('ALL LISTENER + CAMERA TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
