/* ===== 30-export.js ===== */

/* GLB / OBJ / STL exporters. */

function pad4(n) { return (n + 3) & ~3; }
function bytesOf(typedArray) { return new Uint8Array(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength); }
function concatBytes(parts) {
  let total = 0;
  for (const p of parts) total += p.length;
  const out = new Uint8Array(total);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}
function uint32LE(n) {
  return new Uint8Array([n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]);
}
function float32LE(values) { return new Float32Array(values); }

function exportGLB(model, opts) {
  const o = opts || {};
  const json = {
    asset: { version: '2.0', generator: 'Blender Forge ' + PLUGIN_VERSION },
    scene: 0,
    scenes: [{ name: model.name, nodes: [0] }],
    nodes: [{ name: model.name, mesh: 0 }],
    meshes: [{ name: model.name, primitives: [] }],
    materials: [],
    buffers: [{ byteLength: 0 }],
    bufferViews: [],
    accessors: []
  };
  const chunks = [];
  let byteOffset = 0;
  const addView = (typedArray, target) => {
    const bytes = bytesOf(typedArray);
    const pad = pad4(byteOffset) - byteOffset;
    if (pad) { chunks.push(new Uint8Array(pad)); byteOffset += pad; }
    const view = { buffer: 0, byteOffset, byteLength: bytes.byteLength };
    if (target) view.target = target;
    json.bufferViews.push(view);
    chunks.push(bytes);
    byteOffset += bytes.byteLength;
    return json.bufferViews.length - 1;
  };
  const addAccessor = (viewIndex, componentType, count, type, min, max) => {
    const a = { bufferView: viewIndex, componentType, count, type };
    if (min) a.min = min;
    if (max) a.max = max;
    json.accessors.push(a);
    return json.accessors.length - 1;
  };

  let tex = null;
  if (o.textures && o.textures.baseColor && o.textures.baseColor.png) {
    json.images = [];
    json.samplers = [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }];
    json.textures = [];
    const addImage = (image, name) => {
      const view = addView(image.png);
      json.images.push({ bufferView: view, mimeType: image.mimeType || 'image/png', name });
      return json.images.length - 1;
    };
    const baseSource = addImage(o.textures.baseColor, 'BF_basecolor');
    json.textures.push({ sampler: 0, source: baseSource });
    let normalTex = null, ormTex = null;
    if (o.textures.normal && o.textures.normal.png) {
      const src = addImage(o.textures.normal, 'BF_normal');
      normalTex = json.textures.length;
      json.textures.push({ sampler: 0, source: src });
    }
    if (o.textures.orm && o.textures.orm.png) {
      const src = addImage(o.textures.orm, 'BF_orm');
      ormTex = json.textures.length;
      json.textures.push({ sampler: 0, source: src });
    }
    tex = { base: 0, normal: normalTex, orm: ormTex };
  }

  for (const group of model.groups) {
    if (!group.indices.length) continue;
    const alpha = group.alpha == null ? 1 : group.alpha;
    const mat = {
      name: 'BF_' + group.name,
      doubleSided: false,
      pbrMetallicRoughness: {
        baseColorFactor: withAlpha(group.color, alpha),
        metallicFactor: clamp(group.metallic || 0, 0, 1),
        roughnessFactor: clamp(group.roughness == null ? 0.5 : group.roughness, 0, 1)
      }
    };
    if (tex) {
      mat.pbrMetallicRoughness.baseColorFactor = [1, 1, 1, alpha];
      mat.pbrMetallicRoughness.baseColorTexture = { index: tex.base };
      mat.pbrMetallicRoughness.metallicFactor = 1;
      mat.pbrMetallicRoughness.roughnessFactor = 1;
      if (tex.orm != null) mat.pbrMetallicRoughness.metallicRoughnessTexture = { index: tex.orm };
      if (tex.normal != null) mat.normalTexture = { index: tex.normal };
    }
    if (group.alpha != null && group.alpha < 1) mat.alphaMode = 'BLEND';
    if (group.clearcoat > 0) {
      mat.extensions = mat.extensions || {};
      mat.extensions.KHR_materials_clearcoat = {
        clearcoatFactor: clamp(group.clearcoat, 0, 1),
        clearcoatRoughnessFactor: 0.12
      };
    }
    if (group.emissive) {
      const rgb = hexToRgb(group.color);
      if (tex) {
        mat.emissiveTexture = { index: tex.base };
        mat.emissiveFactor = [1, 1, 1];
      } else {
        mat.emissiveFactor = [Math.min(1, rgb[0] * group.emissive), Math.min(1, rgb[1] * group.emissive), Math.min(1, rgb[2] * group.emissive)];
      }
      mat.extensions = { KHR_materials_emissive_strength: { emissiveStrength: group.emissive } };
    }
    json.materials.push(mat);
    const matIndex = json.materials.length - 1;

    const pos = new Float32Array(group.positions);
    const nrm = new Float32Array(group.normals);
    const idx = new Uint32Array(group.indices);
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < pos.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        if (pos[i + k] < min[k]) min[k] = pos[i + k];
        if (pos[i + k] > max[k]) max[k] = pos[i + k];
      }
    }
    const posView = addView(pos, 34962);
    const nrmView = addView(nrm, 34962);
    const idxView = addView(idx, 34963);
    const posAcc = addAccessor(posView, 5126, pos.length / 3, 'VEC3', min, max);
    const nrmAcc = addAccessor(nrmView, 5126, nrm.length / 3, 'VEC3');
    const idxAcc = addAccessor(idxView, 5125, idx.length, 'SCALAR');
    const attributes = { POSITION: posAcc, NORMAL: nrmAcc };
    if (group.uvs && group.uvs.length) {
      const uv = new Float32Array(group.uvs);
      const uvView = addView(uv, 34962);
      attributes.TEXCOORD_0 = addAccessor(uvView, 5126, uv.length / 2, 'VEC2');
    }
    json.meshes[0].primitives.push({ attributes, indices: idxAcc, material: matIndex, mode: 4 });
  }

  {
    const usedExts = [];
    if (json.materials.some((m) => m.extensions && m.extensions.KHR_materials_emissive_strength)) usedExts.push('KHR_materials_emissive_strength');
    if (json.materials.some((m) => m.extensions && m.extensions.KHR_materials_clearcoat)) usedExts.push('KHR_materials_clearcoat');
    if (usedExts.length) json.extensionsUsed = usedExts;
  }

  if (json.meshes[0].primitives.length === 0) throw new Error('Model has no geometry');

  // Optional whole-model keyframe animation (glTF node animation on the root).
  if (o.animation && o.animation.keys && o.animation.keys.length > 1) {
    const anim = o.animation;
    const keys = anim.keys;
    const times = new Float32Array(keys.length);
    for (let i = 0; i < keys.length; i++) times[i] = keys[i].t;
    const timeView = addView(times);
    const timeAcc = addAccessor(timeView, 5126, keys.length, 'SCALAR', [0], [anim.duration]);
    const channels = [];
    const samplers = [];
    const addChannel = (path, values, type, count) => {
      const arr = new Float32Array(values);
      const view = addView(arr);
      const acc = addAccessor(view, 5126, count, type);
      samplers.push({ input: timeAcc, output: acc, interpolation: anim.interpolation || 'LINEAR' });
      channels.push({ sampler: samplers.length - 1, target: { node: 0, path } });
    };
    if (anim.tracks.includes('translation')) {
      const values = [];
      for (const k of keys) values.push(k.translation[0], k.translation[1], k.translation[2]);
      addChannel('translation', values, 'VEC3', keys.length);
    }
    if (anim.tracks.includes('rotation')) {
      const values = [];
      for (const k of keys) {
        const q = eulerToQuaternion(k.rotation);
        values.push(q[0], q[1], q[2], q[3]);
      }
      addChannel('rotation', values, 'VEC4', keys.length);
    }
    if (anim.tracks.includes('scale')) {
      const values = [];
      for (const k of keys) values.push(k.scale[0], k.scale[1], k.scale[2]);
      addChannel('scale', values, 'VEC3', keys.length);
    }
    if (channels.length) json.animations = [{ name: 'BF_' + anim.name, channels, samplers }];
  }

  json.buffers[0].byteLength = byteOffset;

  const jsonText = JSON.stringify(json);
  const encoder = new TextEncoder();
  let jsonBytes = encoder.encode(jsonText);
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

function exportOBJ(model) {
  const lines = ['# Blender Forge ' + PLUGIN_VERSION + ' - ' + model.name, '# ' + model.triangles + ' triangles', 'mtllib model.mtl'];
  const mtl = ['# Blender Forge materials', ''];
  let offset = 1;
  for (const group of model.groups) {
    if (!group.indices.length) continue;
    const name = group.name.replace(/[^A-Za-z0-9_]/g, '_');
    lines.push('o ' + name);
    lines.push('usemtl ' + name);
    for (let i = 0; i < group.positions.length; i += 3) {
      lines.push('v ' + round(group.positions[i], 5) + ' ' + round(group.positions[i + 1], 5) + ' ' + round(group.positions[i + 2], 5));
    }
    for (let i = 0; i < group.normals.length; i += 3) {
      lines.push('vn ' + round(group.normals[i], 5) + ' ' + round(group.normals[i + 1], 5) + ' ' + round(group.normals[i + 2], 5));
    }
    for (let i = 0; i < group.indices.length; i += 3) {
      const a = offset + group.indices[i], b = offset + group.indices[i + 1], c = offset + group.indices[i + 2];
      lines.push('f ' + a + '//' + a + ' ' + b + '//' + b + ' ' + c + '//' + c);
    }
    offset += group.positions.length / 3;
    const rgb = hexToRgb(group.color);
    const ns = Math.round((1 - clamp(group.roughness == null ? 0.5 : group.roughness, 0, 1)) * 900 + 10);
    mtl.push('newmtl ' + name);
    mtl.push('Kd ' + round(rgb[0], 4) + ' ' + round(rgb[1], 4) + ' ' + round(rgb[2], 4));
    mtl.push('Ka 0.05 0.05 0.05');
    mtl.push('Ks 0.5 0.5 0.5');
    mtl.push('Ns ' + ns);
    mtl.push('d ' + round(group.alpha == null ? 1 : group.alpha, 3));
    if (group.emissive) mtl.push('Ke ' + round(rgb[0], 4) + ' ' + round(rgb[1], 4) + ' ' + round(rgb[2], 4));
    mtl.push('');
  }
  return { obj: lines.join('\n') + '\n', mtl: mtl.join('\n') + '\n' };
}

function exportSTL(model) {
  let count = 0;
  for (const g of model.groups) count += g.indices.length / 3;
  const out = new Uint8Array(84 + count * 50);
  const dv = new DataView(out.buffer);
  const header = 'Blender Forge ' + PLUGIN_VERSION + ' ' + model.name;
  for (let i = 0; i < Math.min(79, header.length); i++) out[i] = header.charCodeAt(i) & 255;
  dv.setUint32(80, count, true);
  let at = 84;
  for (const g of model.groups) {
    for (let i = 0; i < g.indices.length; i += 3) {
      const ia = g.indices[i] * 3, ib = g.indices[i + 1] * 3, ic = g.indices[i + 2] * 3;
      const a = [g.positions[ia], g.positions[ia + 1], g.positions[ia + 2]];
      const b = [g.positions[ib], g.positions[ib + 1], g.positions[ib + 2]];
      const c = [g.positions[ic], g.positions[ic + 1], g.positions[ic + 2]];
      const n = vNorm(vCross(vSub(b, a), vSub(c, a)));
      for (const v of [n, a, b, c]) {
        dv.setFloat32(at, v[0], true); dv.setFloat32(at + 4, v[1], true); dv.setFloat32(at + 8, v[2], true);
        at += 12;
      }
      dv.setUint16(at, 0, true); at += 2;
    }
  }
  return out;
}

