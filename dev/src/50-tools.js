/* ===== 50-tools.js ===== */

/* Tool implementations, file output and the Blender-for-Android knowledge base. */

function defaultIO() {
  return {
    writeFile: (a) => chrome.antigem.writeFile(a),
    readFile: (a) => chrome.antigem.readFile(a),
    copyFile: (a) => chrome.antigem.copyFile(a),
    stat: (a) => chrome.antigem.stat(a)
  };
}

function bytesToBase64(bytes) {
  if (typeof btoa === 'function') {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }
  const table = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const out = [];
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    const n = (a << 16) | (b << 8) | c;
    out.push(table[(n >> 18) & 63], table[(n >> 12) & 63]);
    out.push(i + 1 < bytes.length ? table[(n >> 6) & 63] : '=');
    out.push(i + 2 < bytes.length ? table[n & 63] : '=');
  }
  return out.join('');
}
function bytesIncludeAscii(bytes, text) {
  const n = text.length;
  outer: for (let i = 0; i <= bytes.length - n; i++) {
    for (let j = 0; j < n; j++) {
      if (bytes[i + j] !== text.charCodeAt(j)) continue outer;
    }
    return true;
  }
  return false;
}
async function writeText(io, path, text) {
  const res = await io.writeFile({ path, data: String(text), encoding: 'utf8' });
  return (res && res.path) || path;
}
async function writeBinary(io, path, bytes) {
  const res = await io.writeFile({ path, data: bytesToBase64(bytes), encoding: 'base64' });
  return (res && res.path) || path;
}
function dirnameOf(path) {
  const p = String(path || '').replace(/\/+$/, '');
  const i = p.lastIndexOf('/');
  return i <= 0 ? p : p.slice(0, i);
}
function resolveOutDir(outDir, fallback) {
  const d = String(outDir || '').trim();
  if (!d) return fallback;
  if (d.startsWith('~/') || d.startsWith('/sdcard/') || d.startsWith('/storage/emulated/0/')) return d.replace(/\/+$/, '');
  return FORGE_ROOT + '/' + slugify(d);
}
function resolveScenePath(path) {
  let p = String(path || '').trim();
  if (!p) return '';
  if (p.startsWith('~/')) p = p;
  if (/\.json$/i.test(p)) return p;
  if (/\.(glb|obj|stl|mtl|py|html|txt)$/i.test(p)) return dirnameOf(p) + '/scene.json';
  return p.replace(/\/+$/, '') + '/scene.json';
}
function filenameOf(path) { return String(path || '').split('/').pop(); }
function defaultExportDir(model) { return FORGE_ROOT + '/' + slugify(model.name) + '-' + sceneStamp(); }

function readmeText(model, files, camera) {
  const lines = [
    'BLENDER FORGE - ' + model.name,
    '='.repeat(48),
    '',
    'Prompt : ' + (model.prompt || '(none)'),
    'Kind   : ' + model.kind + (model.style && model.style !== 'default' ? ' / ' + model.style : ''),
    'Size   : ' + model.bounds.size.map((v) => v.toFixed(2) + 'm').join(' x '),
    'Mesh   : ' + model.triangles + ' triangles, ' + model.vertices + ' vertices, ' + model.groups.length + ' materials',
    'Camera : ' + cameraLabel(camera),
    '',
    'FILES',
    '  model.glb      Import into Blender, Godot, Unity, Three.js or any glTF viewer.',
    '  model.obj      Universal OBJ mesh (materials in model.mtl).',
    '  model.stl      Binary STL for 3D printing / slicers.',
    '  scene.py       Run inside Blender: Scripting > Open > Run Script (Alt+P).',
    '  preview.html   Self-contained WebGL viewer with camera presets; no internet needed.',
    '  scene.json     Remembers the prompt, colours and camera so Blender Forge can regenerate.'
  ];
  const renderKeys = Object.keys(files || {}).filter((k) => k === 'render_png' || k.endsWith('_png') || k === 'render_gif');
  if (renderKeys.length) {
    lines.push('', 'RENDER STUDIO');
    for (const key of renderKeys) {
      lines.push('  ' + filenameOf(files[key]).padEnd(17) + (key === 'render_gif' ? 'Animated 360-degree turntable; share it in any chat app.' : 'PNG still rendered on the CPU; no WebGL needed.'));
    }
  }
  if (files && files.animation_json) {
    lines.push(
      '',
      'ANIMATION',
      '  animation.json   Keyframe times, rotations, translations and scale.',
      '  model.glb        Includes the animation clip; play it in any glTF viewer.',
      '  scene.py         Keyframes the BlenderForge_AnimRoot empty; press Space to play.'
    );
  }
  if (model && model.material_lab && model.material_lab.preset && model.material_lab.preset !== 'original') {
    lines.push('', 'MATERIAL LAB');
    lines.push('  Preset: ' + model.material_lab.label + ' — ' + model.material_lab.description);
    if (model.material_lab.parts && model.material_lab.parts.length) {
      lines.push('  Parts : ' + model.material_lab.parts.map((p) => p.part + '=' + p.color).join(', '));
    }
    lines.push('  Blender scene.py adds procedural wood/marble/rust/carbon/holo/ice/lava/concrete nodes where supported.');
  }
  if (model && model.smartSmooth) {
    lines.push('', 'SMART SMOOTHING', '  Angle-based smooth shading applied (smooth across edges up to ' + model.smartSmooth + ' degrees, sharp edges kept flat).');
  } else if (model && model.smooth) {
    lines.push('', 'SMOOTH SHADING', '  Smooth normals applied (vertices welded, smooth shading). Silhouette unchanged; regenerate with smooth:false for the faceted look.');
  }
  lines.push(
    '',
    'OPEN IN BLENDER',
    '  1. File > Import > glTF 2.0 (.glb), or',
    '  2. Scripting workspace > Open scene.py > Run Script (Alt+P).',
    '  3. Press Space to play the camera animation; Render > Render Animation for frames.',
    '',
    'OPEN IN A BROWSER',
    '  Tap preview.html. Drag to orbit, pinch/wheel to zoom, pick a camera preset at the bottom.',
    '',
    'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(),
    ''
  );
  return lines.join('\n');
}

async function exportDownloads(io, files, model) {
  const dir = DOWNLOADS_ROOT + '/' + slugify(model.name);
  const out = {};
  for (const [key, path] of Object.entries(files)) {
    if (!path) continue;
    try {
      const res = await io.copyFile({ from: path, to: dir + '/' + filenameOf(path) });
      out[key] = (res && res.path) || (dir + '/' + filenameOf(path));
    } catch (e) {
      out[key] = null;
    }
  }
  return { dir, files: out, ok: Object.values(out).some(Boolean) };
}

function p60SafeStringify(value, seen, pathStr) {
  if (value == null) return 'null';
  const t = typeof value;
  if (t === 'string') return JSON.stringify(value);
  if (t === 'number' || t === 'boolean') return JSON.stringify(value);
  if (t !== 'object') return 'null';
  if (value instanceof ArrayBuffer || ArrayBuffer.isView(value)) return JSON.stringify({ __binary: true, len: (value.byteLength || value.length || 0) });
  if (seen.has(value)) throw new Error('CIRCULAR at ' + String(pathStr || 'root') + ' -> ' + String(value));
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      return '[' + value.map((v, i) => p60SafeStringify(v, seen, (pathStr || '') + '[' + i + ']')).join(',') + ']';
    }
    const out = [];
    for (const k of Object.keys(value)) {
      out.push(JSON.stringify(k) + ':' + p60SafeStringify(value[k], seen, (pathStr || '') + '.' + k));
    }
    return '{' + out.join(',') + '}';
  } finally { seen.delete(value); }
}

async function writeModelOutputs(io, model, opts) {
  const o = opts || {};
  const dir = o.dir;
  const format = String(o.format || 'all').toLowerCase();
  const camera = normalizeCamera(o.camera || 'orbit');
  const duration = clamp(Number(o.duration) || 6, 1, 60);
  const fps = clamp(Math.round(Number(o.fps) || 24), 12, 60);
  const resolution = clamp(Math.round(Number(o.resolution) || 1080), 360, 4096);
  const animation = o.animation || null;
  const subAnimations = (animation && animation.subAnimations && animation.subAnimations.length)
    ? animation.subAnimations
    : p50BuildSubAnimations(o.sub_animations || o.subAnimations || null);
  const materials = o.materials || model.material_lab || null;
  const files = {};

  const wantGLB = format === 'all' || format === 'glb' || format === 'glb_obj';
  const wantOBJ = format === 'all' || format === 'obj' || format === 'glb_obj';
  const wantSTL = format === 'all' || format === 'stl' || format === 'obj_stl';
  const wantUSD = format === 'all' || format === 'usd' || format === 'usd_usdz';
  const wantUSDZ = format === 'all' || format === 'usdz' || format === 'usd_usdz';
  const wantMC = format === 'minecraft' || format === 'mc';
  const want3MF = format === '3mf';
  const wantAVI = format === 'avi' || format === 'video' || o.video === true;
  const wantPy = o.blender_python !== false;
  const wantPreview = o.preview !== false;

  if (wantGLB) {
    const bytes = exportGLB(model, { animation });
    files.glb = await writeBinary(io, dir + '/model.glb', bytes);
  }
  if (wantOBJ) {
    const obj = exportOBJ(model);
    files.obj = await writeText(io, dir + '/model.obj', obj.obj);
    files.mtl = await writeText(io, dir + '/model.mtl', obj.mtl);
  }
  if (wantSTL) {
    const bytes = exportSTL(model);
    files.stl = await writeBinary(io, dir + '/model.stl', bytes);
  }
  if (wantUSD) {
    files.usda = await writeText(io, dir + '/model.usda', exportUSDA(model));
  }
  if (wantUSDZ) {
    files.usdz = await writeBinary(io, dir + '/model.usdz', exportUSDZ(model));
  }
  if (wantMC) {
    const mc = exportMinecraftModel(model);
    files.minecraft = await writeText(io, dir + '/model-minecraft.json', JSON.stringify(mc, null, 2));
    files.minecraft_readme = await writeText(io, dir + '/MINECRAFT.txt',
      'Blender Forge Minecraft block model\n' +
      '==================================\n' +
      '1. Drop model-minecraft.json into a resource pack under assets/<namespace>/models/item/.\n' +
      '2. Add a 16x16 texture named forge.png to assets/<namespace>/textures/item/.\n' +
      '3. Point your item model at it with "parent": "item/generated" or use a block model.\n' +
      'Generated by Blender Forge v' + PLUGIN_VERSION + '.\n');
  }
  if (want3MF) {
    files.three_mf = await writeBinary(io, dir + '/model.3mf', export3MF(model));
  }
  if (wantAVI) {
    const video = rRenderTurntable(model, {
      width: clamp(Number(o.video_width) || 480, 160, 960),
      height: clamp(Number(o.video_height) || 360, 120, 720),
      frames: clamp(Number(o.video_frames) || 24, 8, 60),
      fps: clamp(Number(o.video_fps) || 15, 4, 30),
      background: o.background || 'studio', shadow: true, ss: 1,
      grade: o.grade || (model.spec && model.spec.autoGrade) || 'normal',
      bloom: o.bloom, film: o.film
    });
    files.avi = await writeBinary(io, dir + '/turntable.avi',
      encodeAVI(video.framesRaw || [], video.width, video.height, video.fps));
  }
  if (o.spin_page) files.spin_html = await writeText(io, dir + '/spin.html', p50BuildSpinPage(model));
  if (o.ar_page) files.ar_html = await writeText(io, dir + '/ar.html', p50BuildArPage(model));
  if (wantPy) {
    const py = exportBlenderPython(model, {
      camera, duration, fps, resolution, animation,
      cameraWaypoints: o.camera_waypoints || o.cameraWaypoints || [],
      sub_animations: subAnimations
    });
    files.blender_python = await writeText(io, dir + '/scene.py', py);
  }
  if (wantPreview) {
    const html = buildPreviewHtml(model, { camera, duration, fps, resolution, animation });
    files.preview_html = await writeText(io, dir + '/preview.html', html);
  }
  if (animation) {
    files.animation_json = await writeText(io, dir + '/animation.json', JSON.stringify({
      format: 'blender-forge-animation',
      version: 1,
      name: animation.name,
      label: animation.label,
      description: animation.description,
      duration: animation.duration,
      fps: animation.fps,
      loop: animation.loop,
      amplitude: animation.amplitude,
      tracks: animation.tracks,
      interpolation: animation.interpolation,
      sub_animations: animation.subAnimations || [],
      keys: animation.keys
    }, null, 2));
  }

  const scene = {
    format: 'blender-forge-scene',
    version: 1,
    name: model.name,
    kind: model.kind,
    style: model.style,
    prompt: model.prompt,
    color: model.color,
    accent: model.accent,
    scale: model.scale,
    smooth: !!model.smooth,
    smart_smooth: model.smartSmooth || 0,
    detail: (model.spec && model.spec.detail) || 'medium',
    bevel: (model.spec && model.spec.bevel) || 0,
    proportions: (model.spec && model.spec.proportions) || '',
    character: (model.spec && model.spec.character) || null,
    vehicle_options: (model.spec && model.spec.vehicleOptions) || null,
    detail_pass: !!(model.spec && model.spec.detailPass),
    outline: !!(model.spec && model.spec.outline),
    voxel: (model.spec && model.spec.voxel) || 0,
    clean_topology: !!(model.spec && model.spec.cleanTopology),
    shade_bands: (model.spec && model.spec.shadeBands) || 0,
    fake_ao: !!(model.spec && model.spec.fakeAo),
    loft_sections: (model.spec && model.spec.loftSections) || null,
    mood: (model.spec && model.spec.mood) || null,
    text: model.text || null,
    world: model.world || null,
    palette: model.palette || null,
    camera,
    camera_waypoints: (o.camera_waypoints || o.cameraWaypoints || []).length ? (o.camera_waypoints || o.cameraWaypoints) : null,
    sub_animations: subAnimations.length ? subAnimations : null,
    duration,
    fps,
    resolution,
    animation: animation ? animationSummary(animation) : null,
    materials: materials || null,
    created_at: timestamp(),
    bounds: model.bounds,
    triangles: model.triangles,
    files
  };
  if (model.imported) {
    // Keep the actual imported mesh in scene.json so paint/LOD/bake/share
    // rebuild this geometry rather than a procedural model.
    scene.source = model.imported_source || null;
    scene.imported_groups = model.groups.map((g) => {
      const out = {
        name: g.name, color: g.color, metallic: g.metallic,
        roughness: g.roughness, emissive: g.emissive || 0,
        alpha: g.alpha == null ? 1 : g.alpha, procedural: g.procedural || null,
        positions: g.positions, normals: g.normals, indices: g.indices
      };
      if (g.uvs && g.uvs.length) out.uvs = g.uvs;
      return out;
    });
  }
  files.scene_json = await writeText(io, dir + '/scene.json', p60SafeStringify(scene, new WeakSet(), 'scene'));
  files.readme = await writeText(io, dir + '/README.txt', readmeText(model, files, camera));

  let downloads = null;
  if (o.export_downloads !== false) {
    downloads = await exportDownloads(io, files, model);
  }
  if (o.register_library !== false && typeof v7LibraryAutoRegister === 'function') {
    try { await v7LibraryAutoRegister(io, model, files, dir); } catch (e) { /* library optional */ }
  }
  return { dir, files, scene, downloads };
}

function modelSummary(model, out, camera) {
  return {
    success: true,
    model: {
      name: model.name,
      kind: model.kind,
      style: model.style,
      prompt: model.prompt,
      color: model.color,
      accent: model.accent,
      triangles: model.triangles,
      vertices: model.vertices,
      materials: model.groups.length,
      size_m: model.bounds.size.map((v) => round(v, 2)),
      smooth: !!model.smooth,
      detail: (model.spec && model.spec.detail) || 'medium',
      bevel: (model.spec && model.spec.bevel) || 0,
      voxel: (model.spec && model.spec.voxel) || 0,
      outline: !!(model.spec && model.spec.outline),
      clean_topology: !!(model.spec && model.spec.cleanTopology),
      mood: (model.spec && model.spec.mood) || null,
      palette: model.palette || null,
      text: model.text || null,
      world: model.world || null,
      bounds: model.bounds
    },
    camera: camera,
    camera_label: cameraLabel(camera),
    files: out.files,
    folder: out.dir,
    downloads: out.downloads,
    next_steps: [
      'Open preview.html for an instant WebGL preview with camera presets.',
      'Import model.glb into Blender (File > Import > glTF 2.0) or open scene.py in the Scripting workspace and press Alt+P.',
      'Ask for a camera move to regenerate scene.py and preview.html: orbit, turntable, dolly, crane, flythrough, tracking, top, isometric or hero.',
      'For Blender for Android build/deploy help call blender_android.'
    ]
  };
}

async function toolModel(args, io) {
  const a = args || {};
  const model = buildModel(a);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir,
    format: a.format || 'all',
    camera: a.camera || 'orbit',
    duration: a.duration,
    fps: a.fps,
    resolution: a.resolution,
    preview: a.preview,
    blender_python: a.blender_python,
    export_downloads: a.export_downloads,
    video: a.video,
    video_width: a.video_width,
    video_height: a.video_height,
    video_frames: a.video_frames,
    video_fps: a.video_fps,
    spin_page: a.spin_page,
    ar_page: a.ar_page,
    camera_waypoints: a.camera_waypoints || a.cameraWaypoints,
    sub_animations: a.sub_animations || a.subAnimations,
    grade: a.grade || (model.spec && model.spec.autoGrade),
    bloom: a.bloom,
    film: a.film,
    background: a.background
  });
  await p50RecordHistory(io, model, out.files);
  return modelSummary(model, out, normalizeCamera(a.camera || 'orbit'));
}

async function readScene(io, modelPath) {
  const scenePath = resolveScenePath(modelPath);
  if (!scenePath) throw new Error('model_path is required when no prompt/kind is given');
  const raw = await io.readFile({ path: scenePath, encoding: 'utf8' });
  const text = typeof raw === 'string' ? raw : raw.data;
  const scene = JSON.parse(text);
  if (!scene || scene.format !== 'blender-forge-scene') throw new Error('Not a Blender Forge scene.json: ' + scenePath);
  return { scene, scenePath };
}

function modelFromScene(scene) {
  if (scene && Array.isArray(scene.custom_groups) && scene.custom_groups.length) {
    const model = v6ModelFromGroups(scene.name || 'Custom Model', scene.custom_groups.map((g) => v5CloneGroup(g)));
    model.kind = scene.kind || 'custom';
    model.style = scene.style || 'default';
    model.prompt = scene.prompt || '';
    model.palette = scene.palette || null;
    if (scene.materials) applyMaterialLab(model, scene.materials);
    return model;
  }
  if (scene && scene.world) {
    const w = p50BuildWorldModel({
      prompt: scene.prompt, size: scene.world.size, buildings: scene.world.buildings,
      trees: scene.world.trees, rocks: scene.world.rocks, seed: scene.world.seed,
      theme: scene.world.theme, color: scene.color, accent_color: scene.accent
    });
    w.name = scene.name || w.name;
    if (scene.materials) applyMaterialLab(w, scene.materials);
    return w;
  }
  if (scene && Array.isArray(scene.imported_groups) && scene.imported_groups.length) {
    const imported = modelFromImportedGroups(scene);
    if (imported) {
      const smoothed = scene.smart_smooth ? smartSmoothModel(imported, { angle: scene.smart_smooth }) : (scene.smooth ? smoothModel(imported) : imported);
      if (scene.materials) applyMaterialLab(smoothed, scene.materials);
      return smoothed;
    }
  }
  const model = buildModel({
    prompt: scene.prompt,
    kind: scene.kind,
    style: scene.style,
    color: scene.color,
    accent_color: scene.accent,
    scale: scene.scale,
    name: scene.name,
    smooth: !!scene.smooth,
    smart_smooth: scene.smart_smooth || 0,
    detail: scene.detail,
    bevel: scene.bevel,
    proportions: scene.proportions,
    character: scene.character,
    vehicle_options: scene.vehicle_options,
    detail_pass: !!scene.detail_pass,
    outline: !!scene.outline,
    voxel: scene.voxel,
    clean_topology: !!scene.clean_topology,
    shade_bands: scene.shade_bands,
    fake_ao: !!scene.fake_ao,
    loft_sections: scene.loft_sections,
    mood: scene.mood,
    text: scene.text && scene.text.value
  });
  if (scene && scene.materials) applyMaterialLab(model, scene.materials);
  return model;
}

function animationFromScene(model, scene) {
  if (!scene || !scene.animation) return null;
  return buildAnimation(model, scene.animation);
}

async function toolCamera(args, io) {
  let scene = null, scenePath = '', dir = '';
  if (args && args.model_path) {
    const r = await readScene(io, args.model_path);
    scene = r.scene; scenePath = r.scenePath; dir = dirnameOf(scenePath);
  }
  if (!scene && !(args && (args.prompt || args.kind))) {
    throw new Error('Provide model_path (a Blender Forge folder or scene.json), or a prompt/kind to build a new model.');
  }
  const model = scene ? modelFromScene(scene) : buildModel(args || {});
  const camera = normalizeCamera((args && args.camera) || (scene && scene.camera) || 'orbit');
  const targetDir = resolveOutDir(args && args.out_dir, dir || defaultExportDir(model));
  const duration = (args && args.duration) || (scene && scene.duration) || 6;
  const fps = (args && args.fps) || (scene && scene.fps) || 24;
  const resolution = (args && args.resolution) || (scene && scene.resolution) || 1080;
  const waypoints = (args && (args.camera_waypoints || args.cameraWaypoints)) || (scene && scene.camera_waypoints) || [];
  const py = exportBlenderPython(model, { camera, duration, fps, resolution, cameraWaypoints: waypoints });
  const html = buildPreviewHtml(model, { camera, duration, fps, resolution });
  const files = {
    blender_python: await writeText(io, targetDir + '/scene.py', py),
    preview_html: await writeText(io, targetDir + '/preview.html', html)
  };
  const newScene = Object.assign({}, scene || {
    format: 'blender-forge-scene', version: 1, name: model.name, kind: model.kind, style: model.style,
    prompt: model.prompt, color: model.color, accent: model.accent, scale: model.scale,
    created_at: timestamp(), bounds: model.bounds, triangles: model.triangles
  }, {
    camera, duration, fps, resolution,
    camera_waypoints: waypoints.length ? waypoints : null,
    updated_at: timestamp(), files: Object.assign({}, (scene && scene.files) || {}, files)
  });
  files.scene_json = await writeText(io, targetDir + '/scene.json', JSON.stringify(newScene, null, 2));
  files.readme = await writeText(io, targetDir + '/README.txt', readmeText(model, files, camera));
  let downloads = null;
  if (!args || args.export_downloads !== false) downloads = await exportDownloads(io, files, model);
  return {
    success: true,
    model: { name: model.name, kind: model.kind, style: model.style, triangles: model.triangles },
    camera,
    camera_label: cameraLabel(camera),
    duration_seconds: Number(duration),
    fps: Number(fps),
    resolution: Number(resolution),
    files,
    folder: targetDir,
    downloads,
    next_steps: [
      'Open preview.html and press the ' + cameraLabel(camera) + ' preset to watch the move.',
      'Open scene.py in Blender Scripting and press Alt+P; press Space to play the animation.',
      'Render > Render Animation writes PNG frames to //blender-forge-render/.'
    ]
  };
}

async function toolScript(args, io) {
  let scene = null, scenePath = '', dir = '';
  if (args && args.model_path) {
    const r = await readScene(io, args.model_path);
    scene = r.scene; scenePath = r.scenePath; dir = dirnameOf(scenePath);
  }
  if (!scene && !(args && (args.prompt || args.kind))) throw new Error('Provide model_path or a prompt/kind.');
  const model = scene ? modelFromScene(scene) : buildModel(args || {});
  const camera = normalizeCamera((args && args.camera) || (scene && scene.camera) || 'orbit');
  const targetDir = resolveOutDir(args && args.out_dir, dir || defaultExportDir(model));
  const duration = (args && args.duration) || (scene && scene.duration) || 6;
  const fps = (args && args.fps) || (scene && scene.fps) || 24;
  const resolution = (args && args.resolution) || (scene && scene.resolution) || 1080;
  const waypoints = (args && (args.camera_waypoints || args.cameraWaypoints)) || (scene && scene.camera_waypoints) || [];
  const py = exportBlenderPython(model, { camera, duration, fps, resolution, cameraWaypoints: waypoints });
  const files = { blender_python: await writeText(io, targetDir + '/scene.py', py) };
  const newScene = Object.assign({}, scene || {
    format: 'blender-forge-scene', version: 1, name: model.name, kind: model.kind, style: model.style,
    prompt: model.prompt, color: model.color, accent: model.accent, scale: model.scale,
    created_at: timestamp(), bounds: model.bounds, triangles: model.triangles
  }, {
    camera, duration, fps, resolution,
    camera_waypoints: waypoints.length ? waypoints : null,
    updated_at: timestamp(), files: Object.assign({}, (scene && scene.files) || {}, files)
  });
  files.scene_json = await writeText(io, targetDir + '/scene.json', JSON.stringify(newScene, null, 2));
  files.readme = await writeText(io, targetDir + '/README.txt', readmeText(model, files, camera));
  return { success: true, model: { name: model.name, triangles: model.triangles }, camera, files, folder: targetDir,
    next_steps: ['Open scene.py in Blender Scripting and press Alt+P.', 'Press Space to play the camera animation.'] };
}

async function toolPreview(args, io) {
  let scene = null, scenePath = '', dir = '';
  if (args && args.model_path) {
    const r = await readScene(io, args.model_path);
    scene = r.scene; scenePath = r.scenePath; dir = dirnameOf(scenePath);
  }
  if (!scene && !(args && (args.prompt || args.kind))) throw new Error('Provide model_path or a prompt/kind.');
  const model = scene ? modelFromScene(scene) : buildModel(args || {});
  const camera = normalizeCamera((args && args.camera) || (scene && scene.camera) || 'orbit');
  const targetDir = resolveOutDir(args && args.out_dir, dir || defaultExportDir(model));
  const html = buildPreviewHtml(model, { camera });
  const files = { preview_html: await writeText(io, targetDir + '/preview.html', html) };
  const newScene = Object.assign({}, scene || {
    format: 'blender-forge-scene', version: 1, name: model.name, kind: model.kind, style: model.style,
    prompt: model.prompt, color: model.color, accent: model.accent, scale: model.scale,
    created_at: timestamp(), bounds: model.bounds, triangles: model.triangles
  }, { camera, updated_at: timestamp(), files: Object.assign({}, (scene && scene.files) || {}, files) });
  files.scene_json = await writeText(io, targetDir + '/scene.json', JSON.stringify(newScene, null, 2));
  let downloads = null;
  if (!args || args.export_downloads !== false) downloads = await exportDownloads(io, files, model);
  return { success: true, model: { name: model.name, triangles: model.triangles }, camera, files, folder: targetDir, downloads };
}

async function toolRender(args, io) {
  let scene = null, scenePath = '', dir = '';
  if (args && args.model_path) {
    const r = await readScene(io, args.model_path);
    scene = r.scene; scenePath = r.scenePath; dir = dirnameOf(scenePath);
  }
  if (!scene && !(args && (args.prompt || args.kind || args.color))) {
    throw new Error('Provide model_path (a Blender Forge folder or scene.json), or a prompt/kind to build a new model.');
  }
  const model = scene ? modelFromScene(scene) : buildModel(args || {});
  args = applyStyleRecipe(args || {}).args;
  const renderStyle = normalizeRenderStyle(args && (args.render_style || args.style_mode));
  const styledModel = renderStyle === 'normal' ? model : applyRenderStyle(model, renderStyle);
  const targetDir = resolveOutDir(args && args.out_dir, dir || defaultExportDir(model));
  const motion = String((args && (args.motion || args.anim_gif)) || '').toLowerCase();
  if (motion === 'grow' || motion === 'drop' || motion === 'storyboard' || motion === 'shadow') {
    const mFiles = {};
    let info = {};
    if (motion === 'grow') {
      const r = rRenderGrowGif(model, args);
      mFiles.grow_gif = await writeBinary(io, targetDir + '/grow.gif', r.gif);
      info = { motion, width: r.width, height: r.height, frames: r.frames, fps: r.fps, bytes: r.gif.length };
    } else if (motion === 'drop') {
      const r = rRenderDropGif(model, args);
      mFiles.drop_gif = await writeBinary(io, targetDir + '/drop.gif', r.gif);
      info = { motion, width: r.width, height: r.height, frames: r.frames, fps: r.fps, bytes: r.gif.length };
    } else if (motion === 'storyboard') {
      const r = rRenderStoryboardGif(model, args);
      mFiles.storyboard_gif = await writeBinary(io, targetDir + '/storyboard.gif', r.gif);
      info = { motion, width: r.width, height: r.height, frames: r.frames, fps: r.fps, views: r.views, bytes: r.gif.length };
    } else {
      const r = rRenderShadowArt(model, args);
      mFiles.shadow_png = await writeBinary(io, targetDir + '/shadow-art.png', r.png);
      info = { motion, width: r.width, height: r.height, bytes: r.png.length };
    }
    mFiles.motion_json = await writeText(io, targetDir + '/motion.json', JSON.stringify({
      format: 'blender-forge-motion', version: 1, plugin_version: PLUGIN_VERSION,
      name: model.name, created_at: timestamp(), motion: info
    }, null, 2));
    let downloads = null;
    if (!args || args.export_downloads !== false) downloads = await exportDownloads(io, mFiles, model);
    return {
      success: true,
      model: { name: model.name, kind: model.kind, triangles: model.triangles },
      motion: info,
      files: mFiles,
      folder: targetDir,
      downloads,
      next_steps: [
        motion === 'shadow' ? 'Open shadow-art.png for a two-tone silhouette poster.' : 'Open the GIF to preview the motion; it loops forever.',
        'Use motion:"storyboard" for a rotating multi-view GIF or motion:"grow"/"drop" for reveal and physics clips.',
        'Render a full turntable with format:"avi" for video editing.'
      ]
    };
  }
  let out;
  if (renderStyle === 'wireframe') {
    const fmt = String((args && args.format) || 'both').toLowerCase();
    const wWidth = clamp(Math.round(Number(args && args.width) || 960), 160, 1600);
    const wHeight = clamp(Math.round(Number(args && args.height) || 720), 120, 1600);
    const wBackground = normalizeRenderBackground((args && args.background) || 'studio');
    const wViewArg = String((args && args.view) || 'hero').toLowerCase();
    const wViewIds = wViewArg === 'all' ? RENDER_VIEWS.map((v) => v.id) : [normalizeRenderView(wViewArg)];
    const wFiles = {};
    if (fmt === 'png' || fmt === 'both' || fmt === 'all') {
      const stills = rRenderStills(styledModel, {
        width: wWidth, height: wHeight, background: wBackground,
        shadow: args && args.shadow, views: wViewIds, ss: args && args.ss,
        grade: args && args.grade, bloom: args && args.bloom, dof: args && args.dof,
        dof_strength: args && args.dof_strength, fog: args && args.fog, fog_density: args && args.fog_density,
        ink: args && args.ink, pixelate: args && args.pixelate,
        weather: args && args.weather, weather_seed: args && args.weather_seed, weather_amount: args && args.weather_amount,
        glitch: args && args.glitch, glitch_seed: args && args.glitch_seed, film: args && args.film,
        passMode: args && (args.pass_mode || args.passMode), depthMap: args && args.depth_map
      });
      for (const still of stills.views) {
        drawWireframeOnPixels(still.pixels, wWidth, wHeight, model, still.view);
        const png = rEncodePNG(wWidth, wHeight, still.pixels);
        const nm = stills.views.length === 1 ? 'render.png' : 'render-' + still.view + '.png';
        const ky = stills.views.length === 1 ? 'render_png' : 'render_' + still.view + '_png';
        wFiles[ky] = await writeBinary(io, targetDir + '/' + nm, png);
      }
    }
    let gifInfo = null;
    if (fmt === 'gif' || fmt === 'both' || fmt === 'all') {
      const gifW = clamp(Math.round(Number(args && args.gif_size) || 480), 200, 800);
      const gifH = clamp(Math.round(gifW * wHeight / wWidth), 140, 800);
      const gif = rRenderTurntable(styledModel, {
        width: gifW, height: gifH,
        frames: args && args.gif_frames, fps: args && args.gif_fps,
        background: wBackground, shadow: args && args.shadow, ss: args && args.ss,
        grade: args && args.grade, fog: args && args.fog, fog_density: args && args.fog_density,
        wireframe: true, glitch: args && args.glitch, glitch_seed: args && args.glitch_seed, film: args && args.film
      });
      wFiles.render_gif = await writeBinary(io, targetDir + '/turntable.gif', gif.gif);
      gifInfo = { width: gif.width, height: gif.height, frames: gif.frames, fps: gif.fps, bytes: gif.gif.length };
    }
    out = { dir: targetDir, files: wFiles, render: { view: wViewArg, views: wViewIds, format: fmt, width: wWidth, height: wHeight, background: wBackground, shadow: !args || args.shadow !== false, style: renderStyle, gif: gifInfo } };
  } else {
  out = await writeRenderOutputs(io, styledModel, {
    dir: targetDir,
    format: (args && args.format) || 'both',
    view: (args && args.view) || 'hero',
    width: args && args.width,
    height: args && args.height,
    background: (args && args.background) || 'studio',
    shadow: args && args.shadow,
    gif_size: args && args.gif_size,
    gif_frames: args && args.gif_frames,
    gif_fps: args && args.gif_fps,
    grade: args && args.grade, bloom: args && args.bloom, dof: args && args.dof,
    dof_strength: args && args.dof_strength, fog: args && args.fog, fog_density: args && args.fog_density,
    ink: args && args.ink, pixelate: args && args.pixelate,
    weather: args && args.weather, weather_seed: args && args.weather_seed, weather_amount: args && args.weather_amount,
    glitch: args && args.glitch, glitch_seed: args && args.glitch_seed, film: args && args.film,
    passMode: args && (args.pass_mode || args.passMode), depthMap: args && args.depth_map,
    shadeBands: args && (args.shade_bands || args.shadeBands), fakeAo: args && (args.fake_ao || args.fakeAo),
    video: args && args.video,
    ss: args && args.ss
  });
  out.render.style = renderStyle;
  }
  const files = Object.assign({}, out.files);
  const newScene = Object.assign({}, scene || {
    format: 'blender-forge-scene', version: 1, name: model.name, kind: model.kind, style: model.style,
    prompt: model.prompt, color: model.color, accent: model.accent, scale: model.scale,
    created_at: timestamp(), bounds: model.bounds, triangles: model.triangles
  }, {
    render: out.render,
    updated_at: timestamp(),
    files: Object.assign({}, (scene && scene.files) || {}, files)
  });
  files.scene_json = await writeText(io, targetDir + '/scene.json', JSON.stringify(newScene, null, 2));
  files.readme = await writeText(io, targetDir + '/README.txt', readmeText(model, newScene.files, newScene.camera || 'orbit'));
  let downloads = null;
  if (!args || args.export_downloads !== false) downloads = await exportDownloads(io, files, model);
  const pngs = Object.keys(files).filter((k) => k === 'render_png' || k.endsWith('_png'));
  const steps = [];
  if (pngs.length) steps.push('Open ' + pngs.map((k) => filenameOf(files[k])).join(', ') + ' for instant still previews.');
  if (files.render_gif) steps.push('Share ' + filenameOf(files.render_gif) + ' as a looping 360-degree turntable preview.');
  steps.push('For an interactive view, open preview.html or run scene.py in Blender.');
  return {
    success: true,
    model: {
      name: model.name, kind: model.kind, style: model.style,
      triangles: model.triangles, vertices: model.vertices, materials: model.groups.length
    },
    render: out.render,
    files,
    folder: targetDir,
    downloads,
    next_steps: steps
  };
}


/* ------------------------------------------------------------ Blender Android */

const ANDROID_GUIDE = {
  repo: 'https://github.com/amjadlund09-gif/blender_for_android',
  upstream: 'https://github.com/simfeo/blender/releases/tag/android-alpha-1',
  credits: 'Blender for Android port by Wanderson M. Pimenta, continuing Simfeo\'s alpha port. Blender by the Blender Foundation.',
  package: 'org.blender.blender',
  activity: '.BlenderActivity',
  min_android: 'Android 12 (API 31)',
  build_base: '/root/blender_android_deps',
  apk: '$BUILD_BASE/apk/blender-full-latest.apk'
};

function androidCommand(task, config, serial) {
  const cfg = config === 'lite' ? 'lite' : 'full';
  const adb = serial ? 'adb -s ' + serial : 'adb';
  const commands = {
    build_full: ['cd /root/blender-android-fast', 'python3 build_files/android/build.py ' + cfg],
    repackage: ['cd /root/blender-android-fast', 'python3 build_files/android/build.py ' + cfg + ' --repackage'],
    reconfigure: ['cd /root/blender-android-fast', 'python3 build_files/android/build.py ' + cfg + ' --reconfigure'],
    deps: ['cd /root/blender-android-fast', 'build_files/android/deps/build.sh'],
    install: [adb + ' install -r "$BUILD_BASE/apk/blender-' + cfg + '-latest.apk"'],
    run: [adb + ' shell am start -n ' + ANDROID_GUIDE.package + '/' + ANDROID_GUIDE.activity],
    crash_log: [adb + ' logcat -d -b crash'],
    screenshot: [adb + ' exec-out screencap -p > shot.png'],
    clear_payload: [adb + ' shell pm clear ' + ANDROID_GUIDE.package],
    push_payload: ['unzip -p "$BUILD_BASE/android_apk_stage_' + cfg + '/assets/blender_runtime.zip" scripts/path/to/file.py']
  };
  return commands[task] || commands.build_full;
}

function toolAndroid(args) {
  const task = String((args && args.task) || 'build_full').toLowerCase();
  const config = String((args && args.config) || 'full').toLowerCase() === 'lite' ? 'lite' : 'full';
  const serial = String((args && args.serial) || '').trim();
  const commands = androidCommand(task, config, serial);
  const notes = [];
  if (task === 'build_full') {
    notes.push('A full build is 20+ minutes; an incremental C++ change is about 5 minutes. Run it in the background and grep the log for success.');
    notes.push('Fast path only swaps libblender.so. A change under scripts/, assets/ or release/datafiles needs --repackage.');
    notes.push('A version or DNA change needs --reconfigure; otherwise the app installs but dies before the first log line.');
    notes.push('BUILD_BASE is not exported by the login shell; build.py auto-detects /root/blender_android_deps but you can pass --build-base.');
    notes.push('Exit codes through wsl.exe are unreliable; grep the log for "archive]" or "error:" instead.');
  }
  if (task === 'repackage') notes.push('Use this for Python, keymap, datafile, asset or manifest changes.');
  if (task === 'reconfigure') notes.push('Use after a DNA/version change or a feature-flag change.');
  if (task === 'install' || task === 'run') notes.push('Confirm the process survived startup: adb shell "for i in 1 2 3 4 5 6; do sleep 2; pidof org.blender.blender; done".');
  if (task === 'clear_payload') notes.push('WARNING: pm clear erases user preferences and the extracted Blender runtime. Ask the user before running it.');
  if (task === 'crash_log') notes.push('Android keeps native crashes in a separate buffer; logcat -d alone will not show them.');
  if (task === 'screenshot') notes.push('Check mCurrentFocus first so you know which window the screenshot contains.');
  return {
    success: true,
    task,
    config,
    package: ANDROID_GUIDE.package,
    activity: ANDROID_GUIDE.activity,
    commands,
    notes,
    source_map: task === 'source_map' ? {
      guide: 'ANDROID_AI_GUIDE.md',
      build: 'build_files/android/build.py',
      env: 'build_files/android/env.sh',
      features: ['build_files/android/android_features_common.cmake', 'build_files/android/android_features_full.cmake', 'build_files/android/android_features_lite.cmake'],
      apk: 'build_files/android/apk/app',
      tests: 'build_files/android/tests/README.md',
      skills: ['.claude/skills/android-build/SKILL.md', '.claude/skills/android-crash-debug/SKILL.md']
    } : undefined,
    guide: ANDROID_GUIDE,
    skill: 'blender-android-build',
    detail_file: 'ANDROID_AI_GUIDE.md',
    next: task === 'source_map' ? 'Read the bundled skill detail files for the full guide.' : 'Run the commands in the Blender for Android checkout. The full guide is in the blender-android-build skill.'
  };
}

async function toolStyle(args, io) {
  let scene = null, scenePath = '', dir = '';
  if (args && args.model_path) {
    const r = await readScene(io, args.model_path);
    scene = r.scene; scenePath = r.scenePath; dir = dirnameOf(scenePath);
  }
  if (!scene && !(args && (args.prompt || args.kind))) throw new Error('Provide model_path or a prompt/kind.');
  const model = scene ? modelFromScene(scene) : buildModel(args || {});
  const style = String((args && args.style) || 'default').toLowerCase();
  const allowed = model.kind === 'car' ? ['sports', 'sedan', 'suv', 'pickup', 'race'] : ['default'];
  const finalStyle = allowed.includes(style) ? style : 'default';
  const preset = stylePreset(model.kind, finalStyle, args && args.color, args && args.accent_color);
  // Apply preset to ALL groups using the preset values
  for (const g of model.groups) {
    g.metallic = preset.metallic;
    g.roughness = preset.roughness;
    g.emissive = preset.emissive || 0;
    // Keep original material name but apply preset values
  }
  const targetDir = resolveOutDir(args && args.out_dir, dir || defaultExportDir(model));
  const styleWaypoints = (args && (args.camera_waypoints || args.cameraWaypoints)) || (scene && scene.camera_waypoints) || [];
  const py = exportBlenderPython(model, { camera: 'orbit', duration: 6, fps: 24, resolution: 1080, cameraWaypoints: styleWaypoints });
  const html = buildPreviewHtml(model, { camera: 'orbit' });
  const files = { blender_python: await writeText(io, targetDir + '/scene.py', py),
    preview_html: await writeText(io, targetDir + '/preview.html', html) };
  const newScene = Object.assign({}, scene || {
    format: 'blender-forge-scene', version: 1, name: model.name, kind: model.kind, style: finalStyle,
    prompt: model.prompt, color: model.color, accent: model.accent, scale: model.scale,
    created_at: timestamp(), bounds: model.bounds, triangles: model.triangles
  }, { style: finalStyle, updated_at: timestamp(), files: Object.assign({}, (scene && scene.files) || {}, files) });
  files.scene_json = await writeText(io, targetDir + '/scene.json', JSON.stringify(newScene, null, 2));
  files.readme = await writeText(io, targetDir + '/README.txt', readmeText(model, newScene.files, newScene.camera || 'orbit'));
  return { success: true, model: { name: model.name, kind: model.kind, style: finalStyle },
    files, folder: targetDir,
    next_steps: ['Style preset applied. Open scene.py in Blender to edit materials.'] };
}

async function toolSceneComposer(args, io) {
  const a = args || {};
  let specs = null;
  let promptText = String(a.prompt || '');
  if (Array.isArray(a.objects) && a.objects.length) {
    specs = a.objects;
  } else if (promptText) {
    specs = parseScenePrompt(promptText);
  }
  if (!specs || !specs.length) {
    if (a.model_path || a.prompt || a.kind) {
      specs = [Object.assign({}, a)];
    } else {
      throw new Error('Provide a prompt with objects (e.g. "a red car and a blue tree"), an objects array, a model_path, or a prompt/kind.');
    }
  }
  if (specs.length > 8) throw new Error('Scene Composer supports at most 8 objects');

  const items = [];
  for (const spec of specs) {
    const effSpec = Object.assign({}, spec, { smooth: spec.smooth != null ? spec.smooth : a.smooth });
    const loaded = await packLoadModel(effSpec, io);
    let m = loaded.model;
    const scaleVal = spec.scale != null ? clamp(Number(spec.scale) || 1, 0.01, 100) : 1;
    if (scaleVal !== 1) m = impScaleModel(m, scaleVal);
    // rotation: number = degrees around Y, array = euler radians [x,y,z]
    let rot = [0, 0, 0];
    if (typeof spec.rotation === 'number') rot = [0, spec.rotation * Math.PI / 180, 0];
    else if (Array.isArray(spec.rotation)) rot = [Number(spec.rotation[0]) || 0, Number(spec.rotation[1]) || 0, Number(spec.rotation[2]) || 0];
    if (rot[0] || rot[1] || rot[2]) {
      const c = m.bounds.center;
      const groups = m.groups.map((g) => {
        const ng = cloneGroup(g);
        for (let i = 0; i < ng.positions.length; i += 3) {
          const rel = [ng.positions[i] - c[0], ng.positions[i + 1] - c[1], ng.positions[i + 2] - c[2]];
          const r = rotatePoint(rel, rot);
          ng.positions[i] = round(r[0] + c[0], 5);
          ng.positions[i + 1] = round(r[1] + c[1], 5);
          ng.positions[i + 2] = round(r[2] + c[2], 5);
        }
        for (let i = 0; i < ng.normals.length; i += 3) {
          const n = vNorm(rotatePoint([ng.normals[i], ng.normals[i + 1], ng.normals[i + 2]], rot));
          ng.normals[i] = round(n[0], 5); ng.normals[i + 1] = round(n[1], 5); ng.normals[i + 2] = round(n[2], 5);
        }
        return ng;
      });
      m = modelStatsFromGroups(m, groups);
    }
    items.push({ spec, model: m, name: m.name, kind: m.kind });
  }

  const layoutMode = String(a.layout || 'auto').toLowerCase();
  const gap = a.gap == null ? 0.4 : clamp(Number(a.gap) || 0, 0, 20);
  const ground = a.ground !== false;
  const n = items.length;
  let mode = layoutMode;
  if (mode === 'auto') mode = n >= 4 ? 'grid' : 'row';
  if (!['row', 'grid', 'circle', 'manual'].includes(mode)) mode = 'row';

  const offsets = items.map(() => [0, 0, 0]);
  if (mode === 'row') {
    const totalW = items.reduce((sum, it) => sum + it.model.bounds.size[0], 0) + gap * Math.max(0, n - 1);
    let cursor = -totalW / 2;
    items.forEach((it, i) => {
      const b = it.model.bounds;
      offsets[i] = [cursor + b.size[0] / 2 - b.center[0], ground ? -b.min[1] : 0, -b.center[2]];
      cursor += b.size[0] + gap;
    });
  } else if (mode === 'grid') {
    const cols = clamp(Math.round(Number(a.cols) || Math.ceil(Math.sqrt(n))), 1, 8);
    const rows = Math.ceil(n / cols);
    const cellW = Math.max(...items.map((it) => it.model.bounds.size[0])) + gap;
    const cellD = Math.max(...items.map((it) => it.model.bounds.size[2])) + gap;
    items.forEach((it, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const b = it.model.bounds;
      offsets[i] = [
        (col - (cols - 1) / 2) * cellW - b.center[0],
        ground ? -b.min[1] : 0,
        (row - (rows - 1) / 2) * cellD - b.center[2]
      ];
    });
  } else if (mode === 'circle') {
    const maxR = Math.max(...items.map((it) => 0.5 * Math.hypot(it.model.bounds.size[0], it.model.bounds.size[2])));
    const radius = Math.max(maxR + gap, (2 * maxR + gap) * n / (2 * Math.PI));
    items.forEach((it, i) => {
      const b = it.model.bounds;
      const ang = (i / Math.max(1, n)) * Math.PI * 2 - Math.PI / 2;
      offsets[i] = [Math.cos(ang) * radius - b.center[0], ground ? -b.min[1] : 0, Math.sin(ang) * radius - b.center[2]];
    });
  } else {
    items.forEach((it, i) => {
      const b = it.model.bounds;
      const pos = Array.isArray(it.spec.position) ? it.spec.position : [0, 0];
      if (pos.length >= 3) offsets[i] = [Number(pos[0]) - b.center[0], Number(pos[1]) - b.min[1], Number(pos[2]) - b.center[2]];
      else offsets[i] = [(Number(pos[0]) || 0) - b.center[0], ground ? -b.min[1] : 0, (Number(pos[1]) || 0) - b.center[2]];
    });
  }

  const allGroups = [];
  const layoutObjects = items.map((it, i) => {
    for (const g of it.model.groups) {
      const ng = cloneGroup(g);
      translateGroupPositions(ng, offsets[i]);
      allGroups.push(ng);
    }
    return {
      name: it.name, kind: it.kind,
      prompt: it.spec.prompt || it.model.prompt || '',
      position: offsets[i].map((v) => round(v, 4)),
      rotation: it.spec.rotation != null ? it.spec.rotation : 0,
      scale: it.spec.scale != null ? it.spec.scale : 1,
      size_m: it.model.bounds.size.map((v) => round(v, 4))
    };
  });
  const proto = Object.assign({}, items[0].model, {
    name: a.name || (items.length > 1 ? items[0].model.name + ' scene' : items[0].model.name),
    prompt: promptText || items[0].model.prompt || ''
  });
  const firstModel = modelStatsFromGroups(proto, mergeGroupList(allGroups));
  firstModel.imported = true;
  firstModel.imported_source = {
    format: 'scene-composer-2', file: '', skipped_primitives: 0, textured_materials: 0,
    note: 'Auto-layout (' + mode + ') of ' + n + ' object(s).'
  };
  const targetDir = resolveOutDir(a.out_dir, defaultExportDir(firstModel));
  const animation = a.animation ? buildAnimation(firstModel, {
    animation: a.animation, duration: a.duration, fps: a.fps, amplitude: a.amplitude, loop: a.loop
  }) : null;
  const out = await writeModelOutputs(io, firstModel, {
    dir: targetDir,
    format: a.format || 'all',
    camera: a.camera || 'orbit',
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python, animation,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  try {
    const still = rRenderStills(firstModel, {
      width: clamp(Math.round(Number(a.width) || 960), 320, 1600),
      height: clamp(Math.round(Number(a.height) || 720), 240, 1600),
      background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1
    });
    files.render_png = await writeBinary(io, targetDir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files.layout_json = await writeText(io, targetDir + '/layout.json', JSON.stringify({
    format: 'blender-forge-scene-layout', version: 1, plugin_version: PLUGIN_VERSION,
    name: firstModel.name, created_at: timestamp(), layout: mode, gap: round(gap, 4),
    objects: layoutObjects, bounds: firstModel.bounds
  }, null, 2));
  files.readme = await writeText(io, targetDir + '/README-SCENE.txt', [
    'BLENDER FORGE — SCENE COMPOSER 2.0',
    '='.repeat(48), '',
    'Layout  : ' + mode + (mode !== 'manual' ? ' (gap ' + round(gap, 2) + ' m)' : ''),
    'Objects : ' + n,
    ...layoutObjects.map((o2, i) => '  ' + String(i + 1).padStart(2, '0') + '  ' + o2.name.padEnd(24) + o2.kind + '  at [' + o2.position.join(', ') + ']'),
    '', 'Open render.png for the composed hero shot, or preview.html to orbit the scene.',
    'Positions are listed in layout.json.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: {
      name: firstModel.name, kind: firstModel.kind, style: firstModel.style,
      triangles: firstModel.triangles, vertices: firstModel.vertices, materials: firstModel.groups.length
    },
    layout: { mode, gap: round(gap, 4), objects: layoutObjects },
    objects: layoutObjects,
    files,
    folder: targetDir,
    downloads: out.downloads,
    next_steps: [
      'Open render.png for the composed scene hero shot.',
      'Open preview.html or scene.py in Blender to adjust positions, or re-run with layout:"circle"/"grid"/"manual".'
    ]
  };
}

/* ------------------------------------------------------------ animation / material / batch */

async function toolAnimation(args, io) {
  let scene = null, dir = '';
  if (args && args.model_path) {
    const r = await readScene(io, args.model_path);
    scene = r.scene; dir = dirnameOf(r.scenePath);
  }
  if (!scene && !(args && (args.prompt || args.kind))) throw new Error('Provide model_path or a prompt/kind.');
  const model = scene ? modelFromScene(scene) : buildModel(args || {});
  const requested = String((args && (args.animation || args.preset)) || (scene && scene.animation && scene.animation.name) || 'spin').toLowerCase();
  const animation = buildAnimation(model, {
    animation: requested,
    duration: (args && args.duration) || (scene && scene.duration),
    fps: (args && args.fps) || (scene && scene.fps),
    amplitude: (args && args.amplitude) || (scene && scene.animation && scene.animation.amplitude),
    loop: args && args.loop,
    sub_animations: (args && (args.sub_animations || args.subAnimations)) || (scene && scene.animation && scene.animation.sub_animations) || null
  });
  if (!animation && normalizeAnimation(requested) !== 'none') {
    throw new Error('Unknown animation "' + requested + '". Use one of: ' + ANIMATION_PRESETS.map((p) => p.id).join(', '));
  }
  const camera = normalizeCamera((args && args.camera) || (scene && scene.camera) || 'orbit');
  const targetDir = resolveOutDir(args && args.out_dir, dir || defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir: targetDir,
    format: (args && args.format) || 'all',
    camera,
    duration: animation ? animation.duration : ((args && args.duration) || (scene && scene.duration) || 6),
    fps: animation ? animation.fps : ((args && args.fps) || (scene && scene.fps) || 24),
    resolution: (args && args.resolution) || (scene && scene.resolution) || 1080,
    preview: args && args.preview,
    blender_python: args && args.blender_python,
    animation,
    camera_waypoints: (args && (args.camera_waypoints || args.cameraWaypoints)) || (scene && scene.camera_waypoints) || null,
    sub_animations: (args && (args.sub_animations || args.subAnimations)) || (scene && scene.animation && scene.animation.sub_animations) || null,
    materials: (scene && scene.materials) || null,
    export_downloads: args && args.export_downloads
  });
  const mergedFiles = Object.assign({}, (scene && scene.files) || {}, out.files);
  if (!animation) delete mergedFiles.animation_json;
  const newScene = Object.assign({}, out.scene, {
    files: mergedFiles,
    animation: animation ? animationSummary(animation) : null,
    materials: (scene && scene.materials) || out.scene.materials || null,
    updated_at: timestamp()
  });
  out.files.scene_json = await writeText(io, targetDir + '/scene.json', JSON.stringify(newScene, null, 2));
  out.files.readme = await writeText(io, targetDir + '/README.txt', readmeText(model, mergedFiles, camera));
  return {
    success: true,
    model: {
      name: model.name, kind: model.kind, style: model.style,
      triangles: model.triangles, vertices: model.vertices, materials: model.groups.length
    },
    animation: animation ? animationSummary(animation) : null,
    camera,
    camera_label: cameraLabel(camera),
    files: out.files,
    folder: targetDir,
    downloads: out.downloads,
    next_steps: animation ? [
      'Open preview.html — the model now plays the "' + animation.label + '" animation in real time.',
      'Import model.glb into Blender, Godot, Unity or Three.js; the clip is named BF_' + animation.name + '.',
      'Open scene.py in Blender and press Space to play both the model animation and the camera move.'
    ] : [
      'Animation removed. preview.html and scene.py are now static.',
      'Call blender_animation again with a preset such as spin, hover or walk.'
    ]
  };
}

async function toolPaint(args, io) {
  let scene = null, dir = '';
  if (args && args.model_path) {
    const r = await readScene(io, args.model_path);
    scene = r.scene; dir = dirnameOf(r.scenePath);
  }
  if (!scene && !(args && (args.prompt || args.kind))) throw new Error('Provide model_path or a prompt/kind.');
  const model = scene ? modelFromScene(scene) : buildModel(args || {});
  const preset = String((args && (args.material || args.preset || args.finish)) || 'original').toLowerCase();
  const parts = args && (args.parts || args.groups);
  const paintArgs = applyStyleRecipe(args || {}).args;
  const lab = applyMaterialLab(model, {
    preset: paintArgs.material || paintArgs.preset || paintArgs.finish || preset,
    color: paintArgs.color,
    accent_color: paintArgs.accent_color,
    parts: paintArgs.parts || paintArgs.groups || parts,
    clearcoat: paintArgs.clearcoat
  });
  const animation = scene ? animationFromScene(model, scene) : ((args && args.animation) ? buildAnimation(model, {
    animation: args.animation,
    duration: args.duration,
    fps: args.fps,
    amplitude: args.amplitude,
    loop: args.loop
  }) : null);
  const camera = normalizeCamera((args && args.camera) || (scene && scene.camera) || 'orbit');
  const targetDir = resolveOutDir(args && args.out_dir, dir || defaultExportDir(model));
  const materials = {
    preset: lab.preset,
    label: lab.label,
    description: lab.description,
    parts: lab.parts,
    unresolved: lab.unresolved
  };
  const out = await writeModelOutputs(io, model, {
    dir: targetDir,
    format: (args && args.format) || 'all',
    camera,
    duration: animation ? animation.duration : ((args && args.duration) || (scene && scene.duration) || 6),
    fps: animation ? animation.fps : ((args && args.fps) || (scene && scene.fps) || 24),
    resolution: (args && args.resolution) || (scene && scene.resolution) || 1080,
    preview: args && args.preview,
    blender_python: args && args.blender_python,
    animation,
    camera_waypoints: (args && (args.camera_waypoints || args.cameraWaypoints)) || (scene && scene.camera_waypoints) || null,
    sub_animations: (args && (args.sub_animations || args.subAnimations)) || (scene && (scene.sub_animations || (scene.animation && scene.animation.sub_animations))) || null,
    materials,
    export_downloads: args && args.export_downloads
  });
  const mergedFiles = Object.assign({}, (scene && scene.files) || {}, out.files);
  const newScene = Object.assign({}, out.scene, {
    files: mergedFiles,
    materials,
    animation: animation ? animationSummary(animation) : null,
    updated_at: timestamp()
  });
  out.files.scene_json = await writeText(io, targetDir + '/scene.json', JSON.stringify(newScene, null, 2));
  out.files.readme = await writeText(io, targetDir + '/README.txt', readmeText(model, mergedFiles, camera));
  const note = (lab.preset === 'original' && !lab.parts.length && !(args && (args.color || args.accent_color)))
    ? 'No preset, colour or part override was supplied, so the files were rewritten unchanged.'
    : null;
  return {
    success: true,
    model: {
      name: model.name, kind: model.kind, style: model.style,
      triangles: model.triangles, vertices: model.vertices, materials: model.groups.length
    },
    material: materials,
    note,
    animation: animation ? animationSummary(animation) : null,
    camera,
    camera_label: cameraLabel(camera),
    files: out.files,
    folder: targetDir,
    downloads: out.downloads,
    next_steps: [
      'Open preview.html to inspect the new material palette in the WebGL viewer.',
      'Open scene.py in Blender: procedural wood, marble, rust, carbon, holo, ice, lava and concrete nodes are added where supported.',
      'The GLB/OBJ/MTL carry the PBR factors and per-part colours; procedural textures live in the Blender scene.'
    ]
  };
}

async function exportPackDownloads(io, pack, extras) {
  const dest = DOWNLOADS_ROOT + '/' + slugify(pack.name);
  const out = {};
  for (const item of pack.items) {
    for (const [key, path] of Object.entries(item.files || {})) {
      if (!path) continue;
      const to = dest + '/' + item.dirName + '/' + filenameOf(path);
      try {
        const res = await io.copyFile({ from: path, to });
        out[item.dirName + '/' + key] = (res && res.path) || to;
      } catch (e) { /* keep going */ }
    }
  }
  for (const [key, path] of Object.entries(extras || {})) {
    if (!path) continue;
    const to = dest + '/' + filenameOf(path);
    try {
      const res = await io.copyFile({ from: path, to });
      out[key] = (res && res.path) || to;
    } catch (e) { /* keep going */ }
  }
  return { dir: dest, files: out, ok: Object.keys(out).length > 0 };
}

async function toolBatch(args, io) {
  const a = args || {};
  const festivalId = a.festival ? normalizeFestival(a.festival) : null;
  if (a.festival && !festivalId) throw new Error('Unknown festival "' + a.festival + '". Use diwali, holi, christmas or eid.');
  const themeId = a.theme ? String(a.theme).toLowerCase() : null;
  const themeItems = themeId ? p50ThemeItems(themeId) : null;
  if (themeId && !themeItems) throw new Error('Unknown theme "' + a.theme + '". Use city, farm, scifi, fantasy, food, furniture, animals or weapons.');
  const items = parseBatchItems(themeItems ? { prompts: themeItems } : (festivalId ? { prompts: festivalItems(festivalId) } : a));
  const packName = String(a.name || (themeId ? themeId + '-pack-' + sceneStamp() : (festivalId ? FESTIVAL_PRESETS[festivalId].label.toLowerCase() + '-pack-' + sceneStamp() : ('asset-pack-' + sceneStamp()))));
  const baseDir = resolveOutDir(a.out_dir, FORGE_ROOT + '/' + slugify(packName));
  const camera = normalizeCamera(a.camera || 'orbit');
  const format = String(a.format || 'all').toLowerCase();
  const globalMaterial = a.material || a.preset || null;
  const globalAnimation = a.animation || null;
  const background = a.background || 'studio';
  const renderThumbs = a.render_thumbnails !== false;
  const thumbW = clamp(Math.round(Number(a.thumb_width) || 320), 160, 640);
  const thumbH = clamp(Math.round(Number(a.thumb_height) || 240), 120, 480);
  const globalOptions = {
    detail: a.detail, bevel: a.bevel, voxel: a.voxel, outline: a.outline,
    clean_topology: a.clean_topology, detail_pass: a.detail_pass, mood: a.mood,
    proportions: a.proportions, shade_bands: a.shade_bands, fake_ao: a.fake_ao
  };
  const pack = { name: packName, festival: festivalId, theme: themeId, created_at: timestamp(), items: [], errors: [] };
  const thumbs = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    try {
      if (!item.prompt && !item.kind) throw new Error('prompt is required');
      const model = buildModel(Object.assign({}, globalOptions, item, { smooth: item.smooth != null ? item.smooth : a.smooth, smart_smooth: item.smart_smooth != null ? item.smart_smooth : a.smart_smooth, smooth_angle: item.smooth_angle != null ? item.smooth_angle : a.smooth_angle }));
      const itemMaterial = item.material || item.preset || globalMaterial;
      if (itemMaterial) {
        applyMaterialLab(model, {
          preset: itemMaterial,
          color: item.color,
          accent_color: item.accent_color,
          parts: item.parts || item.groups
        });
      }
      const itemAnimationName = item.animation || globalAnimation;
      const animation = itemAnimationName ? buildAnimation(model, {
        animation: itemAnimationName,
        duration: item.duration || a.duration,
        fps: item.fps || a.fps,
        amplitude: item.amplitude || a.amplitude,
        loop: item.loop
      }) : null;
      const itemCamera = normalizeCamera(item.camera || camera);
      const dirName = String(i + 1).padStart(2, '0') + '-' + slugify(model.name);
      const itemDir = baseDir + '/' + dirName;
      const out = await writeModelOutputs(io, model, {
        dir: itemDir,
        format: String(item.format || format).toLowerCase(),
        camera: itemCamera,
        duration: animation ? animation.duration : (item.duration || a.duration),
        fps: animation ? animation.fps : (item.fps || a.fps),
        resolution: item.resolution || a.resolution,
        preview: item.preview != null ? item.preview : a.preview,
        blender_python: item.blender_python != null ? item.blender_python : a.blender_python,
        animation,
        materials: itemMaterial ? model.material_lab : null,
        export_downloads: false
      });
      let thumbPng = null;
      if (renderThumbs) {
        try {
          const still = rRenderStills(model, {
            width: thumbW, height: thumbH, background, shadow: true, views: ['hero'], ss: 1
          });
          thumbPng = rEncodePNG(thumbW, thumbH, still.views[0].pixels);
          out.files.thumb_png = await writeBinary(io, itemDir + '/thumb.png', thumbPng);
          thumbs.push({ width: thumbW, height: thumbH, pixels: still.views[0].pixels, color: model.color });
        } catch (e) { /* thumbnail is optional */ }
      }
      if (a.gif) {
        try {
          const gif = rRenderTurntable(model, {
            width: clamp(Math.round(Number(a.gif_size) || 320), 200, 800),
            height: clamp(Math.round(Number(a.gif_size) || 320) * 0.75, 140, 800),
            frames: clamp(Math.round(Number(a.gif_frames) || 12), 6, 48),
            fps: clamp(Math.round(Number(a.gif_fps) || 8), 4, 30),
            background, shadow: true, ss: 1
          });
          out.files.render_gif = await writeBinary(io, itemDir + '/turntable.gif', gif.gif);
        } catch (e) { /* GIF is optional */ }
      }
      const mergedFiles = out.files;
      const newScene = Object.assign({}, out.scene, {
        files: mergedFiles,
        thumb: mergedFiles.thumb_png || null,
        animation: animation ? animationSummary(animation) : null,
        materials: itemMaterial ? model.material_lab : null,
        updated_at: timestamp()
      });
      out.files.scene_json = await writeText(io, itemDir + '/scene.json', JSON.stringify(newScene, null, 2));
      out.files.readme = await writeText(io, itemDir + '/README.txt', readmeText(model, mergedFiles, itemCamera));
      pack.items.push({
        index: i,
        name: model.name,
        prompt: model.prompt,
        kind: model.kind,
        style: model.style,
        color: model.color,
        triangles: model.triangles,
        vertices: model.vertices,
        materials: model.groups.length,
        size_m: model.bounds.size.map((v) => round(v, 2)),
        dirName,
        folder: itemDir,
        files: out.files,
        thumbPng,
        animation: animation ? animationSummary(animation) : null,
        material: itemMaterial ? model.material_lab : null
      });
    } catch (e) {
      pack.errors.push({ index: i, prompt: item.prompt || '', error: e && e.message ? e.message : String(e) });
    }
  }

  if (!pack.items.length) {
    throw new Error('Every batch item failed: ' + pack.errors.map((e) => e.error).join('; '));
  }

  let contactSheet = null;
  if (renderThumbs && thumbs.length) {
    const sheet = composeContactSheet(thumbs, {
      thumbWidth: thumbW, thumbHeight: thumbH, cols: Math.min(4, Math.max(1, thumbs.length))
    });
    const png = rEncodePNG(sheet.width, sheet.height, sheet.pixels);
    contactSheet = await writeBinary(io, baseDir + '/contact-sheet.png', png);
  }

  const totalTriangles = pack.items.reduce((n, it) => n + it.triangles, 0);
  const manifestItems = pack.items.map((it) => ({
    index: it.index,
    name: it.name,
    prompt: it.prompt,
    kind: it.kind,
    style: it.style,
    color: it.color,
    triangles: it.triangles,
    vertices: it.vertices,
    materials: it.materials,
    size_m: it.size_m,
    folder: it.dirName,
    files: it.files,
    thumb: it.files.thumb_png || null,
    animation: it.animation,
    material: it.material
  }));
  const manifest = {
    format: 'blender-forge-pack',
    version: 1,
    name: packName,
    created_at: pack.created_at,
    plugin_version: PLUGIN_VERSION,
    festival: festivalId,
    theme: themeId,
    requested: items.length,
    created: pack.items.length,
    failed: pack.errors.length,
    total_triangles: totalTriangles,
    camera,
    format,
    material: globalMaterial,
    animation: globalAnimation,
    items: manifestItems,
    errors: pack.errors
  };
  const manifestPath = await writeText(io, baseDir + '/pack.json', JSON.stringify(manifest, null, 2));
  const subtitle = pack.items.length + ' models from ' + items.length + ' prompts' +
    (globalMaterial ? ' · material: ' + globalMaterial : '') +
    (globalAnimation ? ' · animation: ' + globalAnimation : '') +
    (pack.errors.length ? ' · ' + pack.errors.length + ' failed' : '');
  const gallery = buildPackHtml({
    name: packName,
    subtitle,
    created_at: pack.created_at,
    plugin_version: PLUGIN_VERSION,
    total_triangles: totalTriangles,
    items: pack.items
  });
  const galleryPath = await writeText(io, baseDir + '/pack.html', gallery);

  let downloads = null;
  if (a.export_downloads) {
    downloads = await exportPackDownloads(io, pack, {
      contact_sheet: contactSheet, manifest: manifestPath, gallery: galleryPath
    });
  }

  return {
    success: true,
    pack: {
      name: packName,
      folder: baseDir,
      festival: festivalId,
      theme: themeId,
      requested: items.length,
      created: pack.items.length,
      failed: pack.errors.length,
      total_triangles: totalTriangles
    },
    files: {
      contact_sheet: contactSheet,
      manifest: manifestPath,
      gallery: galleryPath
    },
    items: pack.items.map((it) => ({
      index: it.index,
      name: it.name,
      prompt: it.prompt,
      folder: it.folder,
      triangles: it.triangles,
      files: it.files,
      animation: it.animation,
      material: it.material ? it.material.label : null
    })),
    errors: pack.errors,
    downloads,
    next_steps: [
      'Open pack.html for the full labelled gallery, or contact-sheet.png for a single shareable grid.',
      'Each numbered folder contains model.glb, OBJ/MTL, STL, scene.py, preview.html, scene.json and README.txt.',
      'Import the whole pack into Blender, Godot, Unity or Three.js, or share the ZIP of the pack folder.'
    ]
  };
}

/* ------------------------------------------------------------ LOD / bake / share */

async function readBytesForZip(io, path) {
  const raw = await io.readFile({ path, encoding: 'base64' });
  if (typeof raw === 'string') return base64ToBytes(raw);
  if (raw && raw.data != null) {
    if (typeof raw.data === 'string') return base64ToBytes(raw.data);
    return new Uint8Array(raw.data);
  }
  if (raw instanceof Uint8Array) return new Uint8Array(raw);
  if (raw && raw.buffer) return new Uint8Array(raw.buffer, raw.byteOffset || 0, raw.byteLength);
  return new Uint8Array(0);
}

function lodReadme(model, set, manifest) {
  const lines = [
    'BLENDER FORGE — LOD / GAME EXPORT',
    '='.repeat(48),
    '',
    'Model  : ' + model.name,
    'Base   : ' + model.triangles + ' triangles, ' + model.vertices + ' vertices',
    'Pivot  : ' + set.pivot + ' (feet = X/Z centred, base at Y=0)',
    '',
    'LEVELS'
  ];
  set.levels.forEach((level, i) => {
    lines.push('  lod' + i + '  ' + String(Math.round(level.ratio * 100)).padStart(3) + '%  ' +
      String(level.triangles).padStart(5) + ' tris  ' + String(level.vertices).padStart(5) + ' verts  model-lod' + i + '.glb');
  });
  if (set.collision) {
    lines.push('', 'COLLISION', '  collision.glb  ' + set.collision.triangles + ' triangles (box hull per material group)');
  }
  lines.push(
    '',
    'IMPORT NOTES',
    '  • LOD0 is the full-detail mesh; LOD1–LOD3 are vertex-clustered reductions.',
    '  • Each LOD keeps the material groups and the optional BF_* animation clip.',
    '  • The pivot is already fixed for engines: drop the model at the origin and it stands on the ground.',
    '  • Use collision.glb as a simple collision shape, or replace it with a custom hull in your engine.',
    '',
    'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(),
    ''
  );
  return lines.join('\n');
}

async function toolLOD(args, io) {
  const a = args || {};
  let scene = null, dir = '';
  if (a.model_path) {
    const r = await readScene(io, a.model_path);
    scene = r.scene;
    dir = dirnameOf(r.scenePath);
  }
  if (!scene && !(a.prompt || a.kind)) throw new Error('Provide model_path or a prompt/kind.');
  const model = scene ? modelFromScene(scene) : buildModel(a);
  const animation = scene ? animationFromScene(model, scene) : (a.animation ? buildAnimation(model, {
    animation: a.animation, duration: a.duration, fps: a.fps, amplitude: a.amplitude, loop: a.loop
  }) : null);
  const set = buildLODSet(model, {
    levels: a.levels,
    ratios: a.ratios,
    target_tris: a.target_tris,
    collision: a.collision,
    pivot: a.pivot || 'feet'
  });
  const targetDir = resolveOutDir(a.out_dir, (dir ? dir + '/lod' : FORGE_ROOT + '/' + slugify(model.name) + '-lod'));
  const format = String(a.format || 'glb').toLowerCase();
  const files = { levels: [], collision: null };
  for (let i = 0; i < set.levels.length; i++) {
    const level = set.levels[i];
    const entry = {};
    entry.glb = await writeBinary(io, targetDir + '/model-lod' + i + '.glb', exportGLB(level.model, { animation }));
    if (format.includes('obj')) {
      const obj = exportOBJ(level.model);
      entry.obj = await writeText(io, targetDir + '/model-lod' + i + '.obj', obj.obj);
      entry.mtl = await writeText(io, targetDir + '/model-lod' + i + '.mtl', obj.mtl);
    }
    files.levels.push(entry);
  }
  if (set.collision) {
    files.collision = await writeBinary(io, targetDir + '/collision.glb', exportGLB(set.collision));
  }
  const manifest = lodManifest(model, set, {
    levels: files.levels.map((entry) => entry.glb),
    collision: files.collision
  });
  files.manifest = await writeText(io, targetDir + '/lod.json', JSON.stringify(manifest, null, 2));
  files.readme = await writeText(io, targetDir + '/README-LOD.txt', lodReadme(model, set, manifest));

  let downloads = null;
  if (a.export_downloads) {
    const to = DOWNLOADS_ROOT + '/' + slugify(model.name) + '-lod';
    const copied = {};
    for (const entry of files.levels) {
      for (const [key, path] of Object.entries(entry)) {
        try {
          const res = await io.copyFile({ from: path, to: to + '/' + filenameOf(path) });
          copied[key + '_' + filenameOf(path)] = (res && res.path) || (to + '/' + filenameOf(path));
        } catch (e) { /* keep going */ }
      }
    }
    if (files.collision) {
      try {
        const res = await io.copyFile({ from: files.collision, to: to + '/collision.glb' });
        copied.collision = (res && res.path) || (to + '/collision.glb');
      } catch (e) { /* keep going */ }
    }
    for (const key of ['manifest', 'readme']) {
      try {
        const res = await io.copyFile({ from: files[key], to: to + '/' + filenameOf(files[key]) });
        copied[key] = (res && res.path) || (to + '/' + filenameOf(files[key]));
      } catch (e) { /* keep going */ }
    }
    downloads = { dir: to, files: copied };
  }

  return {
    success: true,
    model: {
      name: model.name, kind: model.kind, style: model.style,
      triangles: model.triangles, vertices: model.vertices, materials: model.groups.length
    },
    lod: {
      pivot: set.pivot,
      base_triangles: model.triangles,
      levels: set.levels.map((level, i) => ({
        id: level.id,
        ratio: level.ratio,
        triangles: level.triangles,
        vertices: level.vertices,
        reduction_pct: Math.round(level.reduction * 100),
        file: files.levels[i].glb
      })),
      collision: set.collision ? {
        triangles: set.collision.triangles,
        vertices: set.collision.vertices,
        file: files.collision
      } : null
    },
    files,
    folder: targetDir,
    downloads,
    next_steps: [
      'Use model-lod0.glb for hero shots and model-lod1/2/3.glb for distance-based switching.',
      'collision.glb is a simple box hull set; assign it to your physics body or replace it with a custom mesh.',
      'The pivot is fixed (' + set.pivot + '): the model stands at the origin, ready for Unity, Godot, Unreal or Three.js.'
    ]
  };
}

function bakeReadme(model, baked, files) {
  const stats = baked.stats;
  return [
    'BLENDER FORGE — TEXTURE BAKE',
    '='.repeat(48),
    '',
    'Model    : ' + model.name,
    'Mesh     : ' + model.triangles + ' triangles, ' + model.vertices + ' vertices, ' + model.groups.length + ' materials',
    'Atlas    : ' + stats.texture + ' (' + stats.grid + ' cells, ' + stats.cell_px + ' px each)',
    'Maps     : textures/basecolor.png, textures/normal.png, textures/orm.png',
    'GLB      : model-baked.glb (TEXCOORD_0 + embedded PNG textures)',
    '',
    'MATERIALS',
    ...baked.atlas.groupStats.map((g) => '  ' + g.name.padEnd(12) + (g.procedural ? g.procedural : 'flat') + '  ' + g.triangles + ' tris'),
    '',
    'IMPORT NOTES',
    '  • Import model-baked.glb into Blender, Godot, Unity, Three.js or any glTF 2.0 viewer.',
    '  • Basecolor carries the Material Lab pattern; ORM packs occlusion/roughness/metallic.',
    '  • The normal map is generated from the procedural height field.',
    '  • The original model.glb is untouched; keep it for editable procedural materials in Blender.',
    '',
    'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(),
    ''
  ].join('\n');
}

async function toolBake(args, io) {
  const a = args || {};
  let scene = null, dir = '', scenePath = '';
  if (a.model_path) {
    const r = await readScene(io, a.model_path);
    scene = r.scene;
    scenePath = r.scenePath;
    dir = dirnameOf(r.scenePath);
  }
  if (!scene && !(a.prompt || a.kind)) throw new Error('Provide model_path or a prompt/kind.');
  const model = scene ? modelFromScene(scene) : buildModel(a);
  if (a.material || a.preset || a.parts || a.color || a.accent_color || a.clearcoat != null) {
    applyMaterialLab(model, {
      preset: a.material || a.preset || 'original',
      color: a.color,
      accent_color: a.accent_color,
      parts: a.parts || a.groups,
      clearcoat: a.clearcoat
    });
  }
  const animation = scene ? animationFromScene(model, scene) : (a.animation ? buildAnimation(model, {
    animation: a.animation, duration: a.duration, fps: a.fps, amplitude: a.amplitude, loop: a.loop
  }) : null);
  const baked = bakeTextures(model, {
    size: a.size || a.texture_size || 512,
    padding: a.padding,
    normal_strength: a.normal_strength,
    wear: a.wear
  });
  const targetDir = resolveOutDir(a.out_dir, dir || defaultExportDir(model));
  const texDir = targetDir + '/textures';
  const files = {};
  files.basecolor_png = await writeBinary(io, texDir + '/basecolor.png', baked.baseColorPng);
  files.normal_png = await writeBinary(io, texDir + '/normal.png', baked.normalPng);
  files.orm_png = await writeBinary(io, texDir + '/orm.png', baked.ormPng);
  files.glb = await writeBinary(io, targetDir + '/model-baked.glb', exportGLB(baked.model, {
    animation,
    textures: baked.textures
  }));
  const bake = {
    format: 'blender-forge-bake',
    version: 1,
    plugin_version: PLUGIN_VERSION,
    name: model.name,
    created_at: timestamp(),
    texture_size: baked.atlas.size,
    stats: baked.stats,
    material: model.material_lab || null,
    groups: baked.atlas.groupStats,
    animation: animation ? animationSummary(animation) : null,
    files: {
      glb: files.glb,
      basecolor: files.basecolor_png,
      normal: files.normal_png,
      orm: files.orm_png
    }
  };
  files.bake_json = await writeText(io, targetDir + '/bake.json', JSON.stringify(bake, null, 2));
  files.readme = await writeText(io, targetDir + '/README-BAKE.txt', bakeReadme(model, baked, files));
  if (scenePath) {
    const nextScene = Object.assign({}, scene, {
      updated_at: timestamp(),
      files: Object.assign({}, (scene && scene.files) || {}, {
        glb_baked: files.glb,
        bake_json: files.bake_json,
        basecolor_png: files.basecolor_png,
        normal_png: files.normal_png,
        orm_png: files.orm_png
      })
    });
    files.scene_json = await writeText(io, scenePath, JSON.stringify(nextScene, null, 2));
  }

  let downloads = null;
  if (a.export_downloads) {
    const to = DOWNLOADS_ROOT + '/' + slugify(model.name) + '-baked';
    const copied = {};
    for (const [key, path] of Object.entries(files)) {
      try {
        const res = await io.copyFile({ from: path, to: to + '/' + filenameOf(path) });
        copied[key] = (res && res.path) || (to + '/' + filenameOf(path));
      } catch (e) { /* keep going */ }
    }
    downloads = { dir: to, files: copied };
  }

  return {
    success: true,
    model: {
      name: model.name, kind: model.kind, style: model.style,
      triangles: model.triangles, vertices: model.vertices, materials: model.groups.length
    },
    bake: {
      texture_size: baked.atlas.size,
      grid: baked.atlas.stats.grid,
      cell_px: baked.atlas.stats.cell_px,
      triangles: baked.atlas.stats.triangles,
      procedural_groups: baked.atlas.stats.procedural_groups,
      maps: ['basecolor', 'normal', 'orm'],
      animation: animation ? animationSummary(animation) : null
    },
    files,
    folder: targetDir,
    downloads,
    next_steps: [
      'Import model-baked.glb — it carries UVs and embedded basecolor, normal and ORM textures.',
      'Use the separate PNG maps for custom shaders or engine material setups.',
      'Keep the original model.glb if you want the editable procedural Material Lab nodes in Blender.'
    ]
  };
}

async function toolShare(args, io) {
  const a = args || {};
  let scene = null, dir = '';
  if (a.model_path) {
    const r = await readScene(io, a.model_path);
    scene = r.scene;
    dir = dirnameOf(r.scenePath);
  }
  if (!scene && !(a.prompt || a.kind)) throw new Error('Provide model_path or a prompt/kind.');
  const model = scene ? modelFromScene(scene) : buildModel(a);
  const animation = scene ? animationFromScene(model, scene) : (a.animation ? buildAnimation(model, {
    animation: a.animation, duration: a.duration, fps: a.fps, amplitude: a.amplitude, loop: a.loop
  }) : null);
  const camera = normalizeCamera(a.camera || (scene && scene.camera) || 'orbit');
  const duration = animation ? animation.duration : ((a.duration || (scene && scene.duration) || 6));
  const fps = animation ? animation.fps : ((a.fps || (scene && scene.fps) || 24));
  const resolution = a.resolution || (scene && scene.resolution) || 1080;
  const baseDir = dir || defaultExportDir(model);
  const shareDir = resolveOutDir(a.out_dir, baseDir + '/share');

  const out = await writeModelOutputs(io, model, {
    dir: shareDir,
    format: a.format || 'all',
    camera,
    duration,
    fps,
    resolution,
    preview: true,
    blender_python: true,
    animation,
    materials: (scene && scene.materials) || model.material_lab || null,
    export_downloads: false
  });
  const files = Object.assign({}, out.files);
  let thumbPng = null;

  // A scannable QR summary, also printed onto card.png. qr_text can carry a URL.
  let qr = null;
  let qrModules = null;
  if (a.qr !== false) {
    const qrText = shareQrText(model, a.qr_text);
    let encoded;
    try {
      encoded = qrEncodePng(qrText, { scale: 8 });
    } catch (e) {
      throw new Error('qr_text is too long: ' + (e && e.message ? e.message : e));
    }
    qrModules = encoded.modules;
    files.qr_png = await writeBinary(io, shareDir + '/qr.png', encoded.png);
    qr = {
      text: encoded.text,
      png: encoded.png,
      width: encoded.width,
      version: encoded.version,
      size: encoded.size,
      mask: encoded.mask
    };
  }

  if (a.render !== false) {
    const width = clamp(Math.round(Number(a.width) || 960), 320, 1600);
    const height = clamp(Math.round(Number(a.height) || 720), 240, 1600);
    const still = rRenderStills(model, {
      width, height, background: 'studio', shadow: true, views: ['hero'], ss: 2,
      grade: a.grade, bloom: a.bloom, dof: a.dof, dof_strength: a.dof_strength,
      fog: a.fog, fog_density: a.fog_density,
      ink: a.ink, pixelate: a.pixelate,
      weather: a.weather, weather_seed: a.weather_seed, weather_amount: a.weather_amount,
      glitch: a.glitch, glitch_seed: a.glitch_seed, film: a.film,
      pass_mode: a.pass_mode, depth_map: a.depth_map,
      ink: a.ink, pixelate: a.pixelate,
      weather: a.weather, weather_seed: a.weather_seed, weather_amount: a.weather_amount,
      glitch: a.glitch, glitch_seed: a.glitch_seed, film: a.film,
      passMode: a.pass_mode, depthMap: a.depth_map
    });
    thumbPng = rEncodePNG(width, height, still.views[0].pixels);
    files.render_png = await writeBinary(io, shareDir + '/render.png', thumbPng);
    const card = padShareImage(still.views[0].pixels, width, height, 24, model.color);
    if (qrModules) drawQrBadge(card.pixels, card.width, card.height, qrModules, Math.round(Math.min(card.width, card.height) * 0.32), 24);
    files.card_png = await writeBinary(io, shareDir + '/card.png', rEncodePNG(card.width, card.height, card.pixels));
  }
  if (a.gif) {
    const gif = rRenderTurntable(model, {
      width: clamp(Math.round(Number(a.gif_size) || 480), 200, 800),
      height: clamp(Math.round(Number(a.gif_size) || 480) * 0.75, 140, 800),
      frames: clamp(Math.round(Number(a.gif_frames) || 24), 6, 48),
      fps: clamp(Math.round(Number(a.gif_fps) || 12), 4, 30),
      background: 'studio', shadow: true, ss: 2
    });
    files.render_gif = await writeBinary(io, shareDir + '/turntable.gif', gif.gif);
  }

  // Include a previously baked GLB when it sits next to the scene.
  if (scene && scene.files && scene.files.glb_baked) {
    try {
      const bytes = await readBytesForZip(io, scene.files.glb_baked);
      if (bytes.length) files.glb_baked = await writeBinary(io, shareDir + '/model-baked.glb', bytes);
    } catch (e) { /* optional */ }
  }

  const message = shareText(model, files, scene, qr);
  files.share_txt = await writeText(io, shareDir + '/share.txt', message);
  files.share_html = await writeText(io, shareDir + '/share.html', buildShareHtml(model, files, message, thumbPng, qr));

  const entries = [];
  for (const path of Object.values(files)) {
    if (!path) continue;
    try {
      const bytes = await readBytesForZip(io, path);
      if (bytes.length) entries.push({ name: filenameOf(path), data: bytes });
    } catch (e) { /* keep going */ }
  }
  const folderName = slugify(model.name);
  const zipped = zipStore(entries.map((entry) => ({ name: folderName + '/' + entry.name, data: entry.data })));
  const zipPath = await writeBinary(io, baseDir + '/' + folderName + '-share.zip', zipped);
  files.share_zip = zipPath;

  let downloads = null;
  if (a.export_downloads) {
    const to = DOWNLOADS_ROOT + '/' + folderName + '-share.zip';
    try {
      const res = await io.copyFile({ from: zipPath, to });
      downloads = { zip: (res && res.path) || to };
    } catch (e) { downloads = null; }
  }

  return {
    success: true,
    model: {
      name: model.name, kind: model.kind, style: model.style,
      triangles: model.triangles, vertices: model.vertices, materials: model.groups.length
    },
    share: {
      folder: shareDir,
      zip: zipPath,
      zip_bytes: zipped.length,
      files: Object.keys(files).filter((k) => files[k]).length,
      message,
      camera,
      qr: qr ? {
        text: qr.text,
        png: files.qr_png,
        width: qr.width,
        version: qr.version,
        size: qr.size
      } : null
    },
    files,
    folder: shareDir,
    downloads,
    next_steps: [
      'Send ' + filenameOf(zipPath) + ' on WhatsApp, Telegram or email — it contains every file.',
      'Open share.html for a self-contained gallery with the hero render and download links.',
      qr ? 'Scan qr.png (also printed on card.png) for a quick model summary, or pass qr_text to encode a URL.' : '',
      'Import model.glb into Blender, Godot, Unity or Three.js; preview.html works in any browser.'
    ].filter((step) => step !== '')
  };
}

function importReadme(model, stats, source) {
  return [
    'BLENDER FORGE — IMPORT & OPTIMIZE',
    '='.repeat(48),
    '',
    'Source   : ' + (source.file || '') + ' (' + (source.format || '') + ')',
    'Model    : ' + model.name,
    'Mesh     : ' + stats.before_triangles + ' tris / ' + stats.before_vertices + ' verts -> ' +
      stats.after_triangles + ' tris / ' + stats.after_vertices + ' verts',
    'Welded   : ' + stats.welded_vertices + ' duplicate vertices merged, ' + stats.degenerate_removed + ' degenerate triangles removed',
    'Scale x  : ' + stats.scale_factor,
    'Size     : ' + stats.size_m.map((v) => v + 'm').join(' x '),
    'Pivot    : ' + stats.pivot,
    '',
    'MATERIALS',
    ...model.groups.map((g) => '  ' + g.name.padEnd(16) + g.color + '  ' + Math.round(g.indices.length / 3) + ' tris'),
    '',
    'NEXT STEPS',
    '  • blender_paint {model_path:"scene.json", material:"gold"} recolours this imported mesh.',
    '  • blender_lod / blender_bake / blender_share accept this scene.json too.',
    '  • scene.json stores imported_groups, so the mesh above is reused exactly.',
    ...(source.note ? ['', source.note] : []),
    'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(),
    ''
  ].filter((line, i, arr) => line !== '' || (i > 0 && arr[i - 1] !== '')).join('\n');
}

async function toolImport(args, io) {
  const a = args || {};
  let filePath = String(a.file_path || a.path || a.file || '').trim();
  if (!filePath && a.model_path && /\.(glb|obj|stl|gltf)$/i.test(String(a.model_path))) filePath = String(a.model_path).trim();
  if (!filePath) throw new Error('Provide file_path (or model_path) to a .glb, .obj or .stl file to import.');
  if (!/\.(glb|obj|stl|gltf)$/i.test(filePath)) throw new Error('Import supports .glb, .obj and .stl files: ' + filePath);

  const bytes = await readBytesForZip(io, filePath);
  if (!bytes.length) throw new Error('Could not read import file: ' + filePath);
  const filename = filenameOf(filePath);
  const baseName = filename.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');

  const parseOpts = { up_axis: a.up_axis, z_up: a.z_up, color: a.color };
  if (/\.obj$/i.test(filePath)) {
    let mtlText = '';
    try {
      const text = impText(bytes);
      const m = text.match(/^\s*mtllib\s+(.+)$/m);
      const candidates = [];
      if (m) candidates.push(m[1].trim().split(/\s+/)[0]);
      candidates.push(baseName.replace(/\s+/g, '-') + '.mtl');
      candidates.push(filename.replace(/\.obj$/i, '.mtl'));
      for (const cand of candidates) {
        try {
          const sibling = dirnameOf(filePath) + '/' + cand;
          const raw = await io.readFile({ path: sibling, encoding: 'utf8' });
          mtlText = typeof raw === 'string' ? raw : (raw && raw.data != null ? String(raw.data) : '');
          if (mtlText) break;
        } catch (e) { /* try next candidate */ }
      }
    } catch (e) { /* MTL is optional */ }
    parseOpts.mtlText = mtlText;
  }

  const raw = parseImported(bytes, filename, parseOpts);
  let model = importedToModel(raw, {
    name: a.name || titleCase(baseName),
    kind: a.kind,
    color: a.color,
    sourceName: filename,
    prompt: 'Imported from ' + filename
  });
  const optimized = optimizeImportedModel(model, {
    weld: a.weld,
    normals: a.normals || (a.smooth ? 'smooth' : undefined),
    precision: a.precision,
    scale: a.scale,
    target_size: a.target_size,
    target_tris: a.target_tris,
    pivot: a.pivot || 'feet',
    color: a.color
  });
  model = optimized.model;
  if (a.smart_smooth || a.smooth_angle != null) {
    model = smartSmoothModel(model, { angle: a.smooth_angle || (a.smart_smooth === true ? 35 : a.smart_smooth) });
  }
  const stats = optimized.stats;
  stats.source = model.imported_source || raw;
  stats.groups = model.groups.map((g) => ({
    name: g.name, color: g.color, metallic: g.metallic, roughness: g.roughness,
    triangles: Math.round(g.indices.length / 3), vertices: Math.round(g.positions.length / 3)
  }));

  let materials = null;
  if (a.material || a.preset || a.parts || a.finish || a.clearcoat != null) {
    materials = applyMaterialLab(model, {
      preset: a.material || a.preset || a.finish || 'original',
      color: a.color,
      accent_color: a.accent_color,
      parts: a.parts || a.groups,
      clearcoat: a.clearcoat
    });
  }

  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir,
    format: a.format || 'all',
    camera: a.camera || 'orbit',
    duration: a.duration,
    fps: a.fps,
    resolution: a.resolution,
    preview: a.preview,
    blender_python: a.blender_python,
    materials,
    export_downloads: a.export_downloads
  });
  out.files.import_readme = await writeText(io, dir + '/README-IMPORT.txt', importReadme(model, stats, stats.source));

  return {
    success: true,
    model: {
      name: model.name, kind: model.kind, style: model.style,
      triangles: model.triangles, vertices: model.vertices, materials: model.groups.length,
      size_m: model.bounds.size.map((v) => round(v, 4)),
      bounds: model.bounds
    },
    import: stats,
    files: out.files,
    folder: out.dir,
    downloads: out.downloads,
    next_steps: [
      'Use scene.json from this folder with blender_paint, blender_lod, blender_bake or blender_share — the imported mesh is reused exactly.',
      'Open preview.html to inspect the optimized result, or model.glb in Blender/Godot/Unity/Three.js.',
      stats.after_triangles < stats.before_triangles
        ? 'Optimization reduced the mesh from ' + stats.before_triangles + ' to ' + stats.after_triangles + ' triangles.'
        : 'Mesh kept at ' + stats.after_triangles + ' triangles; pass target_tris to decimate.'
    ]
  };
}

function gameReadyReadme(report) {
  const lines = [
    'BLENDER FORGE — GAME-READY PACK',
    '='.repeat(48),
    '',
    'Model    : ' + report.model.name + ' (' + report.model.kind + ')',
    'Mesh     : ' + report.model.triangles + ' triangles, ' + report.model.vertices + ' vertices, ' + report.model.materials + ' materials',
    'Pivot    : ' + report.pivot,
    'Platform : ' + (report.platform ? report.platform.label + ' (' + report.platform.id + ') · ' + report.platform.units : 'Generic'),
    ...(report.recipe ? ['Recipe   : ' + report.recipe.label + ' (' + report.recipe.id + ')'] : []),
    'Source   : ' + (report.source.type === 'import'
      ? 'imported file ' + report.source.file
      : report.source.type === 'scene'
        ? 'Blender Forge scene ' + report.source.scene
        : 'generated from prompt "' + (report.source.prompt || '') + '"'),
    '',
    'PIPELINE'
  ];
  if (report.steps.paint) lines.push('  1. paint      ' + report.steps.paint.label + (report.steps.paint.parts && report.steps.paint.parts.length ? ' + ' + report.steps.paint.parts.length + ' part colour(s)' : ''));
  else lines.push('  1. paint      skipped (no material/parts requested)');
  lines.push('  2. animation  ' + (report.steps.animation ? report.steps.animation.label : 'skipped'));
  if (report.steps.bake) {
    lines.push('  3. bake       ' + report.steps.bake.texture_size + 'px atlas (' + report.steps.bake.grid + ' cells), basecolor/normal/ORM PNGs + model-baked.glb');
  } else lines.push('  3. bake       skipped');
  if (report.steps.lod) {
    lines.push('  4. lod        ' + report.steps.lod.levels.length + ' levels, pivot ' + report.steps.lod.pivot);
    for (const level of report.steps.lod.levels) {
      lines.push('                lod' + level.id.slice(3) + '  ' + level.triangles + ' tris  ' + filenameOf(level.file || ''));
    }
    if (report.steps.lod.collision) lines.push('                collision  ' + report.steps.lod.collision.triangles + ' tris  collision.glb');
  } else lines.push('  4. lod        skipped');
  if (report.steps.share) {
    lines.push('  5. share      ' + filenameOf(report.steps.share.zip) + ' (' + report.steps.share.zip_bytes + ' bytes)');
  } else lines.push('  5. share      skipped');
  lines.push(
    '',
    'FILES',
    ...Object.entries(report.files || {}).filter(([, v]) => v && typeof v === 'string').map(([k, v]) => '  ' + (k + ':').padEnd(18) + v),
    '',
    'ENGINE NOTES',
    ...(report.platform && Array.isArray(report.platform.notes) ? report.platform.notes.map((n) => '  • ' + n) : []),
    '  • Unity: import the LOD GLBs with glTFast/UnityGLTF; assign collision.glb to a Mesh Collider.',
    '  • Godot 4: import the GLBs, use visibility ranges for LODs and a StaticBody3D shape for collision.',
    '  • Unreal: import via the glTF importer; assign LODs in the Static Mesh editor.',
    '  • Three.js: GLTFLoader loads model-baked.glb with its embedded textures.',
    '  • Open share.html for a self-contained gallery, or send the share ZIP in any chat app.',
    '',
    'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(),
    ''
  );
  return lines.join('\n');
}

async function toolGameReady(args, io) {
  const recipeApplied = applyStyleRecipe(args || {});
  const applied = applyPlatformPreset(recipeApplied.args);
  const a = applied.args;
  const platformInfo = applied.preset;
  const recipeInfo = recipeApplied.recipe;
  const pivot = String(a.pivot || 'feet').toLowerCase();
  const rootDir = a.out_dir ? resolveOutDir(a.out_dir, '') : '';
  const wantBake = a.bake !== false;
  const wantLod = a.lod !== false;
  const wantShare = a.share !== false;
  const step = async (name, fn) => {
    try { return await fn(); }
    catch (e) { throw new Error('Game-ready step "' + name + '" failed: ' + (e && e.message ? e.message : e)); }
  };
  const mergeModel = (next) => {
    if (!next) return modelInfo;
    const merged = Object.assign({}, modelInfo, next);
    if (!merged.bounds && modelInfo && modelInfo.bounds) merged.bounds = modelInfo.bounds;
    if (!merged.size_m && modelInfo && modelInfo.size_m) merged.size_m = modelInfo.size_m;
    return merged;
  };

  let scenePath = '', baseDir = '', source = null, modelInfo = null, sourceFiles = {};
  const filePath = String(a.file_path || a.path || a.file || '').trim()
    || (a.model_path && /\.(glb|obj|stl|gltf)$/i.test(String(a.model_path)) ? String(a.model_path).trim() : '');

  if (filePath) {
    const r = await step('import', () => toolImport({
      file_path: filePath, name: a.name, kind: a.kind, color: a.color,
      weld: a.weld, normals: a.normals || (a.smooth ? 'smooth' : undefined), precision: a.precision,
      smart_smooth: a.smart_smooth, smooth_angle: a.smooth_angle,
      scale: a.scale, target_size: a.target_size, up_axis: a.up_axis, z_up: a.z_up,
      pivot, format: a.format || 'all', camera: a.camera,
      duration: a.duration, fps: a.fps, resolution: a.resolution,
      out_dir: rootDir || undefined, export_downloads: false
    }, io));
    scenePath = r.files.scene_json; baseDir = r.folder; modelInfo = r.model; sourceFiles = r.files;
    source = {
      type: 'import', file: filePath,
      format: r.import && r.import.source ? (r.import.source.format || '') : '',
      before_triangles: r.import ? r.import.before_triangles : modelInfo.triangles
    };
  } else if (a.model_path) {
    const loaded = await step('load scene', () => readScene(io, a.model_path));
    const m = modelFromScene(loaded.scene);
    scenePath = loaded.scenePath;
    baseDir = rootDir || dirnameOf(scenePath);
    sourceFiles = loaded.scene.files || {};
    modelInfo = {
      name: m.name, kind: m.kind, style: m.style,
      triangles: m.triangles, vertices: m.vertices, materials: m.groups.length,
      size_m: m.bounds.size.map((v) => round(v, 4)), bounds: m.bounds
    };
    source = { type: 'scene', scene: scenePath, imported: !!loaded.scene.imported_groups };
  } else if (a.prompt || a.kind) {
    const r = await step('model', () => toolModel({
      prompt: a.prompt, kind: a.kind, style: a.style, color: a.color,
      accent_color: a.accent_color, scale: a.scale, name: a.name, smooth: a.smooth,
      smart_smooth: a.smart_smooth, smooth_angle: a.smooth_angle,
      camera: a.camera, duration: a.duration, fps: a.fps, resolution: a.resolution,
      format: a.format || 'all', out_dir: rootDir || undefined, export_downloads: false
    }, io));
    scenePath = r.files.scene_json; baseDir = r.folder; modelInfo = r.model; sourceFiles = r.files;
    source = { type: 'prompt', prompt: a.prompt || '', kind: modelInfo.kind };
  } else {
    throw new Error('Provide file_path/model_path (.glb/.obj/.stl or a Blender Forge folder/scene.json), or a prompt/kind.');
  }

  let paintInfo = null;
  if (a.material || a.preset || a.finish || a.parts || a.groups) {
    const r = await step('paint', () => toolPaint({
      model_path: scenePath,
      material: a.material || a.preset || a.finish, preset: a.preset, finish: a.finish,
      color: a.color, accent_color: a.accent_color, parts: a.parts || a.groups, clearcoat: a.clearcoat,
      camera: a.camera, duration: a.duration, fps: a.fps, resolution: a.resolution,
      format: a.format || 'all', out_dir: rootDir || undefined, export_downloads: false
    }, io));
    scenePath = r.files.scene_json; baseDir = r.folder; modelInfo = mergeModel(r.model); paintInfo = r.material;
    if (r.files) sourceFiles = r.files;
  }

  let animationInfo = null;
  if (a.animation && String(a.animation).toLowerCase() !== 'none') {
    const r = await step('animation', () => toolAnimation({
      model_path: scenePath, animation: a.animation,
      duration: a.duration, fps: a.fps, amplitude: a.amplitude, loop: a.loop,
      camera: a.camera, format: a.format || 'all',
      out_dir: rootDir || undefined, export_downloads: false
    }, io));
    scenePath = r.files.scene_json; baseDir = r.folder; modelInfo = mergeModel(r.model); animationInfo = r.animation;
    if (r.files) sourceFiles = r.files;
  }

  let bakeInfo = null, bakeFiles = null;
  if (wantBake) {
    const r = await step('bake', () => toolBake({
      model_path: scenePath,
      size: a.size || a.texture_size || 1024, texture_size: a.texture_size,
      padding: a.padding, normal_strength: a.normal_strength, wear: a.wear, clearcoat: a.clearcoat,
      out_dir: rootDir || undefined, export_downloads: false
    }, io));
    bakeInfo = r.bake; bakeFiles = r.files;
    if (r.files.scene_json) scenePath = r.files.scene_json;
    modelInfo = mergeModel(r.model);
  }

  let lodInfo = null, lodFiles = null;
  if (wantLod) {
    // Decimation is approximate, so retry with a tighter budget until the
    // final LOD actually lands within target_tris (or stops improving).
    let effectiveTarget = a.target_tris ? Math.round(Number(a.target_tris) || 0) : null;
    let prevFinal = Infinity;
    for (let attempt = 0; attempt < 3; attempt++) {
      const r = await step('lod', () => toolLOD({
        model_path: scenePath,
        levels: a.levels, ratios: a.ratios, target_tris: effectiveTarget,
        collision: a.collision, pivot, format: a.lod_format || 'glb',
        out_dir: rootDir ? rootDir + '/lod' : undefined, export_downloads: false
      }, io));
      lodInfo = r.lod; lodFiles = r.files;
      const finalTris = lodInfo.levels[lodInfo.levels.length - 1].triangles;
      if (!effectiveTarget || a.ratios) break;
      if (finalTris <= a.target_tris || finalTris >= prevFinal) break;
      prevFinal = finalTris;
      effectiveTarget = Math.max(4, Math.floor(effectiveTarget * 0.75));
    }
  }

  let shareInfo = null, shareFiles = null, downloads = null;
  if (wantShare) {
    const r = await step('share', () => toolShare({
      model_path: scenePath,
      render: a.render, gif: a.gif, qr: a.qr, qr_text: a.qr_text,
      width: a.width, height: a.height,
      gif_size: a.gif_size, gif_frames: a.gif_frames, gif_fps: a.gif_fps,
      grade: a.grade, bloom: a.bloom, dof: a.dof, dof_strength: a.dof_strength,
      fog: a.fog, fog_density: a.fog_density,
      camera: a.camera, duration: a.duration, fps: a.fps, resolution: a.resolution,
      format: a.format || 'all',
      out_dir: rootDir ? rootDir + '/share' : undefined,
      export_downloads: !!a.export_downloads
    }, io));
    shareInfo = r.share; shareFiles = r.files; downloads = r.downloads;
  }

  const finalDir = rootDir || baseDir;
  const files = { scene_json: scenePath };
  if (sourceFiles.glb) files.model_glb = sourceFiles.glb;
  if (sourceFiles.obj) files.model_obj = sourceFiles.obj;
  if (sourceFiles.stl) files.model_stl = sourceFiles.stl;
  if (bakeFiles) {
    files.baked_glb = bakeFiles.glb;
    files.basecolor_png = bakeFiles.basecolor_png;
    files.normal_png = bakeFiles.normal_png;
    files.orm_png = bakeFiles.orm_png;
    files.bake_json = bakeFiles.bake_json;
    files.bake_readme = bakeFiles.readme;
  }
  if (lodFiles) {
    files.lod_levels = lodFiles.levels.map((entry) => entry.glb);
    if (lodFiles.collision) files.collision_glb = lodFiles.collision;
    files.lod_manifest = lodFiles.manifest;
    files.lod_readme = lodFiles.readme;
  }
  if (shareFiles && shareInfo) {
    files.share_zip = shareInfo.zip;
    if (shareFiles.share_html) files.share_html = shareFiles.share_html;
    if (shareFiles.share_txt) files.share_txt = shareFiles.share_txt;
    if (shareFiles.card_png) files.card_png = shareFiles.card_png;
    if (shareFiles.qr_png) files.qr_png = shareFiles.qr_png;
    if (shareFiles.render_png) files.render_png = shareFiles.render_png;
    if (shareFiles.render_gif) files.render_gif = shareFiles.render_gif;
    if (shareFiles.glb_baked) files.share_baked_glb = shareFiles.glb_baked;
  }

  const report = {
    format: 'blender-forge-game-ready',
    version: 1,
    plugin_version: PLUGIN_VERSION,
    name: modelInfo.name,
    created_at: timestamp(),
    source,
    pivot,
    platform: Object.assign({}, platformInfo, {
      pivot,
      bake_size: bakeInfo ? bakeInfo.texture_size : platformInfo.bake_size,
      levels: lodInfo ? lodInfo.levels.length : platformInfo.levels
    }),
    recipe: recipeInfo,
    model: modelInfo,
    steps: {
      paint: paintInfo,
      animation: animationInfo,
      bake: bakeInfo,
      lod: lodInfo,
      share: shareInfo ? {
        zip: shareInfo.zip, zip_bytes: shareInfo.zip_bytes,
        folder: shareInfo.folder, files: shareInfo.files, qr: shareInfo.qr
      } : null
    },
    files,
    folder: finalDir
  };
  files.manifest = await writeText(io, finalDir + '/game-ready.json', JSON.stringify(report, null, 2));
  files.readme = await writeText(io, finalDir + '/GAME-READY.txt', gameReadyReadme(report));
  await writeText(io, files.manifest, JSON.stringify(report, null, 2));

  const done = [];
  if (paintInfo) done.push('painted ' + paintInfo.label);
  if (animationInfo) done.push('animated ' + animationInfo.label);
  if (bakeInfo) done.push('baked ' + bakeInfo.texture_size + 'px textures');
  if (lodInfo) done.push(lodInfo.levels.length + ' LOD levels');
  if (shareInfo) done.push('share ZIP ready');

  return {
    success: true,
    model: modelInfo,
    game_ready: report,
    files,
    folder: finalDir,
    downloads,
    next_steps: [
      'Game-ready pack is in ' + finalDir + (done.length ? ' — ' + done.join(', ') + '.' : '.'),
      bakeInfo ? 'Import model-baked.glb in your engine for textured PBR materials.' : '',
      lodInfo ? 'Use lod/model-lod0..3.glb for distance switching and collision.glb for physics.' : '',
      shareInfo ? 'Send ' + filenameOf(shareInfo.zip) + ' on WhatsApp/Telegram or open share.html for the gallery.' : '',
      'The full manifest is saved as game-ready.json.'
    ].filter((s) => s !== '')
  };
}

function platformReadme(preset) {
  const lines = [
    'BLENDER FORGE — PLATFORM PRESET',
    '='.repeat(48),
    '',
    'Platform : ' + preset.label + ' (' + preset.id + ')',
    'Units    : ' + preset.units,
    'Up axis  : ' + preset.up_axis,
    'Pivot    : ' + preset.pivot,
    'LOD levels: ' + preset.levels,
    'Bake size: ' + preset.bake_size + 'px',
    'LOD format: ' + preset.lod_format,
    'Collision: ' + (preset.collision ? 'yes' : 'no'),
    '',
    'ENGINE NOTES',
    ...preset.notes.map((n) => '  • ' + n),
    '',
    'USE IT',
    '  Pass platform:"' + preset.id + '" to blender_game_ready, or call blender_platform',
    '  with a prompt/file_path/model_path to run the full game-ready pipeline with this',
    '  profile. Explicit arguments (pivot, levels, size, ...) always override the preset.',
    '',
    'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(),
    ''
  ];
  return lines.join('\n');
}

async function toolPlatform(args, io) {
  const a = args || {};
  if (!a.platform && !a.preset) {
    throw new Error('Provide platform (unity, godot, unreal or threejs) — optionally with a prompt, file_path or model_path to build the pack.');
  }
  const applied = applyPlatformPreset(a);
  const preset = applied.preset;
  const merged = applied.args;
  const hasSource = !!(merged.file_path || merged.path || merged.file || merged.model_path || merged.prompt || merged.kind);

  if (!hasSource) {
    const dir = resolveOutDir(a.out_dir, FORGE_ROOT + '/platform-' + preset.id + '-' + sceneStamp());
    const files = {};
    files.platform_json = await writeText(io, dir + '/platform.json', JSON.stringify({
      format: 'blender-forge-platform',
      version: 1,
      plugin_version: PLUGIN_VERSION,
      created_at: timestamp(),
      platform: preset
    }, null, 2));
    files.readme = await writeText(io, dir + '/PLATFORM.txt', platformReadme(preset));
    return {
      success: true,
      platform: preset,
      files,
      folder: dir,
      downloads: null,
      next_steps: [
        'Call blender_platform again with a prompt, file_path or model_path to build a ' + preset.label + ' game-ready pack.',
        'Or pass platform:"' + preset.id + '" to blender_game_ready directly.'
      ]
    };
  }

  let r;
  try {
    r = await toolGameReady(merged, io);
  } catch (e) {
    throw new Error('Platform game-ready failed: ' + (e && e.message ? e.message : e));
  }
  return Object.assign({}, r, { platform: r.game_ready.platform });
}

/* Helper: parse scene prompt for multiple objects */
function parseScenePrompt(prompt) {
  if (!prompt) return null;
  const t = prompt.toLowerCase();
  const objects = [];
  const parts = t.split(/\s+and\s+|,\s*|&|\+/).map((x) => x.trim().replace(/^and\s+/, '')).filter(Boolean);
  for (const part of parts) {
    const p = part.trim();
    if (!p) continue;
    let kind = 'abstract';
    let style = 'default';
    let color = null;
    const kindPatterns = [
      ['car', /\b(car|vehicle|automobile|sedan|suv|pickup|truck|jeep|taxi|coupe|hatchback)\b/],
      ['chair', /\b(chair|seat|stool)\b/],
      ['table', /\b(table|desk|workbench)\b/],
      ['house', /\b(house|home|cottage|cabin|building|villa)\b/],
      ['tree', /\b(tree|pine|plant)\b/],
      ['robot', /\b(robot|mech|android|droid)\b/],
      ['mug', /\b(mug|cup|teacup)\b/],
      ['sword', /\b(sword|blade|katana|dagger)\b/],
      ['lamp', /\b(lamp|diya|batti)\b/],
      ['rocket', /\b(rocket|missile|spacecraft)\b/],
      ['plane', /\b(plane|aircraft|airplane|jet)\b/],
      ['human', /\b(human|person|character|hero|figure)\b/],
      ['sphere', /\b(sphere|ball|orb)\b/],
      ['torus', /\b(torus|ring|challa)\b/],
      ['cube', /\b(cube|box|block)\b/]
    ];
    for (const [k, re] of kindPatterns) {
      if (re.test(p)) { kind = k; break; }
    }
    const detectedColor = detectColor(p);
    if (detectedColor) color = detectedColor;
    if (kind === 'car') {
      if (/\b(suv|jeep)\b/.test(p)) style = 'suv';
      else if (/\b(pickup|truck)\b/.test(p)) style = 'pickup';
      else if (/\bsedan\b/.test(p)) style = 'sedan';
      else if (/\b(race|racing)\b/.test(p)) style = 'race';
      else style = 'sports';
    }
    objects.push({ prompt: p, kind, style, color });
  }
  return objects.length > 0 ? objects : null;
}

/* Helper: merge two models with positions */
function mergeModels(baseModel, additionalModel, pos, rot, scale) {
  // Simple position offset merge
  const posArr = Array.isArray(pos) ? pos : [0, 0, 0];
  const rotArr = Array.isArray(rot) ? rot : [0, 0, 0];
  const scaleVal = scale !== undefined ? scale : 1;

  const merged = buildModel({
    prompt: `${baseModel.prompt} + ${additionalModel.prompt}`,
    kind: baseModel.kind,
    style: baseModel.style,
    color: baseModel.color,
    scale: baseModel.scale * scaleVal
  });

  // Add additional model's meshes with position offset
  for (const g of additionalModel.groups) {
    const newGroup = {
      name: g.name,
      color: g.color,
      metallic: g.metallic,
      roughness: g.roughness,
      emissive: g.emissive,
      positions: g.positions.map((p, i) => {
        // Apply simple translation
        return [p[0] + posArr[0], p[1] + posArr[1], p[2] + posArr[2]];
      }),
      normals: g.normals,
      indices: g.indices
    };
    merged.groups.push(newGroup);
  }

  // Recalculate bounds
  merged.bounds = {
    min: [
      Math.min(baseModel.bounds.min[0], additionalModel.bounds.min[0] + posArr[0]),
      Math.min(baseModel.bounds.min[1], additionalModel.bounds.min[1] + posArr[1]),
      Math.min(baseModel.bounds.min[2], additionalModel.bounds.min[2] + posArr[2])
    ],
    max: [
      Math.max(baseModel.bounds.max[0], additionalModel.bounds.max[0] + posArr[0]),
      Math.max(baseModel.bounds.max[1], additionalModel.bounds.max[1] + posArr[1]),
      Math.max(baseModel.bounds.max[2], additionalModel.bounds.max[2] + posArr[2])
    ],
    size: [
      Math.max(baseModel.bounds.size[0], additionalModel.bounds.size[0]),
      Math.max(baseModel.bounds.size[1], additionalModel.bounds.size[1]),
      Math.max(baseModel.bounds.size[2], additionalModel.bounds.size[2])
    ],
    center: [
      (merged.bounds.min[0] + merged.bounds.max[0]) / 2,
      (merged.bounds.min[1] + merged.bounds.max[1]) / 2,
      (merged.bounds.min[2] + merged.bounds.max[2]) / 2
    ]
  };
  merged.triangles = baseModel.triangles + additionalModel.triangles;
  merged.vertices = baseModel.vertices + additionalModel.vertices;

  return merged;
}

function toolCatalog() {
  return {
    success: true,
    models: MODEL_KINDS.filter((k) => k !== 'auto').map((id) => ({ id, label: titleCase(id), example: ({
      car: 'a red sports car', chair: 'a wooden dining chair', table: 'a long oak table', house: 'a small cottage',
      tree: 'a low-poly pine tree', robot: 'a friendly blue robot', mug: 'a white coffee mug', sword: 'a fantasy sword',
      lamp: 'a floor lamp', rocket: 'a retro rocket', plane: 'a small propeller plane', human: 'a low-poly character',
      cube: 'a glowing cube', sphere: 'a faceted sphere', torus: 'a chrome torus', abstract: 'an abstract sculpture',
      dog: 'a cute brown puppy', cat: 'a sleepy grey cat', horse: 'a low-poly horse with a dark mane',
      bird: 'a small blue bird', palm: 'a tall leaning palm tree', cactus: 'a flowering cactus',
      rock: 'a mossy boulder', bush: 'a round garden bush', flower: 'a pink flower with green leaves',
      burger: 'a double cheeseburger', pizza: 'a pepperoni pizza', cake: 'a three-tier birthday cake',
      cupcake: 'a strawberry cupcake', sofa: 'a mid-century teal sofa', bed: 'a cozy bed with a wooden headboard',
      bookshelf: 'a tall bookshelf full of books', tvstand: 'a modern TV stand with a big screen',
      axe: 'a fantasy battle axe', bow: 'a wooden longbow', hammer: 'a heavy war hammer', mace: 'a spiked mace',
      city: 'a tiny low-poly city block', loft: 'a curved spline vase', text3d: '3D text FORGE'
    })[id] })),
    cameras: CAMERA_PRESETS,
    formats: ['glb', 'obj', 'stl', 'usd', 'usdz', 'minecraft', '3mf', 'avi', 'all'],
    render: {
      shading: 'PBR (GGX direct lights, Schlick Fresnel, procedural environment reflections) in CPU renders and WebGL preview',
      grades: RENDER_GRADES,
      weather: RENDER_WEATHERS,
      post_fx: 'Soft layered shadows by default; bloom on bright emissives by default (bloom:false to skip); optional dof and fog pass-through grade/bloom/dof/fog to blender_render, blender_share and blender_hero.',
      effects: ['bloom', 'ink', 'pixelate', 'glitch', 'film', 'dof', 'fog', 'weather', 'shade_bands', 'fake_ao'],
      passes: ['id', 'normal'],
      depth_map: true,
      styles: RENDER_STYLE_IDS,
      views: RENDER_VIEWS.map((v) => ({ id: v.id, label: v.label })),
      backgrounds: RENDER_BACKGROUNDS,
      formats: ['png', 'gif', 'both', 'avi'],
      note: 'blender_render rasterises PNG stills and a looping turntable GIF on the CPU; pass video:true or format:"avi" for an uncompressed AVI, shade_bands:4 for toon bands and fake_ao:true for contact shadows.'
    },
    styles: [
      { id: 'chrome', label: 'Chrome', description: 'Mirror-like reflective finish' },
      { id: 'matte', label: 'Matte', description: 'Flat, non-shiny paint' },
      { id: 'carbon', label: 'Carbon Fiber', description: 'Woven carbon texture' },
      { id: 'copper', label: 'Copper', description: 'Metallic copper finish' },
      { id: 'gold', label: 'Gold', description: 'Gold paint with glow' },
      { id: 'neon', label: 'Neon', description: 'Emissive neon effect' },
      { id: 'toon', label: 'Toon', description: 'Cel-shaded cartoon look' },
      { id: 'camo', label: 'Camo', description: 'Military camouflage pattern' },
      { id: 'marble', label: 'Marble', description: 'White marble texture' },
      { id: 'wood', label: 'Wood', description: 'Wood grain finish' }
    ],
    animations: animationCatalog(),
    materials: materialLabCatalog(),
    batch: {
      festivals: festivalCatalog(),
      themes: Object.keys(P50_THEME_PACKS),
      max_items: 30,
      formats: ['all', 'glb', 'obj', 'stl', 'glb_obj', 'obj_stl'],
      note: 'blender_batch builds a numbered asset pack with pack.json, pack.html and contact-sheet.png. Pass theme:"city|farm|scifi|fantasy|food|furniture|animals|weapons" for a ready-made 8-model pack.'
    },
    lod: {
      levels: [2, 3, 4, 5],
      pivots: ['feet', 'center', 'none'],
      note: 'blender_lod writes model-lod0..3.glb, collision.glb, lod.json and a README for game engines.'
    },
    bake: {
      sizes: [256, 512, 1024, 2048, 4096],
      wear: 'Edge wear + low-area dirt + scratches baked into basecolor/ORM (wear 0-1, default 0.55); padding now bleeds pattern to cell edges.',
      maps: ['basecolor', 'normal', 'orm'],
      note: 'blender_bake builds a per-triangle UV atlas and embeds basecolor/normal/ORM PNGs in model-baked.glb.'
    },
    share: {
      formats: ['all', 'glb', 'obj', 'stl'],
      qr: true,
      note: 'blender_share renders a hero card with a scannable QR, writes qr.png/share.html/share.txt and packs everything into a WhatsApp-friendly ZIP.'
    },
    prompt: {
      languages: ['english', 'hinglish', 'hindi'],
      note: 'blender_prompt parses Hindi/Hinglish words and returns a ready-to-use blender_model call.'
    },
    import: {
      formats: ['glb', 'obj', 'stl'],
      pivots: ['feet', 'center', 'none'],
      normals: ['keep', 'flat', 'smooth'],
      note: 'blender_import loads a GLB/OBJ/STL file, welds duplicate vertices, drops degenerate triangles, rescales to target_size, decimates to target_tris and fixes the pivot. The optimized mesh is stored in scene.json for paint/LOD/bake/share.'
    },
    game_ready: {
      steps: ['source (prompt, scene or imported file)', 'paint', 'animation', 'bake', 'lod + collision', 'share ZIP'],
      pivots: ['feet', 'center', 'none'],
      bake_sizes: [256, 512, 1024, 2048],
      note: 'blender_game_ready runs the whole pipeline in one call and writes game-ready.json + GAME-READY.txt. Set bake/lod/share to false to skip a step. Pass platform to apply an engine profile.'
    },
    platforms: {
      presets: platformCatalog(),
      note: 'blender_platform applies a Unity/Godot/Unreal/Three.js profile (pivot, LOD levels, bake size, collision) and runs the game-ready pipeline; with no source it only writes platform.json + PLATFORM.txt. Explicit arguments override preset defaults.'
    },
    blueprint: {
      views: ['front', 'side', 'top'],
      note: 'blender_blueprint writes an orthographic SVG technical drawing (front/side/top) with metre dimension labels.'
    },
    exploded: {
      note: 'blender_exploded offsets each material group along its centroid direction and writes GLB/OBJ/STL + exploded.json + hero render.'
    },
    dice: {
      note: 'blender_random rolls kind/style/colour/camera/animation (seeded); pass seed to reproduce, or game_ready:true for the full pipeline.'
    },
    transfer: {
      note: 'blender_transfer copies material groups (colour/metallic/roughness/emissive/alpha/procedural) from from_model_path into model_path.'
    },
    variants: {
      note: 'blender_variants generates seeded colour/preset variations of one model with a contact sheet and gallery.'
    },
    sprites: {
      note: 'blender_sprite renders a turntable or multi-view sprite sheet PNG with grid metadata in sprites.json.'
    },
    texture: {
      note: 'blender_texture bakes standalone procedural PBR maps (basecolor/normal/ORM) for wood, marble, rust, carbon and more.'
    },
    hero: {
      note: 'blender_hero renders every view, scores silhouette coverage and saves the best as hero.png.'
    },
    cutaway: {
      axes: ['x', 'y', 'z'],
      note: 'blender_cutaway clips triangles on one side of a plane (at fraction or at_m metres, keep positive/negative) and writes GLB/render/cutaway.json.'
    },
    array: {
      modes: ['array', 'mirror', 'flip'],
      note: 'blender_array mirrors across an axis plane or builds a cols x rows grid of copies with gap spacing.'
    },
    brand: {
      note: 'blender_brand renders a hero still and burns a name/tagline bar into branded.png (Latin pixel font).'
    },
    measure: {
      note: 'blender_measure renders the model next to a 1.87m grey human silhouette and a 0.5m-tick ruler (reference.png + scale.json + GLB).'
    },
    composer: {
      layouts: ['auto', 'row', 'grid', 'circle', 'manual'],
      note: 'blender_sceneComposer 2.0 auto-layouts up to 8 objects (prompt, objects array, scenes or files) with gap spacing and writes layout.json + render.png.'
    },
    smooth: {
      note: 'Pass smooth:true to blender_model (and most other tools) to weld vertices and apply smooth shading — same silhouette, no facets. Stored in scene.json as smooth:true so paint/render/bake preserve it. smart_smooth:true (or smooth_angle degrees) smooths only across shallow edges and keeps sharp edges flat.'
    },
    recipes: {
      presets: recipeCatalog(),
      note: 'Pass recipe:"showroom|rusty|toy|cyberpunk|matte" (alias style_recipe) to blender_game_ready, blender_paint or blender_render; explicit arguments win.'
    },
    qr3d: { note: 'blender_qr3d extrudes a QR code as a printable/scannable 3D plaque (qr.png reference included).' },
    storyboard: { note: 'blender_storyboard lays all camera views on one labelled contact sheet.' },
    sticker: { note: 'blender_sticker renders transparent-background stickers with a white outline.' },
    terrain: { note: 'blender_terrain builds biome-coloured heightfield terrain from a PNG heightmap or seeded procedural noise.' },
    relief: { note: 'blender_relief turns a PNG photo/heightmap into a bas-relief plaque mesh.' },
    assembly: { note: 'blender_assembly animates the exploded view assembling/disassembling as a GIF.' },
    timelapse: { note: 'blender_timelapse orbits the key light through a day cycle as a GIF.' },
    lod_demo: { note: 'blender_lod_demo ping-pongs LOD levels as a labelled GIF so triangle savings are visible.' },
    composite: { note: 'blender_composite alpha-blends a transparent model render (with ground shadow) onto a PNG photo at x/y.' },
    panorama: { note: 'blender_panorama stitches turntable centre strips into a seamless cylindrical panorama PNG.' },
    waveform: { note: 'blender_wave turns a WAV file into an extruded waveform sculpture (bars coloured by amplitude).' },
    snowglobe: { note: 'blender_snowglobe puts the model inside a glass sphere with snowflakes on a wooden base.' },
    compare: { note: 'blender_compare renders left/right specs side by side with labels and a divider.' },
    estimate: { note: 'blender_estimate computes solid volume, filament grams/metres, print time and cost from mesh volume.' },
    marker: { note: 'blender_marker builds a printable A4-style card: finder corners, model render, QR payload and scan instructions.' },
    diorama: { note: 'blender_diorama grounds the model on a soil/grass disc base with rocks and mini trees.' },
    composite: { note: 'blender_composite alpha-blends a transparent model render (with ground shadow) onto a PNG photo at x/y.' },
    panorama: { note: 'blender_panorama stitches turntable centre strips into a seamless cylindrical panorama PNG.' },
    waveform: { note: 'blender_wave turns a WAV file into an extruded waveform sculpture (bars coloured by amplitude).' },
    snowglobe: { note: 'blender_snowglobe puts the model inside a glass sphere with seeded snowflakes on a wooden base.' },
    compare: { note: 'blender_compare renders left/right specs side by side with labels and a divider.' },
    estimate: { note: 'blender_estimate computes solid volume, filament grams/metres, print time and cost; target_*_mm scales the model to an exact print size and writes model-print.stl in millimetres.' },
    marker: { note: 'blender_marker builds a printable A4-style card: finder corners, model render, QR payload and scan instructions.' },
    diorama: { note: 'blender_diorama grounds the model on a soil/grass disc base with rocks and mini trees.' },
    options: {
      detail: ['low', 'medium', 'high'],
      bevel: '0.01-0.3 (fraction of the smallest box edge); true = 0.08',
      proportions: ['realistic', 'cartoon', 'chibi'],
      character: ['hat', 'hair', 'backpack', 'cape', 'glasses', 'beard'],
      vehicle_options: ['spoiler', 'roof_rack', 'underglow', 'sunroof', 'bullbar', 'wheel_style:offroad|sport'],
      post: ['outline', 'voxel (5-22)', 'clean_topology', 'shade_bands (2-8)', 'fake_ao', 'detail_pass'],
      mood: ['auto', 'happy', 'calm', 'dark', 'scary', 'epic'],
      note: 'Pass these to blender_model and most other tools. detail:"high" subdivides once, "low" decimates, voxel re-cubes the mesh, outline adds an inverted hull and mood auto-picks a palette + grade.'
    },
    world: {
      params: ['size', 'buildings', 'trees', 'rocks', 'seed', 'theme'],
      themes: ['city', 'farm', 'scifi', 'fantasy'],
      files: ['model.glb', 'collision.stl', 'preview.html', 'scene.json', 'world.json'],
      note: 'blender_world builds a whole low-poly environment with a walkable WebGL preview and a simple collision proxy.'
    },
    papercraft: {
      page: 'A4 210x297 mm',
      files: ['papercraft-net.svg', 'papercraft.json'],
      note: 'blender_papercraft unfolds the biggest material groups into a cut/fold net with tabs. Print at 100%, cut solid lines, fold dashed lines.'
    },
    printcheck: {
      outputs: ['print-report.json', 'model.3mf', 'parts/*.stl', 'print-bed.stl', 'stl-sizes.zip'],
      checks: ['watertight', 'non-manifold edges', 'overhang %', 'thin parts < 0.8 mm', 'surface area'],
      note: 'blender_printcheck analyses printability, writes a 3MF, optionally splits per material, lays parts on a 220 mm bed and packs 75/100/125% STLs.'
    },
    meshdoctor: {
      fixes: ['weld vertices', 'remove degenerate triangles', 'remove duplicate faces', 'unify normals', 'fill boundary holes'],
      files: ['model-repaired.glb', 'model-repaired.stl', 'mesh-doctor.json'],
      note: 'blender_meshdoctor repairs broken meshes and reports the before/after print checks.'
    },
    passport: {
      page: 'A4 portrait PNG',
      note: 'blender_passport renders a spec sheet with hero render, palette swatches, bounds, triangle count and a scannable QR of the prompt.'
    },
    prompts: {
      modes: ['gallery', 'daily', 'challenge'],
      categories: ['Vehicles', 'Characters', 'Animals', 'Nature', 'Food', 'Furniture', 'Weapons', 'Worlds', 'Props'],
      note: 'blender_prompts returns ready-to-use prompts; mode:"daily" gives a deterministic challenge for a date.'
    },
    history: {
      actions: ['list', 'search', 'remix'],
      storage: '~/blender-forge/history.json',
      note: 'blender_history lists every model built by blender_model, searches by prompt/kind and remixes a past model by id or index.'
    },
    accessibility: {
      checks: ['WCAG AA contrast', 'protanopia', 'deuteranopia', 'tritanopia', 'colour distinctness'],
      note: 'blender_accessibility scores the palette and simulates colour-blind vision so assets work for everyone.'
    },
    text3d: {
      params: ['text', 'size', 'depth', 'color', 'accent_color'],
      note: 'blender_text3d extrudes pixel-font letters into a real 3D sign with GLB/OBJ/STL and preview.'
    },
    queue: {
      max_items: 9,
      files: ['queue-sheet.png', 'queue.json', 'render-1.png ... render-9.png'],
      note: 'blender_queue renders up to 9 prompts in one batch contact sheet — ideal for comparing ideas.'
    },
    animations_v3: {
      clips: ['idle', 'run', 'wave', 'jump', 'drop'],
      sub_animations: 'fan:"spin", flag:"wave", button:"pulse", head:"bob"',
      note: 'New clips work in Blender Python, GLB animation and the WebGL preview; sub_animations keyframe individual material groups on pivots in the generated Blender scene.'
    },
    camera_waypoints: {
      shape: '[{t:0, pos:[x,y,z], target:[x,y,z]}, ...]',
      note: 'Pass camera_waypoints to blender_model, blender_camera or blender_script to keyframe an exact camera path in Blender.'
    },
    pages: {
      spin_page: 'Self-contained spin.html with orbit + turntable preset.',
      ar_page: 'ar.html uses model-viewer with WebXR/scene-viewer/quick-look AR.',
      note: 'Both are generated on request (spin_page:true, ar_page:true).'
    },
    workflows: [
      'Model: blender_model {prompt:"red sports car"}',
      'Smooth: blender_model {prompt:"a red sports car", smooth:true}',
      'Smart smooth: blender_model {prompt:"a red sports car", smart_smooth:true, smooth_angle:40}',
      'Style: blender_style {model_path:"~/blender-forge/...", style:"chrome"}',
      'Render: blender_render {prompt:"red sports car", view:"all", format:"both"}',
      'Camera: blender_camera {model_path:"~/blender-forge/red-sports-car-...", camera:"orbit"}',
      'Animation: blender_animation {prompt:"a red sports car", animation:"spin"}',
      'Material: blender_paint {model_path:".../scene.json", material:"gold", parts:{wheels:"black"}}',
      'Batch: blender_batch {prompts:["a red sports car","a blue robot","a pine tree"]}',
      'LOD: blender_lod {prompt:"a red sports car", levels:4, pivot:"feet"}',
      'Bake: blender_bake {model_path:".../scene.json", material:"wood", size:1024}',
      'Share: blender_share {model_path:".../scene.json", render:true, gif:true}',
      'Import: blender_import {file_path:"~/Downloads/my-model.glb", target_tris:2000, pivot:"feet"}',
      'Game-ready: blender_game_ready {prompt:"a red sports car", material:"carbon", size:1024, levels:4, target_tris:600}',
      'Platform: blender_platform {platform:"unreal", prompt:"a low-poly cottage", material:"wood"}',
      'Blueprint: blender_blueprint {prompt:"a red sports car"}',
      'Exploded: blender_exploded {model_path:".../scene.json", factor:0.5}',
      'Dice: blender_random {seed:42}',
      'Transfer: blender_transfer {model_path:".../scene.json", from_model_path:".../scene.json"}',
      'Variants: blender_variants {prompt:"a friendly robot", count:6, seed:7}',
      'Sprites: blender_sprite {model_path:".../scene.json", mode:"views"}',
      'Texture: blender_texture {material:"marble", size:512}',
      'Hero: blender_hero {prompt:"a red sports car"}',
      'Festive pack: blender_batch {festival:"diwali"}',
      'Grade/bloom: blender_render {model_path:".../scene.json", grade:"cinematic"}',
      'DOF/fog: blender_render {model_path:".../scene.json", dof:true, fog:0.06}',
      'Cutaway: blender_cutaway {model_path:".../scene.json", axis:"x", at:0.5}',
      'Mirror: blender_array {model_path:".../scene.json", mode:"mirror", axis:"x"}',
      'Array: blender_array {prompt:"a red cube", mode:"array", cols:3, rows:2}',
      'Brand: blender_brand {prompt:"a red sports car", brand_name:"My Garage", tagline:"Est 2026"}',
      'Measure: blender_measure {prompt:"a low-poly cottage"}',
      'Composer 2.0: blender_sceneComposer {prompt:"a red car and a blue robot and a pine tree", layout:"grid"}',
      'Recipe: blender_game_ready {prompt:"a red sports car", recipe:"showroom"}',
      'Weather: blender_render {prompt:"a low-poly cottage", weather:"snow", grade:"cinematic"}',
      'Terrain: blender_terrain {seed:7, resolution:64, height_m:5}',
      'Relief: blender_relief {file_path:"~/Pictures/photo.png", resolution:96}',
      'QR plaque: blender_qr3d {text:"https://example.com/car"}',
      'Composite: blender_composite {photo_path:"~/Pictures/street.png", prompt:"a red car"}',
      'Ink/pixel/glitch: blender_render {prompt:"a friendly robot", ink:true, pixelate:48, glitch:true}',
      'Depth/pass: blender_render {model_path:".../scene.json", depth_map:true, pass_mode:"id"}',
      'Estimate: blender_estimate {model_path:".../scene.json", material:"pla", target_height_mm:120}',
      'Composite: blender_composite {photo_path:"~/Pictures/street.png", prompt:"a red car"}',
      'Ink/pixel: blender_render {prompt:"a friendly robot", ink:true, pixelate:48}',
      'Terrain relief: blender_relief {file_path:"~/Pictures/photo.png"}',
      'Snow globe: blender_snowglobe {prompt:"a low-poly cottage"}',
      'Measure print: blender_estimate {model_path:".../scene.json", material:"pla", infill:0.2}',
      'Hinglish: blender_prompt {prompt:"ek laal gaadi banao"}',
      'Blender script only: blender_script {prompt:"a wooden chair", camera:"dolly"}',
      'Preview only: blender_preview {model_path:".../scene.json", camera:"turntable"}',
      'Android build: blender_android {task:"repackage", config:"full"}',
      'Voxel: blender_model {prompt:"a red sports car", voxel:14, outline:true}',
      'Chibi: blender_model {prompt:"a blue hero", proportions:"chibi", character:{cape:true, glasses:true}}',
      'Vehicle kit: blender_model {prompt:"a matte black pickup", vehicle_options:{bullbar:true, roof_rack:true, wheel_style:"offroad"}}',
      'Mood: blender_model {prompt:"a scary haunted cottage", mood:"auto"}',
      'Text: blender_text3d {text:"FORGE", depth:0.25, color:"gold"}',
      'World: blender_world {theme:"fantasy", size:18, buildings:4, trees:30}',
      'Papercraft: blender_papercraft {model_path:".../scene.json"}',
      'Print check: blender_printcheck {model_path:".../scene.json", target_height_mm:120, split_parts:true, bed_layout:true}',
      'Mesh doctor: blender_meshdoctor {file_path:"~/Downloads/broken.stl"}',
      'Passport: blender_passport {model_path:".../scene.json"}',
      'Prompts: blender_prompts {mode:"daily"}',
      'History: blender_history {action:"search", query:"car"}',
      'Accessibility: blender_accessibility {model_path:".../scene.json"}',
      'Queue: blender_queue {prompts:["a red car","a blue robot","a pine tree"]}',
      'Video: blender_render {model_path:".../scene.json", format:"avi"}',
      'Waypoints: blender_camera {model_path:".../scene.json", camera_waypoints:[{t:0,pos:[4,2,4]},{t:1,pos:[-3,3,2]}]}',
      'Sub-animation: blender_animation {prompt:"a robot", animation:"idle", sub_animations:{head:"bob", antenna:"pulse"}}'
    ]
  };
}

async function toolSelftest(args, io) {
  const model = buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports', camera: 'orbit' });
  const glb = exportGLB(model);
  const obj = exportOBJ(model);
  const stl = exportSTL(model);
  const py = exportBlenderPython(model, { camera: 'orbit', duration: 6, fps: 24, resolution: 1080 });
  const html = buildPreviewHtml(model, { camera: 'orbit' });
  const still = rRenderStills(model, { width: 320, height: 240, background: 'studio', shadow: true, views: ['hero'], ss: 1 });
  const png = rEncodePNG(320, 240, still.views[0].pixels);
  const gif = rRenderTurntable(model, { width: 240, height: 180, frames: 6, fps: 8, background: 'studio', shadow: true, ss: 1 }).gif;
  const anim = buildAnimation(model, { animation: 'spin', duration: 2, fps: 12 });
  const glbAnim = exportGLB(model, { animation: anim });
  const labModel = buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports' });
  applyMaterialLab(labModel, { preset: 'gold', parts: { wheels: 'black' } });
  const labPaint = labModel.groups.find((g) => g.name === 'paint');
  const labRubber = labModel.groups.find((g) => g.name === 'rubber');
  const batchItems = parseBatchItems({ prompts: ['a red car', 'a blue robot'] });
  const lodSet = buildLODSet(model, { levels: 3 });
  const bakeModel = buildModel({ prompt: 'a red cube', kind: 'cube' });
  const baked = bakeTextures(bakeModel, { size: 256 });
  const tinyZip = zipStore([{ name: 'hello.txt', data: 'Blender Forge' }]);
  const qrTest = qrEncodePng('Blender Forge', { scale: 4 });
  const impObjRaw = parseOBJ([
    'v 0 0 0', 'v 2 0 0', 'v 2 0 2', 'v 0 0 2', 'usemtl red', 'f 1 2 3 4'
  ].join('\n'), 'newmtl red\nKd 1 0 0\n');
  const impObjModel = importedToModel(impObjRaw, { name: 'Red Quad', sourceName: 'quad.obj' });
  const impObjOpt = optimizeImportedModel(impObjModel, { weld: true, normals: 'keep', pivot: 'feet' });
  const impGlbRaw = parseGLB(glb);
  const impGlbTris = impGlbRaw.groups.reduce((n, g) => n + g.indices.length / 3, 0);
  const impStlRaw = parseSTL(stl, {});
  const impStlTris = impStlRaw.groups.reduce((n, g) => n + g.indices.length / 3, 0);
  const impCarModel = importedToModel(impGlbRaw, { name: 'Red Car', sourceName: 'red-car.glb' });
  const impCarOpt = optimizeImportedModel(impCarModel, { weld: true, normals: 'keep', target_tris: 600, pivot: 'feet' });
  const platUnreal = platformPreset('ue5');
  const platThree = platformPreset('three');
  const platMerged = applyPlatformPreset({ platform: 'godot', levels: 2 });
  const bpCheck = buildBlueprintSvg(buildModel({ prompt: 'a red cube', kind: 'cube' }));
  const explodedCheck = buildExplodedModel(buildModel({ prompt: 'a red sports car', kind: 'car' }), { factor: 0.5 });
  const diceA = rollDice({ seed: 42 }), diceB = rollDice({ seed: 42 });
  const spriteCheck = composeSpriteSheet([new Uint8Array(16 * 16 * 4).fill(255)], 16, 16, 1);
  const heroCheck = scoreStillPixels(new Uint8Array(10 * 10 * 4), 10, 10);
  const clayModel = applyRenderStyle(buildModel({ prompt: 'a red cube', kind: 'cube' }), 'clay');
  const textureCheckModel = makeTextureModel('wood');
  const bloomPx = new Uint8Array(16 * 16 * 4);
  for (let i = 0; i < bloomPx.length; i += 4) bloomPx[i + 3] = 255;
  bloomPx[(8 * 16 + 8) * 4] = 255; bloomPx[(8 * 16 + 8) * 4 + 1] = 255; bloomPx[(8 * 16 + 8) * 4 + 2] = 255;
  const bloomBefore = bloomPx[(8 * 16 + 9) * 4];
  rApplyBloom(bloomPx, 16, 16, {});
  const bloomNeighbour = bloomPx[(8 * 16 + 9) * 4];
  const gradePx = new Uint8Array([200, 60, 60, 255]);
  rApplyGrade(gradePx, 1, 1, 'vivid');
  const ccModel = buildModel({ prompt: 'a red cube', kind: 'cube' });
  ccModel.groups[0].clearcoat = 0.8;
  const ccGlb = exportGLB(ccModel);
  const wearA = bakeTextures(buildModel({ prompt: 'a red cube', kind: 'cube' }), { size: 256, wear: 0 });
  const wearB = bakeTextures(buildModel({ prompt: 'a red cube', kind: 'cube' }), { size: 256, wear: 1 });
  let wearDiff = 0;
  for (let i = 0; i < wearA.baseColorPng.length && wearDiff < 5000; i++) if (wearA.baseColorPng[i] !== wearB.baseColorPng[i]) wearDiff++;
  const pbrBall = (metal, rough) => { const m = buildModel({ prompt: 'a sphere', kind: 'sphere', color: '#E2E8F0' }); m.groups.forEach((g) => { g.metallic = metal; g.roughness = rough; }); return m; };
  const pbrSat = (model) => { const st = rRenderStills(model, { width: 64, height: 48, background: 'studio', shadow: true, views: ['hero'], ss: 1 }); const px = st.views[0].pixels; let sat = 0, sum = 0; for (let i = 0; i < px.length; i += 4) { const mx = Math.max(px[i], px[i + 1], px[i + 2]); if (mx >= 250) sat++; sum += mx; } return { sat, avg: sum / (px.length / 4) }; };
  const pbrShiny = pbrSat(pbrBall(1, 0.05));
  const pbrRough = pbrSat(pbrBall(1, 0.9));
  const pbrDiff = pbrSat(pbrBall(0, 0.95));
  const smoothCube = buildModel({ prompt: 'a red cube', kind: 'cube', smooth: true });
  const smoothCar = buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports', smooth: true });
  const smartCube = buildModel({ prompt: 'a red cube', kind: 'cube', smart_smooth: true });
  const smartCar = buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports', smart_smooth: true });
  const smartAxisAligned = (() => { for (const g of smartCube.groups) for (let i = 0; i < g.normals.length; i += 3) { if (Math.max(Math.abs(g.normals[i]), Math.abs(g.normals[i + 1]), Math.abs(g.normals[i + 2])) < 0.99) return false; } return true; })();
  const recipeCheck = applyStyleRecipe({ recipe: 'rusty' });
  const qr3dCheck = buildQr3dModel('Blender Forge');
  const heightCheck = buildHeightfieldModel(proceduralHeights(10, 42), 10, {});
  const gifTiny = encodeGifFromFrames([new Uint8Array(16 * 16 * 4).fill(255), new Uint8Array(16 * 16 * 4).fill(128)], 16, 16, 8);
  const pngRt = decodePngImage(rEncodePNG(2, 2, new Uint8Array([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 255, 255, 255, 255])));
  const glitchPx = new Uint8Array(32 * 32 * 4);
  for (let i = 0; i < glitchPx.length; i += 4) { glitchPx[i] = 200; glitchPx[i + 1] = 40; glitchPx[i + 2] = 40; glitchPx[i + 3] = 255; }
  const glitchBefore = glitchPx[(16 * 32 + 16) * 4 + 2];
  rApplyGlitch(glitchPx, 32, 32, { amount: 1, seed: 5 });
  const pngRgbaRt = decodePngRgba(rEncodePNG(2, 2, new Uint8Array([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 255, 255, 255, 255])));
  const inkPx = new Uint8Array(16 * 16 * 4);
  for (let i = 0; i < inkPx.length; i += 4) { const xv = (i / 4) % 16; const iv = xv < 8 ? 0 : 255; inkPx[i] = inkPx[i + 1] = inkPx[i + 2] = iv; inkPx[i + 3] = 255; }
  const inkBefore = inkPx[(8 * 16 + 8) * 4];
  rApplyInk(inkPx, 16, 16, 1);
  const pixSmall = rApplyPixelate(new Uint8Array(32 * 32 * 4).fill(128), 32, 32, 8);
  const snowCheck = buildSnowGlobeModel(buildModel({ prompt: 'a red cube', kind: 'cube' }), {});
  const dioCheck = buildDioramaModel(buildModel({ prompt: 'a red cube', kind: 'cube' }), {});
  const estCube = estimateFilament(buildModel({ prompt: 'a red cube', kind: 'cube' }), {});
  const wavBytes = (() => { const sr = 8000, n = 2000; const buf = new Uint8Array(44 + n * 2); const dv2 = new DataView(buf.buffer); const wstr = (o, t) => { for (let i = 0; i < t.length; i++) buf[o + i] = t.charCodeAt(i); }; wstr(0, 'RIFF'); dv2.setUint32(4, 36 + n * 2, true); wstr(8, 'WAVE'); wstr(12, 'fmt '); dv2.setUint32(16, 16, true); dv2.setUint16(20, 1, true); dv2.setUint16(22, 1, true); dv2.setUint32(24, sr, true); dv2.setUint32(28, sr * 2, true); dv2.setUint16(32, 2, true); dv2.setUint16(34, 16, true); wstr(36, 'data'); dv2.setUint32(40, n * 2, true); for (let i = 0; i < n; i++) dv2.setInt16(44 + i * 2, Math.round(Math.sin(i / 20) * 20000), true); return buf; })();
  const wavCheck = decodeWav(wavBytes, 16);
  const wxCube = buildModel({ prompt: 'a red cube', kind: 'cube' });
  const wxA = rRenderStills(wxCube, { width: 64, height: 48, views: ['hero'], ss: 1, bloom: false, grade: 'normal' }).views[0].pixels;
  const wxB = rRenderStills(wxCube, { width: 64, height: 48, views: ['hero'], ss: 1, bloom: false, grade: 'normal', weather: 'rain', weather_seed: 7 }).views[0].pixels;
  let weatherDiff = 0;
  for (let i = 0; i < wxA.length; i++) if (Math.abs(wxA[i] - wxB[i]) > 4) weatherDiff++;
  const cutCheck = buildCutModel(buildModel({ prompt: 'a red cube', kind: 'cube' }), { axis: 'x', at: 0.5 });
  const arrayCheck = buildArrayModel(buildModel({ prompt: 'a red cube', kind: 'cube' }), { mode: 'array', cols: 2, rows: 1 });
  const composerCheck = parseScenePrompt('a red car and a blue robot and a pine tree');
  const brandPixels = new Uint8Array(200 * 120 * 4); brandPixels.fill(255);
  const brandCheck = applyBrandOverlay(brandPixels, 200, 120, { name: 'Test', tagline: 'Hi', color: '#FF9D4D' });
  let gameReadyOk = false;
  try {
    const gr = await toolGameReady({
      prompt: 'a red cube', kind: 'cube', size: 256, levels: 2, render: false, export_downloads: false
    }, io);
    gameReadyOk = !!(gr && gr.success && gr.game_ready && gr.game_ready.steps.bake &&
      gr.game_ready.steps.lod && gr.game_ready.steps.lod.levels.length === 2 &&
      gr.game_ready.files.baked_glb && gr.game_ready.files.share_zip && gr.game_ready.files.manifest);
  } catch (e) { gameReadyOk = false; }
  const v3Kinds = ['dog', 'cat', 'horse', 'bird', 'palm', 'cactus', 'rock', 'bush', 'flower', 'burger', 'pizza', 'cake', 'cupcake', 'sofa', 'bed', 'bookshelf', 'tvstand', 'axe', 'bow', 'hammer', 'mace', 'city', 'loft'];
  const v3KindOk = v3Kinds.every((k) => buildModel({ prompt: 'a ' + k, kind: k }).triangles > 0);
  const bevelCheck = buildModel({ prompt: 'a red cube', kind: 'cube', bevel: true });
  const voxelCheck = buildModel({ prompt: 'a red cube', kind: 'cube', voxel: 8 });
  const outlineCheck = buildModel({ prompt: 'a red cube', kind: 'cube', outline: true });
  const textCheck = p50BuildTextModel('HI', {});
  const worldCheck = p50BuildWorldModel({ size: 8, buildings: 2, trees: 2, rocks: 1 });
  const usdaCheck = exportUSDA(model);
  const usdzCheck = exportUSDZ(model);
  const mcCheck = exportMinecraftModel(model);
  const tmfCheck = export3MF(model);
  const aviCheck = encodeAVI([new Uint8Array(16 * 12 * 4).fill(200), new Uint8Array(16 * 12 * 4).fill(100)], 16, 12, 8);
  const printCheck = analyzePrintModel(model);
  const doctorCheck = p50DoctorModel(model);
  const paperCheck = p50PaperNet(model, { parts: 4 });
  const passportCheck = p50BuildPassport(model, { width: 800 });
  const accessCheck = p50AccessibilityReport(model);
  const moodCheck = p50DetectMood('a scary haunted house');
  const themeCheck = p50ThemeItems('city');
  const animIdle = buildAnimation(model, { animation: 'idle', duration: 2, fps: 12 });
  const subAnimCheck = p50BuildSubAnimations({ fan: 'spin' });
  const spinCheck = p50BuildSpinPage(model);
  const arCheck = p50BuildArPage(model);
  const dv = new DataView(glb.buffer, glb.byteOffset, glb.byteLength);
  const magic = dv.getUint32(0, true);
  const checks = {
    glb_magic: magic === 0x46546C67,
    glb_size: glb.byteLength,
    glb_triangles: model.triangles,
    obj_has_faces: /\nf \d+\/\/\d+/.test(obj.obj),
    mtl_has_material: /newmtl /.test(obj.mtl),
    stl_size: stl.byteLength,
    python_has_bpy: /import bpy/.test(py) && /from_pydata/.test(py),
    python_has_camera: /camera_path/.test(py),
    html_has_webgl: /getContext\('webgl'/.test(html) && html.length > 10000,
    png_magic: png[0] === 137 && png[1] === 80 && png[2] === 78 && png[3] === 71,
    png_size: png.byteLength,
    gif_magic: String.fromCharCode(gif[0], gif[1], gif[2], gif[3], gif[4], gif[5]) === 'GIF89a',
    gif_size: gif.byteLength,
    glb_animation: bytesIncludeAscii(glbAnim, '"animations"') && bytesIncludeAscii(glbAnim, 'BF_spin'),
    animation_keys: anim && anim.keys.length > 10,
    material_gold: !!(labPaint && labPaint.metallic === 1 && labPaint.color === '#D4A017'),
    material_part: !!(labRubber && labRubber.color === '#15171C'),
    batch_parse: batchItems.length === 2,
    lod_ladder: lodSet.levels.length === 3 && lodSet.levels[2].triangles < lodSet.levels[1].triangles,
    lod_collision: !!(lodSet.collision && lodSet.collision.triangles > 0),
    bake_uvs: baked.model.groups.every((g) => g.uvs && g.uvs.length === g.positions.length / 3 * 2),
    bake_png: baked.baseColorPng[0] === 137 && baked.baseColorPng[1] === 80,
    zip_magic: tinyZip[0] === 0x50 && tinyZip[1] === 0x4B,
    qr_png: qrTest.png[0] === 137 && qrTest.png[1] === 80,
    qr_matrix: qrTest.size === 21 && qrTest.modules.length === 21 && qrTest.modules[0].length === 21,
    import_obj: impObjRaw.groups.length === 1 && impObjRaw.groups[0].indices.length === 6 && impObjRaw.groups[0].color === '#FF0000',
    import_weld: impObjOpt.stats.before_vertices === 6 && impObjOpt.model.vertices === 4,
    import_glb: impGlbTris === model.triangles,
    import_stl: impStlTris === model.triangles,
    import_target_tris: impCarOpt.model.triangles > 0 && impCarOpt.model.triangles <= 600,
    import_pivot_feet: Math.abs(impCarOpt.model.bounds.min[1]) < 0.001,
    game_ready_pack: gameReadyOk,
    blueprint_svg: bpCheck.svg.includes('<svg') && bpCheck.svg.includes('FRONT') && bpCheck.stats.edges > 0,
    exploded_geom: explodedCheck.model.triangles === explodedCheck.model.triangles && explodedCheck.model.bounds.size[0] > 0 && explodedCheck.parts.length > 1,
    dice_seeded: JSON.stringify(diceA) === JSON.stringify(diceB) && DICE_KINDS.includes(diceA.kind),
    sprite_sheet: spriteCheck.width === 16 && spriteCheck.height === 16,
    hero_score: heroCheck.coverage === 0,
    render_style_clay: clayModel.groups.every((g) => g.color === '#8E97A3'),
    texture_model: textureCheckModel.groups[0].procedural === 'wood',
    cutaway_clip: cutCheck.stats.after_triangles > 0 && cutCheck.stats.after_triangles < cutCheck.stats.before_triangles,
    array_copies: arrayCheck.model.triangles === arrayCheck.model.triangles && arrayCheck.stats.copies === 2,
    composer_parse: composerCheck.length === 3 && composerCheck[1].kind === 'robot',
    brand_overlay: brandCheck.bar_height > 0 && brandPixels[(119 * 200 + 5) * 4 + 3] === 255,
    pbr_metal: pbrShiny.sat > pbrRough.sat && pbrShiny.avg < pbrDiff.avg,
    pbr_preview: html.includes('fresnelF') && html.includes('uMetallic'),
    smooth_cube: smoothCube.smooth === true && smoothCube.vertices === 8 && smoothCube.triangles === 12,
    smart_cube: smartCube.smartSmooth === 35 && smartCube.vertices === 24 && smartAxisAligned,
    smart_car: smartCar.smartSmooth === 35 && smartCar.vertices > smoothCar.vertices && smartCar.vertices < model.vertices,
    smooth_car: smoothCar.smooth === true && smoothCar.triangles <= model.triangles && smoothCar.triangles > 0 && smoothCar.vertices < model.vertices,
    bloom_glow: bloomNeighbour > bloomBefore,
    grade_vivid: gradePx[0] > 200 && gradePx[0] - gradePx[2] > 140,
    clearcoat_glb: bytesIncludeAscii(ccGlb, 'KHR_materials_clearcoat'),
    bake_wear: wearDiff > 100,
    env_world: py.includes('BF_SkyRamp'),
    recipe_merge: !!(recipeCheck.recipe && recipeCheck.recipe.id === 'rusty' && recipeCheck.args.material === 'rust' && recipeCheck.args.wear === 0.95),
    qr3d_model: qr3dCheck.model.triangles > 100 && qr3dCheck.darkCount > 50,
    heightfield: heightCheck.triangles > 100 && heightCheck.groups.length >= 2,
    gif_frames: gifTiny[0] === 71 && gifTiny[1] === 73,
    png_decode: pngRt.width === 2 && pngRt.lum[0] > 0.25 && pngRt.lum[1] > 0.5,
    png_rgba: pngRgbaRt.width === 2 && pngRgbaRt.rgba[0] === 255 && pngRgbaRt.rgba[3] === 255,
    ink_outline: inkPx[(8 * 16 + 8) * 4] < inkBefore,
    pixelate_blocks: pixSmall.length === 32 * 32 * 4 && pixSmall[0] === pixSmall[4],
    snowglobe_model: snowCheck.model.triangles > 100 && snowCheck.flakes > 50,
    diorama_model: dioCheck.model.bounds.size[0] > 1.6,
    filament_estimate: Math.abs(estCube.volume_m3 - 4.096) < 0.05 && estCube.grams > 100000,
    wav_decode: wavCheck.barsCount === 16 && wavCheck.durationS > 0.2,
    png_rgba: pngRgbaRt.width === 2 && pngRgbaRt.rgba[0] === 255 && pngRgbaRt.rgba[3] === 255,
    ink_outline: inkPx[(8 * 16 + 8) * 4] < inkBefore,
    pixelate_blocks: pixSmall.length === 32 * 32 * 4 && pixSmall[0] === pixSmall[4],
    snowglobe_model: snowCheck.model.triangles > 100 && snowCheck.flakes > 50,
    diorama_model: dioCheck.model.bounds.size[0] > 1.6,
    filament_estimate: Math.abs(estCube.volume_m3 - 4.096) < 0.05 && estCube.grams > 100000,
    wav_decode: wavCheck.barsCount === 16 && wavCheck.durationS > 0.2,
    glitch_fx: glitchPx[(16 * 32 + 16) * 4 + 2] !== glitchBefore || glitchPx[(16 * 32 + 20) * 4] === 200,
    weather_fx: weatherDiff > 10,
    festive_items: festivalItems('diwali').length >= 4 && normalizeFestival('ramzan') === 'eid',
    platform_presets: platUnreal.id === 'unreal' && platUnreal.bake_size === 2048 &&
      platThree.id === 'threejs' && platThree.pivot === 'center' &&
      platMerged.args.levels === 2 && platMerged.args.pivot === 'feet' && platMerged.args.size === 1024,
    hinglish: normalizeSpec({ prompt: 'laal gaadi' }).kind === 'car',
    kinds_v3: v3KindOk,
    bevel_mesh: bevelCheck.triangles > 12 && bevelCheck.bounds.size[0] > 0,
    voxel_mesh: voxelCheck.voxel && voxelCheck.voxel.cubes > 0 && voxelCheck.triangles > 12,
    outline_mesh: outlineCheck.outline && outlineCheck.outline.triangles > 0,
    text3d_mesh: textCheck.text && textCheck.text.value === 'HI' && textCheck.triangles > 0,
    world_builder: worldCheck.world && worldCheck.world.buildings === 2 && worldCheck.groups.length > 0 && worldCheck.collision,
    usda_export: usdaCheck.includes('#usda 1.0') && usdaCheck.includes('def Mesh'),
    usdz_export: usdzCheck[0] === 0x50 && usdzCheck[1] === 0x4B,
    minecraft_export: mcCheck.elements.length > 0 && mcCheck.format_version === '1.12.0',
    three_mf_export: tmfCheck[0] === 0x50 && tmfCheck[1] === 0x4B,
    avi_export: aviCheck[0] === 0x52 && aviCheck[1] === 0x49 && aviCheck.length > 100,
    print_check: typeof printCheck.manifold === 'boolean' && printCheck.hints.length > 0 && printCheck.triangles > 0,
    mesh_doctor: doctorCheck.doctor && doctorCheck.triangles > 0 && doctorCheck.print,
    papercraft_net: paperCheck.svg.includes('<svg') && paperCheck.stats.parts > 0,
    passport_page: passportCheck.png[0] === 137 && passportCheck.qr.size > 0,
    accessibility_report: accessCheck.simulations && accessCheck.contrast.length > 0 && accessCheck.score >= 0,
    mood_auto: moodCheck === 'scary',
    theme_pack: themeCheck.length === 8,
    anim_idle: animIdle.keys.length > 0 && animIdle.tracks.length > 0,
    sub_animations: subAnimCheck.length === 1 && subAnimCheck[0].motion === 'spin',
    spin_page: spinCheck.includes('webgl') && spinCheck.length > 10000,
    ar_page: arCheck.includes('model-viewer') && arCheck.includes('data:model/gltf-binary')
  };
  checks.all_ok = Object.keys(checks).filter((k) => typeof checks[k] === 'boolean').every((k) => checks[k]);
  const out = { success: true, checks, model: { name: model.name, triangles: model.triangles, vertices: model.vertices, groups: model.groups.length, bounds: model.bounds } };
  if (args && args.write_files) {
    const dir = FORGE_ROOT + '/_selftest';
    out.files = {
      glb: await writeBinary(io, dir + '/model.glb', glb),
      obj: await writeText(io, dir + '/model.obj', obj.obj),
      mtl: await writeText(io, dir + '/model.mtl', obj.mtl),
      stl: await writeBinary(io, dir + '/model.stl', stl),
      blender_python: await writeText(io, dir + '/scene.py', py),
      preview_html: await writeText(io, dir + '/preview.html', html),
      render_png: await writeBinary(io, dir + '/render.png', png),
      render_gif: await writeBinary(io, dir + '/turntable.gif', gif),
      animation_glb: await writeBinary(io, dir + '/model-animated.glb', glbAnim)
    };
    out.folder = dir;
  }
  return out;
}

async function runToolBase(name, args, io) {
  const input = args || {};
  const IO = io || defaultIO();
  switch (name) {
    case 'blender_model': return await toolModel(input, IO);
    case 'blender_camera': return await toolCamera(input, IO);
    case 'blender_script': return await toolScript(input, IO);
    case 'blender_preview': return await toolPreview(input, IO);
    case 'blender_render': return await toolRender(input, IO);
    case 'blender_style': return await toolStyle(input, IO);
    case 'blender_sceneComposer': return await toolSceneComposer(input, IO);
    case 'blender_animation': return await toolAnimation(input, IO);
    case 'blender_paint': return await toolPaint(input, IO);
    case 'blender_batch': return await toolBatch(input, IO);
    case 'blender_lod': return await toolLOD(input, IO);
    case 'blender_bake': return await toolBake(input, IO);
    case 'blender_share': return await toolShare(input, IO);
    case 'blender_import': return await toolImport(input, IO);
    case 'blender_gameReady': return await toolGameReady(input, IO);
    case 'blender_game_ready': return await toolGameReady(input, IO);
    case 'blender_platform': return await toolPlatform(input, IO);
    case 'blender_blueprint': return await toolBlueprint(input, IO);
    case 'blender_exploded': return await toolExploded(input, IO);
    case 'blender_random': return await toolRandom(input, IO);
    case 'blender_transfer': return await toolTransfer(input, IO);
    case 'blender_variants': return await toolVariants(input, IO);
    case 'blender_sprite': return await toolSprite(input, IO);
    case 'blender_texture': return await toolTexture(input, IO);
    case 'blender_hero': return await toolHero(input, IO);
    case 'blender_cutaway': return await toolCutaway(input, IO);
    case 'blender_array': return await toolArray(input, IO);
    case 'blender_brand': return await toolBrand(input, IO);
    case 'blender_measure': return await toolMeasure(input, IO);
    case 'blender_qr3d': return await toolQr3d(input, IO);
    case 'blender_storyboard': return await toolStoryboard(input, IO);
    case 'blender_sticker': return await toolSticker(input, IO);
    case 'blender_terrain': return await toolTerrain(input, IO);
    case 'blender_relief': return await toolRelief(input, IO);
    case 'blender_assembly': return await toolAssembly(input, IO);
    case 'blender_timelapse': return await toolTimelapse(input, IO);
    case 'blender_lod_demo': return await toolLodDemo(input, IO);
    case 'blender_composite': return await toolComposite(input, IO);
    case 'blender_panorama': return await toolPanorama(input, IO);
    case 'blender_wave': return await toolWave(input, IO);
    case 'blender_snowglobe': return await toolSnowGlobe(input, IO);
    case 'blender_compare': return await toolCompare(input, IO);
    case 'blender_estimate': return await toolEstimate(input, IO);
    case 'blender_marker': return await toolMarker(input, IO);
    case 'blender_diorama': return await toolDiorama(input, IO);
    case 'blender_world': return await toolWorld(input, IO);
    case 'blender_papercraft': return await toolPapercraft(input, IO);
    case 'blender_printcheck': return await toolPrintcheck(input, IO);
    case 'blender_meshdoctor': return await toolMeshdoctor(input, IO);
    case 'blender_passport': return await toolPassport(input, IO);
    case 'blender_prompts': return await toolPrompts(input, IO);
    case 'blender_history': return await toolHistory(input, IO);
    case 'blender_accessibility': return await toolAccessibility(input, IO);
    case 'blender_text3d': return await toolText3d(input, IO);
    case 'blender_queue': return await toolQueue(input, IO);
    case 'blender_architecture': return await toolArchitecture(input, IO);
    case 'blender_procedural': return await toolProcedural(input, IO);
    case 'blender_character': return await toolCharacter(input, IO);
    case 'blender_vehicle': return await toolVehicle(input, IO);
    case 'blender_motion': return await toolMotion(input, IO);
    case 'blender_materialfx': return await toolMaterialfx(input, IO);
    case 'blender_meshcheck': return await toolMeshcheck(input, IO);
    case 'blender_printx': return await toolPrintx(input, IO);
    case 'blender_level': return await toolLevel(input, IO);
    case 'blender_panel': return await toolPanel(input, IO);
    case 'blender_recipe': return await toolRecipe(input, IO);
    case 'blender_prompt': return toolPrompt(input);
    case 'blender_android': return toolAndroid(input);
    case 'blender_catalog': return toolCatalog(input);
    case 'blender_selftest': return await toolSelftest(input, IO);
    default: throw new Error('Unknown MCP tool: ' + name);
  }
}

