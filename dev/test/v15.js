'use strict';
/* v1.5.1 tests: LOD, texture bake, share bundle with QR and Hinglish prompts. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execFileSync } = require('child_process');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v15');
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
  let at = 12, json = null, bin = null;
  while (at < buf.length) {
    const len = buf.readUInt32LE(at), type = buf.readUInt32LE(at + 4);
    const data = buf.subarray(at + 8, at + 8 + len);
    if (type === 0x4E4F534A) json = JSON.parse(data.toString('utf8').trim());
    if (type === 0x004E4942) bin = data;
    at += 8 + len;
  }
  assert(json, 'json chunk');
  return { json, bin };
}
function glbBounds(g) {
  const mesh = g.json.meshes[0];
  let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const prim of mesh.primitives) {
    const acc = g.json.accessors[prim.attributes.POSITION];
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k], acc.min[k]);
      max[k] = Math.max(max[k], acc.max[k]);
    }
  }
  return { min, max };
}
function checkHtml(html) {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert(scripts.length >= 1, 'html has a script');
  for (const m of scripts) new Function(m[1]);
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
  assert(buf.readUInt32LE(offset) === 0x02014B50, 'central directory');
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
  // ---- Hinglish prompt engine
  const hinglish = await forge.runTool('blender_model', {
    prompt: 'ek laal gaadi banao', out_dir: '~/v15-hinglish', export_downloads: false
  }, io);
  assert(hinglish.success, JSON.stringify(hinglish));
  assert.equal(hinglish.model.kind, 'car', 'laal gaadi -> car');
  const hScene = JSON.parse(fs.readFileSync(hinglish.files.scene_json, 'utf8'));
  assert.equal(hScene.color, '#D62828', 'laal -> red');
  const robot = forge.normalizeSpec({ prompt: 'neela robot banao' });
  assert.equal(robot.kind, 'robot');
  assert.equal(robot.color, '#2563EB');
  assert.equal(forge.normalizeSpec({ prompt: 'peela ghar' }).kind, 'house');
  assert.equal(forge.normalizeSpec({ prompt: 'हरा पेड़' }).kind, 'tree');
  assert.equal(forge.normalizeSpec({ prompt: 'sunehra challa' }).kind, 'torus');
  assert.equal(forge.normalizeSpec({ prompt: 'काली कुर्सी' }).kind, 'chair');
  const promptPlan = await forge.runTool('blender_prompt', { prompt: 'ek laal gaadi banao' }, io);
  assert(promptPlan.success);
  assert.equal(promptPlan.spec.kind, 'car');
  assert.equal(promptPlan.spec.color, '#D62828');
  assert.equal(promptPlan.english_prompt, 'red car');
  assert(promptPlan.hinglish.detected);
  assert(promptPlan.suggested_calls.blender_lod.levels === 4);
  assert.equal(promptPlan.suggested_calls.blender_bake.size, 512);
  console.log('OK Hinglish ->', hScene.kind, hScene.color, '| prompt plan:', promptPlan.english_prompt, '| neela robot | peela ghar | हरा पेड़');

  // ---- LOD
  const lod = await forge.runTool('blender_lod', {
    prompt: 'a red sports car', kind: 'car', style: 'sports',
    levels: 4, pivot: 'feet', format: 'obj',
    out_dir: '~/v15-lod', export_downloads: false
  }, io);
  assert(lod.success, JSON.stringify(lod));
  assert.equal(lod.lod.levels.length, 4);
  assert.equal(lod.lod.levels[0].ratio, 1);
  for (let i = 1; i < lod.lod.levels.length; i++) {
    assert(lod.lod.levels[i].triangles < lod.lod.levels[i - 1].triangles, 'LOD triangles decrease');
  }
  assert(lod.lod.collision && lod.lod.collision.triangles > 0);
  for (const level of lod.lod.levels) {
    assert(fs.existsSync(level.file), level.file);
    const g = glbJson(fs.readFileSync(level.file));
    assert(g.json.meshes[0].primitives.length >= 1);
    const b = glbBounds(g);
    assert(Math.abs(b.min[1]) < 0.001, 'feet pivot at Y=0: ' + b.min[1]);
  }
  assert(fs.existsSync(lod.files.collision));
  assert(fs.existsSync(lod.files.manifest));
  assert(fs.existsSync(lod.files.readme));
  assert(fs.existsSync(lod.files.levels[0].obj));
  const lodManifest = JSON.parse(fs.readFileSync(lod.files.manifest, 'utf8'));
  assert.equal(lodManifest.levels.length, 4);
  assert.equal(lodManifest.collision.triangles, lod.lod.collision.triangles);
  console.log('OK blender_lod ->', lod.lod.levels.map((l) => l.triangles).join(' / '), 'tris, collision', lod.lod.collision.triangles);

  // ---- bake
  const bake = await forge.runTool('blender_bake', {
    model_path: hinglish.files.scene_json, material: 'wood', size: 512,
    out_dir: '~/v15-bake', export_downloads: false
  }, io);
  assert(bake.success, JSON.stringify(bake));
  assert.equal(bake.bake.maps.length, 3);
  for (const key of ['basecolor_png', 'normal_png', 'orm_png']) {
    const bytes = fs.readFileSync(bake.files[key]);
    assert.equal(bytes.toString('hex', 0, 8), '89504e470d0a1a0a', key + ' PNG magic');
    assert.equal(bytes.readUInt32BE(16), bake.bake.texture_size, key + ' width');
    assert.equal(bytes.readUInt32BE(20), bake.bake.texture_size, key + ' height');
  }
  const bakedGlb = glbJson(fs.readFileSync(bake.files.glb));
  assert(bakedGlb.json.images && bakedGlb.json.images.length === 3, 'three embedded images');
  assert(bakedGlb.json.textures && bakedGlb.json.textures.length === 3);
  assert(bakedGlb.json.samplers && bakedGlb.json.samplers.length === 1);
  for (const image of bakedGlb.json.images) {
    assert(image.bufferView >= 0 && image.mimeType === 'image/png');
  }
  for (const prim of bakedGlb.json.meshes[0].primitives) {
    assert(prim.attributes.TEXCOORD_0 != null, 'TEXCOORD_0 present');
    const uv = bakedGlb.json.accessors[prim.attributes.TEXCOORD_0];
    const pos = bakedGlb.json.accessors[prim.attributes.POSITION];
    assert.equal(uv.count, pos.count, 'one UV per vertex');
    assert.equal(uv.type, 'VEC2');
    const mat = bakedGlb.json.materials[prim.material];
    assert(mat.pbrMetallicRoughness.baseColorTexture, 'basecolor texture wired');
    assert(mat.normalTexture, 'normal texture wired');
    assert(mat.pbrMetallicRoughness.metallicRoughnessTexture, 'ORM texture wired');
  }
  assert(fs.existsSync(bake.files.bake_json));
  assert(fs.existsSync(bake.files.readme));
  const bakedScene = JSON.parse(fs.readFileSync(hinglish.files.scene_json, 'utf8'));
  assert.equal(bakedScene.files.glb_baked, bake.files.glb, 'scene.json records the baked GLB');
  console.log('OK blender_bake ->', bake.bake.texture_size + 'px', bake.bake.grid, 'grid,', bakedGlb.json.images.length, 'embedded maps');

  // ---- share
  const share = await forge.runTool('blender_share', {
    model_path: hinglish.files.scene_json, render: true, gif: true,
    gif_size: 240, gif_frames: 8, width: 480, height: 360,
    out_dir: '~/v15-share', export_downloads: false
  }, io);
  assert(share.success, JSON.stringify(share));
  assert(share.share.zip_bytes > 1000);
  assert(fs.existsSync(share.share.zip));
  const zipNames = checkZip(share.share.zip);
  for (const required of ['model.glb', 'preview.html', 'share.html', 'share.txt', 'render.png', 'card.png', 'qr.png', 'turntable.gif', 'model-baked.glb']) {
    assert(zipNames.some((n) => n.endsWith('/' + required) || n === required), 'zip contains ' + required);
  }
  assert(share.share.qr && share.share.qr.text.includes('Blender Forge'));
  assert(share.share.qr.text.includes('car ·'));
  const qrPng = fs.readFileSync(share.files.qr_png);
  assert.equal(qrPng.toString('hex', 0, 8), '89504e470d0a1a0a', 'qr PNG magic');
  assert.equal(qrPng.readUInt32BE(16), qrPng.readUInt32BE(20), 'qr is square');
  const qrFixture = forge.qrEncode('Blender Forge');
  assert.equal(qrFixture.version, 1);
  assert.equal(qrFixture.size, 21);
  let qrHash = 0x811c9dc5;
  for (const row of qrFixture.modules) for (const bit of row) {
    qrHash ^= bit ? 1 : 0;
    qrHash = Math.imul(qrHash, 0x01000193) >>> 0;
  }
  assert.equal(qrHash, 3093782967, 'QR matrix fixture');
  const qrUrl = forge.qrEncode('https://example.com/my-model');
  assert.equal(qrUrl.version, 2);
  assert.equal(qrUrl.size, 25);
  assert.throws(() => forge.qrEncode('x'.repeat(200)), /too large/);
  const shareHtml = fs.readFileSync(share.files.share_html, 'utf8');
  assert(shareHtml.includes('data:image/png;base64,'));
  assert(shareHtml.includes('Blender Forge'));
  assert(shareHtml.includes('model.glb'));
  assert(shareHtml.includes('class="qr"'));
  assert(shareHtml.includes('qr.png'));
  assert(share.share.message.includes('Scan qr.png'));
  checkHtml(fs.readFileSync(share.files.preview_html, 'utf8'));
  const card = fs.readFileSync(share.files.card_png);
  assert.equal(card.toString('hex', 0, 8), '89504e470d0a1a0a');
  assert.equal(card.readUInt32BE(16), 480 + 48, 'card width padded');
  const gif = fs.readFileSync(share.files.render_gif);
  assert.equal(gif.toString('ascii', 0, 6), 'GIF89a');
  assert(share.share.message.includes('BLENDER FORGE'));
  console.log('OK blender_share ->', zipNames.length, 'zip entries,', share.share.zip_bytes, 'bytes,', gif.length, 'byte GIF');

  // ---- catalog + metadata
  const catalog = await forge.runTool('blender_catalog', {}, io);
  assert(catalog.lod && catalog.lod.levels.length === 4);
  assert(catalog.bake && catalog.bake.maps.length === 3);
  assert(catalog.share && catalog.share.formats.length >= 3);
  assert(catalog.prompt && catalog.prompt.languages.length === 3);
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'blender-forge', 'manifest.json'), 'utf8'));
  assert.equal(manifest.tool_count, 75);
  assert.equal(manifest.version, '5.0.0-beta');
  const names = manifest.mcp_tools.map((t) => t.name);
  for (const name of ['blender_lod', 'blender_bake', 'blender_share', 'blender_prompt']) assert(names.includes(name), name);
  console.log('OK catalog + manifest ->', catalog.lod.levels.length, 'LODs,', catalog.bake.maps.length, 'maps, 47 tools');

  console.log('ALL v1.5.1 TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
