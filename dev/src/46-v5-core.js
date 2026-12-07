/* ===== 46-v5-core.js ===== */

/* Blender Forge v5.0 core helpers shared by the v5 tool modules. */

const V5_VERSION = '5.0.0';

function v5Num(v, def, lo, hi) {
  const n = Number(v);
  const x = Number.isFinite(n) ? n : def;
  return clamp(x, lo, hi);
}
function v5Str(v, def) { const s = String(v == null ? '' : v).trim(); return s || def || ''; }
function v5Bool(v, def) { return v == null ? !!def : (v === true || v === 'true' || v === 1 || v === '1'); }
function v5Rng(seed) { return mulberry32(packHashSeed(seed == null ? 'forge' : seed)); }

/* ---- model plumbing ---------------------------------------------------- */

async function v5GetModel(a, io) {
  const loaded = await packLoadModel(a || {}, io);
  return loaded.model;
}

function v5NewGroup(name, color, extra) {
  return Object.assign({
    name, color: color || '#B8C2CF', metallic: 0.1, roughness: 0.7, emissive: 0, alpha: 1,
    procedural: null, positions: [], normals: [], indices: []
  }, extra || {});
}

function v5ModelFromGroups(name, groups, extra) {
  const color = groups.length ? groups[0].color : '#B8C2CF';
  const proto = Object.assign({
    name, kind: 'abstract', style: 'default', color, accent: shade(color, 0.3),
    prompt: name, scale: 1,
    bounds: { min: [0, 0, 0], max: [1, 1, 1], size: [1, 1, 1], center: [0.5, 0.5, 0.5] },
    spec: { kind: 'abstract', color, accent: shade(color, 0.3), scale: 1, prompt: name }
  }, extra || {});
  const model = modelStatsFromGroups(proto, groups);
  model.imported = true;
  model.imported_source = Object.assign({ format: 'v5', file: '', skipped_primitives: 0, textured_materials: 0 }, (extra && extra.imported_source) || {});
  return model;
}

/* flat-shaded triangle soup builder for one group */
function v5Soup(group) {
  return {
    group,
    tri(a, b, c, n) {
      const nn = n || vNorm(vCross(vSub(b, a), vSub(c, a)));
      const base = group.positions.length / 3;
      for (const p of [a, b, c]) {
        group.positions.push(round(p[0], 5), round(p[1], 5), round(p[2], 5));
        group.normals.push(round(nn[0], 4), round(nn[1], 4), round(nn[2], 4));
      }
      group.indices.push(base, base + 1, base + 2);
    },
    quad(a, b, c, d, n) { this.tri(a, b, c, n); this.tri(a, c, d, n); }
  };
}

/* weld a group by position, returning {verts:[[x,y,z]], tris:[[a,b,c]]} */
function v5Weld(g, eps) {
  const q = eps || 1e-4;
  const map = new Map(), verts = [], remap = new Array(g.positions.length / 3);
  for (let i = 0; i < g.positions.length; i += 3) {
    const k = Math.round(g.positions[i] / q) + ',' + Math.round(g.positions[i + 1] / q) + ',' + Math.round(g.positions[i + 2] / q);
    let id = map.get(k);
    if (id == null) { id = verts.length; map.set(k, id); verts.push([g.positions[i], g.positions[i + 1], g.positions[i + 2]]); }
    remap[i / 3] = id;
  }
  const tris = [];
  for (let i = 0; i < g.indices.length; i += 3) {
    const a = remap[g.indices[i]], b = remap[g.indices[i + 1]], c = remap[g.indices[i + 2]];
    if (a !== b && b !== c && a !== c) tris.push([a, b, c]);
  }
  return { verts, tris };
}

function v5GroupFromWelded(src, verts, tris, smooth) {
  const positions = [], indices = [];
  for (const v of verts) positions.push(round(v[0], 5), round(v[1], 5), round(v[2], 5));
  for (const t of tris) indices.push(t[0], t[1], t[2]);
  let normals;
  if (smooth) normals = impComputeSmoothNormals(positions, indices);
  else {
    // flat: unweld
    const p2 = [], n2 = [], i2 = [];
    for (const t of tris) {
      const a = verts[t[0]], b = verts[t[1]], c = verts[t[2]];
      const n = vNorm(vCross(vSub(b, a), vSub(c, a)));
      const base = p2.length / 3;
      for (const p of [a, b, c]) { p2.push(round(p[0], 5), round(p[1], 5), round(p[2], 5)); n2.push(round(n[0], 4), round(n[1], 4), round(n[2], 4)); }
      i2.push(base, base + 1, base + 2);
    }
    return Object.assign({}, src, { positions: p2, normals: n2, indices: i2, uvs: undefined });
  }
  return Object.assign({}, src, { positions, normals, indices, uvs: undefined });
}

function v5CloneGroup(g) {
  return Object.assign({}, g, { positions: g.positions.slice(), normals: g.normals.slice(), indices: g.indices.slice(), uvs: g.uvs ? g.uvs.slice() : undefined });
}

function v5Recalc(model) {
  p50RecalcModel(model);
  return model;
}

/* standard tool output: writes model files + render + json, returns result skeleton */
async function v5Finish(io, a, model, label, specific, opts) {
  const o = opts || {};
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const written = await writeHeightfieldOutputs(io, model, a, dir, label, label.replace(/-/g, '_') + '_json', specific || {});
  const files = written.files;
  if (o.extra) for (const [k, v] of Object.entries(o.extra)) files[k] = v;
  return { dir, files, downloads: written.downloads };
}

function v5Result(tool, model, fin, extra, next) {
  return Object.assign({
    success: true, tool, version: V5_VERSION,
    model: packModelSummary(model),
    files: fin.files, folder: fin.dir, downloads: fin.downloads,
    next_steps: next || []
  }, extra || {});
}

/* ---- noise -------------------------------------------------------------- */

function v5Hash2(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967295;
}
/* periodic value noise (tileable with period p cells) */
function v5Noise(x, y, period, seed) {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = x - x0, fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const wrap = (v) => period ? ((v % period) + period) % period : v;
  const a = v5Hash2(wrap(x0), wrap(y0), seed), b = v5Hash2(wrap(x0 + 1), wrap(y0), seed);
  const c = v5Hash2(wrap(x0), wrap(y0 + 1), seed), d = v5Hash2(wrap(x0 + 1), wrap(y0 + 1), seed);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
function v5Fbm(x, y, period, seed, oct) {
  let amp = 0.5, sum = 0, norm = 0, p = period;
  for (let i = 0; i < (oct || 4); i++) {
    sum += amp * v5Noise(x, y, p, seed + i * 17);
    norm += amp; amp *= 0.5; x *= 2; y *= 2; p = p ? p * 2 : 0;
  }
  return sum / norm;
}

/* ---- image helpers ------------------------------------------------------ */

function v5Rgba(w, h, fill) {
  const px = new Uint8Array(w * h * 4);
  if (fill) for (let i = 0; i < px.length; i += 4) { px[i] = fill[0]; px[i + 1] = fill[1]; px[i + 2] = fill[2]; px[i + 3] = fill[3] == null ? 255 : fill[3]; }
  return px;
}
function v5Png(w, h, rgba) { return rEncodePNG(w, h, rgba); }

/* animated PNG (APNG) from RGBA frames */
function v5EncodeAPNG(frames, w, h, fps) {
  const bytes = [];
  const crcTable = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc = (arr) => { let c = 0xffffffff; for (let i = 0; i < arr.length; i++) c = crcTable[(c ^ arr[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const u32 = (v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
  const chunk = (type, data) => {
    const t = [type.charCodeAt(0), type.charCodeAt(1), type.charCodeAt(2), type.charCodeAt(3)];
    const body = new Uint8Array(4 + data.length); body.set(t, 0); body.set(data, 4);
    return [].concat(u32(data.length), Array.from(body), u32(crc(body)));
  };
  // take IDAT payloads from standard PNG encodes of each frame
  const idatOf = (png) => {
    const parts = []; let at = 8;
    const dv = new DataView(png.buffer, png.byteOffset, png.byteLength);
    let ihdr = null;
    while (at + 8 <= png.length) {
      const len = dv.getUint32(at, false);
      const type = String.fromCharCode(png[at + 4], png[at + 5], png[at + 6], png[at + 7]);
      if (type === 'IHDR') ihdr = png.slice(at + 8, at + 8 + len);
      if (type === 'IDAT') parts.push(png.slice(at + 8, at + 8 + len));
      at += 12 + len;
    }
    return { ihdr, idat: parts };
  };
  const first = idatOf(v5Png(w, h, frames[0]));
  bytes.push(137, 80, 78, 71, 13, 10, 26, 10);
  bytes.push(...chunk('IHDR', first.ihdr));
  bytes.push(...chunk('acTL', new Uint8Array([].concat(u32(frames.length), u32(0)))));
  let seq = 0;
  const delayNum = 1, delayDen = Math.max(1, Math.round(fps || 12));
  frames.forEach((f, i) => {
    const fc = new Uint8Array([].concat(u32(seq++), u32(w), u32(h), u32(0), u32(0), [0, delayNum >> 8 & 255, delayNum & 255, 0].slice(0, 0), [(delayNum >> 8) & 255, delayNum & 255, (delayDen >> 8) & 255, delayDen & 255], [0, 0]));
    bytes.push(...chunk('fcTL', fc));
    const { idat } = i === 0 ? first : idatOf(v5Png(w, h, f));
    for (const part of idat) {
      if (i === 0) bytes.push(...chunk('IDAT', part));
      else { const d = new Uint8Array(4 + part.length); d.set(u32(seq++), 0); d.set(part, 4); bytes.push(...chunk('fdAT', d)); }
    }
  });
  bytes.push(...chunk('IEND', new Uint8Array(0)));
  return new Uint8Array(bytes);
}

/* ---- tiny in-memory IO (self-test / dry runs) ---------------------------- */

function v5MemoryIO() {
  const files = new Map();
  const io = {
    files,
    writeFile: async (a) => {
      const enc = a.encoding || 'utf8';
      files.set(a.path, enc === 'base64' ? base64ToBytes(a.data) : new TextEncoder().encode(String(a.data)));
      return { path: a.path };
    },
    readFile: async (a) => {
      const f = files.get(a.path);
      if (!f) throw new Error('Could not read file: ' + a.path);
      if ((a.encoding || '') === 'base64') return bytesToBase64(f);
      return new TextDecoder().decode(f);
    },
    copyFile: async (a) => {
      const f = files.get(a.src || a.from || a.source);
      if (!f) throw new Error('Could not read file: ' + (a.src || a.from));
      files.set(a.dest || a.to || a.destination, f);
      return { path: a.dest || a.to || a.destination };
    },
    stat: async (a) => ({ exists: files.has(a.path), size: files.has(a.path) ? files.get(a.path).length : 0 })
  };
  return io;
}

async function v5ReadText(io, path) {
  const raw = await io.readFile({ path, encoding: 'utf8' });
  if (typeof raw === 'string') return raw;
  if (raw && typeof raw.data === 'string') return raw.data;
  if (raw && raw.content != null) return String(raw.content);
  const bytes = await readBytesForZip(io, path);
  return new TextDecoder().decode(bytes);
}
