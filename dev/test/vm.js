'use strict';
/*
 * Runs the packaged worker the way AntiGem does: classic script in a bare VM
 * without module, require, process or Buffer. Verifies tools and binary output.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.join(__dirname, 'out-vm');
fs.rmSync(ROOT, { recursive: true, force: true });
fs.mkdirSync(ROOT, { recursive: true });
const resolve = (p) => String(p).startsWith('~/') ? path.join(ROOT, p.slice(2)) : String(p);

let listener = null;
const chrome = {
  runtime: { onMessage: { addListener: (fn) => { listener = fn; } } },
  antigem: {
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
  }
};

const sandbox = {
  chrome,
  console,
  btoa,
  atob,
  TextEncoder,
  TextDecoder,
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
  URL,
  URLSearchParams,
  AbortController
};
vm.createContext(sandbox);
assert.equal(typeof sandbox.Buffer, 'undefined', 'vm must not expose Buffer');
assert.equal(typeof sandbox.require, 'undefined', 'vm must not expose require');
assert.equal(typeof sandbox.module, 'undefined', 'vm must not expose module');

const worker = fs.readFileSync(process.env.WORKER_PATH || path.join(__dirname, '..', 'worker.js'), 'utf8');
vm.runInContext(worker, sandbox, { filename: 'worker.js' });
assert(listener, 'listener registered');

function call(tool, args) {
  return new Promise((resolvePromise, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout ' + tool)), 30000);
    const ret = listener({ type: 'mcp_tool_call', tool, args }, {}, (response) => {
      clearTimeout(timer);
      resolvePromise(response);
    });
    assert.equal(ret, true, 'listener keeps channel open');
  });
}

(async () => {
  const catalog = await call('blender_catalog', {});
  assert.equal(catalog.isError, false);
  assert.equal(catalog.structuredContent.models.length, 46);
  assert.equal(catalog.structuredContent.cameras.length, 9);
  console.log('VM OK catalog 46 models / 9 cameras');

  const res = await call('blender_model', {
    prompt: 'a red sports car',
    camera: 'turntable',
    out_dir: '~/vm-car',
    export_downloads: false,
    resolution: 720
  });
  assert.equal(res.isError, false, JSON.stringify(res));
  const scene = res.structuredContent;
  assert.equal(scene.camera, 'turntable');
  assert(scene.model.triangles > 1000);
  for (const key of ['glb', 'obj', 'mtl', 'stl', 'blender_python', 'preview_html', 'scene_json', 'readme']) {
    assert(scene.files[key], 'missing ' + key);
    assert(fs.existsSync(scene.files[key]), 'not on disk: ' + key);
  }
  const glb = fs.readFileSync(scene.files.glb);
  assert.equal(glb.toString('ascii', 0, 4), 'glTF');
  assert.equal(glb.readUInt32LE(4), 2);
  assert.equal(glb.readUInt32LE(8), glb.length);
  const stl = fs.readFileSync(scene.files.stl);
  assert.equal(stl.length, 84 + 50 * stl.readUInt32LE(80));
  const mtl = fs.readFileSync(scene.files.mtl, 'utf8');
  assert(/newmtl paint/.test(mtl));
  const py = fs.readFileSync(scene.files.blender_python, 'utf8');
  assert(py.includes('import bpy') && py.includes('BF_Camera'));
  console.log('VM OK model', scene.model.triangles, 'tris, GLB', glb.length, 'bytes, STL', stl.length, 'bytes');

  const cam = await call('blender_camera', {
    model_path: scene.files.scene_json,
    camera: 'crane',
    duration: 5,
    export_downloads: false
  });
  assert.equal(cam.isError, false, JSON.stringify(cam));
  assert.equal(cam.structuredContent.camera, 'crane');
  const updated = JSON.parse(fs.readFileSync(scene.files.scene_json, 'utf8'));
  assert.equal(updated.camera, 'crane');
  assert.equal(updated.duration, 5);
  console.log('VM OK camera update crane 5s');

  const self = await call('blender_selftest', {});
  assert.equal(self.isError, false);
  assert.equal(self.structuredContent.checks.all_ok, true);
  console.log('VM OK selftest', self.structuredContent.checks.glb_size, 'byte GLB', self.structuredContent.checks.png_size, 'byte PNG');

  const render = await call('blender_render', {
    model_path: scene.files.scene_json,
    view: 'hero',
    format: 'both',
    width: 320,
    height: 240,
    gif_size: 200,
    gif_frames: 6,
    gif_fps: 8,
    out_dir: '~/vm-render',
    export_downloads: false
  });
  assert.equal(render.isError, false, JSON.stringify(render));
  const rr = render.structuredContent;
  assert(rr.files.render_png && rr.files.render_gif);
  const png = fs.readFileSync(rr.files.render_png);
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  assert.equal(png.toString('ascii', 12, 16), 'IHDR');
  const gif = fs.readFileSync(rr.files.render_gif);
  assert.equal(gif.toString('ascii', 0, 6), 'GIF89a');
  assert.equal(gif.readUInt16LE(6), 200);
  assert.equal(rr.render.gif.frames, 6);
  console.log('VM OK render', png.length, 'byte PNG,', gif.length, 'byte GIF');

  const bad = await call('blender_camera', {});
  assert.equal(bad.isError, true);
  assert(bad.error && bad.content[0].type === 'text');
  console.log('VM OK error envelope ->', bad.error);

  console.log('ALL BARE-VM TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
