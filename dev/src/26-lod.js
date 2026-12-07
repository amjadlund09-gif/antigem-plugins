/* ===== 26-lod.js ===== */

/* LOD generation, collision meshes and game-ready pivot fixes. */

function cloneModelDeep(model) {
  return Object.assign({}, model, {
    groups: model.groups.map((g) => ({
      name: g.name,
      color: g.color,
      metallic: g.metallic,
      roughness: g.roughness,
      emissive: g.emissive || 0,
      alpha: g.alpha == null ? 1 : g.alpha,
      procedural: g.procedural || null,
      clearcoat: g.clearcoat || 0,
      positions: g.positions.slice(),
      normals: g.normals.slice(),
      indices: g.indices.slice(),
      uvs: g.uvs ? g.uvs.slice() : undefined
    })),
    bounds: {
      min: model.bounds.min.slice(),
      max: model.bounds.max.slice(),
      size: model.bounds.size.slice(),
      center: model.bounds.center.slice()
    }
  });
}

function modelStatsFromGroups(model, groups) {
  let triangles = 0, vertices = 0;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const g of groups) {
    triangles += g.indices.length / 3;
    vertices += g.positions.length / 3;
    for (let i = 0; i < g.positions.length; i += 3) {
      const x = g.positions[i], y = g.positions[i + 1], z = g.positions[i + 2];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
  }
  if (!Number.isFinite(minX)) {
    minX = minY = minZ = 0;
    maxX = maxY = maxZ = 1;
  }
  return Object.assign({}, model, {
    groups,
    triangles: Math.round(triangles),
    vertices: Math.round(vertices),
    bounds: {
      min: [round(minX, 4), round(minY, 4), round(minZ, 4)],
      max: [round(maxX, 4), round(maxY, 4), round(maxZ, 4)],
      size: [round(maxX - minX, 4), round(maxY - minY, 4), round(maxZ - minZ, 4)],
      center: [round((minX + maxX) / 2, 4), round((minY + maxY) / 2, 4), round((minZ + maxZ) / 2, 4)]
    }
  });
}

function cloneGroup(group) {
  return {
    name: group.name,
    color: group.color,
    metallic: group.metallic,
    roughness: group.roughness,
    emissive: group.emissive || 0,
    alpha: group.alpha == null ? 1 : group.alpha,
    procedural: group.procedural || null,
    clearcoat: group.clearcoat || 0,
    positions: group.positions.slice(),
    normals: group.normals.slice(),
    indices: group.indices.slice(),
    uvs: group.uvs ? group.uvs.slice() : undefined
  };
}

/* Triangles in a group are often a non-indexed soup, so connectivity is
   rebuilt by welding identical positions before looking for components. */
function groupComponents(group) {
  const vcount = group.positions.length / 3;
  const parent = new Int32Array(vcount);
  for (let i = 0; i < vcount; i++) parent[i] = i;
  const find = (x) => {
    let i = x;
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  const union = (a, b) => {
    const ra = find(a), rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  };
  const weld = new Map();
  for (let i = 0; i < vcount; i++) {
    const x = group.positions[i * 3], y = group.positions[i * 3 + 1], z = group.positions[i * 3 + 2];
    const key = round(x, 4) + ',' + round(y, 4) + ',' + round(z, 4);
    const seen = weld.get(key);
    if (seen == null) weld.set(key, i);
    else union(i, seen);
  }
  for (let t = 0; t < group.indices.length; t += 3) {
    union(group.indices[t], group.indices[t + 1]);
    union(group.indices[t + 1], group.indices[t + 2]);
  }
  const buckets = new Map();
  for (let t = 0; t < group.indices.length; t += 3) {
    const root = find(group.indices[t]);
    let bucket = buckets.get(root);
    if (!bucket) {
      bucket = { tris: [] };
      buckets.set(root, bucket);
    }
    bucket.tris.push([group.indices[t], group.indices[t + 1], group.indices[t + 2]]);
  }
  return Array.from(buckets.values());
}

function componentMesh(group, tris) {
  const map = new Map();
  const positions = [];
  for (const tri of tris) {
    for (const vi of tri) {
      if (!map.has(vi)) {
        map.set(vi, positions.length / 3);
        positions.push(group.positions[vi * 3], group.positions[vi * 3 + 1], group.positions[vi * 3 + 2]);
      }
    }
  }
  const indices = tris.map((tri) => tri.map((vi) => map.get(vi)));
  return { positions, indices };
}

function gridDecimateComponent(positions, indices, n) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i], y = positions[i + 1], z = positions[i + 2];
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  const maxDim = Math.max(maxX - minX, maxY - minY, maxZ - minZ, 1e-5);
  const cell = maxDim / n;
  const keyOf = (x, y, z) => {
    const ix = clamp(Math.floor((x - minX) / cell), 0, n - 1);
    const iy = clamp(Math.floor((y - minY) / cell), 0, n - 1);
    const iz = clamp(Math.floor((z - minZ) / cell), 0, n - 1);
    return ix + iy * n + iz * n * n;
  };
  const clusters = new Map();
  const remap = new Int32Array(positions.length / 3);
  for (let i = 0; i < positions.length / 3; i++) {
    const x = positions[i * 3], y = positions[i * 3 + 1], z = positions[i * 3 + 2];
    const key = keyOf(x, y, z);
    let entry = clusters.get(key);
    if (!entry) {
      entry = { id: clusters.size, sum: [0, 0, 0], count: 0 };
      clusters.set(key, entry);
    }
    entry.sum[0] += x; entry.sum[1] += y; entry.sum[2] += z;
    entry.count++;
    remap[i] = entry.id;
  }
  const centres = new Array(clusters.size);
  for (const entry of clusters.values()) {
    centres[entry.id] = [entry.sum[0] / entry.count, entry.sum[1] / entry.count, entry.sum[2] / entry.count];
  }
  const outPos = [], outNrm = [], outIdx = [];
  for (let t = 0; t < indices.length; t++) {
    const tri = indices[t];
    const a = remap[tri[0]], b = remap[tri[1]], c = remap[tri[2]];
    if (a === b || b === c || a === c) continue;
    const pa = centres[a], pb = centres[b], pc = centres[c];
    const cross = vCross(vSub(pb, pa), vSub(pc, pa));
    const normal = vNorm(cross);
    if (!Number.isFinite(normal[0]) || vLen(cross) < 1e-9) continue;
    const base = outPos.length / 3;
    outPos.push(pa[0], pa[1], pa[2], pb[0], pb[1], pb[2], pc[0], pc[1], pc[2]);
    for (let k = 0; k < 3; k++) outNrm.push(normal[0], normal[1], normal[2]);
    outIdx.push(base, base + 1, base + 2);
  }
  return { positions: outPos, normals: outNrm, indices: outIdx };
}

function hullComponent(positions, mode) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i], y = positions[i + 1], z = positions[i + 2];
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, cz = (minZ + maxZ) / 2;
  const hx = Math.max((maxX - minX) / 2, 1e-4);
  const hy = Math.max((maxY - minY) / 2, 1e-4);
  const hz = Math.max((maxZ - minZ) / 2, 1e-4);
  if (mode === 'octa') {
    const verts = [
      [cx, cy + hy, cz], [cx + hx, cy, cz], [cx, cy, cz + hz],
      [cx - hx, cy, cz], [cx, cy, cz - hz], [cx, cy - hy, cz]
    ];
    const faces = [
      [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
      [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]
    ];
    return {
      positions: verts.flat(),
      indices: faces.flat()
    };
  }
  // Tetrahedron: four alternating bounding-box corners.
  const verts = [
    [minX, minY, minZ], [maxX, maxY, minZ],
    [maxX, minY, maxZ], [minX, maxY, maxZ]
  ];
  const faces = [[0, 2, 1], [0, 1, 3], [0, 3, 2], [1, 2, 3]];
  return { positions: verts.flat(), indices: faces.flat() };
}

function decimateComponent(positions, indices, ratio) {
  const srcTris = indices.length;
  if (ratio >= 0.999 || srcTris <= 4) return { positions: positions.slice(), indices: indices.map((t) => t.slice()) };
  const desired = Math.max(4, Math.round(srcTris * ratio));
  const n0 = clamp(Math.round(Math.cbrt((positions.length / 3) * ratio)), 2, 40);
  const candidates = [];
  for (let n = 2; n <= 40; n++) {
    if (n < n0 - 6 || n > n0 + 8) continue;
    const res = gridDecimateComponent(positions, indices, n);
    if (!res.indices.length || res.indices.length / 3 >= srcTris) continue;
    candidates.push(res);
  }
  if (srcTris > 8) candidates.push(hullComponent(positions, 'octa'));
  if (srcTris > 4) candidates.push(hullComponent(positions, 'tetra'));
  if (!candidates.length) return { positions: positions.slice(), indices: indices.map((t) => t.slice()) };
  candidates.sort((a, b) => {
    const da = Math.abs(a.indices.length / 3 - desired);
    const db = Math.abs(b.indices.length / 3 - desired);
    if (da !== db) return da - db;
    return b.indices.length - a.indices.length;
  });
  return candidates[0];
}

function decimateGroup(group, ratio) {
  const srcVerts = group.positions.length / 3;
  const srcTris = group.indices.length / 3;
  const target = clamp(Number(ratio) || 1, 0.01, 1);
  if (target >= 0.999 || srcVerts < 8 || srcTris < 4) {
    return { group: cloneGroup(group), sourceTriangles: srcTris, dropped: 0 };
  }
  const components = groupComponents(group);
  const positions = [], normals = [], indices = [];
  let dropped = 0;
  for (const component of components) {
    const mesh = componentMesh(group, component.tris);
    const decimated = decimateComponent(mesh.positions, mesh.indices, target);
    const base = positions.length / 3;
    for (let i = 0; i < decimated.positions.length; i += 3) {
      positions.push(decimated.positions[i], decimated.positions[i + 1], decimated.positions[i + 2]);
    }
    for (let i = 0; i < decimated.indices.length; i++) indices.push(base + decimated.indices[i]);
    const triCount = decimated.indices.length / 3;
    dropped += Math.max(0, component.tris.length - triCount);
  }
  // Rebuild flat normals for the decimated triangles.
  for (let t = 0; t < indices.length; t += 3) {
    const a = indices[t] * 3, b = indices[t + 1] * 3, c = indices[t + 2] * 3;
    const pa = [positions[a], positions[a + 1], positions[a + 2]];
    const pb = [positions[b], positions[b + 1], positions[b + 2]];
    const pc = [positions[c], positions[c + 1], positions[c + 2]];
    const normal = vNorm(vCross(vSub(pb, pa), vSub(pc, pa)));
    for (let k = 0; k < 3; k++) normals.push(normal[0], normal[1], normal[2]);
  }
  if (!indices.length) {
    return { group: cloneGroup(group), sourceTriangles: srcTris, dropped: 0 };
  }
  return {
    group: {
      name: group.name,
      color: group.color,
      metallic: group.metallic,
      roughness: group.roughness,
      emissive: group.emissive || 0,
      alpha: group.alpha == null ? 1 : group.alpha,
      procedural: group.procedural || null,
      positions,
      normals,
      indices
    },
    sourceTriangles: srcTris,
    dropped
  };
}

function decimateModel(model, ratio) {
  const groups = [];
  for (const group of model.groups) {
    if (!group.indices.length) continue;
    const result = decimateGroup(group, ratio);
    if (result.group.indices.length) groups.push(result.group);
  }
  if (!groups.length) return cloneModelDeep(model);
  return modelStatsFromGroups(model, groups);
}

function translateModel(model, offset) {
  for (const group of model.groups) {
    for (let i = 0; i < group.positions.length; i += 3) {
      group.positions[i] = round(group.positions[i] + offset[0], 4);
      group.positions[i + 1] = round(group.positions[i + 1] + offset[1], 4);
      group.positions[i + 2] = round(group.positions[i + 2] + offset[2], 4);
    }
  }
  const b = model.bounds;
  b.min = [round(b.min[0] + offset[0], 4), round(b.min[1] + offset[1], 4), round(b.min[2] + offset[2], 4)];
  b.max = [round(b.max[0] + offset[0], 4), round(b.max[1] + offset[1], 4), round(b.max[2] + offset[2], 4)];
  b.center = [round(b.center[0] + offset[0], 4), round(b.center[1] + offset[1], 4), round(b.center[2] + offset[2], 4)];
  return model;
}

function applyPivot(model, mode) {
  const pivot = String(mode || 'feet').toLowerCase();
  if (pivot === 'none' || pivot === 'keep') return model;
  const b = model.bounds;
  if (pivot === 'center' || pivot === 'origin') {
    return translateModel(model, [-b.center[0], -b.center[1], -b.center[2]]);
  }
  return translateModel(model, [-b.center[0], -b.min[1], -b.center[2]]);
}

function buildCollisionModel(model) {
  const mesh = new Mesh('collision');
  const groups = model.groups.filter((g) => g.indices.length);
  if (groups.length > 20) {
    const b = model.bounds;
    addBox(mesh, b.center, [Math.max(0.02, b.size[0]), Math.max(0.02, b.size[1]), Math.max(0.02, b.size[2])]);
  } else {
    for (const group of groups) {
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      for (let i = 0; i < group.positions.length; i += 3) {
        const x = group.positions[i], y = group.positions[i + 1], z = group.positions[i + 2];
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      }
      const size = [maxX - minX, maxY - minY, maxZ - minZ];
      if (size[0] < 0.01 || size[1] < 0.01 || size[2] < 0.01) continue;
      addBox(mesh, [(minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2], size);
    }
  }
  if (!mesh.idx.length) addBox(mesh, model.bounds.center, [0.1, 0.1, 0.1]);
  const collision = modelStatsFromGroups(model, [{
    name: 'collision',
    color: '#7A828E',
    metallic: 0,
    roughness: 0.9,
    emissive: 0,
    alpha: 1,
    positions: mesh.pos.slice(),
    normals: mesh.nrm.slice(),
    indices: mesh.idx.slice()
  }]);
  collision.name = model.name + ' collision';
  return collision;
}

function buildLODSet(model, opts) {
  const o = opts || {};
  const count = clamp(Math.round(Number(o.levels) || 4), 2, 5);
  let ratios;
  if (Array.isArray(o.ratios) && o.ratios.length) {
    ratios = o.ratios.map((v) => clamp(Number(v) || 0, 0.01, 1)).sort((a, b) => b - a);
  } else {
    const defaults = [1, 0.55, 0.28, 0.12, 0.05];
    ratios = defaults.slice(0, count);
    if (o.target_tris) {
      const target = clamp(Number(o.target_tris) || 0, 8, model.triangles);
      ratios[ratios.length - 1] = clamp(target / Math.max(1, model.triangles), 0.01, 1);
      ratios.sort((a, b) => b - a);
    }
  }
  if (ratios[0] > 0.999) ratios[0] = 1;
  const pivot = String(o.pivot || 'feet').toLowerCase();
  const levels = [];
  for (let i = 0; i < ratios.length; i++) {
    const ratio = ratios[i];
    let levelModel = i === 0 ? cloneModelDeep(model) : decimateModel(model, ratio);
    // Guarantee a useful LOD ladder even when a particular ratio lands on a
    // plateau: simplify the previous level further until the triangle count
    // actually drops.
    if (i > 0 && levelModel.triangles >= levels[i - 1].triangles) {
      const step = clamp(ratio / Math.max(0.01, ratios[i - 1]), 0.25, 0.75);
      levelModel = decimateModel(levels[i - 1].model, step);
      let guard = 0;
      while (levelModel.triangles >= levels[i - 1].triangles && guard < 4) {
        levelModel = decimateModel(levelModel, 0.55);
        guard++;
      }
    }
    applyPivot(levelModel, pivot);
    levels.push({
      id: 'lod' + i,
      ratio,
      model: levelModel,
      triangles: levelModel.triangles,
      vertices: levelModel.vertices,
      reduction: model.triangles > 0 ? round(1 - levelModel.triangles / model.triangles, 4) : 0
    });
  }
  let collision = null;
  if (o.collision !== false) {
    collision = buildCollisionModel(model);
    applyPivot(collision, pivot);
  }
  return { levels, collision, pivot, baseTriangles: model.triangles };
}

function lodManifest(model, set, files) {
  return {
    format: 'blender-forge-lod',
    version: 1,
    plugin_version: PLUGIN_VERSION,
    name: model.name,
    created_at: timestamp(),
    pivot: set.pivot,
    base_triangles: set.baseTriangles,
    levels: set.levels.map((level, i) => ({
      id: level.id,
      ratio: level.ratio,
      triangles: level.triangles,
      vertices: level.vertices,
      reduction: level.reduction,
      file: files.levels[i] || null
    })),
    collision: set.collision ? {
      triangles: set.collision.triangles,
      vertices: set.collision.vertices,
      file: files.collision || null
    } : null
  };
}

