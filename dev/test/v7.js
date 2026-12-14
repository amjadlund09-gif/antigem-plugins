'use strict';
/* v7.x tests: anime 3D pack, Bridge 2.0, Toon Studio, multi-view photogram,
   Asset Library 2.0, Environment Scatter and the bundled anime-rain skill. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v7');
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
function pngMagic(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('hex', 0, 8), '89504e470d0a1a0a', 'PNG magic ' + file);
  return b.length;
}
function glbMagic(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.readUInt32LE(0), 0x46546c67, 'GLB magic ' + file);
  assert.equal(b.readUInt32LE(4), 2, 'GLB v2 ' + file);
  return b;
}
function glbJson(file) {
  const b = glbMagic(file);
  const len = b.readUInt32LE(12);
  return JSON.parse(b.toString('utf8', 20, 20 + len).replace(/\u0000+$/, ''));
}
function zipMagic(file) {
  const b = fs.readFileSync(file);
  assert.equal(b[0], 0x50, 'ZIP magic ' + file);
  assert.equal(b[1], 0x4b, 'ZIP magic ' + file);
  return b;
}
function jsonFile(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }

function photoPng(w, h, painter) {
  const px = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = painter(x, y);
      const o = (y * w + x) * 4;
      px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = c[3] == null ? 255 : c[3];
    }
  }
  return forge.rEncodePNG(w, h, px);
}

(async () => {
  const PLUGIN = path.join(__dirname, '..', '..', 'blender-forge');
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8'));
  const meta = JSON.parse(fs.readFileSync(path.join(PLUGIN, 'plugin.json'), 'utf8'));

  // ---- 1 metadata: current release, 98 tools, 48 skills
  assert.equal(manifest.version, '9.1.0');
  assert.equal(manifest.tool_count, 98);
  assert.equal(manifest.mcp_tools.length, 98);
  assert.equal(meta.version, '9.1.0');
  assert.equal(meta.toolCount, 8);
  const toolNames = manifest.mcp_tools.map((t) => t.name);
  assert.equal(new Set(toolNames).size, 98);
  for (const name of ['blender_anime', 'blender_bridge', 'blender_toon', 'blender_library', 'blender_scatter', 'blender_photogram']) {
    assert(toolNames.includes(name), 'manifest tool ' + name);
  }
  const skillsDir = path.join(PLUGIN, 'skills');
  const skills = fs.readdirSync(skillsDir).filter((f) => f.endsWith('.md'));
  assert.equal(skills.length, 48, '48 skills: ' + skills.join(', '));
  for (const f of ['anime-scenes.md', 'anime-rain.md', 'blender-v6-studio.md', 'blender-v7-studio.md']) {
    assert(skills.includes(f), 'skill ' + f);
  }
  for (const f of ['blender-core.md', 'blender-animation.md', 'blender-workflow-recipes.md']) {
    assert(skills.includes(f), 'upstream skill ' + f);
    const text = fs.readFileSync(path.join(skillsDir, f), 'utf8');
    assert(text.startsWith('---\nname: ' + f.slice(0, -3) + '\n'), 'upstream frontmatter ' + f);
    assert(text.includes('\nlicense: MIT\n'), 'upstream licence ' + f);
  }
  assert(fs.existsSync(path.join(skillsDir, 'blender-core', 'scripts', 'run_in_blender.py')), 'upstream detail files');
  const scenesDir = path.join(skillsDir, 'anime-scenes');
  const scenesSkill = fs.readFileSync(path.join(scenesDir, 'SKILL.md'), 'utf8');
  assert(scenesSkill.startsWith('---\nname: anime-scenes'), 'anime-scenes upstream SKILL.md');
  assert(fs.existsSync(path.join(scenesDir, 'engine/anime/hillside/Hillside.tsx')), 'anime-scenes engine');
  const rainDir = path.join(skillsDir, 'anime-rain');
  for (const rel of ['engine/anime/rain/pond/pond.ts', 'engine/anime/rain/cozy/paintCozy.ts', 'engine/anime/tree/species.ts']) {
    assert(fs.existsSync(path.join(rainDir, rel)), 'anime-rain/' + rel);
  }
  const rainGuide = fs.readFileSync(path.join(skillsDir, 'anime-rain.md'), 'utf8');
  assert(rainGuide.includes('name: anime-rain') && rainGuide.includes('skills/anime-rain/engine/anime/'), 'anime-rain guide');
  console.log('OK metadata -> 7.x suite, 98 tools, 48 skills, anime-scenes + anime-rain engines bundled');

  // ---- 2 anime 3D pack
  const anime = await forge.runTool('blender_anime', {
    prompt: 'sakura tree in spring wind', asset: 'tree', species: 'sakura', season: 'spring',
    out_dir: '~/anime', width: 480, height: 360, preview: false, export_downloads: false
  }, io);
  assert(anime.success);
  assert.equal(anime.version, '9.1.0');
  assert.equal(anime.anime.asset, 'tree');
  assert.equal(anime.anime.species, 'sakura');
  assert.equal(anime.anime.season, 'spring');
  assert(anime.anime.wind_groups > 0);
  glbMagic(anime.files.glb);
  pngMagic(anime.files.render_png);
  pngMagic(anime.files.anime_png);
  const windPy = fs.readFileSync(resolve(anime.files.wind_py), 'utf8');
  assert(windPy.includes('BF_Wind_') && windPy.includes('keyframe_insert'), 'wind.py keyframes');
  assert(windPy.includes('ShaderToRGB') && windPy.includes('SOLIDIFY'), 'wind.py toon + outline');
  const animeJson = jsonFile(anime.files.anime_json);
  assert(animeJson.wind.enabled && animeJson.wind.groups.length > 0);
  const animeGlb = glbJson(anime.files.glb);
  assert(animeGlb.meshes.length >= 1);
  assert(animeGlb.materials.some((m) => /outline/i.test(m.name)), 'outline material');
  const winter = await forge.runTool('blender_anime', {
    prompt: 'winter pine forest', asset: 'grove', species: 'pine', season: 'winter', count: 3,
    out_dir: '~/anime-winter', preview: false, export_downloads: false, outline: false
  }, io);
  assert(winter.success);
  assert.equal(winter.anime.season, 'winter');
  assert(winter.anime.built.length === 3);
  console.log('OK anime ->', anime.model.triangles, 'tris, wind groups', anime.anime.wind_groups);

  // ---- 3 toon & outline studio
  const toon = await forge.runTool('blender_toon', {
    prompt: 'red robot', preset: 'shonen', out_dir: '~/toon', width: 480, height: 360,
    preview: false, export_downloads: false, speed_lines: true
  }, io);
  assert(toon.success);
  assert.equal(toon.toon.preset, 'shonen');
  assert.equal(toon.toon.bands, 2);
  assert.equal(toon.toon.speed_lines, true);
  pngMagic(toon.files.toon_png);
  glbMagic(toon.files.model_toon_glb);
  const toonPy = fs.readFileSync(resolve(toon.files.toon_py), 'utf8');
  assert(toonPy.includes('BANDS = 2') && toonPy.includes('CompositorNodeGlare'), 'toon.py bands + bloom');
  assert(toonPy.includes('BF_SpeedLines'), 'toon.py speed lines');
  const toonGlb = glbJson(toon.files.model_toon_glb);
  assert(toonGlb.materials.some((m) => /outline/i.test(m.name)), 'toon outline material');
  const manga = await forge.runTool('blender_toon', {
    prompt: 'sad robot', preset: 'manga', out_dir: '~/toon-manga', width: 320, height: 240,
    preview: false, export_downloads: false
  }, io);
  assert(manga.success);
  assert.equal(manga.toon.sky, 'paper');
  console.log('OK toon ->', toon.model.triangles, 'tris, shonen bands 2 + speed lines');

  // ---- 4 multi-view photogram
  const frontPath = resolve('~/front.png');
  const sidePath = resolve('~/side.png');
  const backPath = resolve('~/back.png');
  const jpgPath = resolve('~/photo.jpg');
  fs.writeFileSync(frontPath, photoPng(64, 64, (x, y) => {
    const outer = x >= 10 && x <= 53 && y >= 8 && y <= 55;
    const inner = x >= 24 && x <= 39 && y >= 22 && y <= 41;
    return outer && !inner ? [210, 60, 60, 255] : [0, 0, 0, 0];
  }));
  fs.writeFileSync(sidePath, photoPng(64, 64, (x, y) => (x >= 20 && x <= 43 && y >= 8 && y <= 55 ? [60, 120, 210] : [250, 250, 250])));
  fs.writeFileSync(backPath, photoPng(64, 64, (x, y) => (x >= 13 && x <= 50 && y >= 10 && y <= 53 ? [60, 170, 90] : [250, 250, 250])));
  fs.writeFileSync(jpgPath, Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]));
  const photo = await forge.runTool('blender_photogram', {
    file_path: frontPath, file_path_side: sidePath, file_path_back: backPath,
    quality: 'high', decimate: 0.25, out_dir: '~/photo3d', format: 'glb', export_downloads: false
  }, io);
  assert(photo.success);
  assert.equal(photo.version, '9.1.0');
  assert.equal(photo.photo3d.views, 3);
  assert.equal(photo.photo3d.depth_source, 'front+side+back');
  assert(photo.photo3d.holes_filled > 0, 'silhouette hole filled');
  assert(photo.photo3d.islands_removed >= 0);
  assert.equal(photo.photo3d.auto_scaled, true);
  assert.equal(photo.photo3d.grid, 72);
  pngMagic(photo.files.texture_png);
  const photoJson = jsonFile(photo.files.photo3d_json);
  assert.equal(photoJson.views, 3);
  assert(photoJson.fill_holes.pixels_filled > 0);
  assert.equal(photoJson.texture.includes('atlas'), true);
  const photoGlb = glbJson(photo.files.model_textured_glb);
  assert(photoGlb.images && photoGlb.images.length === 1);
  assert(photoGlb.materials[0].pbrMetallicRoughness.baseColorTexture);
  let sideJpgError = null;
  try {
    await forge.runTool('blender_photogram', {
      file_path: frontPath, file_path_side: jpgPath, out_dir: '~/photo3d-jpg', export_downloads: false
    }, io);
  } catch (err) { sideJpgError = err; }
  assert(sideJpgError && /PNG/i.test(sideJpgError.message), 'side JPG rejected with a PNG error');
  let backJpgError = null;
  try {
    await forge.runTool('blender_photogram', {
      file_path: frontPath, file_path_back: jpgPath, out_dir: '~/photo3d-jpg2', export_downloads: false
    }, io);
  } catch (err) { backJpgError = err; }
  assert(backJpgError && /PNG/i.test(backJpgError.message), 'back JPG rejected with a PNG error');
  console.log('OK photogram ->', photo.photo3d.triangles, 'tris, 3 views, atlas, holes', photo.photo3d.holes_filled);

  // ---- 5 asset library 2.0
  const lib = await forge.runTool('blender_library', {
    action: 'register', prompt: 'blue robot', name: 'Library Robot', tags: 'robot,blue',
    collection: 'heroes', out_dir: '~/library', export_downloads: false
  }, io);
  assert(lib.success);
  assert.equal(lib.library.action, 'register');
  assert.equal(lib.library.duplicate, false);
  assert(lib.library.entry.tags.includes('robot'));
  const entryId = lib.library.entry.id;
  glbMagic(lib.library.entry.glb_path);
  const dup = await forge.runTool('blender_library', {
    action: 'register', prompt: 'blue robot', name: 'Library Robot', out_dir: '~/library', export_downloads: false
  }, io);
  assert.equal(dup.library.duplicate, true);
  const tagged = await forge.runTool('blender_library', {
    action: 'tag', id: entryId, tags: 'hero', favorite: true
  }, io);
  assert(tagged.library.entry.tags.includes('hero'));
  assert.equal(tagged.library.entry.favorite, true);
  const list = await forge.runTool('blender_library', { action: 'list', tag: 'hero' }, io);
  assert(list.library.entries.length >= 1);
  assert(list.library.entries[0].id === entryId);
  const remix = await forge.runTool('blender_library', {
    action: 'remix', id: entryId, color: 'red', scale: 1.1, name: 'Library Robot Red',
    out_dir: '~/library-remix', export_downloads: false
  }, io);
  assert(remix.success);
  assert.equal(remix.library.remixed_from, entryId);
  assert.notEqual(remix.library.entry.id, entryId);
  const pack = await forge.runTool('blender_library', {
    action: 'pack', out_dir: '~/library-pack', limit: 20
  }, io);
  assert(pack.success);
  assert(pack.library.zip);
  zipMagic(pack.library.zip);
  const stats = await forge.runTool('blender_library', { action: 'stats' }, io);
  assert(stats.library.stats.assets >= 2);
  console.log('OK library ->', stats.library.stats.assets, 'assets, remix + pack');

  // ---- 6 environment scatter
  const scatter = await forge.runTool('blender_scatter', {
    prompt: 'forest with a pond', preset: 'forest', out_dir: '~/scatter', width: 480, height: 320,
    density: 0.35, format: 'glb', preview: false, export_downloads: false
  }, io);
  assert(scatter.success);
  assert.equal(scatter.scatter.preset, 'forest');
  assert(scatter.scatter.placed.trees.length >= 2);
  assert(scatter.scatter.placed.water, 'pond');
  glbMagic(scatter.files.glb);
  pngMagic(scatter.files.render_png);
  pngMagic(scatter.files.map_png);
  const scatterPy = fs.readFileSync(resolve(scatter.files.scatter_py), 'utf8');
  assert(scatterPy.includes('BF_Wind_') && scatterPy.includes('BF_Sun'), 'scatter.py wind + sun');
  const scatterJson = jsonFile(scatter.files.scatter_json);
  assert.equal(scatterJson.preset, 'forest');
  assert(scatterJson.counts.trees >= 2);
  assert(scatterJson.placed.water.radius > 0);
  const night = await forge.runTool('blender_scatter', {
    preset: 'night', out_dir: '~/scatter-night', width: 360, height: 240, density: 0.25,
    format: 'glb', preview: false, export_downloads: false
  }, io);
  assert(night.success);
  assert.equal(night.scatter.preset, 'night');
  assert(night.scatter.render.sky === 'night');
  console.log('OK scatter ->', scatter.model.triangles, 'tris,', scatter.scatter.counts.trees, 'trees, pond');

  // ---- 7 Blender Bridge 2.0
  const bridge = await forge.runTool('blender_bridge', {
    action: 'addon', prompt: 'green tree', out_dir: '~/bridge', preview: false, export_downloads: false
  }, io);
  assert(bridge.success);
  assert.equal(bridge.bridge.action, 'addon');
  const addonZip = zipMagic(bridge.files.addon_zip);
  assert(addonZip.includes(Buffer.from('blender_forge_bridge/__init__.py')), 'addon __init__.py');
  assert(addonZip.includes(Buffer.from('bf.process_queue')), 'addon queue operator');
  assert(addonZip.includes(Buffer.from('bpy.app.timers.register')), 'addon timer');
  const bridgeJson = jsonFile(bridge.files.bridge_json);
  assert.equal(bridgeJson.version, 3);
  assert.equal(bridgeJson.auto_watch, true);
  const sent = await forge.runTool('blender_bridge', {
    action: 'send', prompt: 'orange fox', job_action: 'render', name: 'Bridge Fox',
    out_dir: '~/bridge-send', preview: false, export_downloads: false
  }, io);
  assert(sent.success);
  assert.equal(sent.bridge.action, 'send');
  assert(sent.bridge.id.startsWith('bf-'));
  glbMagic(resolve(sent.files.model_glb));
  const job = jsonFile(sent.files.job_json);
  assert.equal(job.action, 'render');
  assert.equal(job.name, 'Bridge Fox');
  assert.equal(job.render.width, 1080);
  const status = await forge.runTool('blender_bridge', { action: 'status', id: sent.bridge.id }, io);
  assert(status.success);
  assert.equal(status.bridge.jobs.length, 1);
  assert.equal(status.bridge.jobs[0].status.state, 'queued');
  console.log('OK bridge -> addon ZIP + queued job', sent.bridge.id);

  // ---- 8 schema presence
  const schema = manifest.mcp_tools.find((t) => t.name === 'blender_bridge').inputSchema.properties;
  assert(schema.action && schema.job_action && schema.bridge_dir);
  const scatterSchema = manifest.mcp_tools.find((t) => t.name === 'blender_scatter').inputSchema.properties;
  assert(scatterSchema.preset && scatterSchema.density);
  const photoSchema = manifest.mcp_tools.find((t) => t.name === 'blender_photogram').inputSchema.properties;
  assert(photoSchema.file_path_back && photoSchema.quality && photoSchema.decimate);
  console.log('OK schemas -> bridge/scatter/photogram options present');

  console.log('\nv7 suite passed');
})().catch((err) => {
  console.error('\nv7 suite FAILED');
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
