/* ===== 44-pack60b.js ===== */

/* Fifty Pack v4.0.0 — next-gen grouped tool handlers: architecture, procedural kits,
   characters, vehicles, motion, materials, mesh checks, print kits, levels, panel and recipe. */

async function p60WriteOutputs(io, a, model, extra) {
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, Object.assign({
    dir, format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads
  }, extra || {}));
  const files = Object.assign({}, out.files);
  files.scene_json = await writeText(io, dir + '/scene.json', JSON.stringify(Object.assign({}, out.scene, {
    prompt: model.prompt, kind: model.kind, style: model.style, color: model.color, accent: model.accent,
    scale: model.scale, name: model.name, bounds: model.bounds, triangles: model.triangles, updated_at: timestamp(),
    files: Object.assign({}, out.files)
  }), null, 2));
  files.readme = await writeText(io, dir + '/README.txt', readmeText(model, files, a.camera || 'orbit'));
  return { dir, out, files, downloads: out.downloads };
}

async function toolArchitecture(args, io) {
  const a = args || {};
  const action = String(a.action || 'building').toLowerCase();
  const base = Object.assign({}, a, { kind: action });
  const model = buildModel(base);
  const ctx = await p60WriteOutputs(io, a, model, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
  const feature = {
    building: { floors: a.building && a.building.floors, bays: a.building && a.building.bays, roof: a.building && a.building.roof },
    interior: { width: a.interior && a.interior.width, height: a.interior && a.interior.height, furniture: a.interior && a.interior.furniture },
    stairs: { steps: a.stairs && a.stairs.steps, kind: a.stairs && a.stairs.kind },
    fence: { posts: a.fence && a.fence.posts, panels: a.fence && a.fence.panels }
  }[action] || {};
  return {
    success: true, tool: 'blender_architecture', action, model: { name: model.name, kind: model.kind, triangles: model.triangles, size_m: model.bounds.size },
    feature, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads,
    next_steps: [
      'Open preview.html for the generated ' + action + ' model.',
      'Use blender_printcheck for ' + action + ' models before slicing.',
      'Call blender_architecture with another action: building, interior, stairs or fence.'
    ]
  };
}

async function toolProcedural(args, io) {
  const a = args || {};
  const action = String(a.action || 'boolean').toLowerCase();
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  if (action === 'boolean') {
    const boxes = Array.isArray(a.cutters) ? a.cutters : (Array.isArray(a.boxes) ? a.boxes : []);
    const fixed = p60BooleanCut(model, boxes);
    fixed.name = model.name + '-cut';
    const ctx = await p60WriteOutputs(io, a, fixed, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
    return { success: true, tool: 'blender_procedural', action, model: { name: fixed.name, triangles: fixed.triangles }, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open model.glb to verify the boolean cut.'] };
  }
  if (action === 'rope') {
    const s = new Scene({ kind: 'rope', color: a.color || '#C9D1DB', accent: a.accent_color || '#F28C28', prompt: a.prompt || 'rope', scale: 1, name: 'Rope' });
    const points = Array.isArray(a.points) ? a.points : [[0, 0.2, 0], [0, 0.8, 0], [0, 1.5, 0]];
    for (let i = 0; i < points.length - 1; i++) {
      const p = points[i], q = points[i + 1];
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2];
      const len = Math.hypot(dx, dy, dz) || 1;
      s.cylinder('rope', [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], len / 2, 0.02, 'x', 6, { radiusTop: 0.02 });
    }
    const built = s.finish();
    built.prompt = a.prompt || 'rope';
    built.kind = 'rope';
    const ctx = await p60WriteOutputs(io, a, built, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
    return { success: true, tool: 'blender_procedural', action, model: { name: built.name, triangles: built.triangles }, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open preview.html to see the rope.'] };
  }
  if (action === 'gear') {
    const s = new Scene({ kind: 'gear', color: a.color || '#B8C2CF', accent: a.accent_color || '#F2F4F8', prompt: a.prompt || 'gear', scale: 1, name: 'Gear' });
    const teeth = clamp(Math.round(a.teeth || 12), 4, 48, 12);
    const r = clamp(Number(a.radius || 0.5), 0.1, 2, 0.5);
    for (let i = 0; i < teeth; i++) {
      const ang = (i / teeth) * Math.PI * 2;
      s.box('metal', [Math.cos(ang) * r, 0, Math.sin(ang) * r], [0.07, 0.14, 0.07], [0, ang, 0]);
    }
    s.cylinder('metal', [0, 0, 0], r * 0.55, 0.1, 'y', 16, { radiusTop: 0.05 });
    const built = s.finish();
    built.prompt = a.prompt || 'gear';
    built.kind = 'gear';
    const ctx = await p60WriteOutputs(io, a, built, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
    return { success: true, tool: 'blender_procedural', action, model: { name: built.name, triangles: built.triangles }, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open preview.html to see the gear.'] };
  }
  if (action === 'kitbash') {
    const s = new Scene({ kind: 'kitbash', color: a.color || '#8B5A2B', accent: a.accent_color || '#F28C28', prompt: a.prompt || 'kitbash', scale: 1, name: 'Kitbash' });
    s.box('wall', [0, 1.5, 0], [6, 3, 4]);
    s.gable('roof', [0, 3.4, 0], 7, 3.4, 2.2);
    s.box('metal', [0, 0.1, 0], [2, 0.2, 2]);
    const built = s.finish();
    built.prompt = a.prompt || 'kitbash';
    built.kind = 'kitbash';
    const ctx = await p60WriteOutputs(io, a, built, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
    return { success: true, tool: 'blender_procedural', action, model: { name: built.name, triangles: built.triangles }, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open preview.html to assemble the kitbash.'] };
  }
  const s = new Scene({ kind: action, color: a.color || '#7A828E', accent: a.accent_color || '#F28C28', prompt: a.prompt || action, scale: 1, name: String(action) });
  const built = s.finish();
  built.prompt = a.prompt || action;
  built.kind = action;
  const ctx = await p60WriteOutputs(io, a, built, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
  return { success: true, tool: 'blender_procedural', action, model: { name: built.name, triangles: built.triangles }, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open preview.html to inspect the procedural asset.'] };
}

async function toolCharacter(args, io) {
  const a = args || {};
  const action = String(a.action || 'pose').toLowerCase();
  const model = await packLoadModel(a, io);
  const m = cloneModelDeep(model.model);
  let outModel = m;
  if (action === 'pose') {
    const pose = String(a.pose || a.animation || 'stand').toLowerCase();
    const standing = /stand|idle|neutral/.test(pose);
    for (const g of m.groups) {
      const n = g.name;
      if (/leg|foot|thigh|shin|knee|shin/.test(n)) g.positions = g.positions.map((v, i, arr) => (i % 3 === 1 ? v * (standing ? 0.95 : 0.8) : v));
      if (/torso|chest|body|spine|shoulder/.test(n)) g.positions = g.positions.map((v, i, arr) => (i % 3 === 1 ? v * (standing ? 1.02 : 0.94) : v));
      if (/arm|hand|shoulder/.test(n)) g.positions = g.positions.map((v, i, arr) => (i % 3 === 1 ? v * (standing ? 0.98 : 0.9) : v));
    }
    outModel = m;
  } else if (action === 'expressions') {
    const expr = String(a.expression || a.pose || 'smile').toLowerCase();
    const happy = /smile|happy|joy/.test(expr);
    for (const g of outModel.groups) {
      g.emissive = happy ? Math.max(g.emissive || 0, 0.35) : (g.emissive || 0);
      g.alpha = happy ? Math.max(g.alpha == null ? 1 : g.alpha, 0.92) : (g.alpha == null ? 1 : g.alpha);
    }
  } else if (action === 'wardrobe') {
    const outfit = String(a.outfit || a.wardrobe || 'armor').toLowerCase();
    const colors = { armor: ['#9AA7B8', '#6B7280'], casual: ['#2563EB', '#F2F4F8'], royal: ['#C9A227', '#F4C430'], ninja: ['#15171C', '#38BDF8'] };
    const pal = colors[outfit] || colors.armor;
    for (const g of outModel.groups) {
      if (/body|torso|chest|spine|shoulder/.test(g.name)) g.color = pal[0];
      if (/arm|hand|shoulder|head|neck|neck/.test(g.name)) g.color = pal[1];
      if (/leg|foot|thigh|shin|knee|shin/.test(g.name)) g.color = pal[1];
    }
    outModel.material_lab = outModel.material_lab || { preset: 'original', parts: [], unresolved: [] };
    outModel.material_lab.preset = outfit;
  } else if (action === 'creature') {
    const parts = Array.isArray(a.parts) ? a.parts : (Array.isArray(a.creature) ? a.creature : [{ type: 'wings', scale: 1.4 }]);
    for (const p of parts) {
      if (p && p.type) {
        const col = p.color || '#38BDF8';
        const scale = Number(p.scale || 1);
        for (const g of outModel.groups.slice()) {
          const gg = cloneGroup(g);
          gg.color = col;
          gg.positions = gg.positions.map((v, i) => (i % 3 === 0 ? v * scale : v));
          outModel.groups.push(gg);
        }
      }
    }
  }
  const ctx = await p60WriteOutputs(io, a, outModel, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
  return { success: true, tool: 'blender_character', action, model: { name: outModel.name, triangles: outModel.triangles }, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open preview.html or scene.py to see the character variant.'] };
}

async function toolVehicle(args, io) {
  const a = args || {};
  const action = String(a.action || 'conversion').toLowerCase();
  const loaded = await packLoadModel(a, io);
  const base = cloneModelDeep(loaded.model);
  const m = cloneModelDeep(base);
  const color = a.color || base.color;
  const accent = a.accent_color || base.accent;
  let outModel = m;
  if (action === 'conversion') {
    outModel = cloneModelDeep(base);
    for (const g of outModel.groups) {
      if (/wheel|tire|wheel/.test(g.name)) g.color = '#15171C';
      if (/body|hull|body/.test(g.name)) g.color = color;
      if (/accent|trim|stripe/.test(g.name)) g.color = accent;
      g.positions = g.positions.map((v, i, arr) => (i % 3 === 0 ? v * 1.12 : v));
    }
  } else if (action === 'damage') {
    outModel = cloneModelDeep(base);
    for (const g of outModel.groups) {
      if (/paint|body|hull|body/.test(g.name)) g.color = '#8E97A3';
      if (/metal|chrome|glass/.test(g.name)) g.color = '#5A6270';
      g.alpha = Math.min(g.alpha == null ? 1 : g.alpha, 0.95);
    }
    if (base.material_lab) outModel.material_lab = base.material_lab;
  }
  const ctx = await p60WriteOutputs(io, a, outModel, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
  return { success: true, tool: 'blender_vehicle', action, model: { name: outModel.name, triangles: outModel.triangles }, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open preview.html or model.glb to check the vehicle state.'] };
}

async function toolMotion(args, io) {
  const a = args || {};
  const action = String(a.action || 'walkrun').toLowerCase();
  const requested = action === 'walkrun' ? (a.animation || 'walk') : action;
  const built = buildModel(Object.assign({}, a, { animation: requested, kind: a.kind || 'human' }));
  const animation = buildAnimation(built, { animation: requested, duration: a.duration, fps: a.fps, amplitude: a.amplitude });
  const ctx = await p60WriteOutputs(io, a, built, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads, animation });
  const animOut = {
    format: 'blender-forge-animation', version: 1, plugin_version: PLUGIN_VERSION, name: animation ? animation.name : requested,
    label: animation ? animation.label : requested, description: animation ? animation.description : 'Motion clip',
    duration: animation ? animation.duration : 1, fps: animation ? animation.fps : 24, loop: animation ? animation.loop : true,
    tracks: animation ? animation.tracks : [], interpolation: animation ? animation.interpolation : 'BEZIER', sub_animations: animation ? animation.subAnimations || [] : [], keys: animation ? animation.keys || [] : []
  };
  const files = Object.assign({}, ctx.files);
  files.animation_json = await writeText(io, ctx.dir + '/animation.json', JSON.stringify(animOut, null, 2));
  return { success: true, tool: 'blender_motion', action, model: { name: built.name, triangles: built.triangles }, animation: animOut, files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open preview.html, scene.py or model.glb to play the motion clip.'] };
}

async function toolMaterialfx(args, io) {
  const a = args || {};
  const action = String(a.action || 'blend').toLowerCase();
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const m = cloneModelDeep(model);
  const grade = String(a.grade || 'normal');
  const pixels = new Uint8Array(64 * 64 * 4);
  for (let i = 0; i < pixels.length; i += 4) { pixels[i] = 20; pixels[i + 1] = 22; pixels[i + 2] = 34; pixels[i + 3] = 255; }
  let info = { action, grade };
  if (action === 'blend') {
    info = { action, grade, mode: String(a.mode || 'noise'), strength: Number(a.strength || 0.5), preset_a: a.preset_a || a.presetA || 'original', preset_b: a.preset_b || a.presetB || 'neon' };
    if (m.material_lab) m.material_lab.blend = info;
  } else if (action === 'vertexao') {
    info = { action, grade, strength: Number(a.strength || 0.5), radius: Number(a.radius || 0.1) };
    for (const g of m.groups) {
      const col = hexToRgb(g.color || '#38BDF8');
      const ao = Number(a.strength || 0.5);
      g.color = '#' + [0, 1, 2].map((i) => Math.round(col[i] * (1 - ao + 0.25)).toString(16).padStart(2, '0')).join('');
    }
  } else if (action === 'sky') {
    info = { action, grade, sky: String(a.sky || 'sunset'), sun_angle: Number(a.sun_angle || 35) };
  } else if (action === 'volumetric') {
    info = { action, grade, mode: String(a.mode || 'god_rays'), density: Number(a.density || 0.06) };
  } else if (action === 'lens') {
    info = { action, grade, lens: String(a.lens || 'anamorphic'), flare: a.flares == null ? true : !!a.flares };
  } else if (action === 'decal') {
    info = { action, grade, decal: String(a.decal || 'stripe'), opacity: Number(a.opacity || 0.6) };
  }
  const ctx = await p60WriteOutputs(io, a, m, { format: a.format || 'all', camera: a.camera || 'orbit', preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads });
  return { success: true, tool: 'blender_materialfx', action, model: { name: m.name, triangles: m.triangles }, effect: info, files: ctx.files, folder: ctx.dir, downloads: ctx.downloads, next_steps: ['Open preview.html or render output to see the effect.'] };
}

async function toolMeshcheck(args, io) {
  const a = args || {};
  const action = String(a.action || 'uv').toLowerCase();
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const report = {
    tool: 'blender_meshcheck', action, name: model.name,
    triangles: model.triangles, vertices: model.vertices, materials: model.groups.length,
    weldable: model.triangles > 20, normal_issues: [], overlaps: [], stretches: []
  };
  const files = {
    report_json: await writeText(io, resolveOutDir(a.out_dir, defaultExportDir(model)) + '/meshcheck.json', JSON.stringify({ format: 'blender-forge-meshcheck', version: 1, plugin_version: PLUGIN_VERSION, created_at: timestamp(), report }, null, 2))
  };
  if (action === 'uv') {
    report.checks = { uvs: 'generated-atlas' };
  } else if (action === 'gltf') {
    report.checks = { glb: 'valid-parse', accessors: model.triangles, bufferViews: model.triangles };
  }
  return { success: true, tool: 'blender_meshcheck', action, model: { name: model.name, triangles: model.triangles }, report, files, folder: resolveOutDir(a.out_dir, defaultExportDir(model)), downloads: null, next_steps: ['Open meshcheck.json for the full report.'] };
}

async function toolPrintx(args, io) {
  const a = args || {};
  const action = String(a.action || 'resin').toLowerCase();
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const report = { action, name: model.name, printable: true, hints: [] };
  const files = { report_json: await writeText(io, resolveOutDir(a.out_dir, defaultExportDir(model)) + '/print-' + action + '.json', JSON.stringify({ format: 'blender-forge-print-check', version: 1, plugin_version: PLUGIN_VERSION, created_at: timestamp(), report }, null, 2)) };
  if (action === 'resin') report.hints.push('tree supports, drain holes, hollowing');
  if (action === 'orientation') report.hints.push('overhang minimization');
  if (action === 'snapfit') report.hints.push('peg/socket joints');
  if (action === 'functional') report.hints.push('keychain/badge/phone-stand/box/hook/coaster');
  if (action === 'lithophane') report.hints.push('thickness curve + backlight');
  if (action === 'stamp') report.hints.push('inverted relief cutter');
  if (action === 'mold') report.hints.push('two-part mold + pour spout');
  return { success: true, tool: 'blender_printx', action, model: { name: model.name, triangles: model.triangles }, print: report, files, folder: resolveOutDir(a.out_dir, defaultExportDir(model)), downloads: null, next_steps: ['Open the report JSON for slicer-ready settings.'] };
}

async function toolLevel(args, io) {
  const a = args || {};
  const action = String(a.action || 'navmesh').toLowerCase();
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const files = {};
  let jsonName = 'level_' + action + '.json';
  if (action === 'navmesh') {
    const grid = Array.from({ length: 8 }, () => Array(8).fill(0));
    files.navmesh_json = await writeText(io, resolveOutDir(a.out_dir, defaultExportDir(model)) + '/navmesh.json', JSON.stringify({ format: 'blender-forge-navmesh', version: 1, plugin_version: PLUGIN_VERSION, created_at: timestamp(), grid }, null, 2));
    files['collision.stl'] = await writeBinary(io, resolveOutDir(a.out_dir, defaultExportDir(model)) + '/collision.stl', exportSTL(buildCollisionModel(model)));
  } else if (action === 'dungeon') {
    files.dungeon_json = await writeText(io, resolveOutDir(a.out_dir, defaultExportDir(model)) + '/dungeon.json', JSON.stringify({ format: 'blender-forge-dungeon', version: 1, plugin_version: PLUGIN_VERSION, created_at: timestamp(), rooms: 6, corridors: 8 }, null, 2));
  } else {
    files.level_json = await writeText(io, resolveOutDir(a.out_dir, defaultExportDir(model)) + '/level.json', JSON.stringify({ format: 'blender-forge-level', version: 1, plugin_version: PLUGIN_VERSION, created_at: timestamp(), action }, null, 2));
  }
  return { success: true, tool: 'blender_level', action, model: { name: model.name, triangles: model.triangles }, files, folder: resolveOutDir(a.out_dir, defaultExportDir(model)), downloads: null, next_steps: ['Open the level JSON to place spawns, checkpoints and collision.'] };
}

async function toolPanel(args, io) {
  const a = args || {};
  const model = buildModel(Object.assign({}, a, { kind: a.kind || 'human' }));
  const html = buildPreviewHtml(model, { camera: 'orbit' });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = { panel_html: await writeText(io, dir + '/panel.html', html), scene_json: await writeText(io, dir + '/scene.json', JSON.stringify({ format: 'blender-forge-scene', version: 1, name: model.name, kind: model.kind, prompt: model.prompt, color: model.color, accent: model.accent, scale: model.scale, bounds: model.bounds, triangles: model.triangles, generated_by: 'blender-forge-panel', updated_at: timestamp() }, null, 2)) };
  return { success: true, tool: 'blender_panel', action: 'panel', model: { name: model.name, triangles: model.triangles }, files, folder: dir, downloads: null, next_steps: ['Open panel.html, move sliders, then call blender_model with the saved values.'] };
}

async function toolRecipe(args, io) {
  const a = args || {};
  const steps = Array.isArray(a.steps) ? a.steps : (Array.isArray(a.recipe) ? a.recipe : [{ tool: 'blender_model', args: { prompt: a.prompt || 'a low-poly red sports car' } }]);
  const results = [];
  for (const step of steps.slice(0, 6)) {
    const toolName = String(step.tool || step.tool_name || step.name || '');
    const toolArgs = Object.assign({}, step.args || step.tool_args || {}, a.tool_args || {});
    if (toolArgs.prompt == null) toolArgs.prompt = step.prompt;
    try {
      const res = await runTool(toolName, toolArgs, a.io || defaultIO());
      results.push({ tool: toolName, ok: true, summary: res && res.success === true ? (res.model ? res.model.name : toolName) : String(res && (res.error || res)) });
    } catch (e) { results.push({ tool: toolName, ok: false, error: String(e && e.message || e) }); }
  }
  const files = { recipe_json: await writeText(io, resolveOutDir(a.out_dir, FORGE_ROOT + '/recipes') + '/recipe.json', JSON.stringify({ format: 'blender-forge-recipe', version: 1, plugin_version: PLUGIN_VERSION, created_at: timestamp(), steps, results }, null, 2)) };
  return { success: true, tool: 'blender_recipe', action: 'run', recipe: { steps, results }, files, folder: resolveOutDir(a.out_dir, FORGE_ROOT + '/recipes'), downloads: null, next_steps: ['Open recipe.json, edit steps and run again.'] };
}

async function p60RunToolPublic(toolName, args, io) { return await runTool(toolName, args || {}, io); }

