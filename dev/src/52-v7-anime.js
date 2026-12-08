/* ===== 52-v7-anime.js ===== */

/* Anime 3D Pack: low-poly trees, grass, bushes, clouds, poles and fences with
   season palettes, inverted-hull outlines and wind animation. This is the
   native Blender/GLB counterpart of the bundled anime-scenes skill. */

function v7Cluster(builder, name, color, center, spread, count, rng, radius, squash) {
  for (let i = 0; i < count; i++) {
    const ang = rng() * Math.PI * 2;
    const rr = Math.sqrt(rng()) * spread;
    const px = center[0] + Math.cos(ang) * rr;
    const pz = center[2] + Math.sin(ang) * rr;
    const py = center[1] + v7Jitter(rng, spread * 0.28);
    const rad = radius * (0.7 + rng() * 0.55);
    builder.sphere(name, color, [px, py, pz], rad, 7, 5, {
      roughness: 0.82, color,
      radiusY: rad * (squash == null ? 0.72 : squash)
    });
  }
}

function v7SnowCaps(builder, prefix, color, center, spread, rng, count) {
  for (let i = 0; i < count; i++) {
    const ang = rng() * Math.PI * 2;
    const rr = Math.sqrt(rng()) * spread * 0.85;
    const rad = spread * (0.08 + rng() * 0.07);
    builder.sphere(prefix + '_snow', color, [
      center[0] + Math.cos(ang) * rr,
      center[1] + spread * 0.35 + rng() * spread * 0.12,
      center[2] + Math.sin(ang) * rr
    ], rad, 6, 3, { roughness: 0.62, radiusY: rad * 0.35 });
  }
}

function v7Blossoms(builder, prefix, color, center, spread, rng, count, size) {
  for (let i = 0; i < count; i++) {
    const ang = rng() * Math.PI * 2;
    const rr = Math.sqrt(rng()) * spread;
    const p = [center[0] + Math.cos(ang) * rr, center[1] + v7Jitter(rng, spread * 0.3), center[2] + Math.sin(ang) * rr];
    const s = size * (0.6 + rng() * 0.8);
    builder.quad(prefix + '_blossom', color,
      [p[0] - s, p[1] - s * 0.5, p[2]],
      [p[0], p[1] + s * 0.7, p[2] + s * 0.3],
      [p[0] + s, p[1] - s * 0.5, p[2]],
      [p[0], p[1] - s * 0.2, p[2] - s * 0.4],
      { roughness: 0.75, color });
  }
}

function v7BareBranch(builder, prefix, color, rng, start, dir, len, radius, depth) {
  const end = [start[0] + dir[0] * len, start[1] + dir[1] * len, start[2] + dir[2] * len];
  builder.tube(prefix + '_branch', color, start, end, radius, radius * 0.52, 5, { roughness: 0.9 });
  if (depth <= 0) return end;
  const n = depth > 1 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2;
    const up = 0.25 + rng() * 0.75;
    const side = Math.sqrt(Math.max(0, 1 - up * up));
    const nd = vNorm([Math.cos(a) * side, up, Math.sin(a) * side]);
    v7BareBranch(builder, prefix, color, rng, end, nd, len * (0.58 + rng() * 0.18), radius * 0.58, depth - 1);
  }
  return end;
}

function v7BuildTree(builder, species, opts) {
  const o = opts || {};
  const rng = o.rng || v7Rng('tree');
  const prefix = o.prefix || 'tree';
  const season = o.season || v7SeasonInfo('summer');
  const pal = v7TreeLeafColors(species, season);
  const leaf = pal.leaf ? v7Pick(rng, pal.leaf) : null;
  const leaf2 = pal.leaf2 ? v7Pick(rng, pal.leaf2) : leaf;
  const trunkColor = pal.trunk || '#6B4A32';
  const sc = o.scale == null ? 1 : o.scale;
  const h = (o.height || lerp(species.height[0], species.height[1], rng())) * sc;
  const x = o.x || 0, z = o.z || 0, y0 = o.y || 0;
  const tr = species.trunk * (0.75 + h * 0.075) * Math.sqrt(sc);
  const spread = species.spread * (0.78 + rng() * 0.45) * sc;
  const form = o.form || species.form;
  const topY = y0 + h * 0.64;

  if (form === 'bare') {
    const start = [x, y0, z];
    const end = v7BareBranch(builder, prefix, trunkColor, rng, start, [0, 1, 0], h * 0.48, tr, 2);
    const n = 3;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rng();
      const dir = vNorm([Math.cos(a) * 0.72, 0.68, Math.sin(a) * 0.72]);
      v7BareBranch(builder, prefix, trunkColor, rng, end, dir, h * 0.30, tr * 0.55, 2);
    }
    if (season.id === 'winter') v7SnowCaps(builder, prefix, pal.snow, [x, y0 + h * 0.55, z], spread * 0.8, rng, 5);
    return { height: h, spread, leaf: null, trunk: trunkColor };
  }

  if (form === 'palm') {
    builder.tube(prefix + '_trunk', trunkColor, [x, y0, z], [x, y0 + h * 0.55, z], tr, tr * 0.85, 7);
    const leanX = v7Jitter(rng, spread * 0.45), leanZ = v7Jitter(rng, spread * 0.45);
    const crown = [x + leanX, y0 + h * 0.96, z + leanZ];
    const mid = [x + leanX * 0.35, y0 + h * 0.58, z + leanZ * 0.35];
    builder.tube(prefix + '_trunk', trunkColor, [x, y0 + h * 0.5, z], mid, tr * 0.88, tr * 0.72, 7);
    builder.tube(prefix + '_trunk', trunkColor, mid, crown, tr * 0.72, tr * 0.58, 7);
    const fronds = 8;
    for (let i = 0; i < fronds; i++) {
      const a = (i / fronds) * Math.PI * 2 + rng() * 0.25;
      const reach = spread * (0.9 + rng() * 0.5);
      const tip = [crown[0] + Math.cos(a) * reach, crown[1] - h * (0.16 + rng() * 0.20), crown[2] + Math.sin(a) * reach];
      builder.blade(prefix + '_frond', i % 2 ? leaf : leaf2, crown, tip, spread * 0.16, [Math.cos(a + Math.PI / 2), 0, Math.sin(a + Math.PI / 2)], { roughness: 0.8 });
      const midTip = v7LerpPoint(crown, tip, 0.55);
      builder.blade(prefix + '_frond', leaf2, crown, [midTip[0], midTip[1] + h * 0.05, midTip[2]], spread * 0.12, [Math.cos(a + Math.PI / 2), 0, Math.sin(a + Math.PI / 2)], { roughness: 0.8 });
    }
    for (let i = 0; i < 3; i++) {
      const a = rng() * Math.PI * 2;
      builder.sphere(prefix + '_fruit', '#6B4A32', [crown[0] + Math.cos(a) * tr * 1.6, crown[1] - tr * 1.3, crown[2] + Math.sin(a) * tr * 1.6], tr * 0.75, 6, 4, { roughness: 0.75 });
    }
    return { height: h, spread, leaf, trunk: trunkColor };
  }

  if (form === 'bamboo') {
    const culms = 4 + Math.floor(rng() * 4);
    for (let c = 0; c < culms; c++) {
      const a = rng() * Math.PI * 2;
      const rr = rng() * spread * 0.55;
      const bx = x + Math.cos(a) * rr, bz = z + Math.sin(a) * rr;
      const top = [bx + v7Jitter(rng, 0.18 * sc), y0 + h * (0.65 + rng() * 0.35), bz + v7Jitter(rng, 0.18 * sc)];
      const grp = prefix + '_culm';
      builder.tube(grp, species.trunkColor || '#7A9A3A', [bx, y0, bz], top, tr * 0.72, tr * 0.5, 6);
      const nodes = 3 + Math.floor(rng() * 3);
      for (let n = 1; n <= nodes; n++) {
        const p = v7LerpPoint([bx, y0, bz], top, n / (nodes + 1));
        builder.cyl(grp, '#5C7A2A', p, tr * 0.85, tr * 0.22, 'y', 6, { roughness: 0.7 });
      }
      const blades = 3 + Math.floor(rng() * 3);
      for (let b = 0; b < blades; b++) {
        const ba = rng() * Math.PI * 2;
        const tip = [top[0] + Math.cos(ba) * spread * (0.35 + rng() * 0.35), top[1] + v7Jitter(rng, h * 0.08), top[2] + Math.sin(ba) * spread * (0.35 + rng() * 0.35)];
        builder.blade(prefix + '_leaf', b % 2 ? leaf : leaf2, top, tip, spread * 0.10, [Math.cos(ba + Math.PI / 2), 0, Math.sin(ba + Math.PI / 2)], { roughness: 0.8 });
      }
    }
    return { height: h, spread, leaf, trunk: species.trunkColor || '#7A9A3A' };
  }

  if (form === 'bonsai') {
    builder.cyl(prefix + '_pot', '#8B5A2B', [x, y0 + h * 0.06, z], spread * 0.34, h * 0.12, 'y', 8, { roughness: 0.85 });
    const p0 = [x, y0 + h * 0.12, z];
    const p1 = [x + spread * 0.25, y0 + h * 0.42, z - spread * 0.15];
    const p2 = [x + spread * 0.05, y0 + h * 0.62, z + spread * 0.12];
    builder.tube(prefix + '_trunk', trunkColor, p0, p1, tr, tr * 0.82, 6);
    builder.tube(prefix + '_trunk', trunkColor, p1, p2, tr * 0.82, tr * 0.62, 6);
    const pads = [
      { y: h * 0.62, r: spread * 0.34, s: 2 },
      { y: h * 0.76, r: spread * 0.28, s: 2 },
      { y: h * 0.88, r: spread * 0.22, s: 1 }
    ];
    for (const pad of pads) {
      for (let i = 0; i < pad.s; i++) {
        const a = rng() * Math.PI * 2;
        builder.sphere(prefix + '_canopy', i % 2 ? leaf : leaf2, [p2[0] + Math.cos(a) * pad.r * 0.4, y0 + pad.y, p2[2] + Math.sin(a) * pad.r * 0.4], pad.r * (0.8 + rng() * 0.3), 7, 4, { radiusY: pad.r * 0.22, roughness: 0.82 });
      }
    }
    return { height: h, spread, leaf, trunk: trunkColor };
  }

  builder.tube(prefix + '_trunk', trunkColor, [x, y0, z], [x + v7Jitter(rng, 0.03 * sc), topY, z + v7Jitter(rng, 0.03 * sc)], tr, tr * 0.62, 7);
  const branchTop = [x, topY, z];

  if (form === 'conifer') {
    const layers = 4 + Math.floor(rng() * 2);
    for (let i = 0; i < layers; i++) {
      const ly = y0 + h * (0.28 + i * 0.145);
      const rad = spread * (1.0 - i * 0.16);
      const lh = h * 0.30;
      builder.tube(prefix + '_canopy', i % 2 ? leaf : leaf2, [x, ly, z], [x, ly + lh, z], rad, rad * 0.02, 8, { roughness: 0.82 });
    }
    if (season.id === 'winter') v7SnowCaps(builder, prefix, pal.snow, [x, y0 + h * 0.72, z], spread * 0.75, rng, 6);
    return { height: h, spread, leaf, trunk: trunkColor };
  }

  if (form === 'column') {
    const blobs = 4;
    for (let i = 0; i < blobs; i++) {
      const by = y0 + h * (0.55 + i * 0.115);
      const rad = spread * (0.36 - i * 0.035);
      builder.sphere(prefix + '_canopy', i % 2 ? leaf : leaf2, [x + v7Jitter(rng, spread * 0.06), by, z + v7Jitter(rng, spread * 0.06)], rad, 7, 5, { radiusY: rad * (1.35 + rng() * 0.25), roughness: 0.82 });
    }
    if (season.id === 'winter') v7SnowCaps(builder, prefix, pal.snow, [x, y0 + h * 0.82, z], spread * 0.34, rng, 5);
    return { height: h, spread, leaf, trunk: trunkColor };
  }

  if (form === 'flat') {
    const branches = 3;
    for (let i = 0; i < branches; i++) {
      const a = (i / branches) * Math.PI * 2 + rng();
      const end = [x + Math.cos(a) * spread * 0.62, y0 + h * 0.74, z + Math.sin(a) * spread * 0.62];
      builder.tube(prefix + '_branch', trunkColor, branchTop, end, tr * 0.5, tr * 0.16, 5);
    }
    for (let i = 0; i < 6; i++) {
      const a = rng() * Math.PI * 2;
      const rr = Math.sqrt(rng()) * spread * 0.7;
      const rad = spread * (0.26 + rng() * 0.12);
      builder.sphere(prefix + '_canopy', i % 2 ? leaf : leaf2, [x + Math.cos(a) * rr, y0 + h * 0.82 + v7Jitter(rng, h * 0.04), z + Math.sin(a) * rr], rad, 7, 4, { radiusY: rad * 0.22, roughness: 0.82 });
    }
    return { height: h, spread, leaf, trunk: trunkColor };
  }

  if (form === 'baobab') {
    builder.tube(prefix + '_trunk', trunkColor, [x, y0, z], [x, y0 + h * 0.48, z], tr * 2.3, tr * 1.45, 8);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + rng();
      const end = [x + Math.cos(a) * spread * 0.55, y0 + h * 0.78, z + Math.sin(a) * spread * 0.55];
      builder.tube(prefix + '_branch', trunkColor, [x, y0 + h * 0.46, z], end, tr * 0.75, tr * 0.25, 5);
    }
    v7Cluster(builder, prefix + '_canopy', leaf, [x, y0 + h * 0.82, z], spread * 0.55, 4, rng, spread * 0.24, 0.65);
    return { height: h, spread, leaf, trunk: trunkColor };
  }

  if (form === 'willow') {
    const branches = 3;
    for (let i = 0; i < branches; i++) {
      const a = (i / branches) * Math.PI * 2 + rng();
      builder.tube(prefix + '_branch', trunkColor, branchTop, [x + Math.cos(a) * spread * 0.55, y0 + h * 0.72, z + Math.sin(a) * spread * 0.55], tr * 0.5, tr * 0.16, 5);
    }
    v7Cluster(builder, prefix + '_canopy', leaf, [x, y0 + h * 0.76, z], spread * 0.68, 5, rng, spread * 0.28, 0.72);
    for (let i = 0; i < 14; i++) {
      const a = rng() * Math.PI * 2;
      const rr = spread * (0.6 + rng() * 0.5);
      const bx = x + Math.cos(a) * rr, bz = z + Math.sin(a) * rr;
      const base = [bx, y0 + h * (0.70 + rng() * 0.12), bz];
      const tip = [bx + Math.cos(a) * spread * 0.12, y0 + h * (0.16 + rng() * 0.12), bz + Math.sin(a) * spread * 0.12];
      builder.blade(prefix + '_strand', leaf2, base, tip, spread * 0.055, [Math.cos(a + Math.PI / 2), 0, Math.sin(a + Math.PI / 2)], { roughness: 0.84 });
    }
    return { height: h, spread, leaf, trunk: trunkColor };
  }

  /* round / oak / sakura / maple */
  const branches = 3 + Math.floor(rng() * 2);
  for (let i = 0; i < branches; i++) {
    const a = (i / branches) * Math.PI * 2 + rng();
    const end = [x + Math.cos(a) * spread * 0.62, y0 + h * 0.74 + v7Jitter(rng, h * 0.05), z + Math.sin(a) * spread * 0.62];
    builder.tube(prefix + '_branch', trunkColor, branchTop, end, tr * 0.48, tr * 0.14, 5);
  }
  v7Cluster(builder, prefix + '_canopy', leaf, [x, y0 + h * 0.80, z], spread * 0.62, 5 + Math.floor(rng() * 4), rng, spread * 0.30, 0.72);
  v7Cluster(builder, prefix + '_canopy2', leaf2, [x, y0 + h * 0.68, z], spread * 0.48, 3, rng, spread * 0.22, 0.65);
  if (season.id === 'spring' && species.flower) {
    v7Blossoms(builder, prefix + '_blossom', season.palette.blossom, [x, y0 + h * 0.80, z], spread * 0.66, rng, 12, spread * 0.055);
  }
  if (season.id === 'winter') v7SnowCaps(builder, prefix, pal.snow, [x, y0 + h * 0.76, z], spread * 0.6, rng, 6);
  return { height: h, spread, leaf, trunk: trunkColor };
}

function v7BuildGrass(builder, opts) {
  const o = opts || {};
  const rng = o.rng || v7Rng('grass');
  const prefix = o.prefix || 'grass';
  const pal = o.palette || V7_SEASON_PALETTES.summer;
  const x = o.x || 0, y = o.y || 0, z = o.z || 0;
  const sc = o.scale == null ? 1 : o.scale;
  const h = (0.28 + rng() * 0.34) * sc;
  const spread = (0.22 + rng() * 0.18) * sc;
  const blades = clamp(Math.round(o.blades || 9), 3, 18);
  for (let i = 0; i < blades; i++) {
    const a = rng() * Math.PI * 2;
    const rr = Math.sqrt(rng()) * spread;
    const bx = x + Math.cos(a) * rr, bz = z + Math.sin(a) * rr;
    const lean = (0.25 + rng() * 0.7) * spread;
    const tip = [bx + Math.cos(a) * lean, y + h * (0.7 + rng() * 0.5), bz + Math.sin(a) * lean];
    const col = i % 3 === 0 ? pal.grass2 : pal.grass;
    builder.blade(prefix + '_grass', col, [bx, y, bz], tip, spread * (0.16 + rng() * 0.08), [Math.cos(a + Math.PI / 2), 0, Math.sin(a + Math.PI / 2)], { roughness: 0.88 });
  }
  if (o.flowers && o.season && o.season.id === 'spring') {
    for (let i = 0; i < 3; i++) {
      const a = rng() * Math.PI * 2;
      builder.sphere(prefix + '_flower', i % 2 ? '#FFD9E8' : '#F2E86D', [x + Math.cos(a) * spread * 0.6, y + h * 0.55, z + Math.sin(a) * spread * 0.6], spread * 0.12, 5, 3, { roughness: 0.7, radiusY: spread * 0.08 });
    }
  }
  return { height: h, spread };
}

function v7BuildBush(builder, opts) {
  const o = opts || {};
  const rng = o.rng || v7Rng('bush');
  const prefix = o.prefix || 'bush';
  const pal = o.palette || V7_SEASON_PALETTES.summer;
  const x = o.x || 0, y = o.y || 0, z = o.z || 0;
  const sc = o.scale == null ? 1 : o.scale;
  const spread = (0.42 + rng() * 0.34) * sc;
  const leaf = v7Pick(rng, pal.leaf2 || [pal.grass, pal.grass2]);
  const leaf2 = v7Pick(rng, pal.leaf);
  for (let i = 0; i < 4; i++) {
    const a = rng() * Math.PI * 2;
    const rr = rng() * spread * 0.55;
    builder.sphere(prefix + '_bush', i % 2 ? leaf : leaf2, [x + Math.cos(a) * rr, y + spread * (0.35 + rng() * 0.25), z + Math.sin(a) * rr], spread * (0.45 + rng() * 0.3), 7, 5, { radiusY: spread * 0.35, roughness: 0.84 });
  }
  if (o.flowers !== false) {
    for (let i = 0; i < 4; i++) {
      const a = rng() * Math.PI * 2;
      const rr = spread * (0.25 + rng() * 0.4);
      builder.sphere(prefix + '_flower', i % 2 ? '#F2E86D' : '#FFD9E8', [x + Math.cos(a) * rr, y + spread * (0.55 + rng() * 0.25), z + Math.sin(a) * rr], spread * 0.1, 5, 3, { roughness: 0.7, radiusY: spread * 0.06 });
    }
  }
  return { spread };
}

function v7BuildCloud(builder, opts) {
  const o = opts || {};
  const rng = o.rng || v7Rng('cloud');
  const prefix = o.prefix || 'cloud';
  const x = o.x || 0, y = o.y || 5, z = o.z || 0;
  const sc = o.scale == null ? 1 : o.scale;
  const spread = (0.9 + rng() * 0.8) * sc;
  const white = o.color || '#F7FAFF';
  const shadeCol = shade(white, -0.12);
  const count = 5 + Math.floor(rng() * 4);
  for (let i = 0; i < count; i++) {
    const t = (i / Math.max(1, count - 1)) * 2 - 1;
    const rad = spread * (0.28 + rng() * 0.18) * (1 - Math.abs(t) * 0.35);
    builder.sphere(prefix + '_cloud', i % 2 ? white : shadeCol, [x + t * spread * 0.9, y + v7Jitter(rng, spread * 0.14), z + v7Jitter(rng, spread * 0.18)], rad, 7, 4, { radiusY: rad * 0.62, roughness: 0.92, color: white });
  }
  return { spread };
}

function v7BuildPole(builder, opts) {
  const o = opts || {};
  const rng = o.rng || v7Rng('pole');
  const prefix = o.prefix || 'pole';
  const x = o.x || 0, y = o.y || 0, z = o.z || 0;
  const sc = o.scale == null ? 1 : o.scale;
  const h = (3.8 + rng() * 1.4) * sc;
  const wood = '#7A5A3A';
  builder.cyl(prefix + '_pole', wood, [x, y + h / 2, z], 0.11 * sc, h, 'y', 8, { roughness: 0.9 });
  builder.box(prefix + '_pole', wood, [x, y + h * 0.86, z], [2.2 * sc, 0.12 * sc, 0.12 * sc], null, { roughness: 0.9 });
  for (const dx of [-0.85, 0.85]) {
    builder.cyl(prefix + '_insulator', '#C7CDD6', [x + dx * sc, y + h * 0.92, z], 0.07 * sc, 0.16 * sc, 'y', 6, { roughness: 0.35, metallic: 0.2 });
  }
  if (o.wires !== false) {
    for (const dx of [-0.85, 0.85]) {
      const yWire = y + h * 0.93;
      const p0 = [x + dx * sc, yWire, z];
      const p1 = [x + dx * sc, yWire - 0.42 * sc, z + 10 * sc];
      const p2 = [x + dx * sc, yWire, z + 20 * sc];
      for (let s = 0; s < 6; s++) {
        builder.tube(prefix + '_wire', '#23272E', v7CurvePoint(p0, p1, p2, s / 6), v7CurvePoint(p0, p1, p2, (s + 1) / 6), 0.025 * sc, 0.025 * sc, 4, { roughness: 0.6 });
      }
    }
  }
  if (o.lamp !== false) {
    builder.box(prefix + '_pole', wood, [x + 0.6 * sc, y + h * 0.72, z], [1.2 * sc, 0.08 * sc, 0.08 * sc], null, { roughness: 0.85 });
    builder.sphere(prefix + '_lamp', '#FFF1C1', [x + 1.18 * sc, y + h * 0.68, z], 0.15 * sc, 6, 4, { emissive: 1.6, roughness: 0.3 });
  }
  return { height: h };
}

function v7BuildFence(builder, opts) {
  const o = opts || {};
  const rng = o.rng || v7Rng('fence');
  const prefix = o.prefix || 'fence';
  const x = o.x || 0, y = o.y || 0, z = o.z || 0;
  const sc = o.scale == null ? 1 : o.scale;
  const posts = clamp(Math.round(o.posts || 5), 2, 12);
  const span = (o.span || 4) * sc;
  const wood = o.color || '#8B5A2B';
  for (let i = 0; i < posts; i++) {
    const px = x + (i / Math.max(1, posts - 1) - 0.5) * span;
    builder.box(prefix + '_fence', wood, [px, y + 0.6 * sc, z], [0.12 * sc, 1.2 * sc, 0.12 * sc], null, { roughness: 0.9 });
  }
  for (const yy of [0.42, 0.92]) {
    builder.box(prefix + '_fence', shade(wood, 0.1), [x, y + yy * sc, z], [span + 0.1 * sc, 0.1 * sc, 0.07 * sc], null, { roughness: 0.88 });
  }
  return { span };
}

function v7BuildGround(builder, opts) {
  const o = opts || {};
  const pal = o.palette || V7_SEASON_PALETTES.summer;
  const x = o.x || 0, y = o.y || 0, z = o.z || 0;
  const r = o.radius || 6;
  builder.cyl('ground', pal.grass, [x, y - 0.06, z], r, 0.12, 'y', 24, { roughness: 0.92 });
  builder.cyl('ground2', pal.dirt, [x, y - 0.12, z], r * 0.92, 0.08, 'y', 24, { roughness: 0.95 });
}

function v7AnimeSubAnimations(model, opts) {
  const o = opts || {};
  const out = [];
  const seen = new Set();
  for (const g of model.groups) {
    const low = g.name.toLowerCase();
    if (seen.has(g.name)) continue;
    if (/_canopy|_frond|_leaf|_strand|_grass|_bush|_blossom|_culm/.test(low)) {
      const wave = /grass|strand/.test(low) ? 0.18 : /bush/.test(low) ? 0.12 : 0.09;
      out.push({ target: g.name, motion: 'wave', speed: 0.55 + (out.length % 4) * 0.08, amplitude: wave });
      seen.add(g.name);
    } else if (/_cloud/.test(low)) {
      out.push({ target: g.name, motion: 'bob', speed: 0.25, amplitude: 0.22 });
      seen.add(g.name);
    }
  }
  return out;
}

function v7AnimeWindPython(model, subAnims, opts) {
  const o = opts || {};
  const lines = [
    '"""Blender Forge - Anime wind scene.',
    'Run in Blender 4.2+ after placing model.glb next to this script.',
    'It imports the GLB, builds toon materials, adds an inverted-hull outline,',
    'an anime sky and looping wind keyframes on canopy/grass groups.',
    '"""',
    'import bpy, os, math, json',
    '',
    'SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))',
    'GLB = os.path.join(SCRIPT_DIR, "model.glb")',
    'FPS = ' + String(o.fps || 24),
    'FRAMES = ' + String(o.frames || 120),
    '',
    'def clear():',
    '    bpy.ops.object.select_all(action="SELECT")',
    '    bpy.ops.object.delete(use_global=False)',
    '    for block in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras):',
    '        for item in list(block):',
    '            if item.users == 0:',
    '                block.remove(item)',
    '',
    'def import_glb():',
    '    if not os.path.isfile(GLB):',
    '        raise FileNotFoundError(GLB)',
    '    bpy.ops.import_scene.gltf(filepath=GLB)',
    '    return [o for o in bpy.context.scene.objects if o.type == "MESH"]',
    '',
    'def toon_material(name, color, bands=' + String(o.bands || 3) + '):',
    '    mat = bpy.data.materials.new(name)',
    '    mat.use_nodes = True',
    '    nt = mat.node_tree',
    '    nt.nodes.clear()',
    '    out = nt.nodes.new("ShaderNodeOutputMaterial")',
    '    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")',
    '    diff.inputs["Color"].default_value = (1, 1, 1, 1)',
    '    s2rgb = nt.nodes.new("ShaderNodeShaderToRGB")',
    '    ramp = nt.nodes.new("ShaderNodeValToRGB")',
    '    ramp.color_ramp.interpolation = "CONSTANT"',
    '    ramp.color_ramp.elements[0].position = 0.0',
    '    ramp.color_ramp.elements[0].color = (color[0] * 0.42, color[1] * 0.42, color[2] * 0.42, 1)',
    '    ramp.color_ramp.elements[1].position = 0.72',
    '    ramp.color_ramp.elements[1].color = (color[0], color[1], color[2], 1)',
    '    mid = ramp.color_ramp.elements.new(0.38)',
    '    mid.color = (color[0] * 0.68, color[1] * 0.68, color[2] * 0.68, 1)',
    '    emit = nt.nodes.new("ShaderNodeEmission")',
    '    emit.inputs["Strength"].default_value = 1.0',
    '    nt.links.new(diff.outputs[0], s2rgb.inputs[0])',
    '    nt.links.new(s2rgb.outputs[0], ramp.inputs[0])',
    '    nt.links.new(ramp.outputs[0], emit.inputs["Color"])',
    '    nt.links.new(emit.outputs[0], out.inputs["Surface"])',
    '    return mat',
    '',
    'def outline_material():',
    '    mat = bpy.data.materials.new("BF_Outline")',
    '    mat.use_nodes = True',
    '    nt = mat.node_tree',
    '    nt.nodes.clear()',
    '    out = nt.nodes.new("ShaderNodeOutputMaterial")',
    '    emit = nt.nodes.new("ShaderNodeEmission")',
    '    emit.inputs["Color"].default_value = (0.02, 0.022, 0.03, 1)',
    '    emit.inputs["Strength"].default_value = 1.0',
    '    nt.links.new(emit.outputs[0], out.inputs["Surface"])',
    '    return mat',
    '',
    'def style_meshes(meshes, outline=True):',
    '    omat = outline_material()',
    '    for obj in meshes:',
    '        for slot in list(obj.material_slots):',
    '            old = slot.material',
    '            if old is None:',
    '                continue',
    '            base = old.diffuse_color[:3] if old.diffuse_color else (0.5, 0.6, 0.4)',
    '            if old.use_nodes:',
    '                bsdf = old.node_tree.nodes.get("Principled BSDF")',
    '                if bsdf and "Base Color" in bsdf.inputs:',
    '                    base = tuple(bsdf.inputs["Base Color"].default_value)[:3]',
    '            slot.material = toon_material("BF_Toon_" + old.name, base)',
    '        if outline:',
    '            obj.data.materials.append(omat)',
    '            mod = obj.modifiers.new("BF_Outline", "SOLIDIFY")',
    '            mod.thickness = ' + String(round(o.outline_thickness == null ? 0.014 : o.outline_thickness, 4)),
    '            mod.offset = 1.0',
    '            mod.use_flip_normals = True',
    '            mod.material_offset = len(obj.material_slots) - 1',
    '            mod.use_rim = False',
    '',
    'def anime_world():',
    '    world = bpy.context.scene.world or bpy.data.worlds.new("BF_World")',
    '    bpy.context.scene.world = world',
    '    world.use_nodes = True',
    '    nt = world.node_tree',
    '    nt.nodes.clear()',
    '    out = nt.nodes.new("ShaderNodeOutputWorld")',
    '    bg = nt.nodes.new("ShaderNodeBackground")',
    '    tex = nt.nodes.new("ShaderNodeTexCoord")',
    '    sep = nt.nodes.new("ShaderNodeSeparateXYZ")',
    '    ramp = nt.nodes.new("ShaderNodeValToRGB")',
    '    ramp.color_ramp.elements[0].position = 0.35',
    '    ramp.color_ramp.elements[0].color = (1.0, 0.72, 0.56, 1)',
    '    ramp.color_ramp.elements[1].position = 0.78',
    '    ramp.color_ramp.elements[1].color = (0.28, 0.52, 0.88, 1)',
    '    nt.links.new(tex.outputs["Generated"], sep.inputs[0])',
    '    nt.links.new(sep.outputs["Z"], ramp.inputs[0])',
    '    nt.links.new(ramp.outputs[0], bg.inputs["Color"])',
    '    nt.links.new(bg.outputs[0], out.inputs["Surface"])',
    '',
    'def ground_and_lights():',
    '    bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, 0))',
    '    ground = bpy.context.object',
    '    ground.name = "BF_Ground"',
    '    mat = bpy.data.materials.new("BF_Ground")',
    '    mat.use_nodes = True',
    '    bsdf = mat.node_tree.nodes.get("Principled BSDF")',
    '    if bsdf:',
    '        bsdf.inputs["Base Color"].default_value = (0.25, 0.55, 0.30, 1)',
    '        bsdf.inputs["Roughness"].default_value = 0.92',
    '    ground.data.materials.append(mat)',
    '    sun = bpy.data.lights.new("BF_Sun", "SUN")',
    '    sun.energy = 3.0',
    '    sun.angle = math.radians(8)',
    '    sobj = bpy.data.objects.new("BF_Sun", sun)',
    '    bpy.context.collection.objects.link(sobj)',
    '    sobj.rotation_euler = (math.radians(52), 0, math.radians(-38))',
    '    rim = bpy.data.lights.new("BF_Rim", "AREA")',
    '    rim.energy = 420',
    '    rim.size = 6',
    '    robj = bpy.data.objects.new("BF_Rim", rim)',
    '    bpy.context.collection.objects.link(robj)',
    '    robj.location = (-5, 5, -4)',
    '    robj.rotation_euler = (math.radians(60), 0, math.radians(-35))',
    '',
    'def camera():',
    '    cam = bpy.data.cameras.new("BF_Camera")',
    '    cam.lens = 50',
    '    obj = bpy.data.objects.new("BF_Camera", cam)',
    '    bpy.context.collection.objects.link(obj)',
    '    bpy.context.scene.camera = obj',
    '    obj.location = (6.2, 3.2, 8.5)',
    '    obj.rotation_euler = (math.radians(78), 0, math.radians(35))',
    '    return obj',
    '',
    'def wind(meshes):',
    '    keys = ["canopy", "frond", "leaf", "strand", "grass", "bush", "culm"]',
    '    for obj in meshes:',
    '        low = obj.name.lower()',
    '        if not any(k in low for k in keys):',
    '            continue',
    '        center = sum((obj.matrix_world @ v.co for v in obj.data.vertices), obj.matrix_world.translation.copy()) / max(1, len(obj.data.vertices))',
    '        pivot = bpy.data.objects.new("BF_Wind_" + obj.name, None)',
    '        bpy.context.collection.objects.link(pivot)',
    '        pivot.location = center',
    '        obj.parent = pivot',
    '        obj.matrix_parent_inverse = pivot.matrix_world.inverted()',
    '        phase = (hash(obj.name) % 100) / 100.0 * math.tau',
    '        amp = math.radians(' + String(round((o.wind_amplitude == null ? 4.5 : o.wind_amplitude), 3)) + ')',
    '        for f in range(1, FRAMES + 1):',
    '            t = (f - 1) / max(1, FRAMES - 1)',
    '            pivot.rotation_euler[0] = math.sin(t * math.tau * 1.5 + phase) * amp',
    '            pivot.rotation_euler[2] = math.cos(t * math.tau * 1.1 + phase) * amp * 0.55',
    '            pivot.keyframe_insert(data_path="rotation_euler", frame=f)',
    '        if pivot.animation_data and pivot.animation_data.action:',
    '            pivot.animation_data.action.name = "BF_Wind_" + obj.name',
    '',
    'def main():',
    '    clear()',
    '    meshes = import_glb()',
    '    style_meshes(meshes, outline=' + String(o.outline === false ? 'False' : 'True') + ')',
    '    anime_world()',
    '    ground_and_lights()',
    '    camera()',
    '    wind(meshes)',
    '    scene = bpy.context.scene',
    '    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items] else "BLENDER_EEVEE"',
    '    scene.frame_start = 1',
    '    scene.frame_end = FRAMES',
    '    scene.render.fps = FPS',
    '    scene.render.resolution_x = 1080',
    '    scene.render.resolution_y = 1080',
    '    scene.render.image_settings.file_format = "PNG"',
    '    scene.render.filepath = os.path.join(SCRIPT_DIR, "anime-render-")',
    '    scene.view_settings.view_transform = "Standard"',
    '    scene.frame_set(1)',
    '    print("Blender Forge anime scene ready: " + str(len(meshes)) + " meshes, " + str(len(meshes)) + " wind groups")',
    '',
    'if __name__ == "__main__":',
    '    main()',
    ''
  ];
  return lines.join('\n');
}

async function toolAnime(args, io) {
  const a = args || {};
  const prompt = String(a.prompt || a.description || '').trim();
  const text = prompt.toLowerCase();
  let asset = String(a.asset || a.kind || '').toLowerCase();
  if (!asset) {
    if (/\b(grass|lawn|meadow)\b/.test(text)) asset = 'grass';
    else if (/\b(bush|shrub|hedge)\b/.test(text)) asset = 'bush';
    else if (/\b(cloud|sky)\b/.test(text)) asset = 'cloud';
    else if (/\b(pole|utility|electric|wire)\b/.test(text)) asset = 'pole';
    else if (/\b(fence|railing)\b/.test(text)) asset = 'fence';
    else if (/\b(pack|diorama|set|kit)\b/.test(text)) asset = 'pack';
    else if (/\b(forest|grove|woods)\b/.test(text)) asset = 'grove';
    else asset = 'tree';
  }
  if (!['tree', 'grass', 'bush', 'cloud', 'pole', 'fence', 'pack', 'grove'].includes(asset)) asset = 'tree';
  const season = v7SeasonInfo(a.season, prompt);
  const seed = a.seed == null ? packHashSeed(prompt + '|' + asset + '|' + season.id) : a.seed;
  const rng = v7Rng(seed);
  const speciesInfo = v7SpeciesInfo(a.species, prompt);
  const count = clamp(Math.round(Number(a.count) || (asset === 'grove' ? 5 : 1)), 1, 24);
  const scale = v7Num(a.scale, 1, 0.2, 4);
  const builder = new V7Builder();
  const built = [];
  const isWinter = season.id === 'winter';

  if (asset === 'tree' || asset === 'grove') {
    if (asset === 'grove' || count > 1) {
      const n = asset === 'grove' ? Math.max(2, count) : count;
      const mixed = String(a.species || '').toLowerCase() === 'mixed' || /\b(mixed|forest|variety)\b/.test(text);
      const keys = Object.keys(V7_TREE_SPECIES);
      for (let i = 0; i < n; i++) {
        const sp = mixed ? V7_TREE_SPECIES[v7Pick(rng, keys)] : speciesInfo;
        const ang = (i / n) * Math.PI * 2 + rng() * 0.4;
        const rr = n <= 3 ? 1.4 : 1.4 + (i % 3) * 1.2;
        const x = Math.cos(ang) * rr * scale;
        const z = Math.sin(ang) * rr * scale;
        const info = v7BuildTree(builder, sp, {
          prefix: 'tree' + i, rng, season, x, z, scale: scale * (0.85 + rng() * 0.3)
        });
        built.push({ species: sp.id, x: round(x, 3), z: round(z, 3), height: round(info.height, 3) });
      }
      if (a.ground !== false) v7BuildGround(builder, { palette: season.palette, radius: Math.max(4.5, count * 0.9) * scale });
    } else {
      const info = v7BuildTree(builder, speciesInfo, { prefix: 'tree', rng, season, scale });
      built.push({ species: speciesInfo.id, height: round(info.height, 3), spread: round(info.spread, 3) });
    }
  } else if (asset === 'grass') {
    const n = Math.max(1, count);
    for (let i = 0; i < n; i++) {
      const a2 = rng() * Math.PI * 2;
      const rr = n === 1 ? 0 : Math.sqrt(rng()) * 1.2 * scale;
      v7BuildGrass(builder, {
        prefix: 'grass' + i, rng, palette: season.palette, season,
        x: Math.cos(a2) * rr, z: Math.sin(a2) * rr, scale, flowers: a.flowers !== false
      });
    }
  } else if (asset === 'bush') {
    const n = Math.max(1, count);
    for (let i = 0; i < n; i++) {
      const a2 = rng() * Math.PI * 2;
      const rr = n === 1 ? 0 : Math.sqrt(rng()) * 1.1 * scale;
      v7BuildBush(builder, { prefix: 'bush' + i, rng, palette: season.palette, x: Math.cos(a2) * rr, z: Math.sin(a2) * rr, scale });
    }
  } else if (asset === 'cloud') {
    const n = Math.max(1, count);
    for (let i = 0; i < n; i++) {
      v7BuildCloud(builder, { prefix: 'cloud' + i, rng, x: (i - (n - 1) / 2) * 2.2 * scale, y: 4.5 + rng() * 1.2, z: v7Jitter(rng, 0.8), scale });
    }
  } else if (asset === 'pole') {
    v7BuildPole(builder, { prefix: 'pole', rng, scale });
    if (a.fence !== false) v7BuildFence(builder, { prefix: 'fence', rng, x: 0, z: 2.2 * scale, scale });
  } else if (asset === 'fence') {
    v7BuildFence(builder, { prefix: 'fence', rng, posts: count + 3, scale });
  } else {
    /* pack */
    v7BuildGround(builder, { palette: season.palette, radius: 6.2 * scale });
    const palette = isWinter ? ['pine', 'cedar', 'dead'] : ['sakura', 'pine', 'maple'];
    const spots = [[-2.4, -1.2], [2.1, -2.0], [0.2, 2.2]];
    for (let i = 0; i < spots.length; i++) {
      const sp = V7_TREE_SPECIES[palette[i % palette.length]];
      const info = v7BuildTree(builder, sp, { prefix: 'tree' + i, rng, season, x: spots[i][0] * scale, z: spots[i][1] * scale, scale: scale * (0.85 + rng() * 0.2) });
      built.push({ species: sp.id, x: spots[i][0], z: spots[i][1], height: round(info.height, 3) });
    }
    v7BuildBush(builder, { prefix: 'bush0', rng, palette: season.palette, x: -4.1 * scale, z: 1.4 * scale, scale });
    v7BuildBush(builder, { prefix: 'bush1', rng, palette: season.palette, x: 3.8 * scale, z: 0.8 * scale, scale });
    for (let i = 0; i < 8; i++) {
      const a2 = rng() * Math.PI * 2;
      v7BuildGrass(builder, { prefix: 'grass' + i, rng, palette: season.palette, season, x: Math.cos(a2) * 4.6 * scale, z: Math.sin(a2) * 4.6 * scale, scale: scale * 0.85 });
    }
    v7BuildPole(builder, { prefix: 'pole', rng, x: -4.6 * scale, z: -3.2 * scale, scale: scale * 0.85, wires: false });
    v7BuildFence(builder, { prefix: 'fence', rng, x: 1.5 * scale, z: 4.2 * scale, span: 4.5 * scale, scale: scale * 0.9 });
    v7BuildCloud(builder, { prefix: 'cloud0', rng, x: -1.8 * scale, y: 5.6 * scale, z: -2.4 * scale, scale });
    v7BuildCloud(builder, { prefix: 'cloud1', rng, x: 3.2 * scale, y: 4.8 * scale, z: 1.6 * scale, scale: scale * 0.75 });
  }

  const name = v7Str(a.name, (asset === 'tree' || asset === 'grove') ? titleCase(speciesInfo.label) + (season.id === 'winter' ? ' Winter' : '') + ' Anime Tree' : titleCase(asset) + ' Anime ' + season.label + ' Pack');
  let model = builder.finish(name, { kind: 'anime-' + asset, style: season.id });
  model.color = season.palette.leaf[0];
  model.accent = season.palette.grass;
  model.palette = { season: season.id, season_label: season.label, leaves: season.palette.leaf, grass: season.palette.grass };
  model.prompt = prompt || (season.label + ' anime ' + asset);
  model.spec = {
    detail: 'low', shadeBands: clamp(Math.round(Number(a.shade_bands) || 3), 2, 5),
    outline: a.outline !== false, cleanTopology: false, bevel: 0
  };
  const outlineThickness = v7Num(a.outline_thickness, 0.018, 0.004, 0.08);
  if (a.outline !== false) model = p50AddOutline(model, outlineThickness);
  model.spec = Object.assign({}, model.spec, { outline: a.outline !== false });
  const subAnims = a.wind === false ? [] : v7AnimeSubAnimations(model, { season });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const written = await writeModelOutputs(io, model, {
    dir,
    format: a.format || 'all',
    camera: a.camera || 'orbit',
    duration: a.duration,
    fps: a.fps,
    resolution: a.resolution,
    preview: a.preview,
    blender_python: true,
    export_downloads: a.export_downloads,
    sub_animations: subAnims,
    shade_bands: model.spec.shadeBands
  });
  const files = written.files;
  let renderInfo = null;
  try {
    const render = v7RenderToonStill(model, {
      width: clamp(Math.round(Number(a.width) || 960), 320, 1600),
      height: clamp(Math.round(Number(a.height) || 720), 240, 1600),
      preset: a.toon_preset || 'anime',
      sky: season.palette.sky,
      seed: seed,
      shade_bands: model.spec.shadeBands,
      speed_lines: asset === 'tree' || asset === 'grove' ? 0 : false,
      bloom: true
    });
    files.render_png = await writeBinary(io, dir + '/render.png', render.png);
    files.anime_png = await writeBinary(io, dir + '/render-anime.png', render.png);
    renderInfo = { width: render.width, height: render.height, sky: render.sky, preset: 'anime' };
  } catch (e) { /* render optional */ }
  files.anime_json = await v6WriteJson(io, dir + '/anime.json', {
    format: 'blender-forge-anime', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), asset, species: speciesInfo.id,
    season: season.id, season_label: season.label, seed, scale, count,
    built, outline: a.outline !== false, outline_thickness: outlineThickness,
    wind: { enabled: a.wind !== false, groups: subAnims.map((x) => x.target), frames: 120, fps: 24 },
    palette: model.palette, triangles: model.triangles, groups: model.groups.map((g) => g.name),
    render: renderInfo
  });
  files.wind_py = await writeText(io, dir + '/wind.py', v7AnimeWindPython(model, subAnims, {
    fps: 24, frames: 120, bands: model.spec.shadeBands, outline: a.outline !== false,
    outline_thickness: outlineThickness, wind_amplitude: a.wind_amplitude == null ? 4.5 : a.wind_amplitude
  }));
  files.anime_readme = await writeText(io, dir + '/README-ANIME.txt', [
    'BLENDER FORGE — ANIME 3D PACK',
    '='.repeat(48), '',
    'Asset   : ' + asset + (built.length ? ' (' + built.map((b) => b.species).join(', ') + ')' : ''),
    'Season  : ' + season.label,
    'Mesh    : ' + model.triangles + ' triangles, ' + model.vertices + ' vertices',
    'Outline : ' + (a.outline !== false ? 'inverted hull' : 'off'),
    'Wind    : ' + (a.wind !== false ? subAnims.length + ' animated groups' : 'off'),
    '', 'FILES',
    '  model.glb        Import into Blender/Godot/Unity/Three.js.',
    '  scene.py         Standard Blender scene (materials, camera, lights).',
    '  wind.py          Anime scene: toon bands, outline, sky and wind keyframes.',
    '  render-anime.png Preview render with anime sky and cel shading.',
    '  anime.json       Species, season and wind metadata.',
    '', 'USAGE',
    '  1. Put model.glb and wind.py in the same folder.',
    '  2. Open wind.py in Blender 4.2+ and press Alt+P / Run Script.',
    '  3. Play the timeline (120 frames) to see the wind sway.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  if (a.export_downloads !== false) {
    try {
      const d = await exportDownloads(io, files, model);
      written.downloads = d;
    } catch (e) { /* optional */ }
  }
  const res = v5Result('blender_anime', model, { dir, files, downloads: written.downloads }, {
    anime: {
      asset, species: speciesInfo.id, season: season.id, season_label: season.label,
      built, outline: a.outline !== false, wind_groups: subAnims.length,
      palette: model.palette, render: renderInfo
    }
  }, [
    'Open render-anime.png for the cel-shaded preview, then wind.py in Blender to see the sway.',
    'Use season spring/summer/autumn/winter, or species sakura/pine/maple/palm/bamboo/bonsai.',
    'For a full environment use blender_scatter; for any model use blender_toon.'
  ]);
  res.version = V7_VERSION;
  return res;
}
