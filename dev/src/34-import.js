/* ===== 34-import.js ===== */

/* Import & Optimize: GLB / OBJ / STL parsers, welding, scaling and decimation.
   Imported geometry is kept in scene.json (imported_groups) so later tools
   (paint, LOD, bake, share, render) rebuild the same mesh instead of a
   procedural stand-in. */

function impSanitizeGroupName(name, fallback) {
  let s = String(name == null ? '' : name).trim().replace(/^BF_/, '');
  s = s.replace(/[^A-Za-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 48);
  if (!s) s = fallback || 'paint';
  if (/^[0-9]/.test(s)) s = 'm_' + s;
  return s;
}

function impFin(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? n : (fallback || 0);
}

function impLinearToSrgb(c) {
  c = clamp(impFin(c, 0), 0, 1);
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.077;
}

function impFactorColor(factor, fallback) {
  if (!Array.isArray(factor) || factor.length < 3) return fallback || '#B8C2CF';
  // glTF baseColorFactor is linear; convert to sRGB hex for our materials.
  const srgb = (c) => {
    c = clamp(impFin(c, 0), 0, 1);
    return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.077;
  };
  return rgbToHex([srgb(factor[0]), srgb(factor[1]), srgb(factor[2])]).toUpperCase();
}

function impText(bytes) {
  if (typeof TextDecoder === 'function') return new TextDecoder('utf-8').decode(bytes);
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return s;
}

function impFaceNormal(a, b, c) {
  const n = vCross(vSub(b, a), vSub(c, a));
  const l = vLen(n);
  if (!l || !Number.isFinite(l)) return [0, 1, 0];
  return [n[0] / l, n[1] / l, n[2] / l];
}

function impComputeSmoothNormals(positions, indices) {
  const count = positions.length / 3;
  const acc = new Float64Array(count * 3);
  for (let t = 0; t + 2 < indices.length; t += 3) {
    const ia = indices[t] * 3, ib = indices[t + 1] * 3, ic = indices[t + 2] * 3;
    const a = [positions[ia], positions[ia + 1], positions[ia + 2]];
    const b = [positions[ib], positions[ib + 1], positions[ib + 2]];
    const c = [positions[ic], positions[ic + 1], positions[ic + 2]];
    const n = vCross(vSub(b, a), vSub(c, a));
    for (const base of [ia, ib, ic]) { acc[base] += n[0]; acc[base + 1] += n[1]; acc[base + 2] += n[2]; }
  }
  const out = new Array(count * 3);
  for (let i = 0; i < count; i++) {
    let x = acc[i * 3], y = acc[i * 3 + 1], z = acc[i * 3 + 2];
    const l = Math.sqrt(x * x + y * y + z * z);
    if (!l || !Number.isFinite(l)) { x = 0; y = 1; z = 0; }
    else { x /= l; y /= l; z /= l; }
    out[i * 3] = round(x, 5); out[i * 3 + 1] = round(y, 5); out[i * 3 + 2] = round(z, 5);
  }
  return out;
}

/* Row-major 4x4 helpers. */
function impMatIdentity() { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
function impMatMul(a, b) {
  const out = new Array(16).fill(0);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    let s = 0;
    for (let k = 0; k < 4; k++) s += a[r * 4 + k] * b[k * 4 + c];
    out[r * 4 + c] = s;
  }
  return out;
}
function impMatFromColumnMajor(cm) {
  const out = new Array(16);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) out[r * 4 + c] = impFin(cm[c * 4 + r], 0);
  return out;
}
function impMatFromTRS(node) {
  const t = node.translation || [0, 0, 0];
  const q = node.rotation || [0, 0, 0, 1];
  const s = node.scale || [1, 1, 1];
  const x = impFin(q[0], 0), y = impFin(q[1], 0), z = impFin(q[2], 0), w = impFin(q[3], 1);
  const x2 = x + x, y2 = y + y, z2 = z + z;
  const xx = x * x2, xy = x * y2, xz = x * z2;
  const yy = y * y2, yz = y * z2, zz = z * z2;
  const wx = w * x2, wy = w * y2, wz = w * z2;
  const rot = [
    1 - (yy + zz), xy - wz, xz + wy,
    xy + wz, 1 - (xx + zz), yz - wx,
    xz - wy, yz + wx, 1 - (xx + yy)
  ];
  const m = impMatIdentity();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) m[r * 4 + c] = rot[r * 3 + c] * impFin(s[c], 1);
  m[3] = impFin(t[0], 0); m[7] = impFin(t[1], 0); m[11] = impFin(t[2], 0);
  return m;
}
function impMatNormal3(m) {
  // Inverse-transpose of the upper 3x3.
  const a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10];
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
  const det = a * A + b * B + c * C;
  if (!det || !Number.isFinite(det)) return [a, b, c, d, e, f, g, h, i];
  const inv = 1 / det;
  // inverse = adjugate / det; normal matrix = inverse-transpose = cofactor / det
  return [
    A * inv, B * inv, C * inv,
    -(b * i - c * h) * inv, (a * i - c * g) * inv, -(a * h - b * g) * inv,
    (b * f - c * e) * inv, -(a * f - c * d) * inv, (a * e - b * d) * inv
  ];
}
function impApplyMat(m, p) {
  return [
    m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3],
    m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7],
    m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]
  ];
}
function impApplyMat3(m3, p) {
  const n = vNorm([
    m3[0] * p[0] + m3[1] * p[1] + m3[2] * p[2],
    m3[3] * p[0] + m3[4] * p[1] + m3[5] * p[2],
    m3[6] * p[0] + m3[7] * p[1] + m3[8] * p[2]
  ]);
  return n;
}

function impGltfMaterial(json, index) {
  const fallback = { name: 'paint', color: '#B8C2CF', metallic: 0, roughness: 0.85, alpha: 1, emissive: 0 };
  if (index == null || !json.materials || !json.materials[index]) return fallback;
  const mat = json.materials[index];
  const pbr = mat.pbrMetallicRoughness || {};
  const factor = pbr.baseColorFactor || [1, 1, 1, 1];
  let emissive = 0;
  if (Array.isArray(mat.emissiveFactor) && mat.emissiveFactor.some((v) => impFin(v, 0) > 0.01)) emissive = 1;
  return {
    name: impSanitizeGroupName(mat.name || ('material' + index), 'paint'),
    color: impFactorColor(factor, '#B8C2CF'),
    metallic: clamp(pbr.metallicFactor == null ? 0 : impFin(pbr.metallicFactor, 0), 0, 1),
    roughness: clamp(pbr.roughnessFactor == null ? 0.85 : impFin(pbr.roughnessFactor, 0.85), 0, 1),
    alpha: clamp(factor.length > 3 ? impFin(factor[3], 1) : 1, 0, 1),
    emissive
  };
}

const IMP_COMPONENTS = {
  5120: { size: 1, read: (dv, o) => dv.getInt8(o), norm: (v) => Math.max(-1, v / 127) },
  5121: { size: 1, read: (dv, o) => dv.getUint8(o), norm: (v) => v / 255 },
  5122: { size: 2, read: (dv, o) => dv.getInt16(o, true), norm: (v) => Math.max(-1, v / 32767) },
  5123: { size: 2, read: (dv, o) => dv.getUint16(o, true), norm: (v) => v / 65535 },
  5125: { size: 4, read: (dv, o) => dv.getUint32(o, true), norm: (v) => v },
  5126: { size: 4, read: (dv, o) => dv.getFloat32(o, true), norm: (v) => v }
};
const IMP_TYPE_COUNT = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };

function impReadAccessor(json, bin, dv, accessorIndex) {
  const acc = json.accessors && json.accessors[accessorIndex];
  if (!acc) throw new Error('GLB accessor not found: ' + accessorIndex);
  if (acc.sparse) throw new Error('Sparse glTF accessors are not supported');
  const bv = json.bufferViews && json.bufferViews[acc.bufferView];
  if (!bv) throw new Error('GLB bufferView not found');
  if (bv.buffer !== 0) throw new Error('Only embedded GLB buffers (buffer 0) are supported');
  const comp = IMP_COMPONENTS[acc.componentType];
  if (!comp) throw new Error('Unsupported GLB componentType: ' + acc.componentType);
  const ncomp = IMP_TYPE_COUNT[acc.type] || 1;
  const elemSize = comp.size * ncomp;
  const stride = bv.byteStride || elemSize;
  const base = (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const out = new Array(acc.count * ncomp);
  const normalized = !!acc.normalized && acc.componentType !== 5126 && acc.componentType !== 5125;
  for (let i = 0; i < acc.count; i++) {
    for (let c = 0; c < ncomp; c++) {
      const v = comp.read(dv, base + i * stride + c * comp.size);
      out[i * ncomp + c] = normalized ? comp.norm(v) : v;
    }
  }
  return { data: out, count: acc.count, components: ncomp };
}

function parseGLB(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
  if (b.length < 20) throw new Error('File is too small to be a .glb');
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const magic = dv.getUint32(0, true);
  if (magic !== 0x46546C67) throw new Error('Not a GLB file (bad glTF magic)');
  const version = dv.getUint32(4, true);
  if (version !== 2) throw new Error('Only glTF 2.0 GLB is supported (got version ' + version + ')');
  let json = null, bin = null;
  let at = 12;
  while (at + 8 <= b.length) {
    const len = dv.getUint32(at, true), type = dv.getUint32(at + 4, true);
    const start = at + 8;
    if (type === 0x4E4F534A) json = JSON.parse(impText(b.subarray(start, start + len)).trim());
    else if (type === 0x004E4942) bin = b.subarray(start, start + len);
    at = start + len;
  }
  if (!json) throw new Error('GLB has no JSON chunk');
  if (!bin) throw new Error('GLB has no BIN chunk');
  const binDv = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);

  const groupsByMaterial = new Map();
  const order = [];
  let skippedPrimitives = 0, texturedMaterials = 0;

  const addPrimitive = (prim, meshName, mat4) => {
    if (prim.mode != null && prim.mode !== 4) { skippedPrimitives++; return; }
    const attrs = prim.attributes || {};
    if (attrs.POSITION == null) { skippedPrimitives++; return; }
    const posAcc = impReadAccessor(json, bin, binDv, attrs.POSITION);
    const nrmAcc = attrs.NORMAL != null ? impReadAccessor(json, bin, binDv, attrs.NORMAL) : null;
    const uvAcc = attrs.TEXCOORD_0 != null ? impReadAccessor(json, bin, binDv, attrs.TEXCOORD_0) : null;
    let idxData;
    if (prim.indices != null) idxData = impReadAccessor(json, bin, binDv, prim.indices).data;
    else { idxData = new Array(posAcc.count); for (let i = 0; i < posAcc.count; i++) idxData[i] = i; }

    const matInfo = impGltfMaterial(json, prim.material);
    const rawMat = prim.material != null && json.materials ? json.materials[prim.material] : null;
    if (rawMat && rawMat.pbrMetallicRoughness && rawMat.pbrMetallicRoughness.baseColorTexture) texturedMaterials++;
    const groupName = prim.material != null ? matInfo.name : impSanitizeGroupName(meshName, 'paint');
    const key = groupName;
    let group = groupsByMaterial.get(key);
    if (!group) {
      group = {
        name: groupName, color: matInfo.color, metallic: matInfo.metallic,
        roughness: matInfo.roughness, alpha: matInfo.alpha, emissive: matInfo.emissive || 0,
        positions: [], normals: [], indices: [], uvs: null
      };
      groupsByMaterial.set(key, group);
      order.push(group);
    }
    const base = group.positions.length / 3;
    const n3 = impMatNormal3(mat4);
    const hasNormals = !!(nrmAcc && nrmAcc.count === posAcc.count);
    const hasUvs = !!(uvAcc && uvAcc.count === posAcc.count);
    if (hasUvs && !group.uvs) group.uvs = [];
    for (let i = 0; i < posAcc.count; i++) {
      const p = impApplyMat(mat4, [posAcc.data[i * 3], posAcc.data[i * 3 + 1], posAcc.data[i * 3 + 2]]);
      group.positions.push(round(p[0], 5), round(p[1], 5), round(p[2], 5));
      let n = [0, 1, 0];
      if (hasNormals) n = impApplyMat3(n3, [nrmAcc.data[i * 3], nrmAcc.data[i * 3 + 1], nrmAcc.data[i * 3 + 2]]);
      group.normals.push(round(n[0], 5), round(n[1], 5), round(n[2], 5));
      if (hasUvs) group.uvs.push(round(uvAcc.data[i * 2] || 0, 5), round(uvAcc.data[i * 2 + 1] || 0, 5));
      else if (group.uvs) group.uvs.push(0, 0);
    }
    if (!hasNormals) {
      // Fill placeholder normals with smooth normals for this chunk.
      const startAt = group.normals.length / 3 - posAcc.count;
      const localIdx = [];
      for (let i = 0; i < idxData.length; i++) localIdx.push(idxData[i]);
      const localPos = group.positions.slice(startAt * 3);
      const smooth = impComputeSmoothNormals(localPos, localIdx);
      for (let i = 0; i < smooth.length; i++) group.normals[startAt * 3 + i] = smooth[i];
    }
    for (let i = 0; i < idxData.length; i++) group.indices.push(base + idxData[i]);
  };

  const visitNode = (nodeIndex, parentMat, seen) => {
    if (seen.has(nodeIndex)) return;
    seen.add(nodeIndex);
    const node = json.nodes && json.nodes[nodeIndex];
    if (!node) return;
    let local = impMatIdentity();
    if (Array.isArray(node.matrix) && node.matrix.length === 16) local = impMatFromColumnMajor(node.matrix);
    else local = impMatFromTRS(node);
    const world = impMatMul(parentMat, local);
    if (node.mesh != null) {
      const mesh = json.meshes && json.meshes[node.mesh];
      if (mesh && mesh.primitives) {
        for (const prim of mesh.primitives) addPrimitive(prim, mesh.name || node.name, world);
      }
    }
    if (Array.isArray(node.children)) for (const child of node.children) visitNode(child, world, seen);
  };

  const sceneIndex = json.scene || 0;
  const scene = json.scenes && json.scenes[sceneIndex];
  const roots = scene && Array.isArray(scene.nodes) ? scene.nodes : (json.nodes ? json.nodes.map((_, i) => i) : []);
  const seen = new Set();
  for (const root of roots) visitNode(root, impMatIdentity(), seen);
  if (!order.length && json.meshes) {
    for (const mesh of json.meshes) if (mesh.primitives) for (const prim of mesh.primitives) addPrimitive(prim, mesh.name, impMatIdentity());
  }
  if (!order.length) throw new Error('GLB contains no triangle primitives');
  return {
    format: 'glb', groups: order.filter((g) => g.indices.length),
    skippedPrimitives, texturedMaterials,
    note: texturedMaterials ? texturedMaterials + ' textured material(s): image textures are not imported, base colour factors are kept.' : ''
  };
}

function impParseMtl(text) {
  const mats = new Map();
  let current = null;
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line[0] === '#') continue;
    const parts = line.split(/\s+/);
    const key = parts[0].toLowerCase();
    if (key === 'newmtl') {
      current = { name: parts.slice(1).join(' ') || 'paint', color: '#B8C2CF', roughness: 0.85, alpha: 1, emissive: 0 };
      mats.set(current.name, current);
    } else if (current && key === 'kd' && parts.length >= 4) {
      current.color = rgbToHex([clamp(parseFloat(parts[1]) || 0, 0, 1), clamp(parseFloat(parts[2]) || 0, 0, 1), clamp(parseFloat(parts[3]) || 0, 0, 1)]).toUpperCase();
    } else if (current && key === 'd' && parts.length >= 2 && !isNaN(parseFloat(parts[1]))) {
      current.alpha = clamp(parseFloat(parts[1]), 0, 1);
    } else if (current && key === 'tr' && parts.length >= 2 && !isNaN(parseFloat(parts[1]))) {
      current.alpha = clamp(1 - parseFloat(parts[1]), 0, 1);
    } else if (current && key === 'ns' && parts.length >= 2 && !isNaN(parseFloat(parts[1]))) {
      current.roughness = clamp(1 - parseFloat(parts[1]) / 1000, 0.05, 1);
    } else if (current && key === 'ke' && parts.length >= 4) {
      if (parts.slice(1, 4).some((v) => parseFloat(v) > 0.01)) current.emissive = 1;
    }
  }
  return mats;
}

function impMaybeZUp(p, normalsMode, opts) {
  if (!(opts && (opts.z_up || String(opts.up_axis || '').toLowerCase() === 'z'))) return p;
  return [p[0], p[2], -p[1]];
}

function parseOBJ(text, mtlText, opts) {
  const verts = [], norms = [], uvs = [];
  const mtls = mtlText ? impParseMtl(mtlText) : new Map();
  const groups = new Map();
  const order = [];
  let currentName = 'paint';
  const groupFor = (name) => {
    const key = impSanitizeGroupName(name, 'paint');
    let g = groups.get(key);
    if (!g) {
      const m = mtls.get(name) || mtls.get(key) || {};
      g = {
        name: key,
        color: (opts && opts.color) ? (detectColor(opts.color) || opts.color) : (m.color || '#B8C2CF'),
        metallic: 0, roughness: m.roughness == null ? 0.8 : m.roughness,
        alpha: m.alpha == null ? 1 : m.alpha, emissive: m.emissive || 0,
        positions: [], normals: [], indices: [], uvs: null
      };
      groups.set(key, g); order.push(g);
    }
    return g;
  };
  const resolveIndex = (token, count) => {
    const n = parseInt(token, 10);
    if (!n) return -1;
    return n > 0 ? n - 1 : count + n;
  };
  let hasUV = false;
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line[0] === '#') continue;
    const parts = line.split(/\s+/);
    const key = parts[0].toLowerCase();
    if (key === 'v' && parts.length >= 4) {
      let p = [parseFloat(parts[1]) || 0, parseFloat(parts[2]) || 0, parseFloat(parts[3]) || 0];
      p = impMaybeZUp(p, true, opts);
      verts.push(p[0], p[1], p[2]);
    } else if (key === 'vt' && parts.length >= 3) {
      uvs.push(parseFloat(parts[1]) || 0, parseFloat(parts[2]) || 0);
    } else if (key === 'vn' && parts.length >= 4) {
      let n = [parseFloat(parts[1]) || 0, parseFloat(parts[2]) || 0, parseFloat(parts[3]) || 0];
      n = impMaybeZUp(n, true, opts);
      const l = vLen(n) || 1;
      norms.push(n[0] / l, n[1] / l, n[2] / l);
    } else if (key === 'usemtl' && parts.length >= 2) {
      currentName = parts.slice(1).join(' ');
    } else if (key === 'f' && parts.length >= 4) {
      const corners = [];
      let ok = true;
      for (let i = 1; i < parts.length; i++) {
        const seg = parts[i].split('/');
        const vi = resolveIndex(seg[0], verts.length / 3);
        if (vi < 0 || vi >= verts.length / 3) { ok = false; break; }
        const ti = seg.length > 1 && seg[1] !== '' ? resolveIndex(seg[1], uvs.length / 2) : -1;
        const ni = seg.length > 2 && seg[2] !== '' ? resolveIndex(seg[2], norms.length / 3) : -1;
        corners.push({ vi, ti, ni });
      }
      if (!ok || corners.length < 3) continue;
      const g = groupFor(currentName);
      const gp = (c) => [verts[c.vi * 3], verts[c.vi * 3 + 1], verts[c.vi * 3 + 2]];
      const faceN = impFaceNormal(gp(corners[0]), gp(corners[1]), gp(corners[2]));
      for (let t = 1; t + 1 < corners.length; t++) {
        const tri = [corners[0], corners[t], corners[t + 1]];
        const base = g.positions.length / 3;
        let triHasUV = false;
        for (const c of tri) {
          const p = gp(c);
          g.positions.push(round(p[0], 5), round(p[1], 5), round(p[2], 5));
          let n = faceN;
          if (c.ni >= 0 && c.ni < norms.length / 3) n = [norms[c.ni * 3], norms[c.ni * 3 + 1], norms[c.ni * 3 + 2]];
          g.normals.push(round(n[0], 5), round(n[1], 5), round(n[2], 5));
          if (c.ti >= 0 && c.ti < uvs.length / 2) triHasUV = true;
        }
        if (triHasUV) hasUV = true;
        if (!g.uvs) g.uvs = [];
        for (const c of tri) {
          if (c.ti >= 0 && c.ti < uvs.length / 2) g.uvs.push(round(uvs[c.ti * 2], 5), round(uvs[c.ti * 2 + 1], 5));
          else g.uvs.push(0, 0);
        }
        g.indices.push(base, base + 1, base + 2);
      }
    }
  }
  const result = order.filter((g) => g.indices.length);
  for (const g of result) if (!hasUV) g.uvs = null;
  if (!result.length) throw new Error('OBJ contains no faces');
  return {
    format: 'obj', groups: result, skippedPrimitives: 0, texturedMaterials: 0,
    note: mtls.size ? '' : 'No MTL materials loaded; default colours were used.'
  };
}

function parseSTL(bytes, opts) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
  const groupName = impSanitizeGroupName(opts && opts.group_name, 'paint');
  const color = (opts && opts.color) ? (detectColor(opts.color) || '#B8C2CF') : '#B8C2CF';
  const positions = [], normals = [], indices = [];
  let isBinary = false;
  if (b.length >= 84) {
    const dv0 = new DataView(b.buffer, b.byteOffset, b.byteLength);
    const count = dv0.getUint32(80, true);
    if (count > 0 && 84 + count * 50 === b.length) isBinary = true;
  }
  const pushTri = (a, b2, c, stored) => {
    let pa = impMaybeZUp(a, true, opts), pb = impMaybeZUp(b2, true, opts), pc = impMaybeZUp(c, true, opts);
    let n = stored ? impMaybeZUp(stored, true, opts) : null;
    if (!n || !vLen(n) || !Number.isFinite(vLen(n))) n = impFaceNormal(pa, pb, pc);
    else n = vNorm(n);
    const base = positions.length / 3;
    for (const p of [pa, pb, pc]) positions.push(round(p[0], 5), round(p[1], 5), round(p[2], 5));
    for (let k = 0; k < 3; k++) normals.push(round(n[0], 5), round(n[1], 5), round(n[2], 5));
    indices.push(base, base + 1, base + 2);
  };
  if (isBinary) {
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    const count = dv.getUint32(80, true);
    let at = 84;
    for (let i = 0; i < count; i++) {
      const n = [dv.getFloat32(at, true), dv.getFloat32(at + 4, true), dv.getFloat32(at + 8, true)];
      const a = [dv.getFloat32(at + 12, true), dv.getFloat32(at + 16, true), dv.getFloat32(at + 20, true)];
      const b2 = [dv.getFloat32(at + 24, true), dv.getFloat32(at + 28, true), dv.getFloat32(at + 32, true)];
      const c = [dv.getFloat32(at + 36, true), dv.getFloat32(at + 40, true), dv.getFloat32(at + 44, true)];
      pushTri(a, b2, c, n);
      at += 50;
    }
  } else {
    const text = impText(b);
    const verts = [];
    let currentNormal = null;
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.trim();
      const fm = line.match(/^facet\s+normal\s+([-\d.eEdD+]+)\s+([-\d.eEdD+]+)\s+([-\d.eEdD+]+)/i);
      if (fm) { currentNormal = [parseFloat(fm[1]), parseFloat(fm[2]), parseFloat(fm[3])]; verts.length = 0; continue; }
      const vm = line.match(/^vertex\s+([-\d.eEdD+]+)\s+([-\d.eEdD+]+)\s+([-\d.eEdD+]+)/i);
      if (vm) {
        verts.push([parseFloat(vm[1]), parseFloat(vm[2]), parseFloat(vm[3])]);
        if (verts.length === 3) { pushTri(verts[0], verts[1], verts[2], currentNormal); verts.length = 0; }
      }
    }
  }
  if (!indices.length) throw new Error('STL contains no triangles');
  return {
    format: 'stl',
    groups: [{
      name: groupName, color, metallic: 0.15, roughness: 0.55, alpha: 1, emissive: 0,
      positions, normals, indices, uvs: null
    }],
    skippedPrimitives: 0, texturedMaterials: 0, note: ''
  };
}

function parseImported(bytes, filename, opts) {
  const name = String(filename || '').toLowerCase();
  if (/\.(glb)$/.test(name)) return parseGLB(bytes);
  if (/\.obj$/.test(name)) {
    const text = impText(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []));
    return parseOBJ(text, opts && opts.mtlText, opts || {});
  }
  if (/\.stl$/.test(name)) return parseSTL(bytes, opts || {});
  if (/\.gltf$/.test(name)) throw new Error('Standalone .gltf with external buffers is not supported; export as .glb instead');
  throw new Error('Unsupported import file (use .glb, .obj or .stl): ' + filename);
}

function impFinalizeGroup(g) {
  const out = {
    name: g.name,
    color: g.color || '#B8C2CF',
    metallic: g.metallic == null ? 0 : g.metallic,
    roughness: g.roughness == null ? 0.7 : g.roughness,
    emissive: g.emissive || 0,
    alpha: g.alpha == null ? 1 : g.alpha,
    procedural: g.procedural || null,
    positions: g.positions, normals: g.normals, indices: g.indices
  };
  if (g.uvs && g.uvs.length === g.positions.length / 3 * 2) out.uvs = g.uvs;
  return out;
}

function importedToModel(raw, opts) {
  const o = opts || {};
  const groups = (raw.groups || []).map(impFinalizeGroup).filter((g) => g.indices.length >= 3);
  if (!groups.length) throw new Error('Imported file contains no usable triangle geometry');
  const name = String(o.name || 'Imported Model').trim() || 'Imported Model';
  const firstColor = detectColor(o.color) || (groups[0] && groups[0].color) || '#B8C2CF';
  const kind = (o.kind && o.kind !== 'auto' && MODEL_KINDS.includes(o.kind)) ? o.kind : detectKind(name + ' ' + (o.sourceName || ''), o.kind);
  const proto = {
    name, kind, style: 'default', color: firstColor,
    accent: groups[1] ? groups[1].color : firstColor,
    prompt: o.prompt || ('Imported from ' + (o.sourceName || 'file')),
    scale: 1,
    bounds: { min: [0, 0, 0], max: [1, 1, 1], size: [1, 1, 1], center: [0.5, 0.5, 0.5] }
  };
  const model = modelStatsFromGroups(proto, groups);
  model.imported = true;
  model.imported_source = {
    format: raw.format,
    file: o.sourceName || '',
    skipped_primitives: raw.skippedPrimitives || 0,
    textured_materials: raw.texturedMaterials || 0,
    note: raw.note || ''
  };
  return model;
}

function modelFromImportedGroups(scene) {
  const groups = (scene.imported_groups || []).map((g) => ({
    name: g.name, color: g.color || '#B8C2CF', metallic: g.metallic == null ? 0 : g.metallic,
    roughness: g.roughness == null ? 0.7 : g.roughness, emissive: g.emissive || 0,
    alpha: g.alpha == null ? 1 : g.alpha, procedural: g.procedural || null,
    positions: (g.positions || []).slice(), normals: (g.normals || []).slice(),
    indices: (g.indices || []).slice(), uvs: g.uvs ? g.uvs.slice() : undefined
  })).filter((g) => g.indices.length >= 3);
  if (!groups.length) return null;
  const proto = {
    name: scene.name || 'Imported Model', kind: scene.kind || 'abstract',
    style: scene.style || 'default', color: scene.color || groups[0].color,
    accent: scene.accent || groups[0].color, prompt: scene.prompt || '',
    scale: scene.scale || 1,
    bounds: scene.bounds || { min: [0, 0, 0], max: [1, 1, 1], size: [1, 1, 1], center: [0.5, 0.5, 0.5] }
  };
  const model = modelStatsFromGroups(proto, groups);
  model.imported = true;
  if (scene.source) model.imported_source = scene.source;
  return model;
}

function impWeldGroup(group, opts) {
  const o = opts || {};
  const weld = o.weld !== false;
  const precision = clamp(Math.round(o.precision == null ? 4 : Number(o.precision)), 0, 6);
  const normalsMode = String(o.normals || 'keep').toLowerCase();
  const vcount = group.positions.length / 3;
  const hasNormals = group.normals && group.normals.length === group.positions.length;
  const hasUvs = group.uvs && group.uvs.length === vcount * 2;
  const map = new Map();
  const remap = new Int32Array(vcount);
  const positions = [], normalsAcc = [], uvs = [];
  for (let i = 0; i < vcount; i++) {
    const x = group.positions[i * 3], y = group.positions[i * 3 + 1], z = group.positions[i * 3 + 2];
    let key;
    if (!weld) key = 'i' + i;
    else {
      key = round(x, precision) + ',' + round(y, precision) + ',' + round(z, precision);
      if (hasUvs) key += ',' + round(group.uvs[i * 2], precision) + ',' + round(group.uvs[i * 2 + 1], precision);
      if (normalsMode === 'keep' && hasNormals) {
        key += ',' + round(group.normals[i * 3], 3) + ',' + round(group.normals[i * 3 + 1], 3) + ',' + round(group.normals[i * 3 + 2], 3);
      }
    }
    let entry = map.get(key);
    if (!entry) {
      entry = { id: positions.length / 3 };
      map.set(key, entry);
      positions.push(x, y, z);
      normalsAcc.push(0, 0, 0);
      if (hasUvs) uvs.push(group.uvs[i * 2], group.uvs[i * 2 + 1]);
    }
    remap[i] = entry.id;
    if (hasNormals) {
      normalsAcc[entry.id * 3] += group.normals[i * 3];
      normalsAcc[entry.id * 3 + 1] += group.normals[i * 3 + 1];
      normalsAcc[entry.id * 3 + 2] += group.normals[i * 3 + 2];
    }
  }
  const merged = vcount - positions.length / 3;
  const indices = [];
  let degenerate = 0;
  const triArea2 = (ia, ib, ic) => {
    const a = [positions[ia * 3], positions[ia * 3 + 1], positions[ia * 3 + 2]];
    const b = [positions[ib * 3], positions[ib * 3 + 1], positions[ib * 3 + 2]];
    const c = [positions[ic * 3], positions[ic * 3 + 1], positions[ic * 3 + 2]];
    return vLen(vCross(vSub(b, a), vSub(c, a)));
  };
  for (let t = 0; t + 2 < group.indices.length; t += 3) {
    const a = remap[group.indices[t]], b = remap[group.indices[t + 1]], c = remap[group.indices[t + 2]];
    if (a == null || b == null || c == null || a === b || b === c || a === c) { degenerate++; continue; }
    if (triArea2(a, b, c) < 1e-12) { degenerate++; continue; }
    indices.push(a, b, c);
  }
  if (!indices.length) return { group: cloneGroup(group), merged, degenerate };

  // Compact away vertices no longer referenced.
  const used = new Uint8Array(positions.length / 3);
  for (const i of indices) used[i] = 1;
  const compactMap = new Int32Array(positions.length / 3).fill(-1);
  const cPos = [], cNormAcc = [], cUv = [];
  for (let i = 0; i < used.length; i++) {
    if (!used[i]) continue;
    compactMap[i] = cPos.length / 3;
    cPos.push(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]);
    cNormAcc.push(normalsAcc[i * 3], normalsAcc[i * 3 + 1], normalsAcc[i * 3 + 2]);
    if (hasUvs) cUv.push(uvs[i * 2], uvs[i * 2 + 1]);
  }
  const cIdx = indices.map((i) => compactMap[i]);

  let outPositions = cPos, outNormals = [], outIndices = cIdx, outUvs = hasUvs ? cUv : undefined;
  if (normalsMode === 'flat') {
    outPositions = []; outNormals = []; outIndices = []; if (hasUvs) outUvs = [];
    for (let t = 0; t + 2 < cIdx.length; t += 3) {
      const ia = cIdx[t] * 3, ib = cIdx[t + 1] * 3, ic = cIdx[t + 2] * 3;
      const a = [cPos[ia], cPos[ia + 1], cPos[ia + 2]];
      const b = [cPos[ib], cPos[ib + 1], cPos[ib + 2]];
      const c = [cPos[ic], cPos[ic + 1], cPos[ic + 2]];
      const n = impFaceNormal(a, b, c);
      const base = outPositions.length / 3;
      outPositions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      for (let k = 0; k < 3; k++) outNormals.push(round(n[0], 5), round(n[1], 5), round(n[2], 5));
      if (hasUvs) for (const vi of [cIdx[t], cIdx[t + 1], cIdx[t + 2]]) outUvs.push(cUv[vi * 2], cUv[vi * 2 + 1]);
      outIndices.push(base, base + 1, base + 2);
    }
  } else if (normalsMode === 'smooth') {
    outNormals = impComputeSmoothNormals(cPos, cIdx);
  } else {
    // keep: averaged source normals, smooth fallback where missing
    const smooth = impComputeSmoothNormals(cPos, cIdx);
    outNormals = new Array(cPos.length);
    for (let i = 0; i < cPos.length / 3; i++) {
      let x = cNormAcc[i * 3], y = cNormAcc[i * 3 + 1], z = cNormAcc[i * 3 + 2];
      const l = Math.sqrt(x * x + y * y + z * z);
      if (!l || !Number.isFinite(l) || (hasNormals && l < 1e-9)) {
        outNormals[i * 3] = smooth[i * 3]; outNormals[i * 3 + 1] = smooth[i * 3 + 1]; outNormals[i * 3 + 2] = smooth[i * 3 + 2];
      } else {
        outNormals[i * 3] = round(x / l, 5); outNormals[i * 3 + 1] = round(y / l, 5); outNormals[i * 3 + 2] = round(z / l, 5);
      }
    }
  }
  const result = {
    name: group.name, color: group.color, metallic: group.metallic, roughness: group.roughness,
    emissive: group.emissive || 0, alpha: group.alpha == null ? 1 : group.alpha,
    procedural: group.procedural || null,
    positions: outPositions.map((v) => round(v, 5)), normals: outNormals, indices: outIndices
  };
  if (hasUvs) result.uvs = outUvs.map((v) => round(v, 5));
  return { group: result, merged, degenerate };
}

function smoothModel(model, opts) {
  const o = opts || {};
  const groups = [];
  for (const g of model.groups) {
    const r = impWeldGroup(g, {
      weld: true,
      precision: o.precision == null ? 4 : o.precision,
      normals: 'smooth'
    });
    if (r.group.indices.length) groups.push(r.group);
  }
  if (!groups.length) return model;
  const out = modelStatsFromGroups(model, groups);
  out.smooth = true;
  if (model.spec) out.spec = model.spec;
  return out;
}

function impScaleModel(model, factor) {
  if (!factor || factor === 1) return model;
  const groups = model.groups.map((g) => {
    const ng = cloneGroup(g);
    for (let i = 0; i < ng.positions.length; i++) ng.positions[i] = round(ng.positions[i] * factor, 5);
    return ng;
  });
  return modelStatsFromGroups(model, groups);
}

function impDecimateToTarget(model, target) {
  let current = model;
  let guard = 0;
  while (current.triangles > target && guard < 5) {
    const ratio = clamp((target / Math.max(1, current.triangles)) * 0.92, 0.02, 0.95);
    let next = decimateModel(current, ratio);
    if (!next || next.triangles >= current.triangles) {
      next = decimateModel(current, 0.55);
      if (!next || next.triangles >= current.triangles) break;
    }
    current = next;
    guard++;
  }
  return current;
}

function optimizeImportedModel(model, opts) {
  const o = opts || {};
  const before = {
    triangles: model.triangles,
    vertices: model.vertices,
    size: model.bounds.size.slice(),
    bounds: JSON.parse(JSON.stringify(model.bounds))
  };
  let current = model;
  let merged = 0, degenerate = 0;
  if (o.weld !== false || o.remove_degenerate !== false || ['flat', 'smooth', 'keep'].includes(String(o.normals || '').toLowerCase())) {
    const groups = [];
    for (const g of current.groups) {
      const r = impWeldGroup(g, {
        weld: o.weld !== false,
        precision: o.precision,
        normals: o.normals || 'keep'
      });
      merged += r.merged; degenerate += r.degenerate;
      if (r.group.indices.length) groups.push(r.group);
    }
    if (groups.length) current = modelStatsFromGroups(current, groups);
  }
  let scaleFactor = 1;
  const explicitScale = o.scale ? clamp(Number(o.scale) || 1, 0.0001, 10000) : 1;
  scaleFactor *= explicitScale;
  if (explicitScale !== 1) current = impScaleModel(current, explicitScale);
  if (o.target_size) {
    const target = clamp(Number(o.target_size) || 0, 0.001, 10000);
    const maxDim = Math.max(current.bounds.size[0], current.bounds.size[1], current.bounds.size[2], 1e-6);
    const f = target / maxDim;
    scaleFactor *= f;
    current = impScaleModel(current, f);
  }
  if (o.target_tris) {
    const target = clamp(Math.round(Number(o.target_tris) || 0), 4, Math.max(4, before.triangles));
    current = impDecimateToTarget(current, target);
  }
  if (o.color) {
    const hex = detectColor(o.color) || normalizeColorInput(o.color);
    if (hex) for (const g of current.groups) g.color = hex;
  }
  const pivot = String(o.pivot || 'feet').toLowerCase();
  if (pivot !== 'none' && pivot !== 'keep') current = applyPivot(current, pivot);
  current.imported = true;
  if (model.imported_source) current.imported_source = model.imported_source;
  const stats = {
    before_triangles: before.triangles,
    after_triangles: current.triangles,
    before_vertices: before.vertices,
    after_vertices: current.vertices,
    source_size_m: before.size.map((v) => round(v, 4)),
    size_m: current.bounds.size.map((v) => round(v, 4)),
    bounds: current.bounds,
    welded_vertices: merged,
    degenerate_removed: degenerate,
    scale_factor: round(scaleFactor, 6),
    pivot,
    target_tris: o.target_tris ? clamp(Math.round(Number(o.target_tris) || 0), 4, Math.max(4, before.triangles)) : null,
    reached_target: o.target_tris ? current.triangles <= clamp(Math.round(Number(o.target_tris) || 0), 4, Math.max(4, before.triangles)) : null
  };
  return { model: current, stats };
}

function smartSmoothModel(model, opts) {
  const o = opts || {};
  const angleDeg = clamp(Number(o.angle == null ? 35 : o.angle) || 35, 1, 90);
  const cosThresh = Math.cos(angleDeg * Math.PI / 180);
  const precision = clamp(Math.round(o.precision == null ? 4 : Number(o.precision)), 0, 6);
  const groups = [];
  for (const g of model.groups) {
    const vcount = g.positions.length / 3;
    const hasUvs = g.uvs && g.uvs.length === vcount * 2;
    // Weld soup vertices by position (and UV where present).
    const weldMap = new Map();
    const wpos = [], wuvs = [];
    const remap = new Int32Array(vcount);
    for (let i = 0; i < vcount; i++) {
      const x = g.positions[i * 3], y = g.positions[i * 3 + 1], z = g.positions[i * 3 + 2];
      let key = round(x, precision) + ',' + round(y, precision) + ',' + round(z, precision);
      if (hasUvs) key += ',' + round(g.uvs[i * 2], precision) + ',' + round(g.uvs[i * 2 + 1], precision);
      let id = weldMap.get(key);
      if (id == null) {
        id = wpos.length / 3;
        weldMap.set(key, id);
        wpos.push(x, y, z);
        if (hasUvs) wuvs.push(g.uvs[i * 2], g.uvs[i * 2 + 1]);
      }
      remap[i] = id;
    }
    // Triangles on welded vertices + face normals/cross vectors.
    const tris = [], faceNormals = [], faceCross = [];
    for (let t = 0; t + 2 < g.indices.length; t += 3) {
      const a = remap[g.indices[t]], b = remap[g.indices[t + 1]], c = remap[g.indices[t + 2]];
      if (a === b || b === c || a === c) continue;
      const pa = [wpos[a * 3], wpos[a * 3 + 1], wpos[a * 3 + 2]];
      const pb = [wpos[b * 3], wpos[b * 3 + 1], wpos[b * 3 + 2]];
      const pc = [wpos[c * 3], wpos[c * 3 + 1], wpos[c * 3 + 2]];
      const cross = vCross(vSub(pb, pa), vSub(pc, pa));
      if (vLen(cross) < 1e-12) continue;
      tris.push([a, b, c]);
      faceCross.push(cross);
      faceNormals.push(vNorm(cross));
    }
    if (!tris.length) { groups.push(cloneGroup(g)); continue; }
    // Union faces across edges whose dihedral angle is within the threshold.
    const parent = new Int32Array(tris.length);
    for (let i = 0; i < tris.length; i++) parent[i] = i;
    const find = (x) => { let r = x; while (parent[r] !== r) { parent[r] = parent[parent[r]]; r = parent[r]; } return r; };
    const union = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) parent[rb] = ra; };
    const edgeFaces = new Map();
    tris.forEach((tri, fi) => {
      for (const [p, q] of [[0, 1], [1, 2], [2, 0]]) {
        const key = Math.min(tri[p], tri[q]) + '_' + Math.max(tri[p], tri[q]);
        let list = edgeFaces.get(key);
        if (!list) { list = []; edgeFaces.set(key, list); }
        list.push(fi);
      }
    });
    for (const list of edgeFaces.values()) {
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const na = faceNormals[list[i]], nb = faceNormals[list[j]];
          if (na[0] * nb[0] + na[1] * nb[1] + na[2] * nb[2] >= cosThresh) union(list[i], list[j]);
        }
      }
    }
    // Emit split vertices per (welded vertex, smoothing group) with averaged normals.
    const outPos = [], outUvs = [], outIdx = [], nAcc = [];
    const vertMap = new Map();
    tris.forEach((tri, fi) => {
      const root = find(fi);
      for (let k = 0; k < 3; k++) {
        const wid = tri[k];
        const key = wid + ':' + root;
        let oid = vertMap.get(key);
        if (oid == null) {
          oid = outPos.length / 3;
          vertMap.set(key, oid);
          outPos.push(wpos[wid * 3], wpos[wid * 3 + 1], wpos[wid * 3 + 2]);
          if (hasUvs) outUvs.push(wuvs[wid * 2], wuvs[wid * 2 + 1]);
          nAcc.push(0, 0, 0);
        }
        outIdx.push(oid);
        const cr = faceCross[fi];
        nAcc[oid * 3] += cr[0]; nAcc[oid * 3 + 1] += cr[1]; nAcc[oid * 3 + 2] += cr[2];
      }
    });
    const outNrm = new Array(outPos.length);
    for (let i = 0; i < outPos.length / 3; i++) {
      let x = nAcc[i * 3], y = nAcc[i * 3 + 1], z = nAcc[i * 3 + 2];
      const l = Math.sqrt(x * x + y * y + z * z);
      if (!l || !Number.isFinite(l)) { x = 0; y = 1; z = 0; }
      else { x /= l; y /= l; z /= l; }
      outNrm[i * 3] = round(x, 5); outNrm[i * 3 + 1] = round(y, 5); outNrm[i * 3 + 2] = round(z, 5);
    }
    const ng = {
      name: g.name, color: g.color, metallic: g.metallic, roughness: g.roughness,
      emissive: g.emissive || 0, alpha: g.alpha == null ? 1 : g.alpha,
      procedural: g.procedural || null, clearcoat: g.clearcoat || 0,
      positions: outPos.map((v) => round(v, 5)), normals: outNrm, indices: outIdx
    };
    if (hasUvs) ng.uvs = outUvs.map((v) => round(v, 5));
    groups.push(ng);
  }
  if (!groups.length) return model;
  const out = modelStatsFromGroups(model, groups);
  out.smooth = true;
  out.smartSmooth = angleDeg;
  if (model.spec) out.spec = model.spec;
  return out;
}

