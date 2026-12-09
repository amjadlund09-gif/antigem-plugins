/* ===== 42-pack50b.js ===== */

/* Fifty Pack v3.0.0 — USD/USDZ, Minecraft, 3MF, AVI video, print checks,
   mesh repair, papercraft, passports, prompt gallery, history and accessibility. */

/* ---------------------------------------------------------------- USD / USDZ */

function p50UsdName(value) {
  return String(value || 'mesh').replace(/[^A-Za-z0-9_]/g, '_').replace(/^([0-9])/, '_$1');
}

function exportUSDA(model) {
  const lines = [
    '#usda 1.0',
    '(',
    '    defaultPrim = "BlenderForge"',
    '    metersPerUnit = 1',
    '    upAxis = "Y"',
    ')',
    '',
    'def Xform "BlenderForge"',
    '{'
  ];
  for (const g of model.groups) {
    if (!g.indices.length) continue;
    const rgb = hexToRgb(g.color).map((v) => round(v, 4));
    lines.push('    def Mesh "' + p50UsdName(g.name) + '"');
    lines.push('    {');
    lines.push('        uniform bool doubleSided = 1');
    lines.push('        int[] faceVertexCounts = [' + new Array(g.indices.length / 3).fill('3').join(', ') + ']');
    const idx = [];
    for (let i = 0; i < g.indices.length; i++) idx.push(g.indices[i]);
    lines.push('        int[] faceVertexIndices = [' + idx.join(', ') + ']');
    const pts = [];
    for (let i = 0; i < g.positions.length; i += 3) {
      pts.push('(' + round(g.positions[i], 5) + ', ' + round(g.positions[i + 1], 5) + ', ' + round(g.positions[i + 2], 5) + ')');
    }
    lines.push('        point3f[] points = [' + pts.join(', ') + ']');
    const nrms = [];
    for (let i = 0; i < g.normals.length; i += 3) {
      nrms.push('(' + round(g.normals[i], 4) + ', ' + round(g.normals[i + 1], 4) + ', ' + round(g.normals[i + 2], 4) + ')');
    }
    lines.push('        normal3f[] normals = [' + nrms.join(', ') + '] ( interpolation = "vertex" )');
    lines.push('        color3f[] primvars:displayColor = [(' + rgb.join(', ') + ')] ( interpolation = "constant" )');
    lines.push('        uniform token subdivisionScheme = "none"');
    lines.push('    }');
  }
  lines.push('}');
  lines.push('');
  return lines.join('\n');
}

function p50ZipAligned(entries) {
  const encoder = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  const now = new Date();
  const dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() / 2) & 31);
  const dosDate = (((now.getFullYear() - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
  for (const entry of entries) {
    const name = encoder.encode(String(entry.name).replace(/^\/+/, ''));
    const data = entry.data instanceof Uint8Array ? entry.data : encoder.encode(String(entry.data || ''));
    const crc = zipCrc32(data);
    const base = 30 + name.length;
    let extraLen = (64 - ((offset + base) % 64)) % 64;
    if (extraLen === 0) extraLen = 0;
    if (extraLen > 0 && extraLen < 4) extraLen += 64;
    const local = new Uint8Array(base + extraLen);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034B50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, name.length, true);
    lv.setUint16(28, extraLen, true);
    local.set(name, 30);
    if (extraLen >= 4) {
      lv.setUint16(30 + name.length, 0x1986, true);
      lv.setUint16(32 + name.length, extraLen - 4, true);
    }
    parts.push(local, data);
    const cd = new Uint8Array(46 + name.length + extraLen);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014B50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint16(30, extraLen, true);
    cv.setUint32(42, offset, true);
    cd.set(name, 46);
    if (extraLen >= 4) {
      cv.setUint16(46 + name.length, 0x1986, true);
      cv.setUint16(48 + name.length, extraLen - 4, true);
    }
    central.push(cd);
    offset += local.length + data.length;
  }
  const cdSize = central.reduce((n, c) => n + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054B50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  return concatBytes(parts.concat(central, [eocd]));
}

function exportUSDZ(model) {
  const usda = exportUSDA(model);
  return p50ZipAligned([{ name: 'model.usda', data: usda }]);
}

/* ---------------------------------------------------------------- Minecraft */

function exportMinecraftModel(model, opts) {
  const o = opts || {};
  const b = model.bounds;
  const maxDim = Math.max(b.size[0], b.size[1], b.size[2]) || 1;
  const k = 16 / maxDim;
  const elements = [];
  const faces = () => ({
    north: { texture: '#0', uv: [0, 0, 16, 16] },
    east: { texture: '#0', uv: [0, 0, 16, 16] },
    south: { texture: '#0', uv: [0, 0, 16, 16] },
    west: { texture: '#0', uv: [0, 0, 16, 16] },
    up: { texture: '#0', uv: [0, 0, 16, 16] },
    down: { texture: '#0', uv: [0, 0, 16, 16] }
  });
  for (const g of model.groups) {
    if (!g.indices.length) continue;
    let mnx = Infinity, mny = Infinity, mnz = Infinity, mxx = -Infinity, mxy = -Infinity, mxz = -Infinity;
    for (let i = 0; i < g.positions.length; i += 3) {
      const x = g.positions[i], y = g.positions[i + 1], z = g.positions[i + 2];
      if (x < mnx) mnx = x; if (x > mxx) mxx = x;
      if (y < mny) mny = y; if (y > mxy) mxy = y;
      if (z < mnz) mnz = z; if (z > mxz) mxz = z;
    }
    const from = [
      round(clamp((mnx - b.center[0]) * k + 8, -16, 32), 2),
      round(clamp((mny - b.min[1]) * k, 0, 32), 2),
      round(clamp((mnz - b.center[2]) * k + 8, -16, 32), 2)
    ];
    const to = [
      round(clamp((mxx - b.center[0]) * k + 8, -16, 32), 2),
      round(clamp((mxy - b.min[1]) * k, 0, 32), 2),
      round(clamp((mxz - b.center[2]) * k + 8, -16, 32), 2)
    ];
    if (to[0] - from[0] < 0.1) to[0] = from[0] + 0.1;
    if (to[1] - from[1] < 0.1) to[1] = from[1] + 0.1;
    if (to[2] - from[2] < 0.1) to[2] = from[2] + 0.1;
    elements.push({ name: g.name, from, to, faces: faces() });
  }
  return {
    format_version: '1.12.0',
    credit: 'Blender Forge ' + PLUGIN_VERSION,
    textures: { 0: 'forge', particle: '0' },
    elements
  };
}

/* ---------------------------------------------------------------- 3MF */

function p50Xml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function export3MF(model) {
  const vertices = [];
  const triangles = [];
  let base = 0;
  for (const g of model.groups) {
    for (let i = 0; i < g.positions.length; i += 3) {
      vertices.push('<vertex x="' + round(g.positions[i] * 1000, 4) + '" y="' + round(g.positions[i + 1] * 1000, 4) + '" z="' + round(g.positions[i + 2] * 1000, 4) + '"/>');
    }
    for (let i = 0; i < g.indices.length; i += 3) {
      triangles.push('<triangle v1="' + (base + g.indices[i]) + '" v2="' + (base + g.indices[i + 1]) + '" v3="' + (base + g.indices[i + 2]) + '"/>');
    }
    base += g.positions.length / 3;
  }
  const modelXml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n' +
    '<resources><object id="1" type="model"><mesh><vertices>' + vertices.join('') + '</vertices><triangles>' +
    triangles.join('') + '</triangles></mesh></object></resources>\n' +
    '<build><item objectid="1"/></build>\n</model>\n';
  const contentTypes = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>' +
    '</Types>\n';
  const rels = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>' +
    '</Relationships>\n';
  return zipStore([
    { name: '[Content_Types].xml', data: contentTypes },
    { name: '_rels/.rels', data: rels },
    { name: '3D/3dmodel.model', data: modelXml }
  ]);
}

/* ---------------------------------------------------------------- AVI video */

function p50Chunk(id, data) {
  const out = new Uint8Array(8 + data.length + (data.length & 1));
  for (let i = 0; i < 4; i++) out[i] = id.charCodeAt(i);
  new DataView(out.buffer).setUint32(4, data.length, true);
  out.set(data, 8);
  return out;
}

function p50List(type, children) {
  const data = concatBytes(children);
  const out = new Uint8Array(12 + data.length + (data.length & 1));
  out[0] = 76; out[1] = 73; out[2] = 83; out[3] = 84; // LIST
  const dv = new DataView(out.buffer);
  dv.setUint32(4, data.length + 4, true);
  for (let i = 0; i < 4; i++) out[8 + i] = type.charCodeAt(i);
  out.set(data, 12);
  return out;
}

function p50Riff(children) {
  const data = concatBytes(children);
  const out = new Uint8Array(12 + data.length + (data.length & 1));
  out[0] = 82; out[1] = 73; out[2] = 70; out[3] = 70; // RIFF
  const dv = new DataView(out.buffer);
  dv.setUint32(4, data.length + 4, true);
  out[8] = 65; out[9] = 86; out[10] = 73; out[11] = 32; // AVI
  out.set(data, 12);
  return out;
}

function encodeAVI(frames, width, height, fps) {
  const n = frames.length;
  const w = Math.max(2, Math.round(width)), h = Math.max(2, Math.round(height));
  const rate = clamp(Math.round(Number(fps) || 12), 1, 30);
  const rowBytes = ((w * 3 + 3) & ~3);
  const frameSize = rowBytes * h;
  const avih = new Uint8Array(56);
  const av = new DataView(avih.buffer);
  av.setUint32(0, Math.round(1000000 / rate), true);
  av.setUint32(4, frameSize * rate, true);
  av.setUint32(8, 0, true);
  av.setUint32(12, 0x10, true);
  av.setUint32(16, n, true);
  av.setUint32(20, 0, true);
  av.setUint32(24, 1, true);
  av.setUint32(28, frameSize, true);
  av.setUint32(32, w, true);
  av.setUint32(36, h, true);
  const strh = new Uint8Array(56);
  const sh = new DataView(strh.buffer);
  const put4 = (at, s) => { for (let i = 0; i < 4; i++) strh[at + i] = s.charCodeAt(i); };
  put4(0, 'vids'); put4(4, 'DIB ');
  sh.setUint32(8, 0, true);
  sh.setUint16(12, 0, true); sh.setUint16(14, 0, true);
  sh.setUint32(16, 0, true);
  sh.setUint32(20, 1, true);
  sh.setUint32(24, rate, true);
  sh.setUint32(28, 0, true);
  sh.setUint32(32, n, true);
  sh.setUint32(36, frameSize, true);
  sh.setUint32(40, 0xFFFFFFFF, true);
  sh.setUint32(44, 0, true);
  sh.setUint16(48, 0, true); sh.setUint16(50, 0, true);
  sh.setUint16(52, w, true); sh.setUint16(54, h, true);
  const strf = new Uint8Array(40);
  const sf = new DataView(strf.buffer);
  sf.setUint32(0, 40, true);
  sf.setInt32(4, w, true);
  sf.setInt32(8, h, true);
  sf.setUint16(12, 1, true);
  sf.setUint16(14, 24, true);
  sf.setUint32(16, 0, true);
  sf.setUint32(20, frameSize, true);
  sf.setUint32(24, 0, true);
  sf.setUint32(28, 0, true);
  sf.setUint32(32, 0, true);
  sf.setUint32(36, 0, true);
  const hdrl = p50List('hdrl', [p50Chunk('avih', avih), p50List('strl', [p50Chunk('strh', strh), p50Chunk('strf', strf)])]);
  const moviParts = [];
  const indexParts = [];
  let moviOffset = 4;
  for (let f = 0; f < n; f++) {
    const src = frames[f];
    const raw = new Uint8Array(frameSize);
    for (let y = 0; y < h; y++) {
      const sy = h - 1 - y;
      let at = y * rowBytes;
      for (let x = 0; x < w; x++) {
        const i = (sy * w + x) * 4;
        raw[at++] = src[i + 2];
        raw[at++] = src[i + 1];
        raw[at++] = src[i];
      }
    }
    const chunk = p50Chunk('00db', raw);
    moviParts.push(chunk);
    const idx = new Uint8Array(16);
    const iv = new DataView(idx.buffer);
    for (let i = 0; i < 4; i++) idx[i] = '00db'.charCodeAt(i);
    iv.setUint32(4, 0x10, true);
    iv.setUint32(8, moviOffset, true);
    iv.setUint32(12, raw.length, true);
    indexParts.push(idx);
    moviOffset += chunk.length;
  }
  const movi = p50List('movi', moviParts);
  const idx1 = p50Chunk('idx1', concatBytes(indexParts));
  return p50Riff([hdrl, movi, idx1]);
}

/* ---------------------------------------------------------------- print checks */

function p50GroupEdges(g) {
  const posKey = (i) => [
    Math.round(g.positions[i * 3] * 10000),
    Math.round(g.positions[i * 3 + 1] * 10000),
    Math.round(g.positions[i * 3 + 2] * 10000)
  ].join(',');
  const map = new Map();
  const remap = (i) => {
    const k = posKey(i);
    if (!map.has(k)) map.set(k, map.size);
    return map.get(k);
  };
  const edges = new Map();
  let area = 0, overhang = 0;
  for (let i = 0; i < g.indices.length; i += 3) {
    const a = remap(g.indices[i]), b = remap(g.indices[i + 1]), c = remap(g.indices[i + 2]);
    if (a === b || b === c || a === c) continue;
    const ia = g.indices[i] * 3, ib = g.indices[i + 1] * 3, ic = g.indices[i + 2] * 3;
    const pa = [g.positions[ia], g.positions[ia + 1], g.positions[ia + 2]];
    const pb = [g.positions[ib], g.positions[ib + 1], g.positions[ib + 2]];
    const pc = [g.positions[ic], g.positions[ic + 1], g.positions[ic + 2]];
    const n = vNorm(vCross(vSub(pb, pa), vSub(pc, pa)));
    const triArea = 0.5 * vLen(vCross(vSub(pb, pa), vSub(pc, pa)));
    area += triArea;
    if (n[1] < -0.45) overhang += triArea;
    for (const [u, v] of [[a, b], [b, c], [c, a]]) {
      const k = u < v ? u + ':' + v : v + ':' + u;
      edges.set(k, (edges.get(k) || 0) + 1);
    }
  }
  let boundary = 0, nonManifold = 0;
  for (const count of edges.values()) {
    if (count === 1) boundary++;
    else if (count > 2) nonManifold++;
  }
  return { boundary, nonManifold, area, overhang, edges: edges.size };
}

function analyzePrintModel(model) {
  let boundary = 0, nonManifold = 0, area = 0, overhang = 0, triangles = 0;
  const thin = [];
  for (const g of model.groups) {
    if (!g.indices.length) continue;
    const e = p50GroupEdges(g);
    boundary += e.boundary;
    nonManifold += e.nonManifold;
    area += e.area;
    overhang += e.overhang;
    triangles += g.indices.length / 3;
    let mnx = Infinity, mny = Infinity, mnz = Infinity, mxx = -Infinity, mxy = -Infinity, mxz = -Infinity;
    for (let i = 0; i < g.positions.length; i += 3) {
      const x = g.positions[i], y = g.positions[i + 1], z = g.positions[i + 2];
      if (x < mnx) mnx = x; if (x > mxx) mxx = x;
      if (y < mny) mny = y; if (y > mxy) mxy = y;
      if (z < mnz) mnz = z; if (z > mxz) mxz = z;
    }
    const minDim = Math.min(mxx - mnx, mxy - mny, mxz - mnz);
    if (minDim * 1000 < 0.8) thin.push({ part: g.name, thickness_mm: round(minDim * 1000, 3) });
  }
  const overhangPct = area > 0 ? round((overhang / area) * 100, 2) : 0;
  const manifold = boundary === 0 && nonManifold === 0;
  const hints = [];
  if (boundary > 0) hints.push('Mesh has ' + boundary + ' open boundary edge(s). Run blender_meshdoctor to fill holes.');
  if (nonManifold > 0) hints.push('Mesh has ' + nonManifold + ' non-manifold edge(s). Split or weld overlapping parts.');
  if (overhangPct > 35) hints.push('Overhang is ' + overhangPct + '% of surface area. Add supports or rotate the model.');
  if (thin.length) hints.push(thin.length + ' part(s) look thinner than 0.8 mm. Thicken or scale up before printing.');
  if (!hints.length) hints.push('Mesh looks watertight and print-ready at this scale.');
  return {
    manifold, watertight: manifold, boundary_edges: boundary, non_manifold_edges: nonManifold,
    overhang_pct: overhangPct, surface_area_m2: round(area, 6), triangles,
    thin_parts: thin, hints
  };
}

function p50ModelFromGroups(model, groups) {
  return p50RecalcModel(Object.assign({}, model, { groups }));
}

function p50SplitParts(model) {
  return model.groups.filter((g) => g.indices.length).map((g, i) => {
    const part = p50ModelFromGroups(model, [g]);
    part.name = (model.name || 'Model') + ' ' + g.name;
    part.part_name = g.name;
    part.part_index = i;
    return part;
  });
}

function p50BedLayout(model, opts) {
  const o = opts || {};
  const bedX = clamp(Number(o.bed_x) || 220, 80, 400);
  const bedY = clamp(Number(o.bed_z || o.bed_y) || 220, 80, 400);
  const gap = clamp(Number(o.gap) || 4, 0, 20);
  let mm = impScaleModel(model, 1000);
  let parts = p50SplitParts(mm);
  let maxW = 0, maxD = 0;
  for (const p of parts) { maxW = Math.max(maxW, p.bounds.size[0]); maxD = Math.max(maxD, p.bounds.size[2]); }
  let fitScale = 1;
  if (maxW > bedX || maxD > bedY) fitScale = Math.min(bedX / Math.max(1, maxW), bedY / Math.max(1, maxD));
  if (fitScale < 1) {
    mm = impScaleModel(mm, fitScale);
    parts = p50SplitParts(mm);
  }
  parts.sort((a, b) => b.bounds.size[2] - a.bounds.size[2]);
  let cursorX = 0, cursorZ = 0, rowD = 0;
  const placed = [];
  for (const part of parts) {
    const w = part.bounds.size[0], d = part.bounds.size[2];
    if (cursorX + w > bedX && cursorX > 0) { cursorX = 0; cursorZ += rowD + gap; rowD = 0; }
    if (cursorZ + d > bedY) break;
    const dx = cursorX - part.bounds.min[0];
    const dz = cursorZ - part.bounds.min[2];
    const dy = -part.bounds.min[1];
    for (const g of part.groups) {
      for (let i = 0; i < g.positions.length; i += 3) {
        g.positions[i] = round(g.positions[i] + dx, 4);
        g.positions[i + 1] = round(g.positions[i + 1] + dy, 4);
        g.positions[i + 2] = round(g.positions[i + 2] + dz, 4);
      }
    }
    p50RecalcModel(part);
    placed.push({ name: part.part_name, x: round(cursorX, 2), z: round(cursorZ, 2), width: round(w, 2), depth: round(d, 2), height: round(part.bounds.size[1], 2) });
    cursorX += w + gap;
    rowD = Math.max(rowD, d);
  }
  const groups = [];
  for (const p of placed) {
    const src = parts.find((x) => x.part_name === p.name);
    if (src) groups.push(src.groups[0]);
  }
  const combined = p50ModelFromGroups(mm, groups.length ? groups : parts.flatMap((p) => p.groups));
  combined.name = (model.name || 'Model') + ' Print Bed';
  combined.layout = { bed: [bedX, bedY], gap, scale: round(fitScale, 5), parts: placed, fits: placed.length === parts.length };
  return combined;
}

/* ---------------------------------------------------------------- mesh doctor */

function p50DoctorModel(model) {
  const stats = { before_triangles: model.triangles, welded: 0, flipped: 0, holes_filled: 0, duplicates_removed: 0, degenerate_removed: 0, parts: 0 };
  const groups = [];
  for (const g of model.groups) {
    if (!g.indices.length) continue;
    stats.parts++;
    const posKey = (i) => [
      Math.round(g.positions[i * 3] * 100000),
      Math.round(g.positions[i * 3 + 1] * 100000),
      Math.round(g.positions[i * 3 + 2] * 100000)
    ].join(',');
    const vmap = new Map();
    const positions = [];
    const remap = (i) => {
      const k = posKey(i);
      if (vmap.has(k)) { stats.welded++; return vmap.get(k); }
      const id = positions.length / 3;
      positions.push(g.positions[i * 3], g.positions[i * 3 + 1], g.positions[i * 3 + 2]);
      vmap.set(k, id);
      return id;
    };
    let tris = [];
    const seen = new Set();
    for (let i = 0; i < g.indices.length; i += 3) {
      const a = remap(g.indices[i]), b = remap(g.indices[i + 1]), c = remap(g.indices[i + 2]);
      if (a === b || b === c || a === c) { stats.degenerate_removed++; continue; }
      const k = [a, b, c].sort((x, y) => x - y).join(',');
      if (seen.has(k)) { stats.duplicates_removed++; continue; }
      seen.add(k);
      tris.push([a, b, c]);
    }
    const edgeMap = new Map();
    for (let ti = 0; ti < tris.length; ti++) {
      const t = tris[ti];
      for (let e = 0; e < 3; e++) {
        const u = t[e], v = t[(e + 1) % 3];
        const k = u < v ? u + ':' + v : v + ':' + u;
        if (!edgeMap.has(k)) edgeMap.set(k, []);
        edgeMap.get(k).push({ tri: ti, dir: u < v ? 1 : -1 });
      }
    }
    const flip = new Array(tris.length).fill(null);
    for (let seed = 0; seed < tris.length; seed++) {
      if (flip[seed] !== null) continue;
      flip[seed] = false;
      const queue = [seed];
      while (queue.length) {
        const ti = queue.shift();
        const t = tris[ti];
        for (let e = 0; e < 3; e++) {
          const u = t[e], v = t[(e + 1) % 3];
          const k = u < v ? u + ':' + v : v + ':' + u;
          const list = edgeMap.get(k) || [];
          for (const other of list) {
            if (other.tri === ti) continue;
            const dirHere = u < v ? 1 : -1;
            const shouldDiffer = !flip[ti];
            const consistent = (dirHere !== other.dir) === shouldDiffer;
            const next = consistent ? flip[ti] : !flip[ti];
            if (flip[other.tri] === null) { flip[other.tri] = next; queue.push(other.tri); }
          }
        }
      }
    }
    for (let ti = 0; ti < tris.length; ti++) {
      if (flip[ti]) { const t = tris[ti]; tris[ti] = [t[0], t[2], t[1]]; stats.flipped++; }
    }
    // Rebuild edges, then fan-fill boundary loops.
    const edge2 = new Map();
    for (const t of tris) {
      for (let e = 0; e < 3; e++) {
        const u = t[e], v = t[(e + 1) % 3];
        const k = u < v ? u + ':' + v : v + ':' + u;
        edge2.set(k, (edge2.get(k) || 0) + 1);
      }
    }
    let cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < positions.length; i += 3) { cx += positions[i]; cy += positions[i + 1]; cz += positions[i + 2]; }
    const vn = Math.max(1, positions.length / 3);
    cx /= vn; cy /= vn; cz /= vn;
    const fill = [];
    for (const t of tris) {
      for (let e = 0; e < 3; e++) {
        const u = t[e], v = t[(e + 1) % 3];
        const k = u < v ? u + ':' + v : v + ':' + u;
        if (edge2.get(k) === 1) {
          fill.push([u, v]);
          stats.holes_filled++;
        }
      }
    }
    if (fill.length) {
      const cid = positions.length / 3;
      positions.push(round(cx, 5), round(cy, 5), round(cz, 5));
      for (const [u, v] of fill) tris.push([u, v, cid]);
    }
    // Flat normals + expanded vertices for clean shading.
    const outPositions = [], outNormals = [], outIndices = [];
    for (const t of tris) {
      const a = [positions[t[0] * 3], positions[t[0] * 3 + 1], positions[t[0] * 3 + 2]];
      const b = [positions[t[1] * 3], positions[t[1] * 3 + 1], positions[t[1] * 3 + 2]];
      const c = [positions[t[2] * 3], positions[t[2] * 3 + 1], positions[t[2] * 3 + 2]];
      const n = vNorm(vCross(vSub(b, a), vSub(c, a)));
      const base = outPositions.length / 3;
      for (const p of [a, b, c]) {
        outPositions.push(round(p[0], 5), round(p[1], 5), round(p[2], 5));
        outNormals.push(round(n[0], 5), round(n[1], 5), round(n[2], 5));
      }
      outIndices.push(base, base + 1, base + 2);
    }
    groups.push({
      name: g.name, color: g.color, metallic: g.metallic, roughness: g.roughness,
      emissive: g.emissive || 0, alpha: g.alpha == null ? 1 : g.alpha, procedural: g.procedural || null,
      positions: outPositions, normals: outNormals, indices: outIndices
    });
  }
  const out = p50RecalcModel(Object.assign({}, model, { groups }));
  out.doctor = stats;
  out.print = analyzePrintModel(out);
  return out;
}

/* ---------------------------------------------------------------- papercraft */

function p50PaperNet(model, opts) {
  const o = opts || {};
  const pageW = 210, pageH = 297;
  const margin = 10;
  const parts = p50SplitParts(model).sort((a, b) => b.triangles - a.triangles).slice(0, clamp(Number(o.parts) || 8, 1, 12));
  const cols = 2, rows = Math.ceil(parts.length / cols);
  const cellW = (pageW - margin * 2) / cols;
  const cellH = (pageH - margin * 2 - 18) / Math.max(1, rows);
  const svg = [];
  svg.push('<?xml version="1.0" encoding="UTF-8"?>');
  svg.push('<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297">');
  svg.push('<rect width="210" height="297" fill="#ffffff"/>');
  svg.push('<text x="105" y="10" font-family="monospace" font-size="5" text-anchor="middle" fill="#111">BLENDER FORGE — PAPER CRAFT NET — ' + escapeHtml(model.name) + '</text>');
  let cuts = 0, folds = 0;
  parts.forEach((part, i) => {
    const cx = margin + (i % cols) * cellW;
    const cy = margin + 16 + Math.floor(i / cols) * cellH;
    const maxDim = Math.max(part.bounds.size[0], part.bounds.size[1], part.bounds.size[2]) || 1;
    const k = Math.min((cellW - 16) / (2.6 * maxDim), (cellH - 16) / (2.2 * maxDim), 1) * 10;
    const w = Math.max(2, part.bounds.size[0] * k);
    const h = Math.max(2, part.bounds.size[1] * k);
    const d = Math.max(2, part.bounds.size[2] * k);
    const ox = cx + (cellW - (w + 2 * d)) / 2 + d;
    const oy = cy + (cellH - (h + 2 * d)) / 2 + d;
    const rect = (x, y, rw, rh, label) => {
      svg.push('<rect x="' + round(x, 2) + '" y="' + round(y, 2) + '" width="' + round(rw, 2) + '" height="' + round(rh, 2) + '" fill="#f7f7f2" stroke="#111" stroke-width="0.35"/>');
      if (label) svg.push('<text x="' + round(x + rw / 2, 2) + '" y="' + round(y + rh / 2 + 1.2, 2) + '" font-family="monospace" font-size="2.6" text-anchor="middle" fill="#555">' + label + '</text>');
      cuts += 4;
    };
    rect(ox, oy, w, h, escapeHtml(part.part_name));
    rect(ox - d, oy, d, h, '');
    rect(ox + w, oy, d, h, '');
    rect(ox + w + d, oy, d, h, '');
    rect(ox, oy - d, w, d, '');
    rect(ox, oy + h, w, d, '');
    const fold = (x1, y1, x2, y2) => {
      svg.push('<line x1="' + round(x1, 2) + '" y1="' + round(y1, 2) + '" x2="' + round(x2, 2) + '" y2="' + round(y2, 2) + '" stroke="#c0392b" stroke-width="0.22" stroke-dasharray="1.2 1.2"/>');
      folds++;
    };
    fold(ox, oy, ox + w, oy); fold(ox, oy + h, ox + w, oy + h);
    fold(ox, oy, ox, oy + h); fold(ox + w, oy, ox + w, oy + h);
    fold(ox - d, oy, ox, oy); fold(ox - d, oy + h, ox, oy + h);
    fold(ox + w, oy, ox + w + d, oy); fold(ox + w, oy + h, ox + w + d, oy + h);
    fold(ox, oy - d, ox, oy); fold(ox + w, oy - d, ox + w, oy);
    fold(ox, oy + h, ox, oy + h + d); fold(ox + w, oy + h, ox + w, oy + h + d);
    svg.push('<text x="' + round(cx + 2, 2) + '" y="' + round(cy + 4, 2) + '" font-family="monospace" font-size="2.8" fill="#111">' + escapeHtml(part.part_name.toUpperCase()) + '</text>');
  });
  svg.push('<text x="10" y="292" font-family="monospace" font-size="2.6" fill="#444">Solid = cut, dashed = fold. Score folds before gluing tabs. Generated by Blender Forge v' + PLUGIN_VERSION + '.</text>');
  svg.push('</svg>');
  return { svg: svg.join('\n'), stats: { parts: parts.length, cuts, folds, page: 'A4' }, parts: parts.map((p) => p.part_name) };
}

/* ---------------------------------------------------------------- passport + accessibility */

function p50Blit(dst, dw, dh, src, sw, sh, x, y, w, h) {
  for (let yy = 0; yy < h; yy++) {
    const sy = Math.min(sh - 1, Math.floor((yy / h) * sh));
    for (let xx = 0; xx < w; xx++) {
      const sx = Math.min(sw - 1, Math.floor((xx / w) * sw));
      const di = ((y + yy) * dw + (x + xx)) * 4;
      const si = (sy * sw + sx) * 4;
      if (di < 0 || di >= dst.length) continue;
      dst[di] = src[si]; dst[di + 1] = src[si + 1]; dst[di + 2] = src[si + 2]; dst[di + 3] = 255;
    }
  }
}

function p50Fill(pixels, w, h, x, y, rw, rh, rgb, alpha) {
  fillRectPx(pixels, w, h, x, y, rw, rh, rgb, alpha);
}

function p50BuildPassport(model, opts) {
  const o = opts || {};
  const W = clamp(Math.round(Number(o.width) || 1240), 800, 2400);
  const H = Math.round(W * 1.414);
  const pixels = new Uint8Array(W * H * 4);
  for (let i = 0; i < pixels.length; i += 4) { pixels[i] = 250; pixels[i + 1] = 248; pixels[i + 2] = 244; pixels[i + 3] = 255; }
  const dark = [0.07, 0.08, 0.10];
  const accent = hexToRgb(o.accent || model.accent || '#FF9D4D');
  p50Fill(pixels, W, H, 0, 0, W, 118, dark);
  drawPixelText(pixels, W, H, 'MODEL PASSPORT', 56, 30, 5, [1, 0.98, 0.94]);
  drawPixelText(pixels, W, H, String(model.name || 'MODEL').toUpperCase(), 58, 72, 3, accent);
  p50Fill(pixels, W, H, 0, 118, W, 5, accent);
  const still = rRenderStills(model, {
    width: 480, height: 360, background: o.background || 'studio', shadow: true,
    views: ['hero'], ss: 1, grade: o.grade || 'normal', bloom: false
  });
  p50Blit(pixels, W, H, still.views[0].pixels, 480, 360, 64, 160, 480, 360);
  p50Fill(pixels, W, H, 64, 160, 480, 360, [0, 0, 0], 0);
  const lines = [
    'KIND      ' + String(model.kind || '').toUpperCase(),
    'TRIANGLES ' + model.triangles,
    'VERTICES  ' + model.vertices,
    'MATERIALS ' + model.groups.length,
    'SIZE      ' + model.bounds.size.map((v) => round(v * 100, 1)).join(' x ') + ' cm',
    'PROMPT    ' + String(model.prompt || '').slice(0, 54),
    'CREATED   ' + timestamp()
  ];
  lines.forEach((line, i) => drawPixelText(pixels, W, H, line, 580, 172 + i * 34, 2, dark));
  let sy = 430;
  drawPixelText(pixels, W, H, 'PALETTE', 64, sy, 3, dark);
  sy += 26;
  model.groups.slice(0, 10).forEach((g, i) => {
    p50Fill(pixels, W, H, 64 + i * 76, sy, 64, 64, hexToRgb(g.color));
    drawPixelText(pixels, W, H, String(i + 1), 64 + i * 76 + 22, sy + 22, 2, [1, 1, 1]);
  });
  sy += 110;
  drawPixelText(pixels, W, H, 'SPECIFICATIONS', 64, sy, 3, dark);
  sy += 28;
  const spec = [
    'BOUNDS  min ' + model.bounds.min.map((v) => round(v, 2)).join(', ') + '   max ' + model.bounds.max.map((v) => round(v, 2)).join(', '),
    'PIVOT   feet / Y-up   UNITS metres   FORMAT glTF 2.0, OBJ, STL, USD',
    'NOTES   ' + String(o.notes || 'Generated by Blender Forge. Scan the QR for the source prompt.')
  ];
  spec.forEach((line, i) => drawPixelText(pixels, W, H, line, 64, sy + i * 24, 2, [0.18, 0.19, 0.22]));
  const qr = qrEncode(String(o.qr_text || model.prompt || model.name || 'Blender Forge'));
  const qrSize = 220;
  const qx = W - qrSize - 64, qy = H - qrSize - 100;
  const cell = Math.floor(qrSize / qr.size);
  p50Fill(pixels, W, H, qx - 8, qy - 8, qrSize + 16, qrSize + 16, [255, 255, 255]);
  for (let r = 0; r < qr.size; r++) {
    for (let c = 0; c < qr.size; c++) {
      if (qr.modules[r][c]) p50Fill(pixels, W, H, qx + c * cell, qy + r * cell, cell, cell, dark);
    }
  }
  drawPixelText(pixels, W, H, 'SCAN TO REMIX', qx + 4, qy + qrSize + 14, 2, dark);
  p50Fill(pixels, W, H, 0, H - 40, W, 40, dark);
  drawPixelText(pixels, W, H, 'BLENDER FORGE v' + PLUGIN_VERSION + '  ·  ' + timestamp(), 40, H - 26, 2, [0.9, 0.9, 0.9]);
  return { png: rEncodePNG(W, H, pixels), width: W, height: H, qr: { size: qr.size, text: String(o.qr_text || model.prompt || model.name) } };
}

function p50Contrast(hexA, hexB) {
  const lum = (hex) => {
    const c = hexToRgb(hex).map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const a = lum(hexA), b = lum(hexB);
  return round((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), 2);
}

function p50SimulateColor(hex, type) {
  const c = hexToRgb(hex);
  const matrices = {
    protanopia: [[0.567, 0.433, 0], [0.558, 0.442, 0], [0, 0.242, 0.758]],
    deuteranopia: [[0.625, 0.375, 0], [0.70, 0.30, 0], [0, 0.30, 0.70]],
    tritanopia: [[0.95, 0.05, 0], [0, 0.433, 0.567], [0, 0.475, 0.525]]
  };
  const m = matrices[type] || matrices.deuteranopia;
  const out = [0, 1, 2].map((r) => clamp(Math.round(c[0] * m[r][0] + c[1] * m[r][1] + c[2] * m[r][2]), 0, 255));
  return '#' + out.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function p50AccessibilityReport(model) {
  const palette = [];
  const seen = new Set();
  for (const g of model.groups) {
    if (seen.has(g.color)) continue;
    seen.add(g.color);
    palette.push({ part: g.name, color: g.color });
  }
  const sims = { protanopia: [], deuteranopia: [], tritanopia: [] };
  for (const p of palette) for (const k of Object.keys(sims)) sims[k].push({ part: p.part, color: p50SimulateColor(p.color, k) });
  const contrast = [];
  for (const p of palette) {
    const onWhite = p50Contrast(p.color, '#FFFFFF');
    const onBlack = p50Contrast(p.color, '#111111');
    contrast.push({ part: p.part, color: p.color, on_white: onWhite, on_black: onBlack, best: Math.max(onWhite, onBlack) });
  }
  const failing = contrast.filter((c) => c.best < 4.5);
  const issues = [];
  if (failing.length) issues.push(failing.length + ' palette colour(s) fail WCAG AA 4.5:1 against both white and black text.');
  const similar = [];
  for (let i = 0; i < palette.length; i++) {
    for (let j = i + 1; j < palette.length; j++) {
      const d = p50Contrast(palette[i].color, palette[j].color);
      if (d < 1.35) similar.push([palette[i].part, palette[j].part, d]);
    }
  }
  if (similar.length) issues.push(similar.length + ' colour pair(s) are hard to tell apart in normal vision.');
  const score = clamp(Math.round(100 - failing.length * 12 - similar.length * 6), 0, 100);
  return {
    palette, simulations: sims, contrast, issues, score,
    wcag: failing.length ? 'needs-work' : 'AA-pass',
    recommendations: issues.length ? [
      'Darken the low-contrast parts or add a dark outline for text overlays.',
      'Use shape or pattern differences alongside colour for colour-blind users.'
    ] : ['Palette passes the basic contrast and distinctness checks.']
  };
}

/* ---------------------------------------------------------------- prompts + history */

const P50_PROMPT_GALLERY = [
  { category: 'Vehicles', prompt: 'a cherry red sports car with a spoiler and roof rack', tags: ['car', 'sport'] },
  { category: 'Vehicles', prompt: 'a matte black pickup truck with offroad wheels', tags: ['car', 'pickup'] },
  { category: 'Characters', prompt: 'a friendly blue robot with a gold antenna', tags: ['robot', 'toy'] },
  { category: 'Characters', prompt: 'a chibi hero with a red cape and glasses', tags: ['human', 'chibi'] },
  { category: 'Animals', prompt: 'a cute brown puppy with a red collar', tags: ['dog', 'cute'] },
  { category: 'Animals', prompt: 'a sleepy grey cat with green eyes', tags: ['cat'] },
  { category: 'Animals', prompt: 'a low-poly horse with a dark mane', tags: ['horse'] },
  { category: 'Nature', prompt: 'a tall palm tree leaning over a beach rock', tags: ['palm', 'nature'] },
  { category: 'Nature', prompt: 'a flowering cactus in a terracotta pot', tags: ['cactus', 'flower'] },
  { category: 'Nature', prompt: 'a cluster of pink flowers with green leaves', tags: ['flower'] },
  { category: 'Food', prompt: 'a double cheeseburger with sesame seeds', tags: ['burger', 'food'] },
  { category: 'Food', prompt: 'a pepperoni pizza with extra cheese', tags: ['pizza', 'food'] },
  { category: 'Food', prompt: 'a three-tier birthday cake with candles', tags: ['cake', 'party'] },
  { category: 'Furniture', prompt: 'a mid-century teal sofa with wooden legs', tags: ['sofa', 'furniture'] },
  { category: 'Furniture', prompt: 'a cozy bed with a tall wooden headboard', tags: ['bed', 'furniture'] },
  { category: 'Furniture', prompt: 'a tall bookshelf packed with colourful books', tags: ['bookshelf'] },
  { category: 'Weapons', prompt: 'a fantasy battle axe with a golden grip', tags: ['axe', 'fantasy'] },
  { category: 'Weapons', prompt: 'a wooden longbow with a taut string', tags: ['bow'] },
  { category: 'Weapons', prompt: 'a heavy war hammer with a steel head', tags: ['hammer'] },
  { category: 'Worlds', prompt: 'a tiny low-poly city block with glass towers', tags: ['city', 'world'] },
  { category: 'Worlds', prompt: 'a fantasy village world with trees, rocks and cottages', tags: ['world', 'fantasy'] },
  { category: 'Props', prompt: 'a modern TV stand with a big screen', tags: ['tvstand'] },
  { category: 'Props', prompt: 'a low-poly coffee mug with a gold handle', tags: ['mug'] },
  { category: 'Props', prompt: 'a retro rocket with red fins', tags: ['rocket'] },
  { category: 'Vehicles', prompt: 'a yellow race car with black racing stripes', tags: ['car', 'race'] },
  { category: 'Vehicles', prompt: 'a white family sedan with chrome details', tags: ['car', 'sedan'] },
  { category: 'Characters', prompt: 'a low-poly knight with a silver helmet and cape', tags: ['human', 'knight'] },
  { category: 'Characters', prompt: 'a friendly green alien with big eyes', tags: ['robot', 'alien'] },
  { category: 'Characters', prompt: 'a pirate captain with a beard, hat and sword', tags: ['human', 'pirate'] },
  { category: 'Animals', prompt: 'a small blue bird perched on a branch', tags: ['bird', 'cute'] },
  { category: 'Animals', prompt: 'a brown horse with a flowing dark mane', tags: ['horse'] },
  { category: 'Nature', prompt: 'a mossy boulder beside a round garden bush', tags: ['rock', 'bush'] },
  { category: 'Nature', prompt: 'a tall cactus with pink flowers in a clay pot', tags: ['cactus', 'flower'] },
  { category: 'Food', prompt: 'a strawberry cupcake with rainbow sprinkles', tags: ['cupcake', 'food'] },
  { category: 'Food', prompt: 'a chocolate layer cake with cherries on top', tags: ['cake', 'food'] },
  { category: 'Furniture', prompt: 'a wooden dining chair with a woven seat', tags: ['chair', 'furniture'] },
  { category: 'Furniture', prompt: 'a warm floor lamp beside a small table', tags: ['lamp', 'furniture'] },
  { category: 'Weapons', prompt: 'a spiked mace with a leather-wrapped grip', tags: ['mace', 'fantasy'] },
  { category: 'Weapons', prompt: 'a fantasy sword with a glowing blue gem', tags: ['sword', 'fantasy'] },
  { category: 'Worlds', prompt: 'a snowy mountain village with pine trees', tags: ['world', 'snow'] },
  { category: 'Worlds', prompt: 'a futuristic city with neon signs and glass towers', tags: ['city', 'scifi'] },
  { category: 'Worlds', prompt: 'a desert outpost with cacti and rocky cliffs', tags: ['world', 'desert'] },
  { category: 'Props', prompt: 'a glowing treasure chest with gold trim', tags: ['chest', 'prop'] },
  { category: 'Props', prompt: 'a wooden barrel with metal bands', tags: ['barrel', 'prop'] },
  { category: 'Props', prompt: 'a tall street lamp with a warm glow', tags: ['lamp', 'prop'] }
];

function p50DailyPrompt(dateStr) {
  const d = dateStr ? new Date(dateStr) : new Date();
  const key = isNaN(d.getTime()) ? String(dateStr || 'today') : d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  const seed = packHashSeed(key);
  const item = P50_PROMPT_GALLERY[seed % P50_PROMPT_GALLERY.length];
  return { date: key, prompt: item.prompt, category: item.category, tags: item.tags };
}

function p50PromptGallery(filter) {
  const q = String(filter || '').toLowerCase();
  const items = q
    ? P50_PROMPT_GALLERY.filter((p) => (p.category + ' ' + p.prompt + ' ' + p.tags.join(' ')).toLowerCase().includes(q))
    : P50_PROMPT_GALLERY.slice();
  return items;
}

function p50HistoryPath() { return FORGE_ROOT + '/history.json'; }

async function p50ReadHistory(io) {
  try {
    const raw = await io.readFile({ path: p50HistoryPath(), encoding: 'utf8' });
    const text = typeof raw === 'string' ? raw : raw.data;
    const data = JSON.parse(text);
    return Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : []);
  } catch (e) { return []; }
}

async function p50RecordHistory(io, model, files) {
  try {
    const items = await p50ReadHistory(io);
    const entry = {
      id: 'mdl_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e6).toString(36),
      name: model.name, prompt: model.prompt, kind: model.kind, color: model.color,
      triangles: model.triangles, at: timestamp(),
      files: files || {}
    };
    const deduped = items.filter((x) => !(x.prompt === entry.prompt && x.kind === entry.kind && x.name === entry.name));
    deduped.unshift(entry);
    await writeText(io, p50HistoryPath(), JSON.stringify({ format: 'blender-forge-history', version: 1, items: deduped.slice(0, 120) }, null, 2));
    return entry;
  } catch (e) { return null; }
}

/* ---------------------------------------------------------------- spin + AR pages */

function p50BuildSpinPage(model) {
  return buildPreviewHtml(model, { camera: 'turntable' });
}

function p50BuildArPage(model) {
  const glb = exportGLB(model);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < glb.length; i += chunk) {
    bin += String.fromCharCode.apply(null, glb.subarray(i, Math.min(glb.length, i + chunk)));
  }
  const dataUri = 'data:model/gltf-binary;base64,' + btoa(bin);
  const title = escapeHtml(model.name || 'Blender Forge model');
  return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<title>' + title + ' · AR</title>\n' +
    '<script type="module" src="https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js"></script>\n' +
    '<style>html,body{margin:0;height:100%;background:#0d1016;color:#f2f4f8;font:14px/1.5 system-ui,sans-serif}' +
    'model-viewer{width:100%;height:88vh;background:radial-gradient(circle at 50% 35%,#28313f,#0d1016 70%)}' +
    '.bar{display:flex;gap:12px;align-items:center;justify-content:center;height:12vh;padding:0 16px;text-align:center}' +
    '.bar b{color:#ff9d4d}.bar a{color:#7dd3fc}</style>\n</head>\n<body>\n' +
    '<model-viewer src="' + dataUri + '" ar ar-modes="webxr scene-viewer quick-look" camera-controls auto-rotate ' +
    'shadow-intensity="0.9" exposure="1.05" alt="' + title + '"></model-viewer>\n' +
    '<div class="bar"><b>' + title + '</b><span>Tap AR on a supported phone, or drag to orbit.</span>' +
    '<a href="preview.html">WebGL preview</a></div>\n</body>\n</html>\n';
}

/* ---------------------------------------------------------------- tools */

async function toolWorld(args, io) {
  const a = args || {};
  const model = p50BuildWorldModel(a);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
    preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads
  });
  const collisionStl = await writeBinary(io, dir + '/collision.stl', exportSTL(model.collision));
  const files = Object.assign({}, out.files, { collision_stl: collisionStl });
  files.world_json = await writeText(io, dir + '/world.json', JSON.stringify({
    format: 'blender-forge-world', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), world: model.world,
    triangles: model.triangles, vertices: model.vertices,
    collision_triangles: model.collision ? model.collision.triangles : 0
  }, null, 2));
  files.scene_json = await writeText(io, dir + '/scene.json', JSON.stringify(Object.assign({}, out.scene, {
    world: model.world, files, updated_at: timestamp()
  }), null, 2));
  const downloads = a.export_downloads === false ? null : await exportDownloads(io, files, model);
  return {
    success: true,
    model: { name: model.name, kind: 'world', triangles: model.triangles, vertices: model.vertices, materials: model.groups.length, size_m: model.bounds.size },
    world: model.world,
    files, folder: dir, downloads,
    next_steps: [
      'Open preview.html to walk around the generated world in WebGL.',
      'Import model.glb and collision.stl into your engine; the collision mesh is a simple low-poly proxy.',
      'Call blender_world again with theme:"city", "farm", "scifi" or "fantasy" for a different recipe.'
    ]
  };
}

async function toolPapercraft(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const net = p50PaperNet(model, a);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {
    net_svg: await writeText(io, dir + '/papercraft-net.svg', net.svg),
    net_json: await writeText(io, dir + '/papercraft.json', JSON.stringify({
      format: 'blender-forge-papercraft', version: 1, plugin_version: PLUGIN_VERSION,
      name: model.name, created_at: timestamp(), stats: net.stats, parts: net.parts
    }, null, 2))
  };
  return {
    success: true,
    model: { name: model.name, triangles: model.triangles },
    papercraft: net.stats,
    files, folder: dir, downloads: null,
    next_steps: [
      'Open papercraft-net.svg in a browser or vector editor and print it at 100% on A4.',
      'Cut on solid lines, score and fold on dashed lines, then glue the tabs.',
      'Increase parts to unfold more groups, or simplify the model first with detail:"low".'
    ]
  };
}

async function toolPrintcheck(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  let model = loaded.model;
  const targetH = a.target_height_mm != null ? Number(a.target_height_mm) : null;
  if (targetH && targetH > 0) model = impScaleModel(model, (targetH / 1000) / Math.max(1e-9, model.bounds.size[1]));
  const report = analyzePrintModel(model);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.report_json = await writeText(io, dir + '/print-report.json', JSON.stringify({
    format: 'blender-forge-print-check', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), report, size_mm: model.bounds.size.map((v) => round(v * 1000, 2))
  }, null, 2));
  if (a.three_mf !== false) files.model_3mf = await writeBinary(io, dir + '/model.3mf', export3MF(model));
  if (a.split_parts) {
    const parts = p50SplitParts(model);
    const splitFiles = {};
    for (const part of parts) {
      const safe = part.part_name.replace(/[^A-Za-z0-9_-]/g, '_');
      splitFiles[safe] = await writeBinary(io, dir + '/parts/' + safe + '.stl', exportSTL(part));
    }
    files.parts = splitFiles;
  }
  if (a.bed_layout) {
    const bed = p50BedLayout(model, a);
    files.bed_stl = await writeBinary(io, dir + '/print-bed.stl', exportSTL(bed));
    files.bed_json = await writeText(io, dir + '/print-bed.json', JSON.stringify(bed.layout, null, 2));
  }
  if (a.multi_size) {
    const sizes = [0.75, 1, 1.25];
    const entries = [];
    for (const s of sizes) {
      const scaled = impScaleModel(model, s);
      entries.push({ name: 'size-' + Math.round(s * 100) + '.stl', data: exportSTL(scaled) });
    }
    entries.push({ name: 'README.txt', data: 'S/M/L STL pack generated by Blender Forge v' + PLUGIN_VERSION + ' at 75%, 100% and 125%.' });
    files.sizes_zip = await writeBinary(io, dir + '/stl-sizes.zip', zipStore(entries));
  }
  return {
    success: true,
    model: { name: model.name, triangles: model.triangles, size_mm: model.bounds.size.map((v) => round(v * 1000, 2)) },
    print: report,
    files, folder: dir, downloads: null,
    next_steps: report.hints.concat([
      'Import model.3mf into PrusaSlicer, Cura or Bambu Studio for slicing.',
      'Use split_parts:true for per-colour STLs and bed_layout:true to pack them on a 220 mm bed.'
    ])
  };
}

async function toolMeshdoctor(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const fixed = p50DoctorModel(loaded.model);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(loaded.model));
  const files = {
    repaired_glb: await writeBinary(io, dir + '/model-repaired.glb', exportGLB(fixed)),
    repaired_stl: await writeBinary(io, dir + '/model-repaired.stl', exportSTL(fixed)),
    report_json: await writeText(io, dir + '/mesh-doctor.json', JSON.stringify({
      format: 'blender-forge-mesh-doctor', version: 1, plugin_version: PLUGIN_VERSION,
      name: fixed.name, created_at: timestamp(), stats: fixed.doctor, print: fixed.print
    }, null, 2))
  };
  return {
    success: true,
    model: { name: fixed.name, triangles: fixed.triangles, vertices: fixed.vertices },
    repair: fixed.doctor,
    print: fixed.print,
    files, folder: dir, downloads: null,
    next_steps: [
      'Open model-repaired.glb to inspect the fixed normals and filled holes.',
      'Run blender_printcheck on the repaired STL before slicing.',
      'For severe meshes, lower detail or rebuild the model from the prompt.'
    ]
  };
}

async function toolPassport(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const page = p50BuildPassport(model, a);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {
    passport_png: await writeBinary(io, dir + '/model-passport.png', page.png),
    passport_json: await writeText(io, dir + '/model-passport.json', JSON.stringify({
      format: 'blender-forge-model-passport', version: 1, plugin_version: PLUGIN_VERSION,
      name: model.name, created_at: timestamp(), qr: page.qr,
      stats: { triangles: model.triangles, vertices: model.vertices, materials: model.groups.length, size_m: model.bounds.size },
      palette: model.groups.map((g) => ({ part: g.name, color: g.color }))
    }, null, 2))
  };
  return {
    success: true,
    model: { name: model.name, triangles: model.triangles },
    passport: { width: page.width, height: page.height, qr: page.qr },
    files, folder: dir, downloads: null,
    next_steps: ['Print model-passport.png on A4 for a spec sheet with render, palette and QR.', 'Scan the QR to get the original prompt back.']
  };
}

async function toolAccessibility(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const report = p50AccessibilityReport(model);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {
    report_json: await writeText(io, dir + '/accessibility.json', JSON.stringify({
      format: 'blender-forge-accessibility', version: 1, plugin_version: PLUGIN_VERSION,
      name: model.name, created_at: timestamp(), report
    }, null, 2))
  };
  return {
    success: true,
    model: { name: model.name },
    accessibility: report,
    files, folder: dir, downloads: null,
    next_steps: report.recommendations
  };
}

async function toolPrompts(args, io) {
  const a = args || {};
  const mode = String(a.mode || 'gallery').toLowerCase();
  if (mode === 'daily' || mode === 'challenge') {
    const daily = p50DailyPrompt(a.date);
    return { success: true, mode: 'daily', daily, prompt: daily.prompt, next_steps: ['Call blender_model with this prompt, or ask for a full daily challenge render.'] };
  }
  const items = p50PromptGallery(a.filter || a.query || '');
  return { success: true, mode: 'gallery', count: items.length, prompts: items, next_steps: ['Pass any prompt to blender_model, blender_hero or blender_queue.'] };
}

async function toolHistory(args, io) {
  const a = args || {};
  const action = String(a.action || 'list').toLowerCase();
  const items = await p50ReadHistory(io);
  if (action === 'search') {
    const q = String(a.query || a.q || '').toLowerCase();
    const found = items.filter((x) => (String(x.name || '') + ' ' + String(x.prompt || '') + ' ' + String(x.kind || '')).toLowerCase().includes(q));
    return { success: true, action: 'search', query: q, count: found.length, items: found.slice(0, clamp(Number(a.limit) || 20, 1, 100)) };
  }
  if (action === 'remix') {
    const id = String(a.id || '');
    const entry = id ? items.find((x) => x.id === id) : items[Number(a.index) || 0];
    if (!entry) throw new Error('No history entry found. Run blender_model first or pass a valid id/index.');
    const remixed = await toolModel(Object.assign({}, a, {
      prompt: a.prompt || entry.prompt,
      kind: a.kind || entry.kind,
      color: a.color || entry.color,
      out_dir: a.out_dir,
      export_downloads: a.export_downloads
    }), io);
    remixed.remixed_from = { id: entry.id, name: entry.name, prompt: entry.prompt };
    return remixed;
  }
  return {
    success: true, action: 'list', count: items.length,
    items: items.slice(0, clamp(Number(a.limit) || 20, 1, 100)),
    next_steps: ['Use action:"search" with query:"car" or action:"remix" with an id to rebuild a past model.']
  };
}

async function toolText3d(args, io) {
  const a = args || {};
  const text = String(a.text || a.value || a.prompt || 'FORGE');
  const model = p50BuildTextModel(text, {
    font: a.font, bevel: a.bevel, size: a.size, depth: a.depth, color: a.color, accent_color: a.accent_color, name: a.name, prompt: a.prompt
  });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
    preview: a.preview, blender_python: a.blender_python, export_downloads: a.export_downloads
  });
  await p50RecordHistory(io, model, out.files);
  return {
    success: true,
    model: { name: model.name, kind: 'text3d', text: model.text, triangles: model.triangles, vertices: model.vertices },
    files: out.files, folder: dir, downloads: out.downloads,
    next_steps: ['Open model.glb in Blender or the preview.html to see the extruded letters.', 'Use depth to control extrusion and size for letter height.']
  };
}

async function toolQueue(args, io) {
  const a = args || {};
  const jobMode = String(a.op || a.mode || '').toLowerCase();
  if (['jobs', 'job', 'add', 'enqueue', 'run', 'next', 'status', 'cancel', 'retry', 'clear'].includes(jobMode)) {
    return await v9QueueOp(a, io);
  }
  const prompts = (Array.isArray(a.prompts) ? a.prompts : (Array.isArray(a.items) ? a.items.map((x) => typeof x === 'string' ? x : x.prompt) : [])).filter(Boolean).slice(0, 9);
  if (!prompts.length) throw new Error('Provide prompts: ["a red car", "a blue robot", ...]');
  const width = 320, height = 240;
  const items = [];
  for (const prompt of prompts) {
    const model = buildModel(Object.assign({}, a.model_options || {}, { prompt }));
    const still = rRenderStills(model, { width, height, background: 'studio', shadow: true, views: ['hero'], ss: 1, grade: a.grade, bloom: false });
    items.push({ prompt, model, pixels: still.views[0].pixels });
  }
  const cols = Math.min(3, items.length);
  const rows = Math.ceil(items.length / cols);
  const sheetW = width * cols, sheetH = height * rows;
  const sheet = new Uint8Array(sheetW * sheetH * 4);
  for (let i = 0; i < sheet.length; i += 4) { sheet[i] = 20; sheet[i + 1] = 22; sheet[i + 2] = 28; sheet[i + 3] = 255; }
  items.forEach((item, i) => {
    const x = (i % cols) * width, y = Math.floor(i / cols) * height;
    p50Blit(sheet, sheetW, sheetH, item.pixels, width, height, x, y, width, height);
  });
  const dir = resolveOutDir(a.out_dir, FORGE_ROOT + '/queue-' + sceneStamp());
  const files = {
    contact_sheet: await writeBinary(io, dir + '/queue-sheet.png', rEncodePNG(sheetW, sheetH, sheet)),
    queue_json: await writeText(io, dir + '/queue.json', JSON.stringify({
      format: 'blender-forge-render-queue', version: 1, plugin_version: PLUGIN_VERSION,
      created_at: timestamp(), items: items.map((x) => ({ prompt: x.prompt, name: x.model.name, triangles: x.model.triangles }))
    }, null, 2))
  };
  for (let i = 0; i < items.length; i++) {
    files['render_' + i] = await writeBinary(io, dir + '/render-' + (i + 1) + '.png', rEncodePNG(width, height, items[i].pixels));
  }
  return {
    success: true, count: items.length, sheet: { width: sheetW, height: sheetH },
    items: items.map((x) => ({ prompt: x.prompt, name: x.model.name, triangles: x.model.triangles })),
    files, folder: dir, downloads: null,
    next_steps: ['Open queue-sheet.png for a single contact sheet of every render.', 'Use blender_hero on any prompt for a larger single shot.']
  };
}

