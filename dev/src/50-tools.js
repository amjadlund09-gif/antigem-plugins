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

async function writeModelOutputs(io, model, opts) {
  const o = opts || {};
  const dir = o.dir;
  const format = String(o.format || 'all').toLowerCase();
  const camera = normalizeCamera(o.camera || 'orbit');
  const duration = clamp(Number(o.duration) || 6, 1, 60);
  const fps = clamp(Math.round(Number(o.fps) || 24), 12, 60);
  const resolution = clamp(Math.round(Number(o.resolution) || 1080), 360, 4096);
  const animation = o.animation || null;
  const materials = o.materials || model.material_lab || null;
  const files = {};

  const wantGLB = format === 'all' || format === 'glb' || format === 'glb_obj';
  const wantOBJ = format === 'all' || format === 'obj' || format === 'glb_obj';
  const wantSTL = format === 'all' || format === 'stl' || format === 'obj_stl';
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
  if (wantPy) {
    const py = exportBlenderPython(model, { camera, duration, fps, resolution, animation });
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
    camera,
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
  files.scene_json = await writeText(io, dir + '/scene.json', JSON.stringify(scene, null, 2));
  files.readme = await writeText(io, dir + '/README.txt', readmeText(model, files, camera));

  let downloads = null;
  if (o.export_downloads !== false) {
    downloads = await exportDownloads(io, files, model);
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
  const model = buildModel(args || {});
  const dir = resolveOutDir(args && args.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir,
    format: (args && args.format) || 'all',
    camera: (args && args.camera) || 'orbit',
    duration: args && args.duration,
    fps: args && args.fps,
    resolution: args && args.resolution,
    preview: args && args.preview,
    blender_python: args && args.blender_python,
    export_downloads: args && args.export_downloads
  });
  return modelSummary(model, out, normalizeCamera((args && args.camera) || 'orbit'));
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
  const model = buildModel({
    prompt: scene.prompt,
    kind: scene.kind,
    style: scene.style,
    color: scene.color,
    accent_color: scene.accent,
    scale: scene.scale,
    name: scene.name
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
  const py = exportBlenderPython(model, { camera, duration, fps, resolution });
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
    camera, duration, fps, resolution, updated_at: timestamp(), files: Object.assign({}, (scene && scene.files) || {}, files)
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
  const py = exportBlenderPython(model, { camera, duration, fps, resolution });
  const files = { blender_python: await writeText(io, targetDir + '/scene.py', py) };
  const newScene = Object.assign({}, scene || {
    format: 'blender-forge-scene', version: 1, name: model.name, kind: model.kind, style: model.style,
    prompt: model.prompt, color: model.color, accent: model.accent, scale: model.scale,
    created_at: timestamp(), bounds: model.bounds, triangles: model.triangles
  }, { camera, duration, fps, resolution, updated_at: timestamp(), files: Object.assign({}, (scene && scene.files) || {}, files) });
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
  const targetDir = resolveOutDir(args && args.out_dir, dir || defaultExportDir(model));
  const out = await writeRenderOutputs(io, model, {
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
    ss: args && args.ss
  });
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
  const py = exportBlenderPython(model, { camera: 'orbit', duration: 6, fps: 24, resolution: 1080 });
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
  let scene = null, scenePath = '', dir = '';
  if (args && args.model_path) {
    const r = await readScene(io, args.model_path);
    scene = r.scene; scenePath = r.scenePath; dir = dirnameOf(scenePath);
  }
  if (!scene && !(args && (args.prompt || args.kind))) throw new Error('Provide model_path or a prompt/kind.');
  // Parse prompt for multiple objects
  const prompt = String(args && args.prompt || '');
  const objects = parseScenePrompt(prompt);
  if (!objects || objects.length === 0) throw new Error('Could not parse objects from prompt. Use format: "a red car and a blue tree"');
  // Build model for first object
  let firstModel = buildModel({prompt: objects[0].prompt, kind: objects[0].kind, style: objects[0].style, color: objects[0].color});
  // Apply styles/colors from other objects
  for (let i = 1; i < objects.length; i++) {
    const obj = objects[i];
    const m = buildModel({prompt: obj.prompt, kind: obj.kind, style: obj.style, color: obj.color});
    // Merge geometries and materials
    firstModel = mergeModels(firstModel, m, obj.position, obj.rotation, obj.scale);
  }
  // Use first model's prompt/kind for directory naming
  const targetDir = resolveOutDir(args && args.out_dir, dir || defaultExportDir(firstModel));
  const py = exportBlenderPython(firstModel, { camera: 'orbit', duration: 6, fps: 24, resolution: 1080 });
  const html = buildPreviewHtml(firstModel, { camera: 'orbit' });
  const files = { blender_python: await writeText(io, targetDir + '/scene.py', py),
    preview_html: await writeText(io, targetDir + '/preview.html', html) };
  // Create combined scene.json
  const combinedScene = {
    format: 'blender-forge-scene', version: 1, name: firstModel.name,
    kind: firstModel.kind, style: firstModel.style,
    prompt: firstModel.prompt,
    color: firstModel.color, accent: firstModel.accent, scale: firstModel.scale,
    created_at: timestamp(), bounds: firstModel.bounds, triangles: firstModel.triangles,
    objects: objects.map((o, idx) => ({
      name: o.name || `object-${idx}`,
      kind: o.kind, style: o.style, color: o.color,
      position: o.position || [0, 0, 0],
      rotation: o.rotation || [0, 0, 0],
      scale: o.scale !== undefined ? o.scale : 1
    })),
    updated_at: timestamp(),
    files: Object.assign({}, files)
  };
  files.scene_json = await writeText(io, targetDir + '/scene.json', JSON.stringify(combinedScene, null, 2));
  files.readme = await writeText(io, targetDir + '/README.txt', readmeText(firstModel, combinedScene.files, firstModel.camera || 'orbit'));
  return {
    success: true,
    model: {
      name: firstModel.name, kind: firstModel.kind, style: firstModel.style,
      triangles: firstModel.triangles, vertices: firstModel.vertices, materials: firstModel.groups.length
    },
    objects: combinedScene.objects,
    files,
    folder: targetDir,
    next_steps: [
      'Open scene.py in Blender to adjust positions and play the animation.',
      'Use the combined scene for a complete environment setup.'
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
    loop: args && args.loop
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
  const lab = applyMaterialLab(model, {
    preset,
    color: args && args.color,
    accent_color: args && args.accent_color,
    parts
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
  const items = parseBatchItems(a);
  const packName = String(a.name || ('asset-pack-' + sceneStamp()));
  const baseDir = resolveOutDir(a.out_dir, FORGE_ROOT + '/' + slugify(packName));
  const camera = normalizeCamera(a.camera || 'orbit');
  const format = String(a.format || 'all').toLowerCase();
  const globalMaterial = a.material || a.preset || null;
  const globalAnimation = a.animation || null;
  const background = a.background || 'studio';
  const renderThumbs = a.render_thumbnails !== false;
  const thumbW = clamp(Math.round(Number(a.thumb_width) || 320), 160, 640);
  const thumbH = clamp(Math.round(Number(a.thumb_height) || 240), 120, 480);
  const pack = { name: packName, created_at: timestamp(), items: [], errors: [] };
  const thumbs = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    try {
      if (!item.prompt && !item.kind) throw new Error('prompt is required');
      const model = buildModel(item);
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

/* Helper: parse scene prompt for multiple objects */
function parseScenePrompt(prompt) {
  if (!prompt) return null;
  const t = prompt.toLowerCase();
  const objects = [];
  // Simple parsing: split by "and" or look for known patterns
  const parts = t.split(/and|&/);
  for (const part of parts) {
    const p = part.trim();
    if (!p) continue;
    // Try to detect kind
    let kind = 'abstract';
    let style = 'default';
    let color = null;
    // Check known kinds
    const kindPatterns = [
      ['car', /\b(car|vehicle|automobile)/],
      ['chair', /\b(chair|seat)/],
      ['table', /\b(table|desk)/],
      ['house', /\b(house|home|cottage)/],
      ['tree', /\b(tree|pine)/],
      ['robot', /\b(robot|mech)/],
      ['mug', /\b(mug|cup)/],
      ['sword', /\b(sword|blade)/],
      ['lamp', /\b(lamp|light)/],
      ['rocket', /\b(rocket|plane)/],
    ];
    for (const [k, re] of kindPatterns) {
      if (re.test(t)) { kind = k; break; }
    }
    // Check color
    const detectedColor = detectColor(p);
    if (detectedColor) color = detectedColor;
    objects.push({prompt: p, kind, style, color});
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
      cube: 'a glowing cube', sphere: 'a faceted sphere', torus: 'a chrome torus', abstract: 'an abstract sculpture'
    })[id] })),
    cameras: CAMERA_PRESETS,
    formats: ['glb', 'obj', 'stl', 'all'],
    render: {
      views: RENDER_VIEWS.map((v) => ({ id: v.id, label: v.label })),
      backgrounds: RENDER_BACKGROUNDS,
      formats: ['png', 'gif', 'both'],
      note: 'blender_render rasterises PNG stills and a looping turntable GIF on the CPU; no Blender install or WebGL needed.'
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
      max_items: 30,
      formats: ['all', 'glb', 'obj', 'stl', 'glb_obj', 'obj_stl'],
      note: 'blender_batch builds a numbered asset pack with pack.json, pack.html and contact-sheet.png.'
    },
    workflows: [
      'Model: blender_model {prompt:"red sports car"}',
      'Style: blender_style {model_path:"~/blender-forge/...", style:"chrome"}',
      'Render: blender_render {prompt:"red sports car", view:"all", format:"both"}',
      'Camera: blender_camera {model_path:"~/blender-forge/red-sports-car-...", camera:"orbit"}',
      'Animation: blender_animation {prompt:"a red sports car", animation:"spin"}',
      'Material: blender_paint {model_path:".../scene.json", material:"gold", parts:{wheels:"black"}}',
      'Batch: blender_batch {prompts:["a red sports car","a blue robot","a pine tree"]}',
      'Blender script only: blender_script {prompt:"a wooden chair", camera:"dolly"}',
      'Preview only: blender_preview {model_path:".../scene.json", camera:"turntable"}',
      'Android build: blender_android {task:"repackage", config:"full"}'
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
    batch_parse: batchItems.length === 2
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

async function runTool(name, args, io) {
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
    case 'blender_android': return toolAndroid(input);
    case 'blender_catalog': return toolCatalog(input);
    case 'blender_selftest': return await toolSelftest(input, IO);
    default: throw new Error('Unknown MCP tool: ' + name);
  }
}
