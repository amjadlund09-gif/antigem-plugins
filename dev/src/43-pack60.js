/* ===== 43-pack60.js ===== */

/* Fifty Pack v4.0.0 — next-gen builders: parametric architecture, procedural kits,
   characters, vehicles, motion and materials. All pure JS in the extension worker. */

function p60Clamped(v, lo, hi, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(lo, Math.min(hi, n));
}

function p60BuildParametricBuilding(s, spec) {
  const o = spec || {};
  const floors = p60Clamped(o.floors == null ? o.floors_count : o.floors, 1, 12, 2);
  const bays = p60Clamped(o.bays == null ? o.bay_count : o.bays, 1, 6, 2);
  const width = p60Clamped(o.width || 8, 2, 40, 8);
  const depth = p60Clamped(o.depth || 6, 2, 30, 6);
  const height = p60Clamped(o.height || 3, 1, 15, 3);
  const storyH = Math.max(1.6, height / floors);
  const top = storyH * floors;
  for (let f = 0; f < floors; f++) {
    const y = top - storyH + storyH * (f + 0.5);
    s.box('wall', [0, y, 0], [width, storyH, depth]);
  }
  const roof = String(o.roof || o.roof_style || 'flat').toLowerCase();
  if (roof === 'gable') s.gable('roof', [0, top + 0.6, 0], width * 1.04, depth * 0.92, Math.min(3.2, height * 0.85));
  else if (roof === 'hip') s.box('roof', [0, top + 0.45, 0], [width * 1.06, 0.9, depth * 1.0]);
  else if (roof === 'tower') s.cylinder('roof', [0, top + Math.min(2.2, height * 0.8), 0], Math.min(width * 0.18, 1.2), Math.min(2.4, height * 0.8), 'y', 10, { radiusTop: 0.35 });
  else s.box('roof', [0, top + 0.18, 0], [width * 1.04, 0.32, depth * 0.98]);
  if (o.fire_escape != null ? o.fire_escape : (o.fireEscape != null ? o.fireEscape : false)) {
    for (let f = 0; f < floors; f++) {
      s.box('metal', [-width / 2 - 0.55, top - (f + 1) * storyH * 0.82, depth * 0.2], [0.18, storyH * 0.8, 0.24]);
    }
  }
  return 'building';
}

function p60BuildInterior(s, spec) {
  const o = spec || {};
  const w = clamp(Number(o.width || 6), 2, 20, 6);
  const h = clamp(Number(o.height || 3), 1, 12, 3);
  const d = clamp(Number(o.depth || 5), 2, 14, 5);
  const doorH = clamp(Number(o.door_height || 2.1), 1, h, 2.1);
  const doorW = clamp(Number(o.door_width || 0.9), 0.4, 2, 0.9);
  const windowH = clamp(Number(o.window_height || 1.2), 0.5, h, 1.2);
  const windowW = clamp(Number(o.window_width || 1.1), 0.5, w, 1.1);
  const furniture = Array.isArray(o.furniture) ? o.furniture : (Array.isArray(o.furniture_items) ? o.furniture_items : []);
  const furnitureY = o.furniture_y == null ? 0.45 : Number(o.furniture_y);
  s.box('floor', [0, 0.05, 0], [w, 0.1, d]);
  s.box('ceiling', [0, h - 0.05, 0], [w, 0.1, d]);
  const innerW = Math.max(0.4, w - 0.4 - doorW - 0.4);
  const innerD = Math.max(0.4, d - 0.4);
  const wallT = 0.15;
  const x0 = -w / 2 + wallT, x1 = w / 2 - wallT, z0 = -d / 2 + wallT, z1 = d / 2 - wallT;
  s.box('wall', [0, h / 2, z1 - wallT / 2], [w, h, wallT]);
  s.box('wall', [0, h / 2, z0 + wallT / 2], [w, h, wallT]);
  s.box('wall', [x1 - wallT / 2, h / 2, 0], [wallT, h, d]);
  s.box('wall', [x0 + wallT / 2, h / 2, 0], [wallT, h, d]);
  s.box('wall', [0, h / 2, 0], [innerW, h, innerD]);
  const doorInBack = z1 - wallT - doorW / 2 - 0.02;
  s.box('wall', [0, doorH / 2 + 0.1, doorInBack], [innerW, doorH, wallT + 0.05]);
  const winZ = d / 2 - wallT - windowW / 2 - 0.02;
  s.box('wall', [x0 + wallT + windowW / 2 + 0.02, h - windowH / 2 - 0.1, winZ], [windowW, windowH, wallT + 0.05]);
  s.box('wall', [x1 - wallT - windowW / 2 - 0.02, h - windowH / 2 - 0.1, winZ], [windowW, windowH, wallT + 0.05]);
  s.box('wall', [w / 2 - wallT - doorW / 2 - 0.02, doorH / 2 + 0.1, 0], [wallT, doorH, doorW]);
  for (const f of furniture) {
    const c = [f.x == null ? 0 : Number(f.x), (furnitureY + (f.y || 0)) + Number(f.h || 0) / 2, f.z == null ? 0 : Number(f.z)];
    const hh = Number(f.h || 0.6), ww = Number(f.w || 1.2), dd = Number(f.d || 0.6);
    const type = String(f.type || 'table').toLowerCase();
    if (type === 'bed') s.box('bed', c, [ww, hh, dd]);
    else if (type === 'sofa') s.box('sofa', c, [ww, hh, dd]);
    else if (type === 'table') s.box('table', c, [ww, hh, dd]);
    else if (type === 'chair') s.box('chair', c, [ww, hh, dd]);
    else s.box('furniture', c, [ww, hh, dd]);
  }
  return 'interior';
}

function p60BuildStairs(s, spec) {
  const o = spec || {};
  const steps = clamp(Math.round(o.steps == null ? o.step_count : o.steps || 8), 1, 40, 8);
  const w = clamp(Number(o.width || 1.2), 0.5, 3, 1.2);
  const rise = clamp(Number(o.rise || 0.18), 0.05, 0.5, 0.18);
  const run = clamp(Number(o.run || 0.28), 0.1, 1.2, 0.28);
  const kind = String(o.kind || 'straight').toLowerCase();
  const h = steps * rise;
  const y = 0;
  if (kind === 'straight' || kind === 'step') {
    for (let i = 0; i < steps; i++) s.box('stairs', [-w / 2 + run / 2, y + (i + 0.5) * rise, 0], [w, rise * 0.95, run]);
  } else if (kind === 'l') {
    const mid = steps / 2;
    for (let i = 0; i < mid; i++) s.box('stairs', [-w / 2 + run / 2, y + (i + 0.5) * rise, -run / 2], [w, rise * 0.95, run]);
    for (let i = mid; i < steps; i++) s.box('stairs', [-w / 2 + run / 2, y + (i - mid + 0.5) * rise, run / 2], [w, rise * 0.95, run]);
  } else {
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      s.box('stairs', [Math.cos(ang) * run * 0.5, y + (i + 0.5) * rise, Math.sin(ang) * run * 0.5], [w, rise * 0.95, run]);
    }
  }
  if (o.railing) {
    s.cylinder('metal', [-w / 2 - 0.1, h / 2, 0], 0.035, h, 'y', 6, { radiusTop: 0.05 });
    s.cylinder('metal', [w / 2 + 0.1, h / 2, 0], 0.035, h, 'y', 6, { radiusTop: 0.05 });
    s.box('metal', [0, h, 0], [w + 0.3, 0.05, 0.05]);
  }
  return 'stairs';
}

function p60BuildFence(s, spec) {
  const o = spec || {};
  const posts = clamp(Math.round(o.posts == null ? o.post_count : o.posts || 6), 2, 60, 6);
  const panels = clamp(Math.round(o.panels == null ? o.panel_count : o.panels || 2), 1, 20, 2);
  const w = clamp(Number(o.panel_width || 1.2), 0.5, 3, 1.2);
  const h = clamp(Number(o.panel_height || 1.8), 0.8, 3, 1.8);
  const length = clamp(Number(o.length || 6), 1, 40, 6);
  const postH = h + 0.2;
  for (let i = 0; i <= posts; i++) {
    const t = i / posts;
    s.box('fence', [-length / 2 + t * length, postH / 2, 0], [0.08, postH, 0.08]);
  }
  for (let i = 0; i < panels; i++) {
    const t = ((i + 0.5) / panels) * length;
    s.box('fence', [-length / 2 + t - w / 2, h / 2, 0], [w, h, 0.05]);
  }
  if (o.gate) s.box('gate', [0, h / 2, 0], [w * 0.7, h * 0.8, 0.08]);
  return 'fence';
}

function p60BuildCave(s, spec) {
  const o = spec || {};
  const radius = clamp(Number(o.radius || 2.2), 0.5, 8, 2.2);
  const chambers = clamp(Math.round(o.chambers == null ? o.chamber_count : o.chambers || 3), 1, 8, 3);
  const stal = clamp(Number(o.stalactites || o.stalactite_count || 12), 2, 40, 12);
  const height = clamp(Number(o.height || 3), 1, 10, 3);
  for (let i = 0; i < chambers; i++) {
    const cx = (i - (chambers - 1) / 2) * radius * 1.5;
    const cy = height * 0.45;
    const cz = (i % 2 ? 0.8 : -0.8) * radius * 0.8;
    s.sphere('cave', [cx, cy, cz], radius * (0.7 + 0.12 * i), 14, 8);
    s.sphere('caveDark', [cx, cy - radius * 0.4, cz], radius * 0.75, 12, 6);
  }
  for (let i = 0; i < stal; i++) {
    const a = (i / stal) * Math.PI * 2;
    const sx = Math.cos(a) * radius * 0.7;
    const sz = Math.sin(a) * radius * 0.7;
    s.cylinder('caveDark', [sx, height * 0.55, sz], 0.16, height * 0.5, 'y', 6, { radiusTop: 0 });
  }
  s.box('caveFloor', [0, 0.06, 0], [radius * 2, 0.12, radius * 2]);
  return 'cave';
}

function p60BuildFurniture(s, spec) {
  const o = spec || {};
  const pieces = Array.isArray(o.pieces) ? o.pieces : (Array.isArray(o.furniture) ? o.furniture : []);
  for (const p of pieces) {
    const c = [p.x == null ? 0 : Number(p.x), 0, p.z == null ? 0 : Number(p.z)];
    const h = Number(p.h || 0.6), w = Number(p.w || 1.2), d = Number(p.d || 0.6);
    c[1] = h / 2;
    const type = String(p.type || 'table').toLowerCase();
    if (type === 'bed') s.box('bed', c, [w, h, d]);
    else if (type === 'sofa') s.box('sofa', c, [w, h, d]);
    else if (type === 'table') s.box('table', c, [w, h, d]);
    else if (type === 'chair') s.box('chair', c, [w, h, d]);
    else if (type === 'bookshelf') {
      s.box('bookshelf', c, [w, h, d]);
      for (let i = 0; i < Math.floor(w / 0.25); i++) s.box('bookshelf', [c[0] - w / 2 + 0.125 + i * 0.25, c[1], c[2]], [0.12, h * 0.8, d * 0.7]);
    } else if (type === 'tvstand') s.box('tvstand', c, [w, h, d]);
    else if (type === 'desk') s.box('table', c, [w, h, d]);
    else s.box('furniture', c, [w, h, d]);
  }
  return 'furniture';
}

function p60Recompute(model) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  let triangles = 0, vertices = 0;
  for (const g of model.groups) {
    for (let i = 0; i < g.positions.length; i += 3) {
      const x = g.positions[i], y = g.positions[i + 1], z = g.positions[i + 2];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      triangles += 3;
      vertices += 1;
    }
  }
  if (!Number.isFinite(minX)) { minX = 0; maxX = 1; minY = 0; maxY = 1; minZ = 0; maxZ = 1; }
  model.bounds = {
    min: [round(minX, 4), round(minY, 4), round(minZ, 4)],
    max: [round(maxX, 4), round(maxY, 4), round(maxZ, 4)],
    size: [round(maxX - minX, 4), round(maxY - minY, 4), round(maxZ - minZ, 4)],
    center: [round((minX + maxX) / 2, 4), round((minY + maxY) / 2, 4), round((minZ + maxZ) / 2, 4)]
  };
  model.triangles = Math.round(triangles / 3);
  model.vertices = Math.round(vertices / 3);
  return model;
}

function p60AddGroup(model, group) {
  model.groups.push(group);
  return p60Recompute(model);
}

/* Boolean difference: drop triangles whose centroid is inside any cutter box. */
function p60BoxContains(box, p) {
  for (let axis = 0; axis < 3; axis++) {
    const lo = box[axis][0], hi = box[axis][1];
    if (p[axis] < lo - 1e-6 || p[axis] > hi + 1e-6) return false;
  }
  return true;
}

function p60BooleanCut(model, boxes) {
  const cuts = Array.isArray(boxes) ? boxes : (Array.isArray(model && model.cuts) ? model.cuts : []);
  const next = { ...model, groups: [] };
  for (const g of model.groups) {
    const positions = [];
    const normals = [];
    const indices = [];
    const vmap = new Map();
    const getV = (p, n) => {
      const key = p.map((v) => Math.round(v * 10000)).join(',') + '|' + n.map((v) => Math.round(v * 10000)).join(',');
      let e = vmap.get(key);
      if (!e) {
        e = { i: positions.length / 3, p, n };
        vmap.set(key, e);
        positions.push(p[0], p[1], p[2]);
        normals.push(n[0], n[1], n[2]);
      }
      return e.i;
    };
    for (let i = 0; i + 2 < g.indices.length; i += 3) {
      const ia = g.indices[i], ib = g.indices[i + 1], ic = g.indices[i + 2];
      const pa = g.positions.slice(ia * 3, ia * 3 + 3);
      const pb = g.positions.slice(ib * 3, ib * 3 + 3);
      const pc = g.positions.slice(ic * 3, ic * 3 + 3);
      const cx = (pa[0] + pb[0] + pc[0]) / 3, cy = (pa[1] + pb[1] + pc[1]) / 3, cz = (pa[2] + pb[2] + pc[2]) / 3;
      let inside = false;
      for (const box of cuts) {
        if (p60BoxContains(box, [cx, cy, cz])) { inside = true; break; }
      }
      if (inside) continue;
      const e1 = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]];
      const e2 = [pc[0] - pa[0], pc[1] - pa[1], pc[2] - pa[2]];
      const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      const ga = getV(pa, n), gb = getV(pb, n), gc = getV(pc, n);
      indices.push(ga, gb, gc);
    }
    next.groups.push({ ...g, positions, normals, indices });
  }
  return p60Recompute(next);
}

