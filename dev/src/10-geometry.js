/* ===== 10-geometry.js ===== */

/* Geometry core. Y-up, right-handed, metres. Blender conversion happens on export. */

function vAdd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function vSub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function vMul(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
function vDot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function vCross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function vLen(a) { return Math.sqrt(vDot(a, a)); }
function vNorm(a) { const l = vLen(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function vAvg(list) {
  const out = [0, 0, 0];
  for (const p of list) { out[0] += p[0]; out[1] += p[1]; out[2] += p[2]; }
  const n = list.length || 1;
  return [out[0] / n, out[1] / n, out[2] / n];
}
function rotatePoint(p, rot) {
  let x = p[0], y = p[1], z = p[2];
  const rx = (rot && rot[0]) || 0, ry = (rot && rot[1]) || 0, rz = (rot && rot[2]) || 0;
  if (rx) { const c = Math.cos(rx), s = Math.sin(rx); const ny = y * c - z * s, nz = y * s + z * c; y = ny; z = nz; }
  if (ry) { const c = Math.cos(ry), s = Math.sin(ry); const nx = x * c + z * s, nz = -x * s + z * c; x = nx; z = nz; }
  if (rz) { const c = Math.cos(rz), s = Math.sin(rz); const nx = x * c - y * s, ny = x * s + y * c; x = nx; y = ny; }
  return [x, y, z];
}

class Mesh {
  constructor(material) {
    this.material = material;
    this.pos = [];
    this.nrm = [];
    this.idx = [];
  }
  vert(p, n) {
    const i = this.pos.length / 3;
    this.pos.push(round(p[0], 5), round(p[1], 5), round(p[2], 5));
    this.nrm.push(round(n[0], 5), round(n[1], 5), round(n[2], 5));
    return i;
  }
  triN(a, b, c, na, nb, nc) {
    const i0 = this.vert(a, na), i1 = this.vert(b, nb), i2 = this.vert(c, nc);
    this.idx.push(i0, i1, i2);
  }
  quadN(a, b, c, d, na, nb, nc, nd) {
    const i0 = this.vert(a, na), i1 = this.vert(b, nb), i2 = this.vert(c, nc), i3 = this.vert(d, nd);
    this.idx.push(i0, i1, i2, i0, i2, i3);
  }
}

function triFlat(m, a, b, c, normal) {
  let n = normal;
  if (!n) {
    n = vNorm(vCross(vSub(b, a), vSub(c, a)));
  } else {
    const fn = vNorm(vCross(vSub(b, a), vSub(c, a)));
    if (vDot(fn, n) < 0) { const t = b; b = c; c = t; }
  }
  m.triN(a, b, c, n, n, n);
}
function quadFlat(m, a, b, c, d, normal) {
  let n = normal;
  if (!n) {
    n = vNorm(vCross(vSub(b, a), vSub(c, a)));
  } else {
    const fn = vNorm(vCross(vSub(b, a), vSub(c, a)));
    if (vDot(fn, n) < 0) { const t = b; b = d; d = t; }
  }
  m.quadN(a, b, c, d, n, n, n, n);
  // One quad stores 4 vertices, but normals are flat; triangles reuse them.
}
function faceOut(m, pts, inside) {
  if (pts.length < 3) return;
  const n = vNorm(vCross(vSub(pts[1], pts[0]), vSub(pts[2], pts[0])));
  const c = vAvg(pts);
  const outward = vDot(n, vSub(c, inside)) >= 0 ? n : vMul(n, -1);
  if (pts.length === 3) {
    triFlat(m, pts[0], pts[1], pts[2], outward);
  } else {
    // Fan triangulation keeps arbitrary polygons simple and closed.
    for (let i = 1; i < pts.length - 1; i++) triFlat(m, pts[0], pts[i], pts[i + 1], outward);
  }
}

class Scene {
  constructor(spec) {
    this.spec = spec;
    this.materials = buildMaterials(spec);
    this.meshes = new Map();
  }
  mesh(key) {
    const k = this.materials[key] ? key : 'paint';
    if (!this.meshes.has(k)) this.meshes.set(k, new Mesh(k));
    return this.meshes.get(k);
  }
  box(key, center, size, rot) {
    const bevel = this.spec && this.spec.bevel;
    if (bevel) addBeveledBox(this.mesh(key), center, size, rot, Number(bevel) * Math.min(size[0], size[1], size[2]));
    else addBox(this.mesh(key), center, size, rot);
  }
  cylinder(key, center, radius, height, axis, segments, opts) {
    addCylinder(this.mesh(key), center, radius, height, axis, segments, opts);
  }
  sphere(key, center, radius, segments, rings, opts) {
    addSphere(this.mesh(key), center, radius, segments, rings, opts);
  }
  torus(key, center, majorR, minorR, majorSeg, minorSeg, axis) {
    addTorus(this.mesh(key), center, majorR, minorR, majorSeg, minorSeg, axis);
  }
  loft(key, sections) {
    addLoft(this.mesh(key), sections);
  }
  gable(key, center, width, depth, height, rot) {
    addGable(this.mesh(key), center, width, depth, height, rot);
  }
  finish() {
    const groups = [];
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    let triangles = 0, vertices = 0;
    const s = this.spec.scale;
    for (const mesh of this.meshes.values()) {
      if (!mesh.idx.length) continue;
      const mat = this.materials[mesh.material] || this.materials.paint;
      const positions = new Array(mesh.pos.length);
      for (let i = 0; i < mesh.pos.length; i += 3) {
        const x = mesh.pos[i] * s, y = mesh.pos[i + 1] * s, z = mesh.pos[i + 2] * s;
        positions[i] = round(x, 4); positions[i + 1] = round(y, 4); positions[i + 2] = round(z, 4);
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      }
      groups.push({
        name: mesh.material,
        color: mat.color,
        metallic: mat.metallic,
        roughness: mat.roughness,
        emissive: mat.emissive || 0,
        alpha: mat.alpha == null ? 1 : mat.alpha,
        positions,
        normals: mesh.nrm.slice(),
        indices: mesh.idx.slice()
      });
      triangles += mesh.idx.length / 3;
      vertices += mesh.pos.length / 3;
    }
    if (!groups.length) {
      addBox(this.mesh('paint'), [0, 0.5, 0], [1, 1, 1]);
      return this.finish();
    }
    const size = [maxX - minX, maxY - minY, maxZ - minZ];
    return {
      name: this.spec.name,
      kind: this.spec.kind,
      style: this.spec.style,
      color: this.spec.color,
      accent: this.spec.accent,
      prompt: this.spec.prompt,
      scale: s,
      groups,
      bounds: {
        min: [round(minX, 4), round(minY, 4), round(minZ, 4)],
        max: [round(maxX, 4), round(maxY, 4), round(maxZ, 4)],
        size: [round(size[0], 4), round(size[1], 4), round(size[2], 4)],
        center: [round((minX + maxX) / 2, 4), round((minY + maxY) / 2, 4), round((minZ + maxZ) / 2, 4)]
      },
      triangles: Math.round(triangles),
      vertices: Math.round(vertices)
    };
  }
}

function buildMaterials(spec) {
  const base = spec.color;
  const accent = spec.accent;
  const pbr = (color, metallic, roughness, extra) => Object.assign({ color, metallic, roughness, emissive: 0, alpha: 1 }, extra || {});
  return {
    paint: pbr(base, 0.55, 0.32),
    accent: pbr(accent, 0.45, 0.35),
    dark: pbr('#22262D', 0.3, 0.62),
    rubber: pbr('#111214', 0.0, 0.95),
    rim: pbr('#C9D1DB', 0.95, 0.2),
    chrome: pbr('#E2E8F0', 1.0, 0.1),
    glass: pbr('#142433', 0.1, 0.08, { alpha: 0.7 }),
    light: pbr('#FFF1C1', 0.0, 0.2, { emissive: 1.6 }),
    tail: pbr('#FF2D2D', 0.0, 0.2, { emissive: 1.2 }),
    wood: pbr('#7A4B24', 0.0, 0.8),
    woodDark: pbr('#4A2C14', 0.0, 0.85),
    leaf: pbr('#2F9E44', 0.0, 0.78),
    leafDark: pbr('#1F7A33', 0.0, 0.82),
    skin: pbr('#E8B48A', 0.0, 0.7),
    fabric: pbr('#3B4A5A', 0.0, 0.9),
    ceramic: pbr('#F2F4F8', 0.0, 0.32),
    metal: pbr('#B8C2CF', 0.9, 0.25),
    gold: pbr('#D4A017', 0.9, 0.2),
    roof: pbr(shade(base, -0.38), 0.2, 0.62),
    wall: pbr(base, 0.0, 0.82),
    coffee: pbr('#3B1F0F', 0.0, 0.3),
    screen: pbr('#0B1220', 0.2, 0.15, { emissive: 0.15 })
  };
}

function addBox(m, center, size, rot) {
  const cx = center[0], cy = center[1], cz = center[2];
  const hx = size[0] / 2, hy = size[1] / 2, hz = size[2] / 2;
  const local = [
    [-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz],
    [-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]
  ];
  const pts = local.map((p) => {
    const r = rot ? rotatePoint(p, rot) : p;
    return [r[0] + cx, r[1] + cy, r[2] + cz];
  });
  const faces = [
    [4, 5, 6, 7], [1, 0, 3, 2], [0, 4, 7, 3],
    [5, 1, 2, 6], [3, 7, 6, 2], [0, 1, 5, 4]
  ];
  for (const f of faces) faceOut(m, [pts[f[0]], pts[f[1]], pts[f[2]], pts[f[3]]], center);
}

function addBeveledBox(m, center, size, rot, bevel) {
  const hx = size[0] / 2, hy = size[1] / 2, hz = size[2] / 2;
  const b = Math.min(Math.abs(Number(bevel) || 0), Math.min(hx, hy, hz) * 0.45);
  if (b < 1e-5) { addBox(m, center, size, rot); return; }
  const X = Math.max(1e-5, hx - b), Y = Math.max(1e-5, hy - b), Z = Math.max(1e-5, hz - b);
  const P = (x, y, z) => {
    const p = rot ? rotatePoint([x, y, z], rot) : [x, y, z];
    return [p[0] + center[0], p[1] + center[1], p[2] + center[2]];
  };
  const quad = (pts) => faceOut(m, pts.map((p) => P(p[0], p[1], p[2])), center);
  const tri = (pts) => faceOut(m, pts.map((p) => P(p[0], p[1], p[2])), center);
  // Six inset face rectangles.
  quad([[hx, -Y, -Z], [hx, Y, -Z], [hx, Y, Z], [hx, -Y, Z]]);
  quad([[-hx, -Y, -Z], [-hx, -Y, Z], [-hx, Y, Z], [-hx, Y, -Z]]);
  quad([[-X, hy, -Z], [-X, hy, Z], [X, hy, Z], [X, hy, -Z]]);
  quad([[-X, -hy, -Z], [X, -hy, -Z], [X, -hy, Z], [-X, -hy, Z]]);
  quad([[-X, -Y, hz], [X, -Y, hz], [X, Y, hz], [-X, Y, hz]]);
  quad([[-X, -Y, -hz], [-X, Y, -hz], [X, Y, -hz], [X, -Y, -hz]]);
  // Twelve chamfer strips (one per box edge).
  for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    quad([[-X, sy * hy, sz * Z], [X, sy * hy, sz * Z], [X, sy * Y, sz * hz], [-X, sy * Y, sz * hz]]);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    quad([[sx * hx, -Y, sz * Z], [sx * hx, Y, sz * Z], [sx * X, Y, sz * hz], [sx * X, -Y, sz * hz]]);
  }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    quad([[sx * hx, sy * Y, -Z], [sx * hx, sy * Y, Z], [sx * X, sy * hy, Z], [sx * X, sy * hy, -Z]]);
  }
  // Eight corner triangles.
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    tri([[sx * hx, sy * Y, sz * Z], [sx * X, sy * hy, sz * Z], [sx * X, sy * Y, sz * hz]]);
  }
}

function addCylinder(m, center, radius, height, axis, segments, opts) {
  const o = opts || {};
  const seg = Math.max(6, Math.round(segments || 16));
  const rTop = o.radiusTop == null ? radius : o.radiusTop;
  const rBot = o.radiusBottom == null ? radius : o.radiusBottom;
  const h = height;
  const half = h / 2;
  const rot = axis === 'z' ? [Math.PI / 2, 0, 0] : axis === 'x' ? [0, 0, -Math.PI / 2] : [0, 0, 0];
  const P = (x, y, z) => vAdd(rotatePoint([x, y, z], rot), center);
  const N = (x, y, z) => rotatePoint([x, y, z], rot);
  const bottom = [], top = [];
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    bottom.push({ p: P(rBot * ca, -half, rBot * sa), n: N(ca, 0, sa) });
    top.push({ p: P(rTop * ca, half, rTop * sa), n: N(ca, 0, sa) });
  }
  for (let i = 0; i < seg; i++) {
    const j = (i + 1) % seg;
    m.quadN(bottom[i].p, bottom[j].p, top[j].p, top[i].p,
      bottom[i].n, bottom[j].n, top[j].n, top[i].n);
  }
  if (o.caps !== false) {
    const nb = N(0, -1, 0), nt = N(0, 1, 0);
    const cb = P(0, -half, 0), ct = P(0, half, 0);
    for (let i = 0; i < seg; i++) {
      const j = (i + 1) % seg;
      triFlat(m, cb, bottom[j].p, bottom[i].p, nb);
      if (rTop > 0.0001) triFlat(m, ct, top[i].p, top[j].p, nt);
    }
  }
}

function addSphere(m, center, radius, segments, rings, opts) {
  const o = opts || {};
  const seg = Math.max(8, Math.round(segments || 16));
  const ring = Math.max(5, Math.round(rings || 10));
  const ry = o.radiusY == null ? radius : o.radiusY;
  const grid = [];
  for (let r = 0; r <= ring; r++) {
    const phi = (r / ring) * Math.PI;
    const row = [];
    for (let s = 0; s <= seg; s++) {
      const theta = (s / seg) * Math.PI * 2;
      const x = Math.sin(phi) * Math.cos(theta);
      const y = Math.cos(phi);
      const z = Math.sin(phi) * Math.sin(theta);
      row.push({
        p: [center[0] + x * radius, center[1] + y * ry, center[2] + z * radius],
        n: vNorm([x, y * (radius / (ry || 1)), z])
      });
    }
    grid.push(row);
  }
  for (let r = 0; r < ring; r++) {
    for (let s = 0; s < seg; s++) {
      const a = grid[r][s], b = grid[r][s + 1], c = grid[r + 1][s + 1], d = grid[r + 1][s];
      m.quadN(a.p, b.p, c.p, d.p, a.n, b.n, c.n, d.n);
    }
  }
}

function addTorus(m, center, majorR, minorR, majorSeg, minorSeg, axis) {
  const M = Math.max(8, Math.round(majorSeg || 24));
  const mseg = Math.max(6, Math.round(minorSeg || 10));
  const rot = axis === 'x' ? [0, 0, -Math.PI / 2] : axis === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0];
  const P = (x, y, z) => vAdd(rotatePoint([x, y, z], rot), center);
  const N = (x, y, z) => rotatePoint(vNorm([x, y, z]), rot);
  const grid = [];
  for (let i = 0; i <= M; i++) {
    const u = (i / M) * Math.PI * 2;
    const row = [];
    for (let j = 0; j <= mseg; j++) {
      const v = (j / mseg) * Math.PI * 2;
      const cv = Math.cos(v), sv = Math.sin(v);
      const x = (majorR + minorR * cv) * Math.cos(u);
      const y = minorR * sv;
      const z = (majorR + minorR * cv) * Math.sin(u);
      row.push({ p: P(x, y, z), n: N(cv * Math.cos(u), sv, cv * Math.sin(u)) });
    }
    grid.push(row);
  }
  for (let i = 0; i < M; i++) {
    for (let j = 0; j < mseg; j++) {
      const a = grid[i][j], b = grid[i + 1][j], c = grid[i + 1][j + 1], d = grid[i][j + 1];
      m.quadN(a.p, b.p, c.p, d.p, a.n, b.n, c.n, d.n);
    }
  }
}

function addLoft(m, sections) {
  if (!sections || sections.length < 2) return;
  const n = sections[0].pts.length;
  for (let s = 0; s < sections.length - 1; s++) {
    const a = sections[s], b = sections[s + 1];
    const inside = [
      (a.x + b.x) / 2,
      (vAvg(a.pts.map((p) => [0, p[1], 0]))[1] + vAvg(b.pts.map((p) => [0, p[1], 0]))[1]) / 2,
      (vAvg(a.pts.map((p) => [0, 0, p[0]]))[2] + vAvg(b.pts.map((p) => [0, 0, p[0]]))[2]) / 2
    ];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const p0 = [a.x, a.pts[i][1], a.pts[i][0]];
      const p1 = [a.x, a.pts[j][1], a.pts[j][0]];
      const p2 = [b.x, b.pts[j][1], b.pts[j][0]];
      const p3 = [b.x, b.pts[i][1], b.pts[i][0]];
      faceOut(m, [p0, p1, p2, p3], inside);
    }
  }
  for (const end of [sections[0], sections[sections.length - 1]]) {
    const pts = end.pts.map((p) => [end.x, p[1], p[0]]);
    const center = vAvg(pts);
    const inside = vAdd(center, [end === sections[0] ? 0.15 : -0.15, 0, 0]);
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length;
      faceOut(m, [center, pts[i], pts[j]], inside);
    }
  }
}

function addGable(m, center, width, depth, height, rot) {
  const w = width / 2, d = depth / 2, h = height;
  const local = [
    [-w, 0, -d], [w, 0, -d], [w, 0, d], [-w, 0, d],
    [-w, h, 0], [w, h, 0]
  ];
  const pts = local.map((p) => {
    const r = rot ? rotatePoint(p, rot) : p;
    return [r[0] + center[0], r[1] + center[1], r[2] + center[2]];
  });
  const inside = vAdd(center, [0, h * 0.3, 0]);
  faceOut(m, [pts[3], pts[2], pts[5], pts[4]], inside); // +z slope
  faceOut(m, [pts[0], pts[1], pts[5], pts[4]], inside); // -z slope
  faceOut(m, [pts[0], pts[4], pts[3]], inside); // -x gable
  faceOut(m, [pts[1], pts[2], pts[5]], inside); // +x gable
  faceOut(m, [pts[0], pts[1], pts[2], pts[3]], inside); // bottom
}

function addDisk(m, center, radius, normal, segments) {
  const n = vNorm(normal || [0, 1, 0]);
  const seg = Math.max(8, Math.round(segments || 24));
  const basis = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = vNorm(vCross(basis, n));
  const v = vNorm(vCross(n, u));
  const pts = [];
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    pts.push(vAdd(center, vAdd(vMul(u, Math.cos(a) * radius), vMul(v, Math.sin(a) * radius))));
  }
  for (let i = 0; i < seg; i++) {
    triFlat(m, center, pts[i], pts[(i + 1) % seg], n);
  }
}

function normalizeSpec(args) {
  const prompt = cleanPrompt(args.prompt || args.description || '');
  const kind = detectKind(prompt, args.kind);
  const style = detectStyle(prompt, args.style, kind);
  const detected = detectColor(prompt);
  const explicitColor = normalizeColorInput(args.color);
  let color = explicitColor || detected || DEFAULT_COLORS[kind] || '#D62828';
  let accent = normalizeColorInput(args.accent_color) || shade(color, 0.32);
  const scale = safeScale(args.scale);
  let name = String(args.name || '').trim();
  if (!name) {
    const c = colorName(color);
    const styleWord = kind === 'car' && style !== 'sports' ? titleCase(style) + ' ' : '';
    name = titleCase((c !== 'custom' ? c + ' ' : '') + styleWord + kind);
  }
  const smooth = args.smooth === true || args.smooth === 'true' || args.smooth_normals === true || args.smooth_normals === 'true';
  let smartSmooth = 0;
  if (args.smart_smooth === true || args.smart_smooth === 'true') smartSmooth = 35;
  else if (typeof args.smart_smooth === 'number') smartSmooth = args.smart_smooth;
  if (args.smooth_angle != null) smartSmooth = Number(args.smooth_angle) || smartSmooth;
  smartSmooth = smartSmooth ? clamp(smartSmooth, 5, 90) : 0;

  const detailRaw = String(args.detail || args.detail_level || 'medium').toLowerCase();
  const detail = ['low', 'medium', 'high'].includes(detailRaw) ? detailRaw : 'medium';
  let bevel = 0;
  if (args.bevel === true || args.bevel === 'true') bevel = 0.08;
  else if (args.bevel != null && args.bevel !== false) {
    const bv = Number(args.bevel);
    bevel = bv > 0 ? clamp(bv, 0.01, 0.3) : 0;
  }
  const propRaw = String(args.proportions || args.proportion || '').toLowerCase();
  const proportions = ['realistic', 'cartoon', 'chibi'].includes(propRaw) ? propRaw : '';
  const character = args.character || null;
  const vehicleOptions = args.vehicle_options || args.vehicleOptions || null;
  const detailPass = args.detail_pass === true || args.detailPass === true;
  const outline = args.outline === true || args.outline === 'true';
  let voxel = 0;
  if (args.voxel === true || args.voxel === 'true') voxel = 12;
  else if (args.voxel) voxel = clamp(Math.round(Number(args.voxel)) || 12, 5, 22);
  const cleanTopology = args.clean_topology === true || args.cleanTopology === true;
  const shadeBands = clamp(Math.round(Number(args.shade_bands || args.shadeBands)) || 0, 0, 8);
  const fakeAo = args.fake_ao === true || args.fakeAo === true;
  const loftSections = Array.isArray(args.loft_sections) ? args.loft_sections : (Array.isArray(args.sections) ? args.sections : null);

  const moodRequested = args.mood ? String(args.mood).toLowerCase() : '';
  let mood = null;
  if (moodRequested === 'auto' || moodRequested === '') mood = p50DetectMood(prompt);
  else if (P50_MOODS[moodRequested]) mood = moodRequested;
  let autoGrade = null;
  if (mood) {
    const info = p50MoodInfo(mood);
    if (info) {
      if (!explicitColor && !detected) color = info.palette[0];
      if (!normalizeColorInput(args.accent_color)) accent = info.palette[1];
      autoGrade = info.grade;
    }
  }
  return {
    prompt, kind, style, color: String(color).toUpperCase(), accent: String(accent).toUpperCase(),
    scale, name, smooth, smartSmooth,
    detail, bevel, proportions, character, vehicleOptions, detailPass, outline, voxel,
    cleanTopology, shadeBands, fakeAo, loftSections, mood, autoGrade,
    building: args.building || null, interior: args.interior || null, stairs: args.stairs || null,
    fence: args.fence || null, cave: args.cave || null, furniture: args.furniture || null,
    nature: args.nature || null, terrain: args.terrain || null, renderfx: args.renderfx || null,
    motionfx: args.motionfx || null, characterfx: args.characterfx || null, printfx: args.printfx || null,
    workflow: args.workflow || null,
    v5: args.v5 || args.options || null
  };
}

