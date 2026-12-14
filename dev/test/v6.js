'use strict';
/* v6.0.0 tests: auto-rig, material scanner, scene director 2.0, game export 2.0,
   photo-to-3D, 3D print pro, destruction/physics bake, shot sequencer, Blender
   bridge add-on and Model Doctor 2.0. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v6');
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
function gifMagic(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('ascii', 0, 6), 'GIF89a', 'GIF magic ' + file);
  return b.length;
}
function zipMagic(file) {
  const b = fs.readFileSync(file);
  assert.equal(b[0], 0x50, 'ZIP magic ' + file);
  assert.equal(b[1], 0x4b, 'ZIP magic ' + file);
  return b;
}
function jsonFile(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

(async () => {
  const PLUGIN = path.join(__dirname, '..', '..', 'blender-forge');
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8'));
  const meta = JSON.parse(fs.readFileSync(path.join(PLUGIN, 'plugin.json'), 'utf8'));

  // ---- 1 metadata: current release (v7 tool surface)
  assert(manifest.version >= '7.0.0');
  assert.equal(manifest.tool_count, 98);
  assert.equal(manifest.mcp_tools.length, 98);
  assert.equal(meta.version, manifest.version);
  assert.equal(meta.toolCount, 8);
  const toolNames = manifest.mcp_tools.map((t) => t.name);
  assert.equal(new Set(toolNames).size, 98);
  for (const name of ['blender_rig', 'blender_materialscan', 'blender_director', 'blender_gameexport',
    'blender_photogram', 'blender_printpro', 'blender_destroy', 'blender_sequencer',
    'blender_addon', 'blender_retopo', 'blender_anime', 'blender_bridge', 'blender_toon',
    'blender_library', 'blender_scatter']) {
    assert(toolNames.includes(name), 'manifest tool ' + name);
  }
  const skillsDir = path.join(PLUGIN, 'skills');
  const skills = fs.readdirSync(skillsDir).filter((f) => f.endsWith('.md'));
  assert.equal(skills.length, 48, '48 skills: ' + skills.join(', '));
  for (const f of ['anime-scenes.md', 'anime-rain.md', 'blender-v6-studio.md', 'blender-v7-studio.md']) {
    assert(skills.includes(f), 'skill ' + f);
  }
  const frontmatter = (file) => {
    const text = fs.readFileSync(file, 'utf8');
    const m = text.match(/^---\n([\s\S]*?)\n---\n/);
    assert(m, 'frontmatter ' + file);
    const fields = {};
    for (const line of m[1].split('\n')) {
      const at = line.indexOf(':');
      if (at > 0) fields[line.slice(0, at)] = line.slice(at + 1).trim();
    }
    assert(fields.name, 'frontmatter name ' + file);
    assert(fields.description, 'frontmatter description ' + file);
    return fields;
  };
  const anime = frontmatter(path.join(skillsDir, 'anime-scenes.md'));
  assert.equal(anime.name, 'anime-scenes');
  for (const f of ['blender-core.md', 'blender-animation.md', 'blender-workflow-recipes.md']) {
    assert(skills.includes(f), 'upstream skill ' + f);
    assert.equal(frontmatter(path.join(skillsDir, f)).name, f.slice(0, -3), 'upstream frontmatter ' + f);
  }
  assert(fs.existsSync(path.join(skillsDir, 'blender-core', 'scripts', 'run_in_blender.py')), 'upstream detail files');
  const animeDir = path.join(skillsDir, 'anime-scenes');
  for (const sub of ['anime-trees', 'anime-grass', 'anime-bushes', 'anime-clouds', 'anime-poles']) {
    const fm = frontmatter(path.join(animeDir, sub, 'SKILL.md'));
    assert.equal(fm.name, sub);
    assert(fm.description.length > 40, 'description ' + sub);
  }
  for (const rel of ['README.md', 'LICENSE', 'engine/Root.example.tsx', 'engine/anime/WindScene.tsx',
    'engine/anime/tree/paintTree2.ts', 'engine/anime/hillside/paintHillside.ts',
    'engine/anime/forest/paintForest.ts']) {
    assert(fs.statSync(path.join(animeDir, rel)).isFile(), 'anime file ' + rel);
  }
  console.log('OK metadata -> v6.0.0 suite, 98 tools, 48 skills, anime engine bundled');

  // ---- 2 build a base model
  const base = await forge.runTool('blender_model', {
    prompt: 'a low-poly human', kind: 'human', format: 'glb', out_dir: '~/base', export_downloads: false
  }, io);
  assert(base.success);
  assert(base.model.triangles > 0);
  glbMagic(base.files.glb);
  const photoPath = resolve('~/photo.png');
  if (base.files.render_png) fs.copyFileSync(resolve(base.files.render_png), photoPath);
  else fs.writeFileSync(photoPath, forge.rEncodePNG(8, 8, new Uint8Array(256).fill(180)));
  pngMagic(photoPath);
  console.log('OK base ->', base.model.triangles, 'tris');

  // ---- 3 auto-rig + skeletal animation
  const rig = await forge.runTool('blender_rig', {
    model_path: base.files.scene_json, out_dir: '~/rig', format: 'glb', export_downloads: false
  }, io);
  assert(rig.success);
  assert.equal(rig.rig.type, 'humanoid');
  assert(rig.rig.bones >= 15, 'bones');
  assert.equal(rig.rig.clips.length, 5);
  assert.deepEqual(rig.rig.clips.map((c) => c.clip), ['idle', 'walk', 'run', 'wave', 'jump']);
  const rigJson = jsonFile(rig.files.rig_json);
  assert.equal(rigJson.format, 'blender-forge-rig');
  assert.equal(rigJson.bones.length, rig.rig.bones);
  assert(rigJson.clips.every((c) => c.keys.length === c.frames * rigJson.bones.length));
  assert(rigJson.weights.groups.length === base.model.materials);
  const riggedGlb = glbMagic(rig.files.rigged_glb);
  assert(riggedGlb.includes(Buffer.from('JOINTS_0')));
  assert(riggedGlb.includes(Buffer.from('WEIGHTS_0')));
  assert(riggedGlb.includes(Buffer.from('BF_Walk')));
  const rigGltf = glbJson(rig.files.rigged_glb);
  assert(rigGltf.skins && rigGltf.skins.length === 1, 'one skin');
  assert(rigGltf.animations && rigGltf.animations.length === 5, 'five animations');
  assert(fs.readFileSync(rig.files.rig_python, 'utf8').includes('import_scene.gltf'));
  console.log('OK rig ->', rig.rig.bones, 'bones,', rig.rig.clips.length, 'clips, skinned GLB');

  // ---- 4 material scanner
  const mat = await forge.runTool('blender_materialscan', {
    file_path: photoPath, out_dir: '~/mat', tile_size: 256, export_downloads: false
  }, io);
  assert(mat.success);
  assert.equal(mat.material.tile_size, 256);
  for (const key of ['albedo_png', 'normal_png', 'roughness_png', 'ao_png', 'height_png', 'orm_png']) {
    pngMagic(mat.files[key]);
  }
  const matJson = jsonFile(mat.files.material_json);
  assert.equal(Object.keys(matJson.maps).length, 6);
  assert(matJson.analysis.seam_score >= 0 && matJson.analysis.seam_score <= 1);
  assert(matJson.analysis.dominant_colors.length >= 1 && matJson.analysis.dominant_colors.length <= 5);
  const preview = glbJson(mat.files.preview_glb);
  assert(preview.images && preview.images.length === 3, 'three embedded maps');
  assert(fs.readFileSync(mat.files.swatch_html, 'utf8').includes('data:image/png;base64'));
  const jpgPath = resolve('~/photo.jpg');
  fs.writeFileSync(jpgPath, Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]));
  let jpgError = null;
  try {
    await forge.runTool('blender_materialscan', {
      file_path: jpgPath, out_dir: '~/mat-jpg', export_downloads: false
    }, io);
  } catch (err) { jpgError = err; }
  assert(jpgError && /PNG/i.test(jpgError.message), 'materialscan rejects JPG with a PNG error');
  console.log('OK materialscan -> 6 maps, seam', matJson.analysis.seam_score, 'JPG rejected');

  // ---- 5 Scene Director 2.0
  const director = await forge.runTool('blender_director', {
    prompt: 'cozy living room with sofa, table, lamp and plant',
    out_dir: '~/director', format: 'glb', export_downloads: false
  }, io);
  assert(director.success);
  assert(director.director.items.length >= 4, 'director items');
  assert.equal(director.director.room.enabled, true);
  assert(director.director.room.width_m >= 4);
  const directorJson = jsonFile(director.files.director_json);
  assert.equal(directorJson.items.length, director.director.items.length);
  assert.equal(directorJson.lighting.length, 3);
  assert.equal(directorJson.cameras.length, 3);
  assert(Object.keys(directorJson.assets).length >= 4);
  for (const asset of Object.values(directorJson.assets)) glbMagic(asset);
  pngMagic(director.files.layout_png);
  assert(fs.readFileSync(director.files.director_python, 'utf8').includes('bpy.data.lights.new'));
  console.log('OK director ->', director.director.items.length, 'items, room',
    director.director.room.width_m + 'x' + director.director.room.depth_m, 'm');

  // ---- 6 Game Export 2.0
  const game = await forge.runTool('blender_gameexport', {
    model_path: base.files.scene_json, engine: 'all', pivot: 'feet', lods: 3,
    out_dir: '~/game', format: 'glb', export_downloads: false
  }, io);
  assert(game.success);
  assert.deepEqual(game.gameexport.engines, ['unity', 'godot', 'unreal']);
  assert.equal(game.gameexport.lods.length, 3);
  for (let i = 0; i < 3; i++) glbMagic(game.gameexport.lods[i].file);
  const gameJson = jsonFile(game.files.game_manifest);
  assert.equal(gameJson.pivot, 'feet');
  assert(gameJson.sockets.length >= 4);
  assert(gameJson.collision && gameJson.collision.triangles > 0);
  const unity = game.gameexport.folders.unity;
  assert(fs.existsSync(path.join(unity, 'model.glb')));
  assert(fs.existsSync(path.join(unity, 'model.glb.meta')));
  assert(fs.readFileSync(path.join(unity, 'Editor/BlenderForgeSetup.cs'), 'utf8').includes('PrefabUtility'));
  const godot = game.gameexport.folders.godot;
  assert(fs.readFileSync(path.join(godot, 'model.tscn'), 'utf8').includes('[gd_scene'));
  const unreal = game.gameexport.folders.unreal;
  assert(fs.readFileSync(path.join(unreal, 'unreal_import.py'), 'utf8').includes('AssetImportTask'));
  console.log('OK gameexport ->', game.gameexport.lods.length, 'LODs, 3 engines, collision',
    gameJson.collision.triangles, 'tris');

  // ---- 7 Photo to 3D
  const photo = await forge.runTool('blender_photogram', {
    file_path: photoPath, out_dir: '~/photo3d', resolution: 40, width_m: 1,
    format: 'glb', export_downloads: false
  }, io);
  assert(photo.success);
  assert.equal(photo.photo3d.grid, 40);
  assert(photo.photo3d.triangles > 0);
  assert(photo.photo3d.coverage > 0.02);
  pngMagic(photo.files.texture_png);
  const photoGlb = glbJson(photo.files.model_textured_glb);
  assert(photoGlb.images && photoGlb.images.length === 1);
  assert(photoGlb.materials && photoGlb.materials.length >= 1);
  const photoJson = jsonFile(photo.files.photo3d_json);
  assert(photoJson.depth.max_m >= photoJson.depth.min_m);
  let photoJpgError = null;
  try {
    await forge.runTool('blender_photogram', {
      file_path: jpgPath, out_dir: '~/photo3d-jpg', export_downloads: false
    }, io);
  } catch (err) { photoJpgError = err; }
  assert(photoJpgError && /PNG/i.test(photoJpgError.message), 'photogram rejects JPG with a PNG error');
  console.log('OK photogram ->', photo.photo3d.triangles, 'tris, coverage', photo.photo3d.coverage,
    'JPG rejected');

  // ---- 8 3D Print Pro
  const print = await forge.runTool('blender_printpro', {
    model_path: base.files.scene_json, out_dir: '~/print', format: 'glb',
    wall_mm: 1.4, clearance_mm: 0.25, test_coupon: true, export_downloads: false
  }, io);
  assert(print.success);
  assert(fs.statSync(resolve(print.files.hollow_stl)).size > 1000);
  assert(fs.statSync(resolve(print.files.supports_stl)).size > 100);
  assert(fs.statSync(resolve(print.files.tolerance_stl)).size > 1000);
  assert(fs.statSync(resolve(print.files.hinge_stl)).size > 1000);
  assert(fs.statSync(resolve(print.files.bed_3mf)).size > 1000);
  const printJson = jsonFile(print.files.printpro_json);
  assert.equal(printJson.wall_mm, 1.4);
  assert.equal(printJson.clearance_mm, 0.25);
  assert(printJson.hollow && printJson.hollow.shells === 2);
  assert(printJson.tolerance && printJson.tolerance.clearance_mm === 0.25);
  assert(printJson.bed && printJson.bed.bed);
  console.log('OK printpro -> hollow', printJson.hollow.wall_mm, 'mm, supports',
    printJson.supports ? printJson.supports.count : 0, ', bed parts', printJson.bed.parts.length);

  // ---- 9 destruction and physics bake
  const destroy = await forge.runTool('blender_destroy', {
    model_path: base.files.scene_json, mode: 'shatter', fragments: 8, duration: 0.8,
    fps: 6, out_dir: '~/destroy', format: 'glb', export_downloads: false
  }, io);
  assert(destroy.success);
  assert(destroy.destroy.fragments >= 2);
  const shardFiles = Object.values(destroy.destroy.fragment_files);
  assert.equal(shardFiles.length, destroy.destroy.fragments);
  for (const f of shardFiles) glbMagic(f);
  const physics = jsonFile(destroy.files.physics_json);
  assert.equal(physics.format, 'blender-forge-physics');
  assert(physics.frames.length >= 4);
  assert(physics.frames[0].bodies.length === destroy.destroy.fragments);
  assert(gifMagic(destroy.files.bake_gif) > 100);
  assert(fs.readFileSync(destroy.files.bake_python, 'utf8').includes('rigidbody.object_add'));
  const bullet = await forge.runTool('blender_destroy', {
    model_path: base.files.scene_json, mode: 'bullet', holes: 3, physics: false,
    out_dir: '~/bullet', format: 'glb', export_downloads: false
  }, io);
  assert(bullet.success);
  assert.equal(bullet.destroy.bullet_holes.length, 3);
  assert(bullet.model.triangles > 0);
  console.log('OK destroy ->', destroy.destroy.fragments, 'shards,', physics.frames.length,
    'bake frames, bullet holes', bullet.destroy.bullet_holes.length);

  // ---- 10 shot sequencer
  const seq = await forge.runTool('blender_sequencer', {
    model_path: base.files.scene_json, width: 320, height: 240, fps: 8, frames_per_shot: 4,
    shots: [{ view: 'hero', title: 'INTRO' }, { view: 'front', title: 'FRONT' }, { view: 'top', title: 'TOP' }],
    transition: 'fade', out_dir: '~/seq', format: 'glb', export_downloads: false
  }, io);
  assert(seq.success);
  assert.equal(seq.sequencer.shots, 3);
  assert.equal(seq.sequencer.frames, 12);
  const frameFiles = fs.readdirSync(path.join(resolve('~/seq'), 'frames')).filter((f) => f.endsWith('.png'));
  assert.equal(frameFiles.length, 12);
  assert(gifMagic(seq.files.sequence_gif) > 100);
  assert(fs.statSync(resolve(seq.files.sequence_avi)).size > 1000);
  pngMagic(seq.files.storyboard_png);
  const shotlist = jsonFile(seq.files.shotlist_json);
  assert.equal(shotlist.shots.length, 3);
  assert.equal(shotlist.total_frames, 12);
  assert(shotlist.transition === 'fade');
  console.log('OK sequencer ->', seq.sequencer.frames, 'frames,', seq.sequencer.duration_s, 's, GIF+AVI+storyboard');

  // ---- 11 Blender bridge add-on
  const addon = await forge.runTool('blender_addon', {
    model_path: base.files.scene_json, out_dir: '~/addon', format: 'glb', export_downloads: false
  }, io);
  assert(addon.success);
  const zip = zipMagic(addon.files.addon_zip);
  assert(zip.includes(Buffer.from('__init__.py')));
  assert(zip.includes(Buffer.from('blender_manifest.toml')));
  assert(zip.includes(Buffer.from('assets/model.glb')));
  const bridge = jsonFile(addon.files.addon_manifest);
  assert.equal(bridge.addon_name, 'blender_forge_bridge');
  assert(bridge.entries.includes('blender_forge_bridge/__init__.py'));
  const initPy = zip.toString('utf8');
  assert(initPy.includes('bf.import_latest'));
  assert(initPy.includes('BF_PT_Panel'));
  console.log('OK addon ->', addon.addon.entries.length, 'entries, ZIP', zip.length, 'bytes');

  // ---- 12 Model Doctor 2.0
  const retopo = await forge.runTool('blender_retopo', {
    model_path: base.files.scene_json, target_tris: 400, texture_size: 256,
    out_dir: '~/retopo', format: 'glb', export_downloads: false
  }, io);
  assert(retopo.success);
  assert(retopo.retopo.after.triangles <= retopo.retopo.before.triangles);
  assert(retopo.retopo.after.triangles <= 400);
  assert(retopo.retopo.steps.some((s) => s.step === 'uv-unwrap'));
  assert(retopo.retopo.steps.some((s) => s.step === 'texture-bake'));
  pngMagic(retopo.files.basecolor_png);
  pngMagic(retopo.files.normal_png);
  pngMagic(retopo.files.orm_png);
  const textured = glbJson(retopo.files.textured_glb);
  assert(textured.images && textured.images.length === 3);
  const report = fs.readFileSync(retopo.files.retopo_report, 'utf8');
  assert(report.includes('Model Doctor 2.0') && report.includes('Before') && report.includes('After'));
  const retopoJson = jsonFile(retopo.files.retopo_json);
  assert(retopoJson.after.print && typeof retopoJson.after.print.watertight === 'boolean');
  console.log('OK retopo ->', retopo.retopo.before.triangles, '->', retopo.retopo.after.triangles,
    'tris, baked atlas');

  // ---- 13 selftest stays green
  const self = await forge.runTool('blender_selftest', {}, io);
  assert(self.success && self.checks.all_ok, JSON.stringify(self.checks));
  console.log('OK selftest ->', Object.keys(self.checks).length, 'checks');

  console.log('ALL v6.0.0 TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
