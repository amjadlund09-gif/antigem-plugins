/* ===== 49-v6-core.js ===== */

/* Blender Forge v6 shared helpers: transforms, scene composition, UV
   unwrapping, quaternions and a skin/animation capable GLB exporter. */

const V6_VERSION = '6.0.0';

function v6Num(v, def, lo, hi) {
  const n = Number(v);
  const x = Number.isFinite(n) ? n : def;
  return clamp(x, lo, hi);
}
function v6Str(v, def) {
  const s = String(v == null ? '' : v).trim();
  return s || def || '';
}
function v6Bool(v, def) {
  if (v == null) return !!def;
  return v === true || v === 'true' || v === 1 || v === '1' || v === 'yes' || v === 'on';
}
function v6Rng(seed) { return mulberry32(packHashSeed(seed == null ? 'forge-v6' : seed)); }

/* ------------------------------------------------------------- transforms */

function v6RotatePoint(p, rot) {
  let x = p[0], y = p[1], z = p[2];
  const rx = (rot && rot[0]) || 0, ry = (rot && rot[1]) || 0, rz = (rot && rot[2]) || 0;
  if (rx) { const c = Math.cos(rx), s = Math.sin(rx); const ny = y * c - z * s, nz = y * s + z * c; y = ny; z = nz; }
  if (ry) { const c = Math.cos(ry), s = Math.sin(ry); const nx = x * c + z * s, nz = -x * s + z * c; x = nx; z = nz; }
  if (rz) { const c = Math.cos(rz), s = Math.sin(rz); const nx = x * c - y * s, ny = x * s + y * c; x = nx; y = ny; }
  return [x, y, z];
}

function v6TransformGroup(g, opts) {
  const o = opts || {};
  const pos = o.position || [0, 0, 0];
  const rot = o.rotation || [0, 0, 0];
  const s = o.scale == null ? 1 : o.scale;
  const out = Object.assign({}, g, {
    positions: new Array(g.positions.length),
    normals: new Array(g.normals.length),
    indices: g.indices.slice(),
    uvs: g.uvs ? g.uvs.slice() : undefined
  });
  for (let i = 0; i < g.positions.length; i += 3) {
    const p = v6RotatePoint([g.positions[i] * s, g.positions[i + 1] * s, g.positions[i + 2] * s], rot);
    out.positions[i] = round(p[0] + pos[0], 5);
    out.positions[i + 1] = round(p[1] + pos[1], 5);
    out.positions[i + 2] = round(p[2] + pos[2], 5);
    const n = v6RotatePoint([g.normals[i], g.normals[i + 1], g.normals[i + 2]], rot);
    out.normals[i] = round(n[0], 4);
    out.normals[i + 1] = round(n[1], 4);
    out.normals[i + 2] = round(n[2], 4);
  }
  return out;
}

function v6ModelFromGroups(name, groups, extra) {
  const model = v5ModelFromGroups(name, groups, extra);
  v5Recalc(model);
  return model;
}

function v6TranslateModel(model, delta) {
  for (const g of model.groups) {
    for (let i = 0; i < g.positions.length; i += 3) {
      g.positions[i] = round(g.positions[i] + delta[0], 5);
      g.positions[i + 1] = round(g.positions[i + 1] + delta[1], 5);
      g.positions[i + 2] = round(g.positions[i + 2] + delta[2], 5);
    }
  }
  return v5Recalc(model);
}

function v6ScaleToWidth(model, width) {
  const w = model.bounds.size[0] || 1;
  const k = width / w;
  for (const g of model.groups) {
    for (let i = 0; i < g.positions.length; i++) g.positions[i] = round(g.positions[i] * k, 5);
  }
  return v5Recalc(model);
}

function v6CombineModels(name, entries, extra) {
  const groups = [];
  for (const e of entries) {
    const t = e.transform || {};
    for (const g of e.model.groups) {
      if (!g.indices.length) continue;
      const c = v6TransformGroup(g, t);
      c.name = e.name || g.name;
      groups.push(c);
    }
  }
  return v6ModelFromGroups(name, groups, extra);
}

/* ------------------------------------------------------------- primitives */

function v6BoxGroup(name, center, size, color, opts) {
  const o = opts || {};
  const mesh = new Mesh(name);
  addBox(mesh, center, size);
  return {
    name, color: color || '#B8C2CF',
    metallic: o.metallic == null ? 0.05 : o.metallic,
    roughness: o.roughness == null ? 0.8 : o.roughness,
    emissive: o.emissive || 0, alpha: o.alpha == null ? 1 : o.alpha,
    procedural: o.procedural || null,
    positions: mesh.pos.slice(), normals: mesh.nrm.slice(), indices: mesh.idx.slice()
  };
}

function v6CylinderGroup(name, center, radius, height, axis, color, opts) {
  const o = opts || {};
  const mesh = new Mesh(name);
  addCylinder(mesh, center, radius, height, axis || 'y', o.segments || 16);
  return {
    name, color: color || '#B8C2CF',
    metallic: o.metallic == null ? 0.2 : o.metallic,
    roughness: o.roughness == null ? 0.6 : o.roughness,
    emissive: o.emissive || 0, alpha: o.alpha == null ? 1 : o.alpha,
    procedural: o.procedural || null,
    positions: mesh.pos.slice(), normals: mesh.nrm.slice(), indices: mesh.idx.slice()
  };
}

/* UV sphere with equirectangular UVs, used for material previews. */
function v6UvSphereGroup(radius, color, opts) {
  const o = opts || {};
  const seg = clamp(Math.round(Number(o.segments) || 32), 8, 64);
  const rings = clamp(Math.round(Number(o.rings) || 20), 6, 48);
  const positions = [], normals = [], uvs = [], indices = [];
  for (let y = 0; y <= rings; y++) {
    const v = y / rings;
    const phi = v * Math.PI;
    for (let x = 0; x <= seg; x++) {
      const u = x / seg;
      const theta = u * Math.PI * 2;
      const nx = Math.sin(phi) * Math.cos(theta);
      const ny = Math.cos(phi);
      const nz = Math.sin(phi) * Math.sin(theta);
      positions.push(nx * radius, ny * radius, nz * radius);
      normals.push(nx, ny, nz);
      uvs.push(u, 1 - v);
    }
  }
  for (let y = 0; y < rings; y++) {
    for (let x = 0; x < seg; x++) {
      const a = y * (seg + 1) + x;
      const b = a + seg + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  return {
    name: 'material_sphere', color: color || '#FFFFFF',
    metallic: 0, roughness: 0.55, emissive: 0, alpha: 1, procedural: null,
    positions, normals, indices, uvs
  };
}

/* --------------------------------------------------------------- UV unwrap */

function v6UnwrapGroup(g) {
  if (!g.indices.length) return g;
  const b = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  for (let i = 0; i < g.positions.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      if (g.positions[i + k] < b.min[k]) b.min[k] = g.positions[i + k];
      if (g.positions[i + k] > b.max[k]) b.max[k] = g.positions[i + k];
    }
  }
  const span = [0, 1, 2].map((k) => Math.max(1e-6, b.max[k] - b.min[k]));
  const out = Object.assign({}, g, { positions: [], normals: [], indices: [], uvs: [] });
  const cells = [
    [0, 0, 2, 1], [1, 0, 2, 0], [0, 1, 0, 2],
    [1, 1, 0, 1], [0, 2, 1, 2], [1, 2, 1, 0]
  ];
  for (let t = 0; t < g.indices.length; t += 3) {
    const ia = g.indices[t], ib = g.indices[t + 1], ic = g.indices[t + 2];
    const a = [g.positions[ia * 3], g.positions[ia * 3 + 1], g.positions[ia * 3 + 2]];
    const bb = [g.positions[ib * 3], g.positions[ib * 3 + 1], g.positions[ib * 3 + 2]];
    const c = [g.positions[ic * 3], g.positions[ic * 3 + 1], g.positions[ic * 3 + 2]];
    const n = vNorm(vCross(vSub(bb, a), vSub(c, a)));
    let axis = 0;
    if (Math.abs(n[1]) >= Math.abs(n[0]) && Math.abs(n[1]) >= Math.abs(n[2])) axis = 1;
    else if (Math.abs(n[2]) >= Math.abs(n[0])) axis = 2;
    const cell = cells[axis * 2 + (n[axis] >= 0 ? 0 : 1)];
    const uAxis = cell[0], vAxis = cell[1];
    const base = out.positions.length / 3;
    for (const p of [a, bb, c]) {
      out.positions.push(round(p[0], 5), round(p[1], 5), round(p[2], 5));
      const vi = (out.positions.length / 3 - 1) * 3;
      out.normals.push(round(g.normals[vi], 4), round(g.normals[vi + 1], 4), round(g.normals[vi + 2], 4));
      const u = (p[uAxis] - b.min[uAxis]) / span[uAxis];
      const v = (p[vAxis] - b.min[vAxis]) / span[vAxis];
      out.uvs.push(round(cell[2] * 0.5 + u * 0.48 + 0.01, 5), round(cell[3] * 0.5 + v * 0.48 + 0.01, 5));
    }
    out.indices.push(base, base + 1, base + 2);
  }
  return out;
}

function v6UnwrapModel(model) {
  const groups = model.groups.map((g) => v6UnwrapGroup(v5CloneGroup(g)));
  return v5Recalc(Object.assign({}, model, { groups }));
}

/* -------------------------------------------------------------- quaternions */

function v6QuatFromEuler(rx, ry, rz) {
  const cx = Math.cos(rx / 2), sx = Math.sin(rx / 2);
  const cy = Math.cos(ry / 2), sy = Math.sin(ry / 2);
  const cz = Math.cos(rz / 2), sz = Math.sin(rz / 2);
  return [
    sx * cy * cz + cx * sy * sz,
    cx * sy * cz - sx * cy * sz,
    cx * cy * sz + sx * sy * cz,
    cx * cy * cz - sx * sy * sz
  ];
}
function v6QuatMul(a, b) {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]
  ];
}
function v6QuatNormalize(q) {
  const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
}
function v6QuatFromAxis(axis, angle) {
  const a = vNorm(axis);
  const s = Math.sin(angle / 2);
  return [a[0] * s, a[1] * s, a[2] * s, Math.cos(angle / 2)];
}

/* 4x4 matrices are column-major arrays like glTF. */
function v6Mat4Identity() {
  return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
}
function v6Mat4Mul(a, b) {
  const out = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) sum += a[k * 4 + r] * b[c * 4 + k];
      out[c * 4 + r] = sum;
    }
  }
  return out;
}
function v6Mat4FromQuatPos(q, p) {
  const x = q[0], y = q[1], z = q[2], w = q[3];
  const x2 = x + x, y2 = y + y, z2 = z + z;
  const xx = x * x2, xy = x * y2, xz = x * z2;
  const yy = y * y2, yz = y * z2, zz = z * z2;
  const wx = w * x2, wy = w * y2, wz = w * z2;
  return [
    1 - (yy + zz), xy + wz, xz - wy, 0,
    xy - wz, 1 - (xx + zz), yz + wx, 0,
    xz + wy, yz - wx, 1 - (xx + yy), 0,
    p[0], p[1], p[2], 1
  ];
}
function v6Mat4Invert(m) {
  const a = m;
  const out = new Array(16);
  const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
  const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
  const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
  const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
  const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10;
  const b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11;
  const b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12;
  const b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30;
  const b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31;
  const b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
  let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
  if (!det) return v6Mat4Identity();
  det = 1 / det;
  out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
  out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
  out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
  out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
  out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
  out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
  out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
  out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
  out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
  out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
  out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
  out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
  out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
  out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
  out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
  out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
  return out;
}

/* ------------------------------------------------------- rigged GLB export */

function v6GlbAccessor(json, chunks, state, typedArray, target, componentType, type, count, min, max) {
  const bytes = bytesOf(typedArray);
  const pad = pad4(state.offset) - state.offset;
  if (pad) { chunks.push(new Uint8Array(pad)); state.offset += pad; }
  const view = { buffer: 0, byteOffset: state.offset, byteLength: bytes.byteLength };
  if (target) view.target = target;
  json.bufferViews.push(view);
  chunks.push(bytes);
  state.offset += bytes.byteLength;
  const acc = { bufferView: json.bufferViews.length - 1, componentType, count, type };
  if (min) acc.min = min;
  if (max) acc.max = max;
  json.accessors.push(acc);
  return json.accessors.length - 1;
}

/* model: normal Blender Forge model. rig: {bones:[{name,parent,head,tail,role}]}
   clips: [{name, duration, fps, frames, keys:[{bone, rotation:[quat], translation?}]}]
   weightsByGroup: optional precomputed weights. */
function v6ExportRiggedGLB(model, rig, clips, opts) {
  const o = opts || {};
  const bones = rig.bones || [];
  const jointCount = bones.length;
  const json = {
    asset: { version: '2.0', generator: 'Blender Forge ' + PLUGIN_VERSION },
    scene: 0,
    scenes: [{ name: model.name, nodes: [0, 1] }],
    nodes: [{ name: model.name, mesh: 0, skin: 0 }],
    meshes: [{ name: model.name, primitives: [] }],
    materials: [],
    skins: [],
    buffers: [{ byteLength: 0 }],
    bufferViews: [],
    accessors: []
  };
  const chunks = [];
  const state = { offset: 0 };

  for (let i = 0; i < jointCount; i++) {
    const b = bones[i];
    const parent = b.parent == null ? -1 : b.parent;
    const parentHead = parent >= 0 ? bones[parent].head : [0, 0, 0];
    json.nodes.push({
      name: b.name,
      translation: [
        round(b.head[0] - parentHead[0], 5),
        round(b.head[1] - parentHead[1], 5),
        round(b.head[2] - parentHead[2], 5)
      ]
    });
  }
  const jointNode = (i) => i + 1;

  const ibm = new Float32Array(jointCount * 16);
  for (let i = 0; i < jointCount; i++) {
    const t = v6Mat4Identity();
    t[12] = -bones[i].head[0];
    t[13] = -bones[i].head[1];
    t[14] = -bones[i].head[2];
    ibm.set(t, i * 16);
  }
  const ibmAcc = v6GlbAccessor(json, chunks, state, ibm, undefined, 5126, 'MAT4', jointCount);
  json.skins.push({
    name: 'BF_Rig',
    joints: bones.map((_, i) => jointNode(i)),
    skeleton: jointNode(0),
    inverseBindMatrices: ibmAcc
  });

  const weightsByGroup = o.weightsByGroup || v6SkinWeights(model, rig);
  for (let gi = 0; gi < model.groups.length; gi++) {
    const g = model.groups[gi];
    if (!g.indices.length) continue;
    const mat = {
      name: 'BF_' + g.name,
      doubleSided: false,
      pbrMetallicRoughness: {
        baseColorFactor: withAlpha(g.color, g.alpha == null ? 1 : g.alpha),
        metallicFactor: clamp(g.metallic || 0, 0, 1),
        roughnessFactor: clamp(g.roughness == null ? 0.5 : g.roughness, 0, 1)
      }
    };
    json.materials.push(mat);
    const matIndex = json.materials.length - 1;
    const pos = new Float32Array(g.positions);
    const nrm = new Float32Array(g.normals);
    const idx = new Uint32Array(g.indices);
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < pos.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        if (pos[i + k] < min[k]) min[k] = pos[i + k];
        if (pos[i + k] > max[k]) max[k] = pos[i + k];
      }
    }
    const posAcc = v6GlbAccessor(json, chunks, state, pos, 34962, 5126, 'VEC3', pos.length / 3, min, max);
    const nrmAcc = v6GlbAccessor(json, chunks, state, nrm, 34962, 5126, 'VEC3', nrm.length / 3);
    const idxAcc = v6GlbAccessor(json, chunks, state, idx, 34963, 5125, 'SCALAR', idx.length);
    const attributes = { POSITION: posAcc, NORMAL: nrmAcc };
    if (g.uvs && g.uvs.length) {
      const uv = new Float32Array(g.uvs);
      attributes.TEXCOORD_0 = v6GlbAccessor(json, chunks, state, uv, 34962, 5126, 'VEC2', uv.length / 2);
    }
    const w = weightsByGroup[gi] || [];
    const joints = new Uint8Array((g.positions.length / 3) * 4);
    const weights = new Float32Array((g.positions.length / 3) * 4);
    for (let vi = 0; vi < g.positions.length / 3; vi++) {
      const ww = w[vi] || [0, 0, 0, 0, 1, 0, 0, 0];
      for (let k = 0; k < 4; k++) {
        joints[vi * 4 + k] = clamp(Math.round(ww[k] || 0), 0, 255);
        weights[vi * 4 + k] = clamp(ww[4 + k] || 0, 0, 1);
      }
    }
    attributes.JOINTS_0 = v6GlbAccessor(json, chunks, state, joints, 34962, 5121, 'VEC4', joints.length / 4);
    attributes.WEIGHTS_0 = v6GlbAccessor(json, chunks, state, weights, 34962, 5126, 'VEC4', weights.length / 4);
    json.meshes[0].primitives.push({ attributes, indices: idxAcc, material: matIndex, mode: 4 });
  }

  if (!json.meshes[0].primitives.length) throw new Error('Model has no geometry');

  for (const clip of clips || []) {
    if (!clip.keys || !clip.keys.length) continue;
    const frames = clip.keys.length;
    const times = new Float32Array(frames);
    for (let i = 0; i < frames; i++) times[i] = round((i / Math.max(1, frames - 1)) * clip.duration, 5);
    const timeAcc = v6GlbAccessor(json, chunks, state, times, undefined, 5126, 'SCALAR', frames, [0], [clip.duration]);
    const channels = [];
    const samplers = [];
    const byBone = new Map();
    for (const k of clip.keys) {
      if (!byBone.has(k.bone)) byBone.set(k.bone, []);
      byBone.get(k.bone).push(k);
    }
    for (const [boneName, keys] of byBone) {
      const boneIndex = bones.findIndex((b) => b.name === boneName);
      if (boneIndex < 0) continue;
      const quats = [];
      for (let i = 0; i < frames; i++) {
        const k = keys[Math.min(i, keys.length - 1)];
        quats.push(...v6QuatNormalize(k.rotation || [0, 0, 0, 1]));
      }
      const qAcc = v6GlbAccessor(json, chunks, state, new Float32Array(quats), undefined, 5126, 'VEC4', frames);
      samplers.push({ input: timeAcc, output: qAcc, interpolation: 'LINEAR' });
      channels.push({ sampler: samplers.length - 1, target: { node: jointNode(boneIndex), path: 'rotation' } });
      if (keys.some((k) => k.translation)) {
        const vals = [];
        for (let i = 0; i < frames; i++) {
          const k = keys[Math.min(i, keys.length - 1)];
          const t = k.translation || [0, 0, 0];
          vals.push(t[0] || 0, t[1] || 0, t[2] || 0);
        }
        const tAcc = v6GlbAccessor(json, chunks, state, new Float32Array(vals), undefined, 5126, 'VEC3', frames);
        samplers.push({ input: timeAcc, output: tAcc, interpolation: 'LINEAR' });
        channels.push({ sampler: samplers.length - 1, target: { node: jointNode(boneIndex), path: 'translation' } });
      }
    }
    if (channels.length) json.animations = (json.animations || []).concat([{ name: clip.name, channels, samplers }]);
  }

  json.buffers[0].byteLength = state.offset;
  const encoder = new TextEncoder();
  let jsonBytes = encoder.encode(JSON.stringify(json));
  const jsonPad = pad4(jsonBytes.length) - jsonBytes.length;
  if (jsonPad) jsonBytes = concatBytes([jsonBytes, new Uint8Array(jsonPad).fill(0x20)]);
  let binBytes = concatBytes(chunks);
  const binPad = pad4(binBytes.length) - binBytes.length;
  if (binPad) binBytes = concatBytes([binBytes, new Uint8Array(binPad)]);
  const total = 12 + 8 + jsonBytes.length + 8 + binBytes.length;
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546C67, true);
  dv.setUint32(4, 2, true);
  dv.setUint32(8, total, true);
  dv.setUint32(12, jsonBytes.length, true);
  dv.setUint32(16, 0x4E4F534A, true);
  out.set(jsonBytes, 20);
  const binHeader = 20 + jsonBytes.length;
  dv.setUint32(binHeader, binBytes.length, true);
  dv.setUint32(binHeader + 4, 0x004E4942, true);
  out.set(binBytes, binHeader + 8);
  return out;
}

function v6PointSegmentDistance(p, a, b) {
  const ab = vSub(b, a), ap = vSub(p, a);
  const denom = vDot(ab, ab);
  const t = denom > 0 ? clamp(vDot(ap, ab) / denom, 0, 1) : 0;
  return vLen(vSub(p, vAdd(a, vMul(ab, t))));
}

/* 4 nearest bones per vertex, inverse-square falloff. */
function v6SkinWeights(model, rig) {
  const bones = rig.bones || [];
  const out = [];
  for (const g of model.groups) {
    const w = [];
    const n = g.positions.length / 3;
    for (let vi = 0; vi < n; vi++) {
      const p = [g.positions[vi * 3], g.positions[vi * 3 + 1], g.positions[vi * 3 + 2]];
      const cand = [];
      for (let bi = 0; bi < bones.length; bi++) {
        const d = v6PointSegmentDistance(p, bones[bi].head, bones[bi].tail);
        cand.push({ bi, d: Math.max(0.0005, d) });
      }
      cand.sort((a, b) => a.d - b.d);
      const top = cand.slice(0, 4);
      let sum = 0;
      for (const c of top) { c.w = 1 / (c.d * c.d); sum += c.w; }
      const row = [0, 0, 0, 0, 0, 0, 0, 0];
      for (let k = 0; k < top.length; k++) {
        row[k] = top[k].bi;
        row[4 + k] = top[k].w / (sum || 1);
      }
      w.push(row);
    }
    out.push(w);
  }
  return out;
}

/* ---------------------------------------------------------------- IO helpers */

async function v6Load(a, io) {
  return await packLoadModel(a || {}, io);
}

async function v6WriteJson(io, path, value) {
  return await writeText(io, path, JSON.stringify(value, null, 2));
}

async function v6Finish(io, a, model, label, specific, extra) {
  return await v5Finish(io, a, model, label, specific || {}, extra || {});
}

function v6Result(tool, model, fin, extra, next) {
  return v5Result(tool, model, fin, extra, next);
}

function v6SafeName(s, def) {
  return slugify(v6Str(s, def || 'forge-v6'));
}
