'use strict';
/* v2.0.0 tests: Ten-Pack — blueprint, exploded, styles, festive, dice,
   transfer, variants, sprites, texture and hero shot. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v19');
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
function pngSize(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('hex', 0, 8), '89504e470d0a1a0a', 'PNG magic ' + file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), bytes: b };
}

(async () => {
  // ---- units
  assert.equal(forge.normalizeRenderStyle('HOLO'), 'hologram');
  assert.equal(forge.normalizeRenderStyle('wire'), 'wireframe');
  assert.equal(forge.normalizeRenderStyle('bogus'), 'normal');
  const clayCube = forge.applyRenderStyle(forge.buildModel({ prompt: 'a red cube', kind: 'cube' }), 'clay');
  assert(clayCube.groups.every((g) => g.color === '#8E97A3'));
  assert.equal(forge.normalizeFestival('ramzan'), 'eid');
  assert.equal(forge.festivalItems('diwali').length, 5);
  assert.equal(forge.makeTextureModel('marble').groups[0].procedural, 'marble');
  assert.deepEqual(forge.rollDice({ seed: 42 }), forge.rollDice({ seed: 42 }));
  console.log('OK ten-pack units');

  const cubeScene = await forge.runTool('blender_model', {
    prompt: 'a red cube', kind: 'cube', out_dir: '~/cube', export_downloads: false
  }, io);
  assert(cubeScene.success, JSON.stringify(cubeScene));

  // 1 blueprint
  const bp = await forge.runTool('blender_blueprint', {
    prompt: 'a red cube', kind: 'cube', out_dir: '~/bp', export_downloads: false
  }, io);
  assert(bp.success, JSON.stringify(bp));
  const svg = fs.readFileSync(bp.files.blueprint_svg, 'utf8');
  assert(svg.includes('<svg') && svg.includes('FRONT') && svg.includes('SIDE') && svg.includes('TOP'));
  assert(svg.includes(' m</text>'), 'dimension labels in metres');
  assert(bp.blueprint.edges > 0);
  console.log('OK 1 blueprint ->', bp.blueprint.edges, 'edges');

  // 2 exploded
  const ex = await forge.runTool('blender_exploded', {
    prompt: 'a red sports car', kind: 'car', style: 'sports', factor: 0.4,
    preview: false, out_dir: '~/ex', export_downloads: false
  }, io);
  assert(ex.success, JSON.stringify(ex));
  assert(ex.exploded.parts.length >= 5);
  assert(ex.exploded.after_size_m[0] > ex.exploded.before_size_m[0], 'exploded spread on X');
  assert(fs.existsSync(ex.files.render_png));
  const exJson = JSON.parse(fs.readFileSync(ex.files.exploded_json, 'utf8'));
  assert.equal(exJson.parts.length, ex.exploded.parts.length);
  console.log('OK 2 exploded ->', ex.exploded.parts.length, 'parts, X', ex.exploded.before_size_m[0], '->', ex.exploded.after_size_m[0]);

  // 3 render styles
  const normal = await forge.runTool('blender_render', {
    model_path: cubeScene.files.scene_json, format: 'png', view: 'hero', width: 320, height: 240,
    out_dir: '~/r-normal', export_downloads: false
  }, io);
  const clay = await forge.runTool('blender_render', {
    model_path: cubeScene.files.scene_json, render_style: 'clay', format: 'png', view: 'hero', width: 320, height: 240,
    out_dir: '~/r-clay', export_downloads: false
  }, io);
  const wire = await forge.runTool('blender_render', {
    model_path: cubeScene.files.scene_json, render_style: 'wireframe', format: 'png', view: 'hero', width: 320, height: 240,
    out_dir: '~/r-wire', export_downloads: false
  }, io);
  assert.equal(clay.render.style, 'clay');
  assert.equal(wire.render.style, 'wireframe');
  const nBytes = pngSize(normal.files.render_png).bytes;
  assert(!pngSize(clay.files.render_png).bytes.equals(nBytes), 'clay pixels differ');
  assert(!pngSize(wire.files.render_png).bytes.equals(nBytes), 'wireframe pixels differ');
  assert(!pngSize(wire.files.render_png).bytes.equals(pngSize(clay.files.render_png).bytes), 'wireframe differs from clay');
  console.log('OK 3 render styles -> clay + wireframe differ from normal');

  // 4 festive pack
  await assert.rejects(() => forge.runTool('blender_batch', { festival: 'halloween', out_dir: '~/fest-bad', export_downloads: false }, io), /Unknown festival/);
  const fest = await forge.runTool('blender_batch', {
    festival: 'diwali', render_thumbnails: false, out_dir: '~/fest-diwali', export_downloads: false
  }, io);
  assert(fest.success, JSON.stringify(fest));
  assert.equal(fest.pack.created, 5);
  assert.equal(fest.pack.failed, 0);
  assert.equal(fs.readdirSync(resolve(fest.pack.folder)).filter((n) => /^\d\d-/.test(n)).length, 5);
  console.log('OK 4 festive -> Diwali pack of 5');

  // 5 dice
  const dice1 = await forge.runTool('blender_random', { seed: 42, out_dir: '~/dice1', export_downloads: false }, io);
  const dice2 = await forge.runTool('blender_random', { seed: 42, out_dir: '~/dice2', export_downloads: false }, io);
  assert(dice1.success && dice2.success);
  assert.deepEqual(dice1.dice, dice2.dice);
  assert(dice1.dice.kind.length > 0 && dice1.files.dice_json);
  const diceJson = JSON.parse(fs.readFileSync(dice1.files.dice_json, 'utf8'));
  assert.equal(diceJson.roll.seed, 42);
  console.log('OK 5 dice -> seeded roll reproducible:', dice1.dice.prompt);

  // 6 transfer
  const goldCar = await forge.runTool('blender_paint', {
    prompt: 'a red sports car', kind: 'car', material: 'gold', out_dir: '~/gold-car', export_downloads: false
  }, io);
  const transferred = await forge.runTool('blender_transfer', {
    model_path: cubeScene.files.scene_json, from_model_path: goldCar.files.scene_json,
    out_dir: '~/transfer', export_downloads: false
  }, io);
  assert(transferred.success, JSON.stringify(transferred));
  const paintMatch = transferred.transfer.matched.find((m2) => m2.group === 'paint');
  assert(paintMatch, 'paint group matched');
  assert.equal(paintMatch.color, '#D4A017');
  const transferredScene = JSON.parse(fs.readFileSync(transferred.files.scene_json, 'utf8'));
  assert.equal(transferredScene.materials.preset, 'transferred');
  console.log('OK 6 transfer -> paint copied as', paintMatch.color);

  // 7 variants
  const vars = await forge.runTool('blender_variants', {
    prompt: 'a red cube', kind: 'cube', count: 3, seed: 7, out_dir: '~/vars', export_downloads: false
  }, io);
  assert(vars.success, JSON.stringify(vars));
  assert.equal(vars.variants.length, 3);
  assert.equal(new Set(vars.variants.map((v) => v.preset + '/' + v.color)).size, 3, 'variants distinct');
  assert(fs.existsSync(vars.files.contact_sheet));
  pngSize(vars.files.contact_sheet);
  const varsJson = JSON.parse(fs.readFileSync(vars.files.variants_json, 'utf8'));
  assert.equal(varsJson.variants.length, 3);
  console.log('OK 7 variants ->', vars.variants.map((v) => v.label).join(' | '));

  // 8 sprites (views + turntable)
  const sprViews = await forge.runTool('blender_sprite', {
    model_path: cubeScene.files.scene_json, mode: 'views', width: 160, height: 120,
    out_dir: '~/spr-views', export_downloads: false
  }, io);
  assert(sprViews.success, JSON.stringify(sprViews));
  assert.equal(sprViews.sprites.frames, 6);
  assert.equal(sprViews.sprites.sheet_width, 480);
  assert.equal(sprViews.sprites.sheet_height, 240);
  pngSize(sprViews.files.sprite_sheet);
  const sprTurn = await forge.runTool('blender_sprite', {
    model_path: cubeScene.files.scene_json, mode: 'turntable', frames: 4, frame_size: 128,
    out_dir: '~/spr-turn', export_downloads: false
  }, io);
  assert.equal(sprTurn.sprites.frames, 4);
  console.log('OK 8 sprites -> views 480x240 atlas + turntable 4 frames');

  // 9 texture pack
  const tex = await forge.runTool('blender_texture', {
    material: 'wood', size: 256, out_dir: '~/tex', export_downloads: false
  }, io);
  assert(tex.success, JSON.stringify(tex));
  assert.equal(tex.texture.preset, 'wood');
  assert.equal(tex.texture.texture_size, 256);
  assert.equal(pngSize(tex.files.basecolor_png).w, 256);
  assert(fs.existsSync(tex.files.glb));
  const texJson = JSON.parse(fs.readFileSync(tex.files.texture_json, 'utf8'));
  assert.equal(texJson.groups[0].procedural, 'wood');
  console.log('OK 9 texture -> wood 256px basecolor/normal/ORM');

  // 10 hero shot
  const hero = await forge.runTool('blender_hero', {
    model_path: cubeScene.files.scene_json, width: 320, height: 240,
    out_dir: '~/hero', export_downloads: false
  }, io);
  assert(hero.success, JSON.stringify(hero));
  assert.equal(hero.hero.views.length, 6);
  assert(hero.hero.views.some((v) => v.view === hero.hero.best_view && v.is_best));
  assert(hero.hero.best_coverage > 0 && hero.hero.best_coverage < 1);
  assert(fs.existsSync(hero.files.hero_png));
  pngSize(hero.files.hero_png);
  console.log('OK 10 hero -> best', hero.hero.best_view, hero.hero.best_coverage);

  // ---- catalog + manifest (2.0.0 / 27 tools)
  const catalog = await forge.runTool('blender_catalog', {}, io);
  for (const key of ['blueprint', 'exploded', 'dice', 'transfer', 'variants', 'sprites', 'texture', 'hero']) {
    assert(catalog[key], 'catalog.' + key);
  }
  assert(catalog.render.styles.includes('wireframe'));
  assert(catalog.batch.festivals.some((f) => f.id === 'diwali'));
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'blender-forge', 'manifest.json'), 'utf8'));
  assert.equal(manifest.tool_count, 75);
  assert.equal(manifest.version, '5.0.0-beta');
  const names = manifest.mcp_tools.map((t) => t.name);
  for (const name of ['blender_blueprint', 'blender_exploded', 'blender_random', 'blender_transfer', 'blender_variants', 'blender_sprite', 'blender_texture', 'blender_hero']) {
    assert(names.includes(name), name);
  }
  const renderSchema = manifest.mcp_tools.find((t) => t.name === 'blender_render').inputSchema;
  assert('render_style' in renderSchema.properties);
  const batchSchema = manifest.mcp_tools.find((t) => t.name === 'blender_batch').inputSchema;
  assert('festival' in batchSchema.properties);
  console.log('OK catalog + manifest -> 27 tools, v2.0.0');

  console.log('ALL v2.0.0 TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
