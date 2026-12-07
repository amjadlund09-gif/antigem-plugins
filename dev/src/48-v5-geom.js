/* ===== 48-v5-geom.js ===== */

/* v5 geometry tools: Loop subdivision, symmetry, mesh boolean, terrain pro, SVG extrude, lithophane. */

/* ---------------------------------------------------------- Loop subdivision */
function v5LoopSubdivide(verts, tris) {
  const edgeKey = (a, b) => (a < b ? a + '_' + b : b + '_' + a);
  const edges = new Map();
  const nbr = verts.map(() => new Set());
  tris.forEach((t, ti) => {
    for (let i = 0; i < 3; i++) {
      const a = t[i], b = t[(i + 1) % 3], c = t[(i + 2) % 3];
      const k = edgeKey(a, b);
      let e = edges.get(k);
      if (!e) { e = { a, b, opp: [], idx: -1 }; edges.set(k, e); }
      e.opp.push(c);
      nbr[a].add(b); nbr[b].add(a);
    }
  });
  const out = verts.map((v, i) => {
    const ns = Array.from(nbr[i]);
    const boundary = ns.filter((n) => edges.get(edgeKey(i, n)).opp.length < 2);
    if (boundary.length >= 2) {
      const b0 = verts[boundary[0]], b1 = verts[boundary[1]];
      return [0, 1, 2].map((k) => v[k] * 0.75 + (b0[k] + b1[k]) * 0.125);
    }
    const n = ns.length;
    if (!n) return v.slice();
    const beta = n === 3 ? 3 / 16 : 3 / (8 * n);
    return [0, 1, 2].map((k) => v[k] * (1 - n * beta) + ns.reduce((s, q) => s + verts[q][k], 0) * beta);
  });
  for (const e of edges.values()) {
    const A = verts[e.a], B = verts[e.b];
    let p;
    if (e.opp.length >= 2) { const C = verts[e.opp[0]], D = verts[e.opp[1]]; p = [0, 1, 2].map((k) => 0.375 * (A[k] + B[k]) + 0.125 * (C[k] + D[k])); }
    else p = [0, 1, 2].map((k) => 0.5 * (A[k] + B[k]));
    e.idx = out.length; out.push(p);
  }
  const nt = [];
  for (const t of tris) {
    const m01 = edges.get(edgeKey(t[0], t[1])).idx, m12 = edges.get(edgeKey(t[1], t[2])).idx, m20 = edges.get(edgeKey(t[2], t[0])).idx;
    nt.push([t[0], m01, m20], [t[1], m12, m01], [t[2], m20, m12], [m01, m12, m20]);
  }
  return { verts: out, tris: nt };
}

function v5SubdivideModel(model, levels, opts) {
  const o = opts || {};
  const lv = clamp(Math.round(levels) || 1, 1, 4);
  const cap = v5Num(o.max_triangles, 150000, 1000, 400000);
  let applied = 0;
  const groups = model.groups.map((g) => {
    let w = v5Weld(g, 1e-4);
    for (let i = 0; i < lv; i++) {
      if (w.tris.length * 4 > cap) break;
      w = v5LoopSubdivide(w.verts, w.tris);
      applied = Math.max(applied, i + 1);
    }
    return v5GroupFromWelded(g, w.verts, w.tris, o.smooth !== false);
  });
  const res = Object.assign({}, model, { groups });
  v5Recalc(res);
  res.smooth = o.smooth !== false;
  res.v5_subdivision = applied;
  return res;
}

async function toolSubdivide(args, io) {
  const a = args || {};
  const src = await v5GetModel(a, io);
  const before = src.triangles;
  const model = v5SubdivideModel(src, v5Num(a.levels || a.level, 1, 1, 4), { smooth: a.smooth, max_triangles: a.max_triangles });
  model.name = (a.name || src.name) + ' (smooth)';
  const fin = await v5Finish(io, a, model, 'subdivide', { levels: model.v5_subdivision, triangles_before: before, triangles_after: model.triangles });
  return v5Result('blender_subdivide', model, fin, { subdivision: { requested: a.levels || 1, applied: model.v5_subdivision, triangles_before: before, triangles_after: model.triangles } },
    ['Use levels 1-2 for game assets; 3-4 only for renders/prints.', 'Run blender_lod afterwards if you need lighter versions.']);
}

/* ------------------------------------------------------------ plane clipping */
/* A triangle is {p:[[x,y,z]x3], n:[[nx,ny,nz]x3]}; plane {n:[nx,ny,nz], d} keeps dot(n,p)-d >= 0. */
function v5ClipTri(tri, plane, keepPositive) {
  const sgn = keepPositive ? 1 : -1;
  const dist = tri.p.map((p) => sgn * (vDot(plane.n, p) - plane.d));
  const inside = dist.map((d) => d >= -1e-9);
  const cnt = inside.filter(Boolean).length;
  if (cnt === 3) return [tri];
  if (cnt === 0) return [];
  const lerp = (i, j) => {
    const t = dist[i] / (dist[i] - dist[j]);
    return {
      p: [0, 1, 2].map((k) => tri.p[i][k] + (tri.p[j][k] - tri.p[i][k]) * t),
      n: [0, 1, 2].map((k) => tri.n[i][k] + (tri.n[j][k] - tri.n[i][k]) * t)
    };
  };
  const poly = [];
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3;
    if (inside[i]) poly.push({ p: tri.p[i], n: tri.n[i] });
    if (inside[i] !== inside[j]) poly.push(lerp(i, j));
  }
  const res = [];
  for (let i = 1; i < poly.length - 1; i++) res.push({ p: [poly[0].p, poly[i].p, poly[i + 1].p], n: [poly[0].n, poly[i].n, poly[i + 1].n] });
  return res;
}
function v5GroupTris(g) {
  const tris = [];
  for (let i = 0; i < g.indices.length; i += 3) {
    const ids = [g.indices[i], g.indices[i + 1], g.indices[i + 2]];
    tris.push({
      p: ids.map((id) => [g.positions[id * 3], g.positions[id * 3 + 1], g.positions[id * 3 + 2]]),
      n: ids.map((id) => [g.normals[id * 3], g.normals[id * 3 + 1], g.normals[id * 3 + 2]])
    });
  }
  return tris;
}
function v5TrisToGroup(src, tris) {
  const g = Object.assign({}, src, { positions: [], normals: [], indices: [], uvs: undefined });
  for (const t of tris) {
    const base = g.positions.length / 3;
    for (let k = 0; k < 3; k++) {
      g.positions.push(round(t.p[k][0], 5), round(t.p[k][1], 5), round(t.p[k][2], 5));
      g.normals.push(round(t.n[k][0], 4), round(t.n[k][1], 4), round(t.n[k][2], 4));
    }
    g.indices.push(base, base + 1, base + 2);
  }
  return g;
}

/* ------------------------------------------------------------------ symmetry */
function v5MirrorGroup(g, axis) {
  const ax = { x: 0, y: 1, z: 2 }[axis];
  const out = v5CloneGroup(g);
  for (let i = 0; i < out.positions.length; i += 3) { out.positions[i + ax] = -out.positions[i + ax]; out.normals[i + ax] = -out.normals[i + ax]; }
  for (let i = 0; i < out.indices.length; i += 3) { const t = out.indices[i + 1]; out.indices[i + 1] = out.indices[i + 2]; out.indices[i + 2] = t; }
  return out;
}
function v5AppendGroup(dst, src) {
  const base = dst.positions.length / 3;
  for (const v of src.positions) dst.positions.push(v);
  for (const v of src.normals) dst.normals.push(v);
  for (const i of src.indices) dst.indices.push(i + base);
  dst.uvs = undefined;
}

function v5Symmetry(model, opts) {
  const o = opts || {};
  const axis = ['x', 'y', 'z'].includes(String(o.axis).toLowerCase()) ? String(o.axis).toLowerCase() : 'x';
  const ax = { x: 0, y: 1, z: 2 }[axis];
  const keep = String(o.keep || o.side || 'positive').toLowerCase().startsWith('n') ? false : true;
  const center = o.center != null ? Number(o.center) : model.bounds.center[ax];
  const n = [0, 0, 0]; n[ax] = 1;
  const plane = { n, d: center };
  const mode = String(o.mode || 'half').toLowerCase();
  const groups = model.groups.map((g) => {
    // shift so the mirror plane passes through the origin of axis
    const shifted = v5CloneGroup(g);
    for (let i = ax; i < shifted.positions.length; i += 3) shifted.positions[i] -= center;
    const pl = { n, d: 0 };
    let base = shifted;
    if (mode === 'half') {
      const kept = [];
      for (const t of v5GroupTris(shifted)) kept.push(...v5ClipTri(t, pl, keep));
      base = v5TrisToGroup(shifted, kept);
    }
    const mirrored = v5MirrorGroup(base, axis);
    const res = v5CloneGroup(base);
    v5AppendGroup(res, mirrored);
    for (let i = ax; i < res.positions.length; i += 3) res.positions[i] = round(res.positions[i] + center, 5);
    return res;
  });
  const res = Object.assign({}, model, { groups });
  v5Recalc(res);
  return res;
}

async function toolSymmetry(args, io) {
  const a = args || {};
  const src = await v5GetModel(a, io);
  const model = v5Symmetry(src, { axis: a.axis, keep: a.keep, center: a.center, mode: a.mode });
  model.name = (a.name || src.name) + ' (symmetric)';
  const fin = await v5Finish(io, a, model, 'symmetry', { axis: a.axis || 'x', mode: a.mode || 'half' });
  return v5Result('blender_symmetry', model, fin, { symmetry: { axis: a.axis || 'x', mode: a.mode || 'half', triangles_before: src.triangles, triangles_after: model.triangles } },
    ['mode "half" keeps one side and mirrors it; mode "mirror" copies the whole model across the plane.']);
}

/* ------------------------------------------------------------------- boolean */
function v5CutterPlanes(shape, center, size) {
  const planes = [];
  const add = (n, d) => { const l = Math.hypot(n[0], n[1], n[2]) || 1; planes.push({ n: [n[0] / l, n[1] / l, n[2] / l], d: d / l }); };
  // planes with outward normals: inside = dot(n,p) - d <= 0
  const [cx, cy, cz] = center, [sx, sy, sz] = size;
  if (shape === 'sphere') {
    const r = Math.max(sx, sy, sz) / 2;
    const dirs = [];
    const rings = 7, segs = 12;
    for (let i = 0; i <= rings; i++) { const th = Math.PI * i / rings; for (let j = 0; j < (i === 0 || i === rings ? 1 : segs); j++) { const ph = (j / segs) * Math.PI * 2; dirs.push([Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]); } }
    for (const d of dirs) add(d, vDot(d, center) + r * 0.985);
  } else if (shape === 'cylinder') {
    const r = Math.max(sx, sz) / 2, seg = 16;
    for (let i = 0; i < seg; i++) { const a = (i / seg) * Math.PI * 2, d = [Math.cos(a), 0, Math.sin(a)]; add(d, vDot(d, center) + r * Math.cos(Math.PI / seg)); }
    add([0, 1, 0], cy + sy / 2); add([0, -1, 0], -(cy - sy / 2));
  } else {
    add([1, 0, 0], cx + sx / 2); add([-1, 0, 0], -(cx - sx / 2));
    add([0, 1, 0], cy + sy / 2); add([0, -1, 0], -(cy - sy / 2));
    add([0, 0, 1], cz + sz / 2); add([0, 0, -1], -(cz - sz / 2));
  }
  return planes;
}
/* returns {inside:[tris], outside:[tris]} for a convex volume given as planes (inside: dot(n,p)-d <= 0) */
function v5SplitByConvex(tris, planes) {
  const outside = [];
  let rem = tris;
  for (const pl of planes) {
    const nxt = [];
    for (const t of rem) {
      outside.push(...v5ClipTri(t, pl, true));   // beyond this plane => outside
      nxt.push(...v5ClipTri(t, pl, false));
    }
    rem = nxt;
  }
  return { inside: rem, outside };
}
function v5InsideModel(point, tris) {
  // ray cast along +x with parity
  let hits = 0;
  for (const t of tris) {
    const [a, b, c] = t.p;
    const e1 = vSub(b, a), e2 = vSub(c, a), dir = [1, 0.0001, 0.0002];
    const h = vCross(dir, e2), det = vDot(e1, h);
    if (Math.abs(det) < 1e-12) continue;
    const f = 1 / det, s = vSub(point, a), u = f * vDot(s, h);
    if (u < 0 || u > 1) continue;
    const q = vCross(s, e1), v = f * vDot(dir, q);
    if (v < 0 || u + v > 1) continue;
    if (f * vDot(e2, q) > 1e-7) hits++;
  }
  return hits % 2 === 1;
}
function v5BoxTris(center, size, flip) {
  const [cx, cy, cz] = center, [hx, hy, hz] = [size[0] / 2, size[1] / 2, size[2] / 2];
  const P = (x, y, z) => [cx + x * hx, cy + y * hy, cz + z * hz];
  const faces = [[[1, 0, 0], [P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), P(1, -1, 1)]], [[-1, 0, 0], [P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1), P(-1, -1, -1)]],
    [[0, 1, 0], [P(-1, 1, -1), P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1)]], [[0, -1, 0], [P(-1, -1, 1), P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1)]],
    [[0, 0, 1], [P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1)]], [[0, 0, -1], [P(1, -1, -1), P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1)]]];
  const tris = [];
  for (const [n0, q] of faces) {
    const n = flip ? [-n0[0], -n0[1], -n0[2]] : n0;
    const quad = flip ? [q[0], q[3], q[2], q[1]] : q;
    tris.push({ p: [quad[0], quad[1], quad[2]], n: [n, n, n] }, { p: [quad[0], quad[2], quad[3]], n: [n, n, n] });
  }
  return tris;
}
function v5SubdivTris(tris, times) {
  let cur = tris;
  for (let k = 0; k < times; k++) {
    const nxt = [];
    for (const t of cur) {
      const m = (i, j) => ({ p: [0, 1, 2].map((q) => (t.p[i][q] + t.p[j][q]) / 2), n: t.n[i] });
      const m01 = m(0, 1), m12 = m(1, 2), m20 = m(2, 0);
      const T = (a, b, c) => ({ p: [a.p, b.p, c.p], n: [a.n, b.n, c.n] });
      const A = { p: t.p[0], n: t.n[0] }, B = { p: t.p[1], n: t.n[1] }, C = { p: t.p[2], n: t.n[2] };
      nxt.push(T(A, m01, m20), T(B, m12, m01), T(C, m20, m12), T(m01, m12, m20));
    }
    cur = nxt;
  }
  return cur;
}

function v5BooleanCut(model, cutter, op, caps) {
  const planes = v5CutterPlanes(cutter.shape, cutter.center, cutter.size);
  const keepInside = op === 'intersect';
  const allTris = [];
  const groups = model.groups.map((g) => {
    const tris = v5GroupTris(g);
    allTris.push(...tris);
    const sp = v5SplitByConvex(tris, planes);
    return v5TrisToGroup(g, keepInside ? sp.inside : sp.outside);
  });
  if (caps && op === 'subtract' && cutter.shape === 'box') {
    // cap: cutter surface inside the model, facing into the hole
    const capTris = v5SubdivTris(v5BoxTris(cutter.center, cutter.size, true), 3).filter((t) => {
      const c = [0, 1, 2].map((k) => (t.p[0][k] + t.p[1][k] + t.p[2][k]) / 3);
      return v5InsideModel(c, allTris);
    });
    if (capTris.length) {
      const first = groups[0];
      const cap = v5TrisToGroup(Object.assign({}, first, { name: 'cut_surface' }), capTris);
      groups.push(cap);
    }
  }
  const res = Object.assign({}, model, { groups: groups.filter((g) => g.indices.length) });
  v5Recalc(res);
  return res;
}

async function toolBoolean(args, io) {
  const a = args || {};
  const op = ['union', 'subtract', 'intersect'].includes(String(a.operation || a.op || 'subtract').toLowerCase()) ? String(a.operation || a.op || 'subtract').toLowerCase() : 'subtract';
  const base = await v5GetModel(a, io);
  let model, detail = {};
  if (op === 'union' || a.file_path_b || a.prompt_b || a.kind_b) {
    const other = await v5GetModel({ file_path: a.file_path_b, prompt: a.prompt_b, kind: a.kind_b, color: a.color_b }, io);
    const off = Array.isArray(a.offset) ? a.offset.map(Number) : [0, 0, 0];
    const groups = base.groups.map(v5CloneGroup);
    for (const g of other.groups) {
      const c = v5CloneGroup(g);
      for (let i = 0; i < c.positions.length; i += 3) { c.positions[i] += off[0] || 0; c.positions[i + 1] += off[1] || 0; c.positions[i + 2] += off[2] || 0; }
      c.name = (g.name || 'part') + '_b';
      groups.push(c);
    }
    model = Object.assign({}, base, { groups });
    v5Recalc(model);
    detail = { merged_groups: groups.length };
    if (op !== 'union') {
      const bb = other.bounds;
      const cut = v5BooleanCut(base, { shape: 'box', center: bb.center.map((v, i) => v + (off[i] || 0)), size: bb.size }, op, a.caps !== false);
      model = cut; detail = { cutter: 'bounding box of second model (approximation)' };
    }
  } else {
    const b = base.bounds;
    const shape = ['box', 'sphere', 'cylinder'].includes(String(a.shape).toLowerCase()) ? String(a.shape).toLowerCase() : 'box';
    const center = Array.isArray(a.center) ? a.center.map(Number) : b.center.slice();
    const size = Array.isArray(a.size) ? a.size.map(Number) : b.size.map((v) => v * 0.4);
    model = v5BooleanCut(base, { shape, center, size }, op, a.caps !== false);
    detail = { shape, center, size };
  }
  model.name = (a.name || base.name) + ' (' + op + ')';
  const py = [
    'import bpy', '# Exact boolean in Blender: select target object, then run this.',
    'obj = bpy.context.active_object',
    'mod = obj.modifiers.new("ForgeBoolean", "BOOLEAN")',
    'mod.operation = "' + (op === 'subtract' ? 'DIFFERENCE' : op === 'union' ? 'UNION' : 'INTERSECT') + '"',
    'mod.solver = "EXACT"', '# mod.object = bpy.data.objects["Cutter"]', ''
  ].join('\n');
  const fin = await v5Finish(io, a, model, 'boolean', { operation: op, detail }, { extra: {} });
  fin.files.boolean_blender_py = await writeText(io, fin.dir + '/boolean-exact.py', py);
  return v5Result('blender_boolean', model, fin, { boolean: Object.assign({ operation: op, triangles_before: base.triangles, triangles_after: model.triangles }, detail),
    note: 'Mesh-level boolean (triangles are clipped against the cutter). For topology-exact CSG use boolean-exact.py in Blender.' },
    ['Pass shape (box|sphere|cylinder), center and size [x,y,z] for subtract/intersect, or file_path_b / prompt_b for union.']);
}

/* ----------------------------------------------------------- terrain pro */
function v5HeightsPro(n, o) {
  const rnd = v5Rng(o.seed == null ? 1234 : o.seed);
  const seedI = Math.floor(rnd() * 1e6);
  const h = new Float32Array(n * n);
  const scale = v5Num(o.frequency, 3, 0.5, 12), ridged = String(o.style || '').toLowerCase() === 'mountains' || o.ridged;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u = i / (n - 1), v = j / (n - 1);
    let e = v5Fbm(u * scale, v * scale, 0, seedI, 5);
    if (ridged) e = 1 - Math.abs(e * 2 - 1);
    if (o.island) { const dx = u - 0.5, dy = v - 0.5, d = Math.sqrt(dx * dx + dy * dy) * 2; e = e * Math.max(0, 1 - Math.pow(d, 2.2)) ; }
    h[j * n + i] = e;
  }
  let mn = Infinity, mx = -Infinity;
  for (const x of h) { if (x < mn) mn = x; if (x > mx) mx = x; }
  for (let i = 0; i < h.length; i++) h[i] = (h[i] - mn) / Math.max(1e-6, mx - mn);
  return h;
}
function v5Erode(h, n, iterations, rndSeed) {
  const rnd = v5Rng(rndSeed);
  // thermal erosion
  const talus = 0.012;
  for (let it = 0; it < iterations; it++) {
    for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) {
      const c = j * n + i;
      let maxd = 0, tgt = -1;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const q = (j + dy) * n + (i + dx), d = h[c] - h[q];
        if (d > maxd) { maxd = d; tgt = q; }
      }
      if (tgt >= 0 && maxd > talus) { const m = (maxd - talus) * 0.4; h[c] -= m; h[tgt] += m; }
    }
  }
  // droplets (hydraulic-lite)
  const drops = Math.round(n * n * 0.6);
  for (let k = 0; k < drops; k++) {
    let x = 1 + Math.floor(rnd() * (n - 2)), y = 1 + Math.floor(rnd() * (n - 2)), sed = 0;
    for (let s = 0; s < 24; s++) {
      const c = y * n + x;
      let best = c, bh = h[c];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        const xx = x + dx, yy = y + dy;
        if (xx < 1 || yy < 1 || xx >= n - 1 || yy >= n - 1) continue;
        if (h[yy * n + xx] < bh) { bh = h[yy * n + xx]; best = yy * n + xx; }
      }
      if (best === c) { h[c] += sed; break; }
      const take = Math.min(0.0025, (h[c] - bh) * 0.3);
      h[c] -= take; sed += take * 0.9;
      x = best % n; y = Math.floor(best / n);
    }
  }
  return h;
}

async function toolTerrainPro(args, io) {
  const a = args || {};
  const n = Math.round(v5Num(a.resolution, 72, 16, 160));
  const worldW = v5Num(a.terrain_size, 24, 1, 500), heightM = v5Num(a.height_m, 5, 0.1, 200);
  let heights;
  let source = { type: 'procedural', seed: a.seed == null ? 1234 : a.seed };
  const imagePath = String(a.file_path || a.heightmap || '').trim();
  if (imagePath) {
    const img = decodeHeightImage(await readBytesForZip(io, imagePath), imagePath);
    heights = Float32Array.from(sampleLuminanceGrid(img.lum, img.width, img.height, n));
    source = { type: 'image', file: imagePath };
  } else heights = v5HeightsPro(n, a);
  const erosion = Math.round(v5Num(a.erosion, 0, 0, 40));
  if (erosion) v5Erode(heights, n, erosion, a.seed);
  const terraces = Math.round(v5Num(a.terraces, 0, 0, 24));
  if (terraces) for (let i = 0; i < heights.length; i++) { const s = heights[i] * terraces, f = Math.floor(s); heights[i] = (f + Math.pow(s - f, 2.2)) / terraces; }
  let mn = Infinity, mx = -Infinity;
  for (const v of heights) { if (v < mn) mn = v; if (v > mx) mx = v; }
  for (let i = 0; i < heights.length; i++) heights[i] = (heights[i] - mn) / Math.max(1e-6, mx - mn);
  const model = buildHeightfieldModel(Array.from(heights), n, { width_m: worldW, depth_m: worldW, height_m: heightM, color_mode: 'biome', name: a.name || 'Terrain Pro', format: 'terrain-pro', note: 'Terrain Pro ' + n + 'x' + n });
  const water = a.water_level != null ? clamp(Number(a.water_level), 0, 0.95) : (a.island ? 0.18 : 0);
  if (water > 0) {
    const y = round(water * heightM, 4), h2 = worldW / 2;
    const g = v5NewGroup('water', a.water_color || '#2E86C1', { metallic: 0.1, roughness: 0.08, alpha: 0.62 });
    v5Soup(g).quad([-h2, y, -h2], [-h2, y, h2], [h2, y, h2], [h2, y, -h2], [0, 1, 0]);
    model.groups.push(g);
    v5Recalc(model);
  }
  const fin = await v5Finish(io, a, model, 'terrain-pro', { source, grid: n, erosion, terraces, water_level: water, island: !!a.island });
  return v5Result('blender_terrainpro', model, fin, { terrain: { source, grid: n, erosion, terraces, water_level: water, height_m: heightM } },
    ['Try style:"mountains", island:true, erosion:12, terraces:6 or water_level:0.3.', 'Import model.glb into Godot/Unity as a landscape mesh.']);
}

/* ---------------------------------------------------------------- SVG → 3D */
function v5SvgColor(s) { const c = String(s || '').trim(); return /^#[0-9a-f]{3,8}$/i.test(c) ? (c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c.slice(0, 7)) : (NAMED_COLORS[c.toLowerCase()] || null); }

function v5ParsePath(d, tol) {
  const toks = String(d || '').match(/[a-zA-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [];
  const subs = []; let cur = null, x = 0, y = 0, sx = 0, sy = 0, i = 0, cmd = '', lastC = null, lastQ = null;
  const num = () => parseFloat(toks[i++]);
  const push = (px, py) => { if (!cur) { cur = []; subs.push(cur); } cur.push([px, py]); };
  const bez = (p0, p1, p2, p3) => { const steps = 14; for (let k = 1; k <= steps; k++) { const t = k / steps, u = 1 - t; push(u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]); } };
  const quad = (p0, p1, p2) => { const steps = 10; for (let k = 1; k <= steps; k++) { const t = k / steps, u = 1 - t; push(u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]); } };
  const arc = (x0, y0, rx, ry, rot, la, sw, x1, y1) => {
    if (!rx || !ry) { push(x1, y1); return; }
    rx = Math.abs(rx); ry = Math.abs(ry); const phi = rot * Math.PI / 180, cp = Math.cos(phi), sp = Math.sin(phi);
    const dx = (x0 - x1) / 2, dy = (y0 - y1) / 2, xp = cp * dx + sp * dy, yp = -sp * dx + cp * dy;
    const lam = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry); if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
    const sq = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp) / (rx * rx * yp * yp + ry * ry * xp * xp))) * (la === sw ? -1 : 1);
    const cxp = sq * rx * yp / ry, cyp = -sq * ry * xp / rx, cx = cp * cxp - sp * cyp + (x0 + x1) / 2, cy = sp * cxp + cp * cyp + (y0 + y1) / 2;
    const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    const th1 = ang(1, 0, (xp - cxp) / rx, (yp - cyp) / ry); let dth = ang((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
    if (!sw && dth > 0) dth -= Math.PI * 2; if (sw && dth < 0) dth += Math.PI * 2;
    const steps = Math.max(6, Math.ceil(Math.abs(dth) / 0.3));
    for (let k = 1; k <= steps; k++) { const t = th1 + dth * k / steps; push(cp * rx * Math.cos(t) - sp * ry * Math.sin(t) + cx, sp * rx * Math.cos(t) + cp * ry * Math.sin(t) + cy); }
  };
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    if (C === 'Z') { if (cur && cur.length) { cur.closed = true; x = sx; y = sy; } cur = null; lastC = lastQ = null; continue; }
    if (C === 'M') { let nx = num(), ny = num(); if (rel) { nx += x; ny += y; } x = sx = nx; y = sy = ny; cur = null; push(x, y); cmd = rel ? 'l' : 'L'; lastC = lastQ = null; }
    else if (C === 'L') { let nx = num(), ny = num(); if (rel) { nx += x; ny += y; } x = nx; y = ny; push(x, y); lastC = lastQ = null; }
    else if (C === 'H') { let nx = num(); if (rel) nx += x; x = nx; push(x, y); lastC = lastQ = null; }
    else if (C === 'V') { let ny = num(); if (rel) ny += y; y = ny; push(x, y); lastC = lastQ = null; }
    else if (C === 'C') { let a1 = num(), b1 = num(), a2 = num(), b2 = num(), nx = num(), ny = num(); if (rel) { a1 += x; b1 += y; a2 += x; b2 += y; nx += x; ny += y; } bez([x, y], [a1, b1], [a2, b2], [nx, ny]); lastC = [a2, b2]; lastQ = null; x = nx; y = ny; }
    else if (C === 'S') { let a2 = num(), b2 = num(), nx = num(), ny = num(); if (rel) { a2 += x; b2 += y; nx += x; ny += y; } const a1 = lastC ? 2 * x - lastC[0] : x, b1 = lastC ? 2 * y - lastC[1] : y; bez([x, y], [a1, b1], [a2, b2], [nx, ny]); lastC = [a2, b2]; lastQ = null; x = nx; y = ny; }
    else if (C === 'Q') { let a1 = num(), b1 = num(), nx = num(), ny = num(); if (rel) { a1 += x; b1 += y; nx += x; ny += y; } quad([x, y], [a1, b1], [nx, ny]); lastQ = [a1, b1]; lastC = null; x = nx; y = ny; }
    else if (C === 'T') { let nx = num(), ny = num(); if (rel) { nx += x; ny += y; } const a1 = lastQ ? 2 * x - lastQ[0] : x, b1 = lastQ ? 2 * y - lastQ[1] : y; quad([x, y], [a1, b1], [nx, ny]); lastQ = [a1, b1]; lastC = null; x = nx; y = ny; }
    else if (C === 'A') { const rx = num(), ry = num(), rot = num(), la = num(), sw = num(); let nx = num(), ny = num(); if (rel) { nx += x; ny += y; } arc(x, y, rx, ry, rot, la, sw, nx, ny); x = nx; y = ny; lastC = lastQ = null; }
    else { i++; }
  }
  return subs.filter((s) => s.length >= 3).map((s) => { const out = s.filter((p, k) => k === 0 || Math.hypot(p[0] - s[k - 1][0], p[1] - s[k - 1][1]) > 1e-6); if (out.length > 1 && Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) < 1e-6) out.pop(); return out; }).filter((s) => s.length >= 3);
}

function v5ParseSvg(text) {
  const shapes = [];
  const re = /<(path|rect|circle|ellipse|polygon|polyline)\b([^>]*)>/gi; let m;
  const attr = (s, n) => { const r = new RegExp('(?:^|\\s)' + n + '\\s*=\\s*["\']([^"\']*)["\']', 'i').exec(s); return r ? r[1] : null; };
  const styleFill = (s) => { const st = attr(s, 'style'); if (st) { const f = /fill\s*:\s*([^;]+)/i.exec(st); if (f) return f[1]; } return attr(s, 'fill'); };
  while ((m = re.exec(text))) {
    const tag = m[1].toLowerCase(), at = m[2]; let rings = [];
    const f = styleFill(at); if (f && /^none$/i.test(f.trim())) continue;
    const n = (k, d) => { const v = parseFloat(attr(at, k)); return Number.isFinite(v) ? v : (d || 0); };
    if (tag === 'path') rings = v5ParsePath(attr(at, 'd'));
    else if (tag === 'rect') { const x = n('x'), y = n('y'), w = n('width'), h = n('height'); rings = [[[x, y], [x + w, y], [x + w, y + h], [x, y + h]]]; }
    else if (tag === 'circle' || tag === 'ellipse') { const cx = n('cx'), cy = n('cy'), rx = tag === 'circle' ? n('r') : n('rx'), ry = tag === 'circle' ? n('r') : n('ry'); const r = []; for (let k = 0; k < 40; k++) { const t = k / 40 * Math.PI * 2; r.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); } rings = [r]; }
    else { const nums = (attr(at, 'points') || '').match(/-?\d*\.?\d+/g) || []; const r = []; for (let k = 0; k + 1 < nums.length; k += 2) r.push([parseFloat(nums[k]), parseFloat(nums[k + 1])]); if (r.length >= 3) rings = [r]; }
    if (rings.length) shapes.push({ rings, fill: v5SvgColor(f) || null });
  }
  return shapes;
}

function v5Area(r) { let s = 0; for (let i = 0; i < r.length; i++) { const j = (i + 1) % r.length; s += r[i][0] * r[j][1] - r[j][0] * r[i][1]; } return s / 2; }
function v5PointInPoly(p, r) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { if (((r[i][1] > p[1]) !== (r[j][1] > p[1])) && (p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0])) c = !c; } return c; }
function v5SegInt(a, b, c, d) {
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const d1 = o(c, d, a), d2 = o(c, d, b), d3 = o(a, b, c), d4 = o(a, b, d);
  return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0)) && d1 * d2 !== 0 && d3 * d4 !== 0;
}
/* triangulate polygon with holes (outer CCW, holes CW). returns {points, tris} */
function v5Triangulate(outer, holes) {
  let ring = outer.slice();
  const edgesOf = (r) => r.map((p, i) => [p, r[(i + 1) % r.length]]);
  const allHoles = holes.slice().sort((a, b) => Math.max(...b.map((p) => p[0])) - Math.max(...a.map((p) => p[0])));
  const others = [outer].concat(holes);
  for (const hole of allHoles) {
    let hi = 0; for (let i = 1; i < hole.length; i++) if (hole[i][0] > hole[hi][0]) hi = i;
    const M = hole[hi];
    const cand = ring.map((p, i) => ({ i, d: Math.hypot(p[0] - M[0], p[1] - M[1]) })).sort((a, b) => a.d - b.d);
    let pick = cand[0].i;
    for (const c of cand) {
      const P = ring[c.i]; let ok = true;
      for (const r of others) { for (const [e0, e1] of edgesOf(r)) { if (e0 === P || e1 === P || e0 === M || e1 === M) continue; if (v5SegInt(P, M, e0, e1)) { ok = false; break; } } if (!ok) break; }
      if (ok) { pick = c.i; break; }
    }
    const nh = []; for (let k = 0; k <= hole.length; k++) nh.push(hole[(hi + k) % hole.length]);
    ring = ring.slice(0, pick + 1).concat(nh, [ring[pick]], ring.slice(pick + 1));
  }
  // ear clipping on merged ring (with duplicated bridge vertices allowed)
  const pts = ring, idx = pts.map((_, i) => i), tris = [];
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const inTri = (p, a, b, c) => cross(a, b, p) >= -1e-12 && cross(b, c, p) >= -1e-12 && cross(c, a, p) >= -1e-12;
  let guard = idx.length * idx.length + 10;
  while (idx.length > 3 && guard-- > 0) {
    let clipped = false;
    for (let k = 0; k < idx.length; k++) {
      const ia = idx[(k + idx.length - 1) % idx.length], ib = idx[k], ic = idx[(k + 1) % idx.length];
      const a = pts[ia], b = pts[ib], c = pts[ic];
      if (cross(a, b, c) <= 1e-12) continue;
      let ear = true;
      for (const j of idx) { if (j === ia || j === ib || j === ic) continue; const p = pts[j]; if ((p[0] === a[0] && p[1] === a[1]) || (p[0] === b[0] && p[1] === b[1]) || (p[0] === c[0] && p[1] === c[1])) continue; if (inTri(p, a, b, c)) { ear = false; break; } }
      if (ear) { tris.push([ia, ib, ic]); idx.splice(k, 1); clipped = true; break; }
    }
    if (!clipped) { const k = 1; tris.push([idx[0], idx[k], idx[2]]); idx.splice(k, 1); }
  }
  if (idx.length === 3) tris.push([idx[0], idx[1], idx[2]]);
  return { points: pts, tris };
}

function v5ExtrudeShapes(shapes, opts) {
  const o = opts || {};
  const depth = v5Num(o.depth, 0.3, 0.01, 5), size = v5Num(o.size, 2, 0.1, 50);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const s of shapes) for (const r of s.rings) for (const p of r) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
  const sc = size / Math.max(1e-6, Math.max(maxX - minX, maxY - minY)), cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const T = (p) => [(p[0] - cx) * sc, -(p[1] - cy) * sc];
  const byColor = new Map();
  const defColor = normalizeColorInput(o.color) || '#F28C28';
  let triCount = 0;
  for (const sh of shapes) {
    const rings = sh.rings.map((r) => r.map(T)).filter((r) => Math.abs(v5Area(r)) > 1e-9);
    if (!rings.length) continue;
    // nesting depth by containment (even-odd): depth 0 = outer, 1 = hole, 2 = island ...
    const info = rings.map((r, i) => ({ r, depth: rings.reduce((c, q, j) => c + (i !== j && Math.abs(v5Area(q)) > Math.abs(v5Area(r)) && v5PointInPoly(r[0], q) ? 1 : 0), 0) }));
    const outers = info.filter((x) => x.depth % 2 === 0);
    const color = o.color ? defColor : (sh.fill || defColor);
    if (!byColor.has(color)) byColor.set(color, v5NewGroup('svg_' + color.slice(1), color, { metallic: 0.15, roughness: 0.55 }));
    const g = byColor.get(color), soup = v5Soup(g);
    for (const out of outers) {
      const holes = info.filter((x) => x.depth === out.depth + 1 && v5PointInPoly(x.r[0], out.r)).map((x) => (v5Area(x.r) > 0 ? x.r.slice().reverse() : x.r.slice()));
      const outer = v5Area(out.r) < 0 ? out.r.slice().reverse() : out.r.slice();
      const tri = v5Triangulate(outer, holes);
      const z0 = -depth / 2, z1 = depth / 2;
      for (const t of tri.tris) {
        const [A, B, C] = t.map((k) => tri.points[k]);
        soup.tri([A[0], A[1], z1], [B[0], B[1], z1], [C[0], C[1], z1], [0, 0, 1]);
        soup.tri([A[0], A[1], z0], [C[0], C[1], z0], [B[0], B[1], z0], [0, 0, -1]);
        triCount += 2;
      }
      for (const ring of [outer].concat(holes)) for (let k = 0; k < ring.length; k++) {
        const p = ring[k], q = ring[(k + 1) % ring.length];
        soup.quad([p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1], null);
        triCount += 2;
      }
    }
  }
  return { groups: Array.from(byColor.values()), triCount, scale: sc };
}

async function toolSvg3d(args, io) {
  const a = args || {};
  let text = String(a.svg || '').trim();
  const fp = String(a.file_path || '').trim();
  if (!text && fp) text = await v5ReadText(io, fp);
  if (!text) throw new Error('Provide svg (markup text) or file_path to an .svg file.');
  const shapes = v5ParseSvg(text);
  if (!shapes.length) throw new Error('No usable shapes found in the SVG (supported: path, rect, circle, ellipse, polygon, polyline).');
  const ex = v5ExtrudeShapes(shapes, { depth: a.depth, size: a.size, color: a.color });
  if (!ex.groups.length) throw new Error('SVG shapes produced no geometry.');
  const model = v5ModelFromGroups(a.name || 'SVG Extrude', ex.groups, { imported_source: { format: 'svg', note: 'Extruded SVG shapes' } });
  const fin = await v5Finish(io, a, model, 'svg3d', { shapes: shapes.length, depth: a.depth || 0.3 });
  return v5Result('blender_svg3d', model, fin, { svg: { shapes: shapes.length, colors: ex.groups.length } },
    ['Set depth for thickness, size for the longest side in metres, color to force one colour.', 'Holes (even-odd) are kept, so letters and logos extrude correctly.']);
}

/* ------------------------------------------------------------- lithophane */
async function toolLithophane(args, io) {
  const a = args || {};
  const fp = String(a.file_path || a.image || '').trim();
  if (!fp) throw new Error('Provide file_path to a PNG photo.');
  const img = decodeHeightImage(await readBytesForZip(io, fp), fp);
  const nx = Math.round(v5Num(a.resolution, 120, 24, 220)), ny = Math.max(8, Math.round(nx * img.height / img.width));
  const W = v5Num(a.width_m, 0.1, 0.02, 1), Hh = W * img.height / img.width;
  const tMin = v5Num(a.min_thickness_mm, 0.8, 0.3, 5) / 1000, tMax = v5Num(a.max_thickness_mm, 3.2, 0.6, 12) / 1000;
  const lum = (x, y) => {
    const px = clamp(x * (img.width - 1), 0, img.width - 1), py = clamp(y * (img.height - 1), 0, img.height - 1);
    const x0 = Math.floor(px), y0 = Math.floor(py), x1 = Math.min(img.width - 1, x0 + 1), y1 = Math.min(img.height - 1, y0 + 1);
    const fx = px - x0, fy = py - y0, L = img.lum;
    return (L[y0 * img.width + x0] * (1 - fx) + L[y0 * img.width + x1] * fx) * (1 - fy) + (L[y1 * img.width + x0] * (1 - fx) + L[y1 * img.width + x1] * fx) * fy;
  };
  const invert = a.invert === true;
  const g = v5NewGroup('lithophane', normalizeColorInput(a.color) || '#F4F1EA', { metallic: 0, roughness: 0.85, alpha: 1 });
  const soup = v5Soup(g);
  const P = (i, j) => { const u = i / (nx - 1), v = j / (ny - 1); const l = lum(u, v); const t = tMin + (invert ? l : 1 - l) * (tMax - tMin); return { x: (u - 0.5) * W, y: (0.5 - v) * Hh, t }; };
  const grid = []; for (let j = 0; j < ny; j++) { const row = []; for (let i = 0; i < nx; i++) row.push(P(i, j)); grid.push(row); }
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a0 = grid[j][i], b0 = grid[j][i + 1], c0 = grid[j + 1][i + 1], d0 = grid[j + 1][i];
    soup.quad([a0.x, a0.y, a0.t], [d0.x, d0.y, d0.t], [c0.x, c0.y, c0.t], [b0.x, b0.y, b0.t]);          // relief side (+z)
    soup.quad([a0.x, a0.y, 0], [b0.x, b0.y, 0], [c0.x, c0.y, 0], [d0.x, d0.y, 0], [0, 0, -1]);          // flat back
  }
  const wall = (p, q, n) => soup.quad([p.x, p.y, 0], [q.x, q.y, 0], [q.x, q.y, q.t], [p.x, p.y, p.t], n);
  for (let i = 0; i < nx - 1; i++) { wall(grid[0][i], grid[0][i + 1], [0, 1, 0]); wall(grid[ny - 1][i + 1], grid[ny - 1][i], [0, -1, 0]); }
  for (let j = 0; j < ny - 1; j++) { wall(grid[j + 1][0], grid[j][0], [-1, 0, 0]); wall(grid[j][nx - 1], grid[j + 1][nx - 1], [1, 0, 0]); }
  const groups = [g];
  if (a.frame !== false) {
    const fw = W * 0.06, fg = v5NewGroup('frame', '#3A2E24', { metallic: 0.1, roughness: 0.6 }), fs = v5Soup(fg), ft = tMax + 0.002;
    const box = (cx, cy, sx, sy) => { const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2;
      fs.quad([x0, y0, ft], [x1, y0, ft], [x1, y1, ft], [x0, y1, ft], [0, 0, 1]); fs.quad([x0, y0, 0], [x0, y1, 0], [x1, y1, 0], [x1, y0, 0], [0, 0, -1]);
      fs.quad([x0, y1, 0], [x0, y1, ft], [x1, y1, ft], [x1, y1, 0], [0, 1, 0]); fs.quad([x0, y0, 0], [x1, y0, 0], [x1, y0, ft], [x0, y0, ft], [0, -1, 0]);
      fs.quad([x0, y0, 0], [x0, y0, ft], [x0, y1, ft], [x0, y1, 0], [-1, 0, 0]); fs.quad([x1, y0, 0], [x1, y1, 0], [x1, y1, ft], [x1, y0, ft], [1, 0, 0]); };
    box(0, Hh / 2 + fw / 2, W + fw * 2, fw); box(0, -Hh / 2 - fw / 2, W + fw * 2, fw); box(-W / 2 - fw / 2, 0, fw, Hh); box(W / 2 + fw / 2, 0, fw, Hh);
    groups.push(fg);
  }
  const model = v5ModelFromGroups(a.name || 'Lithophane', groups, { imported_source: { format: 'lithophane', file: fp, note: 'Thickness follows image darkness.' } });
  const fin = await v5Finish(io, a, model, 'lithophane', { source: fp, grid: [nx, ny], thickness_mm: [tMin * 1000, tMax * 1000], width_m: W });
  return v5Result('blender_lithophane', model, fin, { lithophane: { grid: [nx, ny], width_m: W, height_m: round(Hh, 4), thickness_mm: [round(tMin * 1000, 2), round(tMax * 1000, 2)] } },
    ['Print the STL in white/translucent filament, flat side down, and back-light it.', 'Dark image areas are thick (block light); bright areas are thin.']);
}

/* ------------------------------------------------------------ building tool */
async function toolBuilding(args, io) {
  const a = args || {};
  const opts = {};
  for (const k of ['floors', 'bays', 'width', 'depth', 'floor_height', 'roof', 'window_style', 'door_style', 'balcony', 'chimney']) if (a[k] != null) opts[k] = a[k];
  const model = buildModel({ prompt: a.prompt || 'building', kind: 'building', color: a.color, accent_color: a.accent_color, name: a.name, building: opts, scale: a.scale });
  const fin = await v5Finish(io, a, model, 'building', { options: opts });
  return v5Result('blender_building', model, fin, { building: opts },
    ['roof: flat|gable|hip|pyramid|shed|dome|tower. window_style: square|arched|round|shutters|slit|bay|none. door_style: single|double|arched|garage|none.']);
}
