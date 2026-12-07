/* ===== 49a-v6-rig.js ===== */

/* Auto-rig + skeletal animation. Builds a bone hierarchy from the model
   bounds, computes smooth skin weights and exports a skinned GLB with
   idle / walk / run / wave / jump animation clips. */

function v6RigKind(kind) {
  const k = String(kind || '').toLowerCase();
  if (['dog', 'cat', 'horse'].includes(k)) return 'quadruped';
  if (['human', 'robot', 'loft', 'abstract'].includes(k)) return 'humanoid';
  return 'generic';
}

function v6BuildHumanoidRig(model) {
  const b = model.bounds, c = b.center;
  const h = b.size[1] || 1, w = b.size[0] || 1, d = b.size[2] || 1;
  const cx = c[0], cz = c[2];
  const hipsY = b.min[1] + h * 0.50;
  const spineY = b.min[1] + h * 0.62;
  const chestY = b.min[1] + h * 0.74;
  const neckY = b.min[1] + h * 0.86;
  const headY = b.min[1] + h * 0.91;
  const kneeY = b.min[1] + h * 0.28;
  const ankleY = b.min[1] + h * 0.06;
  const elbowY = b.min[1] + h * 0.58;
  const handY = b.min[1] + h * 0.42;
  const hipX = Math.max(w * 0.09, 0.03);
  const shoulderX = Math.max(w * 0.24, 0.05);
  const bones = [
    { name: 'hips', parent: -1, head: [cx, hipsY, cz], tail: [cx, spineY, cz], role: 'hips' },
    { name: 'spine', parent: 0, head: [cx, spineY, cz], tail: [cx, chestY, cz], role: 'spine' },
    { name: 'chest', parent: 1, head: [cx, chestY, cz], tail: [cx, neckY, cz], role: 'chest' },
    { name: 'neck', parent: 2, head: [cx, neckY, cz], tail: [cx, headY, cz], role: 'neck' },
    { name: 'head', parent: 3, head: [cx, headY, cz], tail: [cx, b.max[1], cz], role: 'head' }
  ];
  for (const side of [1, -1]) {
    const tag = side > 0 ? 'L' : 'R';
    const sx = cx + shoulderX * side;
    const hx = cx + hipX * side;
    const shoulder = bones.length;
    bones.push({ name: 'shoulder.' + tag, parent: 2, head: [cx, neckY - h * 0.02, cz], tail: [sx, neckY - h * 0.02, cz], role: 'shoulder', side: tag });
    bones.push({ name: 'upper_arm.' + tag, parent: shoulder, head: [sx, neckY - h * 0.02, cz], tail: [sx, elbowY, cz], role: 'upper_arm', side: tag });
    bones.push({ name: 'forearm.' + tag, parent: shoulder + 1, head: [sx, elbowY, cz], tail: [sx, handY, cz], role: 'forearm', side: tag });
    bones.push({ name: 'hand.' + tag, parent: shoulder + 2, head: [sx, handY, cz], tail: [sx, handY - h * 0.05, cz], role: 'hand', side: tag });
    const thigh = bones.length;
    bones.push({ name: 'thigh.' + tag, parent: 0, head: [hx, hipsY, cz], tail: [hx, kneeY, cz], role: 'thigh', side: tag });
    bones.push({ name: 'shin.' + tag, parent: thigh, head: [hx, kneeY, cz], tail: [hx, ankleY, cz], role: 'shin', side: tag });
    bones.push({ name: 'foot.' + tag, parent: thigh + 1, head: [hx, ankleY, cz], tail: [hx, b.min[1], cz + d * 0.12], role: 'foot', side: tag });
  }
  return { type: 'humanoid', bones, height: h, width: w, depth: d };
}

function v6BuildQuadrupedRig(model) {
  const b = model.bounds, c = b.center;
  const h = b.size[1] || 1, w = b.size[0] || 1, d = b.size[2] || 1;
  const cx = c[0], cy = c[1], cz = c[2];
  const hipY = b.min[1] + h * 0.62;
  const bones = [
    { name: 'hips', parent: -1, head: [cx - w * 0.28, hipY, cz], tail: [cx - w * 0.08, hipY, cz], role: 'hips' },
    { name: 'spine', parent: 0, head: [cx - w * 0.08, hipY, cz], tail: [cx + w * 0.16, hipY, cz], role: 'spine' },
    { name: 'chest', parent: 1, head: [cx + w * 0.16, hipY, cz], tail: [cx + w * 0.34, hipY, cz], role: 'chest' },
    { name: 'neck', parent: 2, head: [cx + w * 0.34, hipY, cz], tail: [cx + w * 0.42, hipY + h * 0.16, cz], role: 'neck' },
    { name: 'head', parent: 3, head: [cx + w * 0.42, hipY + h * 0.16, cz], tail: [cx + w * 0.50, hipY + h * 0.18, cz], role: 'head' },
    { name: 'tail', parent: 0, head: [cx - w * 0.34, hipY, cz], tail: [cx - w * 0.48, hipY + h * 0.10, cz], role: 'tail' }
  ];
  const legX = [cx - w * 0.22, cx + w * 0.22];
  const legZ = [cz - d * 0.28, cz + d * 0.28];
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      const tag = (i === 0 ? 'R' : 'F') + (j === 0 ? 'L' : 'R');
      const x = legX[i], z = legZ[j];
      const parent = i === 0 ? 0 : 2;
      const upper = bones.length;
      bones.push({ name: 'thigh.' + tag, parent, head: [x, hipY, z], tail: [x, b.min[1] + h * 0.30, z], role: 'thigh', side: tag });
      bones.push({ name: 'shin.' + tag, parent: upper, head: [x, b.min[1] + h * 0.30, z], tail: [x, b.min[1] + h * 0.06, z], role: 'shin', side: tag });
      bones.push({ name: 'foot.' + tag, parent: upper + 1, head: [x, b.min[1] + h * 0.06, z], tail: [x, b.min[1], z + (j === 0 ? -d * 0.06 : d * 0.06)], role: 'foot', side: tag });
    }
  }
  return { type: 'quadruped', bones, height: h, width: w, depth: d };
}

function v6BuildGenericRig(model) {
  const b = model.bounds, c = b.center;
  const bones = [
    { name: 'root', parent: -1, head: [c[0], b.min[1], c[2]], tail: [c[0], b.min[1] + b.size[1] * 0.35, c[2]], role: 'hips' },
    { name: 'body', parent: 0, head: [c[0], b.min[1] + b.size[1] * 0.35, c[2]], tail: [c[0], b.min[1] + b.size[1] * 0.72, c[2]], role: 'chest' },
    { name: 'head', parent: 1, head: [c[0], b.min[1] + b.size[1] * 0.72, c[2]], tail: [c[0], b.max[1], c[2]], role: 'head' }
  ];
  return { type: 'generic', bones, height: b.size[1], width: b.size[0], depth: b.size[2] };
}

function v6BuildRig(model, rigType) {
  const type = String(rigType || 'auto').toLowerCase();
  if (type === 'humanoid') return v6BuildHumanoidRig(model);
  if (type === 'quadruped') return v6BuildQuadrupedRig(model);
  if (type === 'generic') return v6BuildGenericRig(model);
  const auto = v6RigKind(model.kind);
  return auto === 'quadruped' ? v6BuildQuadrupedRig(model) : auto === 'humanoid' ? v6BuildHumanoidRig(model) : v6BuildGenericRig(model);
}

/* Pose function: returns [rx, ry, rz] for a bone at normalised clip time t. */
function v6BonePose(clip, bone, t, h) {
  const role = bone.role || '';
  const side = bone.side === 'R' ? -1 : 1;
  const tau = Math.PI * 2;
  const ph = side > 0 ? 0 : Math.PI;
  const idle = (rate, amp, off) => Math.sin(t * tau * rate + (off || 0)) * amp;
  if (clip === 'idle') {
    if (role === 'chest') return [idle(1, 0.035), 0, 0];
    if (role === 'spine') return [idle(1, 0.02), 0, 0];
    if (role === 'head') return [idle(0.7, 0.04), idle(0.5, 0.10), 0];
    if (role === 'upper_arm') return [idle(1, 0.05, ph), 0, side * 0.06];
    if (role === 'forearm') return [idle(1, 0.04, ph + 0.6), 0, 0];
    if (role === 'thigh') return [idle(1, 0.02, ph), 0, 0];
    return [0, 0, 0];
  }
  if (clip === 'walk' || clip === 'run') {
    const run = clip === 'run';
    const amp = run ? 1.05 : 0.62;
    const arm = run ? 0.9 : 0.48;
    if (role === 'thigh') return [amp * Math.sin(t * tau + ph), 0, 0];
    if (role === 'shin') return [Math.max(0, (run ? 0.9 : 0.55) * Math.sin(t * tau + ph + 0.65)), 0, 0];
    if (role === 'foot') return [0.25 * Math.sin(t * tau + ph + 1.0), 0, 0];
    if (role === 'upper_arm') return [-arm * Math.sin(t * tau + ph), 0, side * 0.08];
    if (role === 'forearm') return [-arm * 0.55 * Math.sin(t * tau + ph + 0.4), 0, 0];
    if (role === 'chest') return [run ? 0.16 : 0.05, 0, idle(2, run ? 0.06 : 0.03)];
    if (role === 'spine') return [run ? 0.08 : 0.02, 0, idle(2, 0.04)];
    if (role === 'head') return [run ? -0.12 : -0.03, idle(2, 0.05), 0];
    if (role === 'hips') return [0, 0, idle(2, run ? 0.08 : 0.04)];
    return [0, 0, 0];
  }
  if (clip === 'wave') {
    if (role === 'upper_arm') {
      if (side > 0) return [0, 0, 2.15];
      return [0, 0, -0.18];
    }
    if (role === 'forearm') {
      if (side > 0) return [0, 0, 0.45 * Math.sin(t * tau * 3)];
      return [0, 0, -0.15];
    }
    if (role === 'hand') {
      if (side > 0) return [0, 0, 0.30 * Math.sin(t * tau * 3 + 0.8)];
      return [0, 0, 0];
    }
    if (role === 'head') return [0, idle(1, 0.12), 0];
    if (role === 'chest') return [0, 0, idle(1, 0.03)];
    return [0, 0, 0];
  }
  if (clip === 'jump') {
    const crouch = Math.max(0, Math.sin(Math.PI * clamp((t - 0.05) / 0.28, 0, 1)));
    const air = Math.max(0, Math.sin(Math.PI * clamp((t - 0.18) / 0.55, 0, 1)));
    if (role === 'thigh') return [0.75 * crouch - 0.35 * air, 0, 0];
    if (role === 'shin') return [0.9 * crouch + 0.25 * air, 0, 0];
    if (role === 'upper_arm') return [-0.4 * crouch + 2.0 * air, 0, side * 0.15];
    if (role === 'forearm') return [0.3 * crouch + 0.4 * air, 0, 0];
    if (role === 'chest') return [0.18 * crouch, 0, 0];
    if (role === 'head') return [-0.12 * air, 0, 0];
    return [0, 0, 0];
  }
  if (clip === 'dance') {
    if (role === 'hips') return [0, 0, idle(2, 0.22)];
    if (role === 'chest') return [idle(2, 0.12), 0, idle(2, 0.10)];
    if (role === 'upper_arm') return [idle(2, 0.8, ph), 0, side * (1.2 + 0.5 * Math.sin(t * tau))];
    if (role === 'forearm') return [idle(4, 0.4, ph), 0, 0];
    if (role === 'thigh') return [idle(2, 0.18, ph), 0, 0];
    if (role === 'head') return [idle(4, 0.10), idle(2, 0.18), 0];
    return [0, 0, 0];
  }
  return [0, 0, 0];
}

function v6BuildClip(name, rig, frames, duration, fps) {
  const n = clamp(Math.round(frames || 25), 5, 61);
  const keys = [];
  const h = rig.height || 1;
  for (let f = 0; f < n; f++) {
    const t = n === 1 ? 0 : f / (n - 1);
    for (const bone of rig.bones) {
      const e = v6BonePose(name, bone, t, h);
      const q = v6QuatFromEuler(e[0], e[1], e[2]);
      const k = { bone: bone.name, rotation: q.map((v) => round(v, 6)) };
      if (bone.parent === -1) {
        let bob = 0;
        if (name === 'walk') bob = Math.sin(t * Math.PI * 4) * h * 0.012;
        else if (name === 'run') bob = Math.sin(t * Math.PI * 4) * h * 0.025;
        else if (name === 'jump') bob = Math.sin(Math.PI * clamp((t - 0.12) / 0.65, 0, 1)) * h * 0.30;
        else if (name === 'idle') bob = Math.sin(t * Math.PI * 2) * h * 0.004;
        k.translation = [round(bone.head[0], 5), round(bone.head[1] + bob, 5), round(bone.head[2], 5)];
      }
      keys.push(k);
    }
  }
  return { name: name === 'idle' ? 'BF_Idle' : name === 'walk' ? 'BF_Walk' : name === 'run' ? 'BF_Run' : name === 'wave' ? 'BF_Wave' : name === 'jump' ? 'BF_Jump' : 'BF_Dance', clip: name, duration, fps, frames: n, keys };
}

function v6RigPython(rig, clips) {
  const lines = [
    'import bpy, os, json',
    '# Blender Forge rig helper. Run after importing model-rigged.glb (Alt+P).',
    '# The GLB already contains the armature, skin weights and animation actions.',
    'base = os.path.dirname(os.path.abspath(__file__))',
    'glb = os.path.join(base, "model-rigged.glb")',
    'bpy.ops.import_scene.gltf(filepath=glb)',
    'print("Blender Forge rig imported:", [o.name for o in bpy.context.selected_objects])',
    'print("Actions:", [a.name for a in bpy.data.actions])',
    '',
    '# Optional: place a camera and key light if the scene is empty.',
    'if not any(o.type == "CAMERA" for o in bpy.data.objects):',
    '    cam_data = bpy.data.cameras.new("BF_RigCam")',
    '    cam = bpy.data.objects.new("BF_RigCam", cam_data)',
    '    bpy.context.collection.objects.link(cam)',
    '    cam.location = (4.2, 3.4, 4.6)',
    '    cam.rotation_euler = (1.05, 0.0, 0.78)',
    '    bpy.context.scene.camera = cam',
    'if not any(o.type == "LIGHT" for o in bpy.data.objects):',
    '    light_data = bpy.data.lights.new("BF_RigKey", "AREA")',
    '    light = bpy.data.objects.new("BF_RigKey", light_data)',
    '    bpy.context.collection.objects.link(light)',
    '    light.location = (3, 5, 4)',
    '    light_data.energy = 800',
    '    light_data.size = 4',
    '',
    'print("Rig bones:", ' + rig.bones.length + ', "clips:", ' + clips.length + ')',
    ''
  ];
  return lines.join('\n');
}

async function toolRig(args, io) {
  const a = args || {};
  const loaded = await v6Load(a, io);
  const src = loaded.model;
  const rig = v6BuildRig(src, a.rig_type || a.rig);
  const clipNames = Array.isArray(a.clips) ? a.clips.map((s) => String(s).toLowerCase())
    : String(a.clips || a.clip || 'idle,walk,run,wave,jump').toLowerCase().split(/[,+\s]+/).filter(Boolean);
  const wanted = clipNames.length ? clipNames : ['idle', 'walk', 'run', 'wave', 'jump'];
  const clipDefs = {
    idle: { frames: 25, duration: 2.4, fps: 24 },
    walk: { frames: 25, duration: 1.2, fps: 24 },
    run: { frames: 21, duration: 0.8, fps: 24 },
    wave: { frames: 25, duration: 1.6, fps: 24 },
    jump: { frames: 25, duration: 1.4, fps: 24 },
    dance: { frames: 25, duration: 2.0, fps: 24 }
  };
  const clips = [];
  for (const name of wanted) {
    if (!clipDefs[name]) continue;
    const d = clipDefs[name];
    clips.push(v6BuildClip(name, rig, d.frames, d.duration, d.fps));
  }
  if (!clips.length) clips.push(v6BuildClip('idle', rig, 25, 2.4, 24));
  const model = Object.assign({}, src);
  model.name = (a.name || src.name) + ' (rigged)';
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const fin = await v6Finish(io, a, model, 'rig', {
    rig_type: rig.type,
    bones: rig.bones.length,
    clips: clips.map((c) => ({ name: c.name, duration: c.duration, frames: c.frames })),
    triangles: model.triangles
  });
  const weights = v6SkinWeights(model, rig);
  const rigged = v6ExportRiggedGLB(model, rig, clips, { weightsByGroup: weights });
  fin.files.rigged_glb = await writeBinary(io, dir + '/model-rigged.glb', rigged);
  fin.files.rig_json = await v6WriteJson(io, dir + '/rig.json', {
    format: 'blender-forge-rig', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, rig_type: rig.type, created_at: timestamp(),
    bones: rig.bones.map((b, i) => ({ index: i, name: b.name, parent: b.parent, head: b.head, tail: b.tail, role: b.role, side: b.side || null })),
    clips: clips.map((c) => ({
      name: c.name, clip: c.clip, duration: c.duration, fps: c.fps, frames: c.frames,
      tracks: rig.bones.map((b) => b.name),
      keys: c.keys
    })),
    weights: {
      groups: model.groups.map((g, i) => ({ name: g.name, vertices: g.positions.length / 3, influences: 4, rows: weights[i].length }))
    }
  });
  fin.files.rig_python = await writeText(io, dir + '/rig.py', v6RigPython(rig, clips));
  fin.files.readme_rig = await writeText(io, dir + '/README-RIG.txt', [
    'BLENDER FORGE - AUTO RIG',
    '='.repeat(48), '',
    'Model    : ' + model.name,
    'Rig type : ' + rig.type,
    'Bones    : ' + rig.bones.length,
    'Clips    : ' + clips.map((c) => c.name + ' (' + c.duration + 's)').join(', '),
    '', 'FILES',
    '  model-rigged.glb  Skinned GLB with JOINTS_0/WEIGHTS_0 and animation clips.',
    '  rig.json          Bone hierarchy, skin groups and per-frame clip keys.',
    '  rig.py            Blender helper: imports the rigged GLB and adds a camera/light.',
    '  model.glb         Base mesh (unrigged) for comparison.',
    '', 'IMPORT',
    '  Blender: File > Import > glTF 2.0 > model-rigged.glb. Actions appear in the Action Editor.',
    '  Godot/Unity/Three.js: import the GLB; clips are named BF_Idle, BF_Walk, BF_Run, BF_Wave, BF_Jump.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return v6Result('blender_rig', model, fin, {
    rig: {
      type: rig.type, bones: rig.bones.length,
      clips: clips.map((c) => ({ name: c.name, clip: c.clip, duration: c.duration, fps: c.fps, frames: c.frames })),
      skinned_glb: fin.files.rigged_glb
    }
  }, [
    'Import model-rigged.glb into Blender/Godot/Unity; clips are BF_Idle, BF_Walk, BF_Run, BF_Wave and BF_Jump.',
    'Use rig_type humanoid|quadruped|generic to override auto-detection.',
    'Use blender_motion for simple part-transform clips; blender_rig gives real bones and skin weights.'
  ]);
}
