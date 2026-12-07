'use strict';
/* v3.0.0 tests: the 50-feature pack (24 model kinds, post FX, exporters, 10 new tools). */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v27');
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
  return b;
}
function gifMagic(file) {
  const b = fs.readFileSync(file);
  const sig = b.toString('ascii', 0, 6);
  assert(sig === 'GIF87a' || sig === 'GIF89a', 'GIF magic ' + file + ' got ' + sig);
  return b;
}
function zipEntries(buf) {
  const out = [];
  let off = 0;
  while (off + 30 <= buf.length && buf.readUInt32LE(off) === 0x04034b50) {
    const nameLen = buf.readUInt16LE(off + 26);
    const extraLen = buf.readUInt16LE(off + 28);
    const csize = buf.readUInt32LE(off + 18);
    const dataOff = off + 30 + nameLen + extraLen;
    const name = buf.toString('utf8', off + 30, off + 30 + nameLen);
    out.push({ name, dataOff, size: csize });
    off = dataOff + csize;
  }
  return out;
}

(async () => {
  const PLUGIN = path.join(__dirname, '..', '..', 'blender-forge');
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN, 'manifest.json'), 'utf8'));

  // ---- 1 metadata: v4.0.0, 68 tools, new kinds/formats
  assert.equal(manifest.version, '5.0.0-beta');
  assert.equal(manifest.tool_count, 75);
  assert.equal(manifest.mcp_tools.length, 75);
  const toolNames = manifest.mcp_tools.map((t) => t.name);
  assert.equal(new Set(toolNames).size, 75);
  for (const name of ['blender_world', 'blender_papercraft', 'blender_printcheck', 'blender_meshdoctor',
    'blender_passport', 'blender_prompts', 'blender_history', 'blender_accessibility', 'blender_text3d', 'blender_queue']) {
    assert(toolNames.includes(name), 'manifest tool ' + name);
  }
  const modelSchema = manifest.mcp_tools.find((t) => t.name === 'blender_model').inputSchema.properties;
  for (const kind of ['dog', 'cat', 'horse', 'bird', 'palm', 'cactus', 'rock', 'bush', 'flower',
    'burger', 'pizza', 'cake', 'cupcake', 'sofa', 'bed', 'bookshelf', 'tvstand',
    'axe', 'bow', 'hammer', 'mace', 'city', 'loft', 'text3d']) {
    assert(modelSchema.kind.enum.includes(kind), 'manifest kind ' + kind);
  }
  for (const fmt of ['usd', 'usdz', 'minecraft', '3mf']) assert(modelSchema.format.enum.includes(fmt), 'format ' + fmt);
  for (const opt of ['detail', 'bevel', 'proportions', 'character', 'vehicle_options', 'detail_pass', 'outline',
    'voxel', 'clean_topology', 'shade_bands', 'fake_ao', 'mood', 'loft_sections', 'camera_waypoints',
    'sub_animations', 'spin_page', 'ar_page', 'video']) {
    assert(modelSchema[opt], 'manifest option ' + opt);
  }
  const renderSchema = manifest.mcp_tools.find((t) => t.name === 'blender_render').inputSchema.properties;
  assert(renderSchema.format.enum.includes('avi'));
  assert(renderSchema.motion.enum.includes('storyboard'));
  assert(renderSchema.camera_waypoints && renderSchema.sub_animations);
  const animSchema = manifest.mcp_tools.find((t) => t.name === 'blender_animation').inputSchema.properties.animation;
  for (const clip of ['idle', 'run', 'wave', 'jump', 'drop']) assert(animSchema.enum.includes(clip), 'animation clip ' + clip);
  const plugin = JSON.parse(fs.readFileSync(path.join(PLUGIN, 'plugin.json'), 'utf8'));
  assert.equal(plugin.version, '5.0.0-beta');
  assert.equal(plugin.toolCount, 75);
  console.log('OK metadata -> v4.0.0, 68 tools, 24 new kinds, 4 new formats');

  // ---- 2 catalog advertises the v3 surface
  const catalog = await forge.runTool('blender_catalog', {}, io);
  assert(catalog.models.some((m) => m.id === 'dog'));
  assert(catalog.models.some((m) => m.id === 'text3d'));
  assert(catalog.formats.includes('usdz') && catalog.formats.includes('3mf') && catalog.formats.includes('avi'));
  assert(catalog.render.formats.includes('avi'));
  assert(catalog.world && catalog.papercraft && catalog.printcheck && catalog.meshdoctor && catalog.passport);
  assert(catalog.options.mood.includes('scary'));
  assert(catalog.camera_waypoints && catalog.animations_v3.clips.includes('jump'));
  console.log('OK catalog ->', catalog.models.length, 'models,', catalog.workflows.length, 'workflows');

  // ---- 3 all 24 new model families
  const NEW_KINDS = ['dog', 'cat', 'horse', 'bird', 'palm', 'cactus', 'rock', 'bush', 'flower',
    'burger', 'pizza', 'cake', 'cupcake', 'sofa', 'bed', 'bookshelf', 'tvstand',
    'axe', 'bow', 'hammer', 'mace', 'city', 'loft'];
  for (const kind of NEW_KINDS) {
    const m = forge.buildModel({ prompt: 'a ' + kind, kind });
    assert(m.triangles > 0, kind + ' triangles');
    assert(m.groups.length > 0, kind + ' groups');
    assert(m.bounds.size.every((v) => Number.isFinite(v) && v > 0), kind + ' bounds');
  }
  const textModel = forge.buildModel({ prompt: '3D text FORGE', kind: 'text3d', text: 'FORGE' });
  assert.equal(textModel.text.value, 'FORGE');
  assert(textModel.triangles > 0);
  assert.equal(forge.normalizeSpec({ prompt: 'ek laal kutta' }).kind, 'dog');
  assert.equal(forge.normalizeSpec({ prompt: 'ek neeli billi' }).kind, 'cat');
  console.log('OK kinds -> 24 new families + text3d + Hinglish detection');

  // ---- 4 geometry options
  const cube = forge.buildModel({ prompt: 'a red cube', kind: 'cube' });
  const bev = forge.buildModel({ prompt: 'a red cube', kind: 'cube', bevel: true });
  assert(bev.triangles > cube.triangles, 'bevel adds chamfers');
  assert(Math.abs(bev.bounds.size[0] - cube.bounds.size[0]) < 1e-6, 'bevel keeps size');
  const vox = forge.buildModel({ prompt: 'a red cube', kind: 'cube', voxel: 8 });
  assert(vox.voxel && vox.voxel.cubes > 0, 'voxel cubes');
  assert(vox.triangles > cube.triangles, 'voxel triangles');
  const outline = forge.buildModel({ prompt: 'a red cube', kind: 'cube', outline: true });
  assert(outline.outline && outline.outline.triangles > 0, 'outline shell');
  assert(outline.triangles > cube.triangles, 'outline adds geometry');
  const high = forge.buildModel({ prompt: 'a red cube', kind: 'cube', detail: 'high' });
  const low = forge.buildModel({ prompt: 'a red cube', kind: 'cube', detail: 'low' });
  assert(high.triangles > cube.triangles, 'detail high subdivides');
  assert(low.triangles <= cube.triangles, 'detail low decimates');
  const cleaned = forge.buildModel({ prompt: 'a red cube', kind: 'cube', clean_topology: true });
  assert(cleaned.clean && typeof cleaned.clean.welded === 'number' && typeof cleaned.clean.degenerate === 'number');
  console.log('OK geometry -> bevel', bev.triangles, 'voxel', vox.triangles, 'outline', outline.triangles,
    'high', high.triangles, 'low', low.triangles);

  // ---- 5 character / vehicle / detail pass
  const plainHero = forge.buildModel({ prompt: 'a hero', kind: 'human' });
  const dressed = forge.buildModel({ prompt: 'a hero', kind: 'human', character: { hat: true, hair: true, cape: true, glasses: true, backpack: true, beard: true } });
  assert(dressed.triangles > plainHero.triangles, 'character extras');
  const realistic = forge.buildModel({ prompt: 'a hero', kind: 'human', proportions: 'realistic' });
  const chibi = forge.buildModel({ prompt: 'a hero', kind: 'human', proportions: 'chibi' });
  assert(chibi.bounds.size[1] < realistic.bounds.size[1], 'chibi is shorter');
  const sports = forge.buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports' });
  const kitted = forge.buildModel({
    prompt: 'a red sports car', kind: 'car', style: 'sports',
    vehicle_options: { spoiler: true, roof_rack: true, bullbar: true, underglow: true, wheel_style: 'offroad' }
  });
  assert(kitted.triangles > sports.triangles, 'vehicle kit');
  const detailed = forge.buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports', detail_pass: true });
  assert(detailed.triangles > sports.triangles, 'detail pass');
  console.log('OK character/vehicle -> chibi', chibi.bounds.size[1].toFixed(2), 'm; kit', kitted.triangles, 'tris');

  // ---- 6 mood / palette / loft
  const mood = forge.buildModel({ prompt: 'a scary haunted cottage', kind: 'house' });
  assert.equal(mood.spec.mood, 'scary');
  assert(mood.spec.autoGrade, 'auto grade from mood');
  assert.equal(forge.p50DetectMood('a happy birthday cake'), 'happy');
  assert.equal(forge.p50DetectMood('an epic dragon battle'), 'epic');
  assert.equal(forge.p50DetectMood('a plain wooden chair'), null);
  const loft = forge.buildModel({
    prompt: 'a custom vase', kind: 'loft',
    loft_sections: [{ y: 0, w: 0.3, d: 0.3 }, { y: 0.5, w: 0.5, d: 0.5 }, { y: 1, w: 0.2, d: 0.2 }]
  });
  assert(loft.triangles > 0 && loft.bounds.size[1] > 0.9, 'loft sections');
  console.log('OK mood -> scary palette, grade', mood.spec.autoGrade, '; loft', loft.triangles, 'tris');

  // ---- 7 animation clips + sub animations
  const hero = forge.buildModel({ prompt: 'a friendly robot', kind: 'robot' });
  for (const clip of ['idle', 'run', 'wave', 'jump', 'drop']) {
    const a = forge.buildAnimation(hero, { animation: clip, duration: 2, fps: 12 });
    assert(a && a.name === clip, clip + ' name');
    assert(a.keys.length > 0 && a.tracks.length > 0, clip + ' keys/tracks');
  }
  const subs = forge.p50BuildSubAnimations({ fan: 'spin', flag: 'wave', button: 'pulse', head: 'bob' });
  assert.equal(subs.length, 4);
  const subsArray = forge.p50BuildSubAnimations([{ target: 'fan', motion: 'spin' }]);
  assert.equal(subsArray.length, 1);
  const subAnim = forge.buildAnimation(hero, { animation: 'spin', duration: 2, fps: 12, sub_animations: { head: 'bob' } });
  assert.equal(subAnim.subAnimations.length, 1);
  assert.equal(subAnim.subAnimations[0].target, 'head');
  console.log('OK animation -> 5 new clips + sub animations');

  // ---- 8 render FX (toon bands, fake AO, motion GIFs)
  const plainStill = forge.rRenderStills(cube, { width: 160, height: 120, views: ['hero'], ss: 1, shadow: true });
  const fxStill = forge.rRenderStills(cube, { width: 160, height: 120, views: ['hero'], ss: 1, shadow: true, shadeBands: 4, fakeAo: true });
  assert.equal(fxStill.views[0].pixels.length, plainStill.views[0].pixels.length);
  assert(!Buffer.from(plainStill.views[0].pixels).equals(Buffer.from(fxStill.views[0].pixels)), 'FX change pixels');
  console.log('OK render FX -> shade bands + fake AO change output');

  // ---- 9 exporters: USD / USDZ / Minecraft / 3MF / AVI
  const usda = forge.exportUSDA(sports);
  assert(usda.startsWith('#usda 1.0'));
  assert(usda.includes('def Mesh'));
  const usdz = forge.exportUSDZ(sports);
  assert(usdz[0] === 0x50 && usdz[1] === 0x4B, 'USDZ is a ZIP');
  const usdzEntries = zipEntries(Buffer.from(usdz));
  const usdaEntry = usdzEntries.find((e) => e.name === 'model.usda');
  assert(usdaEntry, 'USDZ contains model.usda');
  assert.equal(usdaEntry.dataOff % 64, 0, 'USDZ 64-byte alignment');
  const mc = forge.exportMinecraftModel(sports);
  assert(mc.elements.length > 0);
  assert.equal(mc.format_version, '1.12.0');
  const threeMf = forge.export3MF(sports);
  assert(threeMf[0] === 0x50 && threeMf[1] === 0x4B, '3MF is a ZIP');
  assert(zipEntries(Buffer.from(threeMf)).some((e) => e.name.includes('3dmodel.model')), '3MF model part');
  const avi = forge.encodeAVI([new Uint8Array(16 * 12 * 4).fill(200), new Uint8Array(16 * 12 * 4).fill(100)], 16, 12, 8);
  const aviBuf = Buffer.from(avi);
  assert.equal(aviBuf.toString('ascii', 0, 4), 'RIFF');
  assert.equal(aviBuf.toString('ascii', 8, 12), 'AVI ');
  assert(aviBuf.includes(Buffer.from('movi')) && aviBuf.includes(Buffer.from('idx1')));
  console.log('OK exporters -> USDA/USDZ (64-byte), Minecraft, 3MF, AVI');

  // ---- 10 blender_model: formats, scene persistence, spin/AR pages
  const simple = await forge.runTool('blender_model', {
    prompt: 'a red cube', kind: 'cube', out_dir: '~/simple', format: 'all', export_downloads: false
  }, io);
  assert(simple.success);
  for (const key of ['glb', 'obj', 'mtl', 'stl', 'usda', 'usdz', 'blender_python', 'preview_html', 'scene_json']) {
    assert(simple.files[key], 'model file ' + key);
    assert(fs.existsSync(simple.files[key]), 'exists ' + key);
  }
  assert(zipEntries(fs.readFileSync(simple.files.usdz)).some((e) => e.name === 'model.usda'));

  const mcModel = await forge.runTool('blender_model', {
    prompt: 'a red cube', kind: 'cube', out_dir: '~/minecraft', format: 'minecraft', export_downloads: false
  }, io);
  assert(mcModel.files.minecraft && mcModel.files.minecraft_readme);
  const tmfModel = await forge.runTool('blender_model', {
    prompt: 'a red cube', kind: 'cube', out_dir: '~/threemf', format: '3mf', export_downloads: false
  }, io);
  assert(tmfModel.files.three_mf && fs.readFileSync(tmfModel.files.three_mf).slice(0, 2).toString('ascii') === 'PK');

  const rich = await forge.runTool('blender_model', {
    prompt: 'a scary red sports car', kind: 'car', style: 'sports',
    out_dir: '~/rich', format: 'glb', bevel: true, voxel: 10, outline: true,
    detail_pass: true, mood: 'scary', shade_bands: 4, fake_ao: true,
    camera_waypoints: [{ t: 0, pos: [4, 2, 4], target: [0, 0, 0] }, { t: 1, pos: [-3, 3, 2], target: [0, 0.4, 0] }],
    sub_animations: { wheel: 'spin', flag: 'wave' },
    spin_page: true, ar_page: true, video: true,
    video_width: 160, video_height: 120, video_frames: 4, video_fps: 8,
    export_downloads: false
  }, io);
  assert(rich.success);
  assert(rich.files.spin_html && rich.files.ar_html);
  assert(rich.files.avi && fs.readFileSync(rich.files.avi).toString('ascii', 0, 4) === 'RIFF');
  assert(fs.readFileSync(rich.files.spin_html, 'utf8').includes('webgl'));
  assert(fs.readFileSync(rich.files.ar_html, 'utf8').includes('model-viewer'));
  const richScene = JSON.parse(fs.readFileSync(rich.files.scene_json, 'utf8'));
  assert(richScene.bevel > 0 && richScene.voxel === 10 && richScene.outline === true);
  assert(richScene.detail_pass === true && richScene.mood === 'scary');
  assert(richScene.shade_bands === 4 && richScene.fake_ao === true);
  assert.equal(richScene.camera_waypoints.length, 2);
  assert(Array.isArray(richScene.sub_animations) && richScene.sub_animations.some((s) => s.target === 'wheel' && s.motion === 'spin'));
  const richPy = fs.readFileSync(rich.files.blender_python, 'utf8');
  assert(richPy.includes('BF_CameraWaypoints'));
  assert(richPy.includes('sub_animations'));
  console.log('OK blender_model -> all formats, scene persistence, spin/AR pages');

  // ---- 11 blender_world
  const world = await forge.runTool('blender_world', {
    theme: 'fantasy', size: 12, buildings: 2, trees: 4, rocks: 2,
    out_dir: '~/world', format: 'glb', export_downloads: false
  }, io);
  assert(world.success);
  assert.equal(world.world.theme, 'fantasy');
  assert.equal(world.world.buildings, 2);
  assert.equal(world.world.trees, 4);
  assert.equal(world.world.rocks, 2);
  assert(world.model.triangles > 0);
  for (const key of ['glb', 'collision_stl', 'preview_html', 'scene_json', 'world_json']) {
    assert(world.files[key] && fs.existsSync(world.files[key]), 'world file ' + key);
  }
  const worldJson = JSON.parse(fs.readFileSync(world.files.world_json, 'utf8'));
  assert.equal(worldJson.world.theme, 'fantasy');
  assert(worldJson.collision_triangles > 0);
  const worldScene = JSON.parse(fs.readFileSync(world.files.scene_json, 'utf8'));
  assert(worldScene.world && worldScene.world.buildings === 2);
  const worldHtml = fs.readFileSync(world.files.preview_html, 'utf8');
  assert(worldHtml.includes('Walk (WASD)'), 'world preview has walk mode');
  assert(worldHtml.includes('walkMode'), 'world preview implements walk mode');
  console.log('OK world -> theme fantasy,', world.model.triangles, 'tris, collision',
    worldJson.collision_triangles, 'tris, walkable preview');

  // ---- 12 papercraft
  const paper = await forge.runTool('blender_papercraft', {
    model_path: world.files.scene_json, parts: 3, out_dir: '~/paper', export_downloads: false
  }, io);
  assert(paper.success);
  assert.equal(paper.papercraft.parts, 3);
  const netSvg = fs.readFileSync(paper.files.net_svg, 'utf8');
  assert(netSvg.includes('<svg') && netSvg.includes('210mm') && netSvg.includes('297mm'));
  assert(paper.papercraft.cuts > 0 && paper.papercraft.folds > 0);
  assert(fs.existsSync(paper.files.net_json));
  console.log('OK papercraft -> 3 parts,', paper.papercraft.cuts, 'cuts,', paper.papercraft.folds, 'folds');

  // ---- 13 print check + 3MF + split parts + bed layout + size pack
  const print = await forge.runTool('blender_printcheck', {
    model_path: simple.files.scene_json, target_height_mm: 100, three_mf: true,
    split_parts: true, bed_layout: true, multi_size: true,
    out_dir: '~/print', export_downloads: false
  }, io);
  assert(print.success);
  assert.equal(typeof print.print.manifold, 'boolean');
  assert(print.print.hints.length > 0);
  assert.equal(print.print.triangles, simple.model.triangles);
  assert(Math.abs(print.model.size_mm[1] - 100) < 0.5, 'target height 100mm');
  assert(fs.existsSync(print.files.report_json));
  assert(fs.existsSync(print.files.model_3mf));
  assert(print.files.parts && Object.keys(print.files.parts).length > 0);
  assert(fs.existsSync(print.files.bed_stl) && fs.existsSync(print.files.bed_json));
  assert.equal(fs.readFileSync(print.files.sizes_zip).slice(0, 2).toString('ascii'), 'PK');
  console.log('OK printcheck -> manifold', print.print.manifold, ', parts',
    Object.keys(print.files.parts).length, ', 3MF + bed + size ZIP');

  // ---- 14 mesh doctor
  const doctor = await forge.runTool('blender_meshdoctor', {
    model_path: simple.files.scene_json, out_dir: '~/doctor', export_downloads: false
  }, io);
  assert(doctor.success);
  assert(doctor.repair && typeof doctor.repair.welded === 'number' && doctor.repair.parts > 0);
  assert(doctor.print && typeof doctor.print.manifold === 'boolean');
  assert(fs.existsSync(doctor.files.repaired_glb) && fs.existsSync(doctor.files.repaired_stl));
  assert(fs.existsSync(doctor.files.report_json));
  console.log('OK meshdoctor -> welded', doctor.repair.welded, ', holes', doctor.repair.holes_filled,
    ', duplicates', doctor.repair.duplicates_removed);

  // ---- 15 passport
  const passport = await forge.runTool('blender_passport', {
    model_path: rich.files.scene_json, width: 900, out_dir: '~/passport', export_downloads: false
  }, io);
  assert(passport.success);
  assert.equal(passport.passport.width, 900);
  assert(passport.passport.height > 900);
  assert(passport.passport.qr.size > 0);
  pngMagic(passport.files.passport_png);
  const passportJson = JSON.parse(fs.readFileSync(passport.files.passport_json, 'utf8'));
  assert(passportJson.palette.length > 0 && passportJson.qr.text.length > 0);
  console.log('OK passport ->', passport.passport.width + 'x' + passport.passport.height, ', QR', passport.passport.qr.size);

  // ---- 16 accessibility
  const access = await forge.runTool('blender_accessibility', {
    model_path: rich.files.scene_json, out_dir: '~/access', export_downloads: false
  }, io);
  assert(access.success);
  assert(access.accessibility.score >= 0 && access.accessibility.score <= 100);
  assert(access.accessibility.contrast.length > 0);
  assert(access.accessibility.simulations && access.accessibility.recommendations.length > 0);
  assert(fs.existsSync(access.files.report_json));
  console.log('OK accessibility -> score', access.accessibility.score, ',',
    access.accessibility.contrast.length, 'palette pairs,', access.accessibility.issues.length, 'issues');

  // ---- 17 prompt gallery + deterministic daily challenge
  const daily1 = await forge.runTool('blender_prompts', { mode: 'daily', date: '2026-12-06' }, io);
  const daily2 = await forge.runTool('blender_prompts', { mode: 'daily', date: '2026-12-06' }, io);
  assert.equal(daily1.daily.prompt, daily2.daily.prompt);
  assert(daily1.daily.prompt.length > 0);
  const gallery = await forge.runTool('blender_prompts', { mode: 'gallery', filter: 'animals' }, io);
  assert(gallery.count > 0);
  assert(gallery.prompts.every((p) => (p.category + ' ' + p.prompt + ' ' + (p.tags || []).join(' ')).toLowerCase().includes('animal')));
  const allPrompts = await forge.runTool('blender_prompts', { mode: 'gallery' }, io);
  assert(allPrompts.count >= 40);
  console.log('OK prompts ->', allPrompts.count, 'gallery prompts, daily:', daily1.daily.prompt);

  // ---- 18 render queue
  const queue = await forge.runTool('blender_queue', {
    prompts: ['a red car', 'a blue robot', 'a pine tree'], out_dir: '~/queue'
  }, io);
  assert(queue.success);
  assert.equal(queue.count, 3);
  assert.equal(queue.sheet.width, 960);
  assert.equal(queue.sheet.height, 240);
  pngMagic(queue.files.contact_sheet);
  assert(queue.files.render_0 && queue.files.render_2);
  assert(fs.existsSync(queue.files.queue_json));
  console.log('OK queue -> 3 renders, sheet 960x240');

  // ---- 19 themed batch pack
  const batch = await forge.runTool('blender_batch', {
    theme: 'animals', out_dir: '~/batch', format: 'glb',
    render_thumbnails: false, export_downloads: false
  }, io);
  assert(batch.success);
  assert.equal(batch.pack.theme, 'animals');
  assert.equal(batch.pack.created, 8);
  assert.equal(batch.pack.failed, 0);
  assert(fs.existsSync(batch.files.manifest));
  const packJson = JSON.parse(fs.readFileSync(batch.files.manifest, 'utf8'));
  assert.equal(packJson.theme, 'animals');
  assert.equal(packJson.created, 8);
  console.log('OK batch theme -> animals 8/8 models');

  // ---- 20 3D text tool
  const t3d = await forge.runTool('blender_text3d', {
    text: 'HI', size: 0.2, depth: 0.2, out_dir: '~/t3d', format: 'glb', export_downloads: false
  }, io);
  assert(t3d.success);
  assert.equal(t3d.model.text.value, 'HI');
  assert(t3d.model.triangles > 0);
  assert(fs.existsSync(t3d.files.glb));
  assert(fs.existsSync(t3d.files.scene_json));
  console.log('OK text3d -> HI,', t3d.model.triangles, 'tris');

  // ---- 21 history: list / search / remix
  const history = await forge.runTool('blender_history', { action: 'list' }, io);
  assert(history.success && history.count >= 3);
  const search = await forge.runTool('blender_history', { action: 'search', query: 'sports' }, io);
  assert(search.count >= 1);
  const entry = search.items[0];
  assert(entry.id && entry.prompt.includes('sports'));
  const remix = await forge.runTool('blender_history', {
    action: 'remix', id: entry.id, color: '#00AAFF',
    out_dir: '~/remix', format: 'glb', export_downloads: false
  }, io);
  assert(remix.success);
  assert.equal(remix.remixed_from.id, entry.id);
  assert(fs.existsSync(remix.files.scene_json));
  console.log('OK history ->', history.count, 'entries, remixed', entry.id);

  // ---- 22 camera waypoints through blender_camera
  const cam = await forge.runTool('blender_camera', {
    model_path: simple.files.scene_json,
    camera_waypoints: [{ t: 0, pos: [4, 2, 4], target: [0, 0, 0] }, { t: 0.5, pos: [0, 3, 5] }, { t: 1, pos: [-3, 3, 2] }],
    out_dir: '~/cam', export_downloads: false
  }, io);
  assert(cam.success);
  const camPy = fs.readFileSync(cam.files.blender_python, 'utf8');
  assert(camPy.includes('BF_CameraWaypoints'));
  const camScene = JSON.parse(fs.readFileSync(cam.files.scene_json, 'utf8'));
  assert.equal(camScene.camera_waypoints.length, 3);
  console.log('OK camera waypoints -> 3 custom keys in scene.py');

  // ---- 23 sub animations through blender_animation
  const anim = await forge.runTool('blender_animation', {
    model_path: simple.files.scene_json, animation: 'spin', duration: 2, fps: 12,
    sub_animations: { fan: 'spin', flag: 'wave' },
    out_dir: '~/anim', format: 'glb', export_downloads: false
  }, io);
  assert(anim.success);
  assert(anim.animation && anim.animation.sub_animations.length === 2);
  assert(fs.existsSync(anim.files.animation_json));
  const animJson = JSON.parse(fs.readFileSync(anim.files.animation_json, 'utf8'));
  assert.equal(animJson.sub_animations.length, 2);
  assert(fs.readFileSync(anim.files.blender_python, 'utf8').includes('BF_Sub_'));
  const animScene = JSON.parse(fs.readFileSync(anim.files.scene_json, 'utf8'));
  assert.equal(animScene.sub_animations.length, 2);
  console.log('OK sub animations -> 2 parts in animation.json, scene.py and scene.json');

  // ---- 24 motion renders: grow / drop / storyboard / shadow + AVI
  const grow = await forge.runTool('blender_render', {
    model_path: simple.files.scene_json, motion: 'grow', width: 160, height: 120, frames: 6,
    out_dir: '~/grow', export_downloads: false
  }, io);
  assert(grow.success && grow.motion.motion === 'grow');
  gifMagic(grow.files.grow_gif);
  const drop = await forge.runTool('blender_render', {
    model_path: simple.files.scene_json, motion: 'drop', width: 160, height: 120, frames: 8,
    out_dir: '~/drop', export_downloads: false
  }, io);
  assert(drop.success);
  gifMagic(drop.files.drop_gif);
  const story = await forge.runTool('blender_render', {
    model_path: simple.files.scene_json, motion: 'storyboard', width: 160, height: 120,
    out_dir: '~/story', export_downloads: false
  }, io);
  assert(story.success && story.motion.views.length === 4);
  gifMagic(story.files.storyboard_gif);
  const shadow = await forge.runTool('blender_render', {
    model_path: simple.files.scene_json, motion: 'shadow', width: 320, height: 240,
    out_dir: '~/shadow', export_downloads: false
  }, io);
  assert(shadow.success);
  pngMagic(shadow.files.shadow_png);
  const aviOut = await forge.runTool('blender_render', {
    model_path: simple.files.scene_json, format: 'avi', width: 160, height: 120,
    gif_size: 200, gif_frames: 8, out_dir: '~/avi', export_downloads: false
  }, io);
  assert(aviOut.success && aviOut.render.avi.frames === 8);
  assert.equal(fs.readFileSync(aviOut.files.render_avi).toString('ascii', 0, 4), 'RIFF');
  console.log('OK motion -> grow/drop/storyboard GIFs, shadow PNG, AVI');

  // ---- 25 selftest covers the v3 checks
  const self = await forge.runTool('blender_selftest', {}, io);
  assert(self.success && self.checks.all_ok, JSON.stringify(self.checks));
  assert(self.checks.kinds_v3 && self.checks.usdz_export && self.checks.papercraft_net && self.checks.spin_page);
  console.log('OK selftest -> all', Object.keys(self.checks).length, 'checks pass');

  console.log('ALL v3.0.0 TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
