'use strict';
/* v9 Studio OS tests: tool packs, approve-then-run plans, versioned projects,
   persistent job queue, AI art director, timeline 2.0, modular kits, printer
   profiles, Bharat pack and Bridge 3.0 delta sync. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v31');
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

(async () => {
  // ---- 1. metadata: 8 exposed tools / 98 actions / 9.0.0
  const PLUGIN = path.join(__dirname, '..', '..', 'blender-forge');
  const publicManifest = JSON.parse(fs.readFileSync(path.join(PLUGIN, 'manifest.json'), 'utf8'));
  const full = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8'));
  const groups = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tool-groups.json'), 'utf8'));
  assert.equal(publicManifest.version, '9.0.0');
  assert.equal(publicManifest.tool_count, 8);
  assert.equal(publicManifest.action_count, 98);
  assert.equal(full.version, '9.0.0');
  assert.equal(full.tool_count, 98);
  assert.equal(full.mcp_tools.length, 98);
  const all = full.mcp_tools.map((t) => t.name);
  const assigned = [];
  for (const group of groups.groups) for (const tool of group.tools) {
    assert(all.includes(tool), tool);
    assert(!assigned.includes(tool), 'duplicate ' + tool);
    assigned.push(tool);
  }
  assert.equal(assigned.length, 98);
  assert(assigned.includes('blender_packs'));
  assert(assigned.includes('blender_bharat'));

  // ---- 2. tool packs and pack-filtered discovery
  let res = await forge.runTool('blender_core', { tool: 'packs' }, io);
  assert.equal(res.success, true);
  assert(res.packs.length >= 6);
  assert(res.packs.some((p) => p.id === 'game'));

  res = await forge.runTool('blender_tools', { pack: 'game' });
  assert.equal(res.success, true);
  assert.equal(res.pack, 'game');
  assert(res.categories.length > 0);
  assert(res.focus_actions.length > 0);
  assert(res.focus_actions.includes('game.kit'));

  // ---- 3. approve-first plan: nothing runs until approve:true
  const plan = await forge.runTool('blender_plan', {
    prompt: 'a low-poly green cube', pack: 'core', out_dir: path.join(ROOT, 'plan')
  }, io);
  assert.equal(plan.success, true);
  assert.equal(plan.requires_approval, true);
  assert.equal(plan.plan.status, 'awaiting_approval');
  assert(plan.plan.steps.length >= 1);
  const blocked = await forge.runTool('blender_plan', { plan_id: plan.plan.id, op: 'execute' }, io);
  assert.equal(blocked.success, false);
  assert.equal(blocked.requires_approval, true);
  const dry = await forge.runTool('blender_plan', { plan_id: plan.plan.id, approve: true, dry_run: true }, io);
  assert.equal(dry.success, true);
  assert.equal(dry.dry_run, true);
  const done = await forge.runTool('blender_plan', { plan_id: plan.plan.id, approve: true, max_steps: 4 }, io);
  assert.equal(done.success, true, JSON.stringify(done.steps || done));
  assert.equal(done.status, 'done');
  assert(done.steps.every((s) => s.ok));
  assert(done.files['step-01_glb'] || Object.keys(done.files).length > 0);

  // ---- 4. project workspace: add, snapshot, diff, restore
  res = await forge.runTool('blender_project', { op: 'create', name: 'v31-project', pack: 'game' }, io);
  assert.equal(res.success, true);
  assert.equal(res.project.name, 'v31-project');
  const scenePath = done.files['step-01_scene_json'];
  res = await forge.runTool('blender_project', {
    op: 'add', project: 'v31-project', asset_path: scenePath, label: 'cube'
  }, io);
  assert.equal(res.success, true);
  assert.equal(res.asset.label, 'cube');
  assert(res.snapshot.files >= 1);
  const snapId = res.snapshot.id;
  res = await forge.runTool('blender_project', { op: 'snapshot', project: 'v31-project', note: 'after add' }, io);
  assert.equal(res.success, true);
  res = await forge.runTool('blender_project', { op: 'diff', project: 'v31-project', snapshot_id: snapId }, io);
  assert.equal(res.success, true);
  assert(res.changes);
  assert(res.summary.unchanged + res.summary.changed + res.summary.added >= 1);
  res = await forge.runTool('blender_project', { op: 'restore', project: 'v31-project', snapshot_id: snapId }, io);
  assert.equal(res.success, false);
  assert.equal(res.requires_confirmation, true);
  res = await forge.runTool('blender_project', { op: 'restore', project: 'v31-project', snapshot_id: snapId, confirm: true }, io);
  assert.equal(res.success, true);
  assert(res.restored >= 1);
  res = await forge.runTool('blender_project', { op: 'open', project: 'v31-project' }, io);
  assert.equal(res.success, true);
  assert.equal(res.project.name, 'v31-project');

  // ---- 5. AI art director scores candidates and stores a report
  res = await forge.runTool('blender_art_director', {
    model_path: scenePath, candidates: 3, width: 320, height: 240, out_dir: path.join(ROOT, 'art')
  }, io);
  assert.equal(res.success, true);
  assert(res.art_direction.scores.length === 3);
  assert(res.art_direction.winner.score > 0);
  assert(res.art_direction.fixes.length > 0);
  assert(fs.existsSync(res.art_direction.files ? res.art_direction.files.hero : res.files.hero_png));
  assert(fs.existsSync(res.files.art_direction_json));

  // ---- 6. timeline 2.0: custom keyframes + GIF
  res = await forge.runTool('blender_timeline', {
    model_path: scenePath, duration: 2, fps: 12, loop: true, gif: true, frames: 6,
    gif_width: 240, gif_height: 180, width: 320, height: 240,
    keyframes: [
      { t: 0, translation: [0, 0, 0], rotation: [0, 0, 0] },
      { t: 1, translation: [0, 0.4, 0], rotation: [0, 90, 0] },
      { t: 2, translation: [0, 0, 0], rotation: [0, 0, 0] }
    ],
    out_dir: path.join(ROOT, 'timeline')
  }, io);
  assert.equal(res.success, true);
  assert.equal(res.timeline.clip, 'custom');
  assert(res.timeline.tracks.includes('translation'));
  assert(res.timeline.tracks.includes('rotation'));
  assert(fs.existsSync(res.timeline.gif));
  assert(fs.existsSync(res.files.timeline_json));

  // ---- 7. modular game kit
  res = await forge.runTool('blender_kit', {
    style: 'dungeon', layout: 'room', cols: 3, rows: 3,
    modules: ['wall', 'floor'], lods: true, collision: true,
    out_dir: path.join(ROOT, 'kit')
  }, io);
  assert.equal(res.success, true);
  assert(res.kit.pieces > 0);
  assert(res.kit.modules.length === 2);
  assert(res.kit.engines.includes('unity'));
  assert(fs.existsSync(res.files.kit_glb));
  assert(fs.existsSync(res.files.kit_collision_glb));
  assert(fs.existsSync(res.files.layout_json));
  assert(fs.existsSync(res.files.engine_manifest));

  // ---- 8. printer profiles
  res = await forge.runTool('blender_print_profile', {
    model_path: scenePath, profile: 'prusa_mk4', material: 'petg', scale_pct: 25,
    hollow: true, supports: true, split_plates: true, copies: 2,
    out_dir: path.join(ROOT, 'print')
  }, io);
  assert.equal(res.success, true);
  assert.equal(res.printer.id, 'prusa_mk4');
  assert.equal(res.material.id, 'petg');
  assert(res.estimate.mass_g > 0);
  assert(res.estimate.print_seconds > 0);
  assert(res.plates.plates_needed >= 1);
  assert(fs.existsSync(res.files.print_stl));
  assert(fs.existsSync(res.files.print_3mf));
  assert(fs.existsSync(res.files.print_plan));

  // ---- 9. Bharat content pack
  res = await forge.runTool('blender_bharat', {
    subject: 'auto_rickshaw', variant: 'festive', out_dir: path.join(ROOT, 'bharat')
  }, io);
  assert.equal(res.success, true);
  assert.equal(res.subject, 'auto_rickshaw');
  assert.equal(res.variant, 'festive');
  assert(res.model.triangles > 100);
  assert(res.prompt_presets.length >= 5);
  assert(fs.existsSync(res.files.glb));
  assert(fs.existsSync(res.files.prompt_presets));

  // ---- 10. persistent job queue (add/status/retry/clear)
  res = await forge.runTool('blender_queue', { op: 'add', prompts: ['red car', 'blue robot'] }, io);
  assert.equal(res.success, true);
  assert.equal(res.added, 2);
  res = await forge.runTool('blender_queue', { op: 'status' }, io);
  assert.equal(res.success, true);
  assert(res.jobs.length >= 2);
  const jobId = res.jobs[0].id;
  res = await forge.runTool('blender_queue', { op: 'retry', id: jobId }, io);
  assert.equal(res.success, true);
  res = await forge.runTool('blender_queue', { op: 'cancel', id: jobId }, io);
  assert.equal(res.success, true);
  res = await forge.runTool('blender_queue', { op: 'clear', status: 'cancelled' }, io);
  assert.equal(res.success, true);

  // classic contact-sheet mode still works when op is omitted
  res = await forge.runTool('blender_queue', { prompts: ['red car'] }, io);
  assert.equal(res.success, true);
  assert(res.count === 1);
  assert(res.sheet);

  // ---- 11. Bridge 3.0: add-on metadata + delta sync
  res = await forge.runTool('blender_bridge', {
    action: 'addon', prompt: 'a green cube', addon_name: 'forge_bridge_v9', out_dir: path.join(ROOT, 'bridge-addon')
  }, io);
  assert.equal(res.success, true);
  assert.equal(res.bridge.version, 3);
  assert.match(fs.readFileSync(res.files.bridge_readme, 'utf8'), /BRIDGE 3\.0/);
  const bridgeJson = JSON.parse(fs.readFileSync(res.files.bridge_json, 'utf8'));
  assert.equal(bridgeJson.version, 3);
  assert(bridgeJson.actions.includes('sync'));
  res = await forge.runTool('blender_bridge', {
    action: 'sync', model_path: scenePath, name: 'v31-cube', bridge_dir: path.join(ROOT, 'bridge')
  }, io);
  assert.equal(res.success, true);
  assert.equal(res.bridge.action, 'sync');
  assert.equal(res.bridge.delta.changed, true);
  res = await forge.runTool('blender_bridge', {
    action: 'sync', model_path: scenePath, name: 'v31-cube', bridge_dir: path.join(ROOT, 'bridge')
  }, io);
  assert.equal(res.success, true);
  assert.equal(res.up_to_date, true);
  assert.equal(res.bridge.delta.changed, false);
  res = await forge.runTool('blender_bridge', {
    action: 'sync', folder: ROOT, bridge_dir: path.join(ROOT, 'bridge')
  }, io);
  assert.equal(res.success, true);
  assert.equal(res.bridge.mode, 'folder');

  // ---- 12. legacy compatibility still intact
  res = await forge.runTool('blender_call', { tool: 'blender_packs', args: {} }, io);
  assert.equal(res.success, true);
  assert(res.packs.length >= 6);

  console.log('ALL v9.0.0 STUDIO TESTS PASSED — packs, plans, projects, art, timeline, kit, print, Bharat, queue, bridge');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
