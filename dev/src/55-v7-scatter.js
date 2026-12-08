/* ===== 55-v7-scatter.js ===== */

/* Environment Scatter: one call builds a playable low-poly environment with
   terrain bands, scattered trees/grass/bushes/rocks, a winding path, water,
   fence, background hills, clouds and an optional night sky. Deterministic
   seed, pure JS geometry and a Blender scatter.py scene. */

const V7_SCATTER_PRESETS = {
  meadow: {
    label: 'Meadow', season: 'summer', sky: 'day', toon: 'ghibli',
    grid: 41, width: 30, height: 2.4, trees: 7, grass: 95, bushes: 11, rocks: 7,
    flowers: true, water: false, path: true, fence: true, hills: 4, clouds: 3,
    terrain: { grass: '#5BB85E', grass2: '#7BC96F', rock: '#8A8F86', sand: '#CDBB90', snow: '#F4F7FB' }
  },
  forest: {
    label: 'Forest', season: 'summer', sky: 'day', toon: 'ghibli',
    grid: 45, width: 32, height: 3.2, trees: 34, grass: 60, bushes: 18, rocks: 10,
    flowers: false, water: true, path: true, fence: false, hills: 5, clouds: 2,
    terrain: { grass: '#2F7D45', grass2: '#3E9B4F', rock: '#707A72', sand: '#B9A578', snow: '#F4F7FB' }
  },
  autumn: {
    label: 'Autumn', season: 'autumn', sky: 'sunset', toon: 'anime',
    grid: 43, width: 30, height: 2.8, trees: 24, grass: 70, bushes: 13, rocks: 9,
    flowers: false, water: true, path: true, fence: true, hills: 5, clouds: 3,
    terrain: { grass: '#9CA34A', grass2: '#C9B458', rock: '#8A7A6A', sand: '#C9A46A', snow: '#F4F7FB' }
  },
  winter: {
    label: 'Winter', season: 'winter', sky: 'storm', toon: 'pastel',
    grid: 43, width: 32, height: 3.4, trees: 17, grass: 35, bushes: 6, rocks: 9,
    flowers: false, water: true, path: true, fence: true, hills: 5, clouds: 4,
    terrain: { grass: '#DCE6EE', grass2: '#F2F6FA', rock: '#9AA4AE', sand: '#D8D2C4', snow: '#FFFFFF' }
  },
  desert: {
    label: 'Desert', season: 'summer', sky: 'sunset', toon: 'shonen',
    grid: 41, width: 32, height: 2.2, trees: 4, grass: 18, bushes: 4, rocks: 18,
    flowers: false, water: false, path: true, fence: false, hills: 5, clouds: 1,
    terrain: { grass: '#D9B36C', grass2: '#E8C98A', rock: '#B07A4A', sand: '#E4C88F', snow: '#F4F7FB' },
    species: ['acacia', 'dead', 'palm']
  },
  tropical: {
    label: 'Tropical', season: 'summer', sky: 'day', toon: 'anime',
    grid: 43, width: 30, height: 2.4, trees: 13, grass: 70, bushes: 16, rocks: 6,
    flowers: true, water: true, path: true, fence: false, hills: 4, clouds: 3,
    terrain: { grass: '#3E9B4F', grass2: '#65C26B', rock: '#7A828E', sand: '#E8D5A8', snow: '#F4F7FB' },
    species: ['palm', 'palm', 'sakura', 'bamboo']
  },
  night: {
    label: 'Night', season: 'summer', sky: 'night', toon: 'cyberpunk',
    grid: 43, width: 30, height: 2.8, trees: 11, grass: 45, bushes: 8, rocks: 8,
    flowers: false, water: true, path: true, fence: true, hills: 5, clouds: 2,
    fireflies: true, terrain: { grass: '#24503C', grass2: '#2F6B4A', rock: '#4A5568', sand: '#6B5A44', snow: '#AFC4D8' }
  },
  mountain: {
    label: 'Mountain', season: 'winter', sky: 'storm', toon: 'ghibli',
    grid: 49, width: 36, height: 6.4, trees: 13, grass: 35, bushes: 6, rocks: 24,
    flowers: false, water: true, path: true, fence: false, hills: 7, clouds: 4,
    terrain: { grass: '#6E8A6A', grass2: '#8AA47E', rock: '#808A96', sand: '#A99A80', snow: '#FFFFFF' }
  },
  cherry: {
    label: 'Cherry Blossom', season: 'spring', sky: 'pastel', toon: 'pastel',
    grid: 43, width: 28, height: 2.2, trees: 22, grass: 80, bushes: 10, rocks: 5,
    flowers: true, water: true, path: true, fence: true, hills: 4, clouds: 3,
    terrain: { grass: '#7BC96F', grass2: '#A8D672', rock: '#8A8F86', sand: '#D9C7A7', snow: '#F4F7FB' },
    species: ['sakura', 'sakura', 'oak']
  }
};

function v7ScatterInfo(value, prompt) {
  let id = String(value || '').toLowerCase().replace(/[_\s]+/g, '-');
  if (!V7_SCATTER_PRESETS[id]) id = '';
  if (!id) {
    const text = String(prompt || '').toLowerCase();
    if (/cherry|sakura|blossom/.test(text)) id = 'cherry';
    else if (/winter|snow|ice/.test(text)) id = 'winter';
    else if (/autumn|fall|maple/.test(text)) id = 'autumn';
    else if (/desert|dune|sand/.test(text)) id = 'desert';
    else if (/tropical|jungle|palm|island/.test(text)) id = 'tropical';
    else if (/night|moon|dark/.test(text)) id = 'night';
    else if (/mountain|alpine|peak/.test(text)) id = 'mountain';
    else if (/forest|woods|jungle/.test(text)) id = 'forest';
    else id = 'meadow';
  }
  return Object.assign({ id }, V7_SCATTER_PRESETS[id]);
}

function v7ScatterSampler(heights, n, width, depth, heightM) {
  function heightAt(x, z) {
    const u = clamp(x / width + 0.5, 0, 1) * (n - 1);
    const v = clamp(z / depth + 0.5, 0, 1) * (n - 1);
    const x0 = Math.floor(u), z0 = Math.floor(v);
    const x1 = Math.min(n - 1, x0 + 1), z1 = Math.min(n - 1, z0 + 1);
    const fx = u - x0, fz = v - z0;
    const h00 = heights[z0 * n + x0], h10 = heights[z0 * n + x1];
    const h01 = heights[z1 * n + x0], h11 = heights[z1 * n + x1];
    return ((h00 * (1 - fx) + h10 * fx) * (1 - fz) + (h01 * (1 - fx) + h11 * fx) * fz) * heightM;
  }
  function slopeAt(x, z) {
    const e = Math.max(0.25, width / n * 0.6);
    const hx = (heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e);
    const hz = (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e);
    return Math.sqrt(hx * hx + hz * hz);
  }
  return { heightAt, slopeAt };
}

function v7ScatterTerrainColors(model, colors) {
  for (const g of model.groups) {
    const key = String(g.name || '').toLowerCase();
    if (key === 'grass' || key === 'main') g.color = colors.grass;
    else if (key === 'sand') g.color = colors.sand;
    else if (key === 'rock') g.color = colors.rock;
    else if (key === 'snow') g.color = colors.snow;
  }
  model.color = colors.grass;
  model.accent = colors.sand;
  return model;
}

function v7ScatterPathPoints(width, depth, rng) {
  const pts = [];
  const steps = 18;
  const wobble = 0.16 + rng() * 0.12;
  const phase = rng() * Math.PI * 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = (t - 0.5) * width * 0.86;
    const z = Math.sin(t * Math.PI * 2 + phase) * depth * wobble + (t - 0.5) * depth * 0.22;
    pts.push([x, z]);
  }
  return pts;
}

function v7ScatterPathClearance(pts, x, z) {
  let best = Infinity;
  for (const p of pts) {
    const dx = x - p[0], dz = z - p[1];
    const d = Math.sqrt(dx * dx + dz * dz);
    if (d < best) best = d;
  }
  return best;
}

function v7BuildScatterPath(builder, pts, sampler, widthM, color) {
  const half = widthM * 0.5;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    let dx = b[0] - a[0], dz = b[1] - a[1];
    const len = Math.sqrt(dx * dx + dz * dz) || 1;
    dx /= len; dz /= len;
    const px = -dz * half, pz = dx * half;
    const ya = sampler.heightAt(a[0], a[1]) + 0.035;
    const yb = sampler.heightAt(b[0], b[1]) + 0.035;
    builder.quad('path', color,
      [a[0] - px, ya, a[1] - pz],
      [a[0] + px, ya, a[1] + pz],
      [b[0] + px, yb, b[1] + pz],
      [b[0] - px, yb, b[1] - pz],
      { roughness: 0.96 });
  }
}

function v7BuildScatterFence(builder, pts, sampler, color) {
  const step = Math.max(2, Math.floor(pts.length / 7));
  const placed = [];
  for (let i = step; i < pts.length - step; i += step) {
    const p = pts[i];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    let dx = next[0] - p[0], dz = next[1] - p[1];
    const len = Math.sqrt(dx * dx + dz * dz) || 1;
    dx /= len; dz /= len;
    const off = 2.6;
    const x = p[0] - dz * off, z = p[1] + dx * off;
    if (sampler.slopeAt(x, z) > 0.6) continue;
    const y = sampler.heightAt(x, z);
    placed.push([x, y, z, Math.atan2(dx, dz)]);
  }
  for (const p of placed) {
    builder.box('fence', color, [p[0], p[1] + 0.58, p[2]], [0.12, 1.16, 0.12], [0, p[3], 0], { roughness: 0.92 });
  }
  for (let i = 0; i < placed.length - 1; i++) {
    const a = placed[i], b = placed[i + 1];
    const dx = b[0] - a[0], dz = b[2] - a[2];
    const len = Math.sqrt(dx * dx + dz * dz);
    if (len > 6) continue;
    const mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2;
    const my = (a[1] + b[1]) / 2;
    const ang = Math.atan2(dx, dz);
    for (const dy of [0.38, 0.9]) {
      builder.box('fence2', shade(color, 0.08), [mx, my + dy, mz], [0.09, 0.1, len], [0, ang, 0], { roughness: 0.9 });
    }
  }
  return placed.length;
}

function v7BuildScatterWater(builder, sampler, width, depth, heightM, color, rng) {
  const a = rng() * Math.PI * 2;
  const cx = Math.cos(a) * width * 0.28;
  const cz = Math.sin(a) * depth * 0.28;
  const y = heightM * (0.10 + rng() * 0.08);
  const r = Math.min(width, depth) * (0.18 + rng() * 0.10);
  builder.cyl('water', color, [cx, y, cz], r, 0.06, 'y', 28, { roughness: 0.16, metallic: 0.15, alpha: 0.72 });
  builder.cyl('water', shade(color, -0.12), [cx, y - 0.02, cz], r * 0.92, 0.04, 'y', 24, { roughness: 0.22, alpha: 0.6 });
  return { x: round(cx, 2), z: round(cz, 2), radius: round(r, 2), y: round(y, 2) };
}

function v7BuildBackgroundHills(builder, count, width, depth, heightM, rng, colors) {
  for (let i = 0; i < count; i++) {
    const a = (i / Math.max(1, count)) * Math.PI * 2 + rng() * 0.4;
    const r = width * (0.52 + rng() * 0.22);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const rad = width * (0.16 + rng() * 0.12);
    const h = heightM * (0.55 + rng() * 0.8);
    const col = shade(colors.grass2, -0.05 - rng() * 0.1);
    builder.sphere('hills', col, [x, -heightM * 0.1, z], rad, 9, 5, {
      radiusY: h, roughness: 0.95
    });
    if (heightM > 4) {
      builder.sphere('hills_snow', '#F4F7FB', [x, h * 0.62, z], rad * 0.42, 8, 4, {
        radiusY: h * 0.18, roughness: 0.75
      });
    }
  }
}

async function toolScatter(args, io) {
  const a = args || {};
  const prompt = String(a.prompt || a.description || '').trim();
  const info = v7ScatterInfo(a.preset || a.biome, prompt);
  const seed = a.seed == null ? packHashSeed(prompt + '|' + info.id) : a.seed;
  const rng = v7Rng(seed);
  const season = v7SeasonInfo(info.season, prompt);
  const pal = season.palette;
  const density = v7Num(a.density, 1, 0.3, 2.5);
  const n = clamp(Math.round(Number(a.grid) || info.grid), 21, 81);
  const width = v7Num(a.width_m || a.width, info.width, 6, 120);
  const depth = v7Num(a.depth_m || a.depth, width * (0.72 + rng() * 0.16), 6, 120);
  const heightM = v7Num(a.height_m, info.height, 0.4, 40);
  const counts = {
    trees: Math.round(v7Num(a.trees, info.trees, 0, 80) * density),
    grass: Math.round(v7Num(a.grass, info.grass, 0, 400) * density),
    bushes: Math.round(v7Num(a.bushes, info.bushes, 0, 80) * density),
    rocks: Math.round(v7Num(a.rocks, info.rocks, 0, 100) * density),
    hills: clamp(Math.round(Number(a.hills) || info.hills), 0, 10),
    clouds: clamp(Math.round(Number(a.clouds) || info.clouds), 0, 8)
  };

  const heights = proceduralHeights(n, seed);
  const terrain = buildHeightfieldModel(heights, n, {
    name: 'Terrain', width_m: width, depth_m: depth, height_m: heightM,
    color_mode: 'auto', prompt: prompt || info.label + ' terrain'
  });
  v7ScatterTerrainColors(terrain, info.terrain);
  const sampler = v7ScatterSampler(heights, n, width, depth, heightM);
  const pathPts = info.path && a.path !== false ? v7ScatterPathPoints(width, depth, rng) : [];
  const builder = new V7Builder();
  const meta = { trees: [], rocks: 0, grass: 0, bushes: 0, path_points: pathPts.length, fence_posts: 0, water: null, islands_removed: 0 };

  if (pathPts.length) v7BuildScatterPath(builder, pathPts, sampler, v7Num(a.path_width, 1.8, 0.8, 4), info.terrain.sand);

  const speciesList = (info.species && info.species.length) ? info.species : ['sakura', 'oak', 'pine', 'maple', 'birch', 'willow'];
  const treeSpots = [];
  const attempts = counts.trees * 8 + 20;
  for (let i = 0; i < attempts && treeSpots.length < counts.trees; i++) {
    const x = (rng() - 0.5) * width * 0.86;
    const z = (rng() - 0.5) * depth * 0.86;
    const slope = sampler.slopeAt(x, z);
    if (slope > 0.5) continue;
    if (pathPts.length && v7ScatterPathClearance(pathPts, x, z) < 2.4 + rng()) continue;
    let tooClose = false;
    for (const p of treeSpots) {
      const dx = p.x - x, dz = p.z - z;
      if (dx * dx + dz * dz < 2.2 * 2.2) { tooClose = true; break; }
    }
    if (tooClose) continue;
    const speciesId = speciesList[Math.floor(rng() * speciesList.length) % speciesList.length];
    const species = V7_TREE_SPECIES[speciesId] || V7_TREE_SPECIES.oak;
    const y = sampler.heightAt(x, z);
    const scale = (info.id === 'forest' ? 0.95 : 0.8) + rng() * 0.5;
    const prefix = 'tree_' + speciesId;
    const built = v7BuildTree(builder, species, { prefix, rng, season, x, z, y, scale });
    treeSpots.push({ x, z, species: speciesId, height: round(y + built.height, 2) });
    meta.trees.push({ species: speciesId, x: round(x, 2), z: round(z, 2), h: round(built.height, 2) });
  }

  for (let i = 0; i < counts.grass; i++) {
    const x = (rng() - 0.5) * width * 0.9;
    const z = (rng() - 0.5) * depth * 0.9;
    if (sampler.slopeAt(x, z) > 0.65) continue;
    if (pathPts.length && v7ScatterPathClearance(pathPts, x, z) < 1.2) continue;
    const y = sampler.heightAt(x, z);
    v7BuildGrass(builder, {
      prefix: i % 3 === 0 ? 'grass_b' : 'grass_a', rng, palette: pal, season, x, y, z,
      scale: 0.7 + rng() * 0.8, flowers: info.flowers && i % 7 === 0
    });
    meta.grass++;
  }

  for (let i = 0; i < counts.bushes; i++) {
    const x = (rng() - 0.5) * width * 0.86;
    const z = (rng() - 0.5) * depth * 0.86;
    if (sampler.slopeAt(x, z) > 0.6) continue;
    if (pathPts.length && v7ScatterPathClearance(pathPts, x, z) < 1.6) continue;
    v7BuildBush(builder, { prefix: 'bush', rng, palette: pal, x, y: sampler.heightAt(x, z), z, scale: 0.7 + rng() * 0.7, flowers: info.flowers });
    meta.bushes++;
  }

  for (let i = 0; i < counts.rocks; i++) {
    const x = (rng() - 0.5) * width * 0.9;
    const z = (rng() - 0.5) * depth * 0.9;
    const y = sampler.heightAt(x, z);
    const rad = 0.2 + rng() * 0.7;
    const mesh = builder.mesh(i % 3 === 0 ? 'rock_b' : 'rock_a', i % 3 === 0 ? '#6E7480' : info.terrain.rock, { roughness: 0.95 });
    addSphere(mesh, [x, y + rad * 0.42, z], rad, 6, 4, { radiusY: rad * (0.5 + rng() * 0.4) });
    meta.rocks++;
  }

  if (counts.clouds > 0 && a.clouds !== false) {
    for (let i = 0; i < counts.clouds; i++) {
      v7BuildCloud(builder, {
        prefix: 'cloud', rng, x: (rng() - 0.5) * width * 1.1,
        y: heightM + 3 + rng() * 4, z: (rng() - 0.5) * depth * 1.1, scale: 0.8 + rng() * 0.9
      });
    }
  }

  if (info.water && a.water !== false) {
    meta.water = v7BuildScatterWater(builder, sampler, width, depth, heightM, pal.water, rng);
  }
  if (info.fence && a.fence !== false && pathPts.length) {
    meta.fence_posts = v7BuildScatterFence(builder, pathPts, sampler, '#8B5A2B');
  }
  if (info.fireflies) {
    for (let i = 0; i < 26; i++) {
      const x = (rng() - 0.5) * width * 0.8;
      const z = (rng() - 0.5) * depth * 0.8;
      builder.sphere('firefly', '#D9F99D', [x, sampler.heightAt(x, z) + 0.4 + rng() * 1.8, z], 0.045, 5, 3, { emissive: 2.4, roughness: 0.4 });
    }
  }
  v7BuildBackgroundHills(builder, counts.hills, width, depth, heightM, rng, info.terrain);

  const props = builder.finish(info.label + ' Props', { kind: 'environment-props', style: info.id });
  let model = v6CombineModels(v7Str(a.name, info.label + ' Environment'), [
    { model: terrain, name: null },
    { model: props, name: null }
  ], { kind: 'environment', style: info.id });
  model = v7MergeSameNameGroups(model);
  model.color = info.terrain.grass;
  model.accent = info.terrain.sand;
  model.prompt = prompt || info.label + ' low-poly environment';
  model.palette = { preset: info.id, season: season.id, terrain: info.terrain, sky: info.sky };
  model.spec = { detail: 'low', shadeBands: 3, outline: a.outline === true, cleanTopology: false, bevel: 0 };

  const windGroups = [];
  if (a.wind !== false) {
    for (const g of model.groups) {
      if (/_canopy|_frond|_leaf|_strand|_grass|_bush|_blossom/.test(g.name.toLowerCase())) windGroups.push(g.name);
    }
  }
  const subAnims = windGroups.map((target, i) => ({
    target, motion: 'wave', speed: 0.5 + (i % 4) * 0.07,
    amplitude: /grass|strand/.test(target) ? 0.16 : 0.08
  }));
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const written = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: true, export_downloads: a.export_downloads,
    sub_animations: subAnims, register_library: a.register_library
  });
  const files = written.files;
  let renderInfo = null;
  try {
    const render = v7RenderToonStill(model, {
      width: clamp(Math.round(Number(a.width) || 960), 320, 1600),
      height: clamp(Math.round(Number(a.height) || 640), 240, 1600),
      preset: a.toon_preset || info.toon, sky: a.sky || info.sky, seed,
      shade_bands: 3, speed_lines: false, bloom: true, shadow: true, view: a.view || 'hero'
    });
    files.render_png = await writeBinary(io, dir + '/render.png', render.png);
    files.environment_png = await writeBinary(io, dir + '/environment.png', render.png);
    renderInfo = { width: render.width, height: render.height, preset: render.preset, sky: render.sky };
  } catch (e) { /* render optional */ }
  try {
    const top = rRenderStills(model, { width: 720, height: 720, ss: 1, background: 'light', shadow: true, views: ['top'], grade: 'vivid', bloom: false });
    files.map_png = await writeBinary(io, dir + '/scatter-map.png', rEncodePNG(top.width, top.height, top.views[0].pixels));
  } catch (e) { /* optional */ }
  files.scatter_py = await writeText(io, dir + '/scatter.py', v7ToonPython(model, {
    preset: a.toon_preset || info.toon, bands: 3, outline: false,
    sky: a.sky || info.sky, ground: info.terrain.grass, rim: '#FFE7C2',
    wind: a.wind !== false
  }));
  files.scatter_json = await v6WriteJson(io, dir + '/scatter.json', {
    format: 'blender-forge-scatter', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), preset: info.id, label: info.label,
    seed, grid: n, size_m: [round(width, 2), round(depth, 2)], height_m: heightM,
    counts, placed: meta, triangles: model.triangles, groups: model.groups.map((g) => g.name),
    season: season.id, sky: a.sky || info.sky, wind_groups: windGroups,
    water: meta.water, render: renderInfo
  });
  files.scatter_readme = await writeText(io, dir + '/README-SCATTER.txt', [
    'BLENDER FORGE — ENVIRONMENT SCATTER',
    '='.repeat(48), '',
    'Preset  : ' + info.label + ' (' + info.id + ')',
    'Season  : ' + season.label,
    'Terrain : ' + width.toFixed(1) + ' x ' + depth.toFixed(1) + ' m, ' + heightM.toFixed(1) + ' m high',
    'Props   : ' + counts.trees + ' trees, ' + counts.grass + ' grass, ' + counts.bushes + ' bushes, ' + counts.rocks + ' rocks',
    'Path    : ' + (pathPts.length ? 'winding path' : 'off') + ' · Fence: ' + (meta.fence_posts ? meta.fence_posts + ' posts' : 'off'),
    'Water   : ' + (meta.water ? 'pond at ' + meta.water.x + ', ' + meta.water.z : 'off'),
    'Mesh    : ' + model.triangles + ' triangles, ' + model.groups.length + ' materials',
    '', 'FILES',
    '  model.glb        Complete environment (terrain + props).',
    '  scene.py         Standard Blender scene.',
    '  scatter.py       Toon/ghibli scene with sky, lights, camera and wind.',
    '  render.png       Preview render.',
    '  scatter-map.png  Top-down layout map.',
    '  scatter.json     Preset, seed, counts and placement metadata.',
    '', 'USAGE',
    '  1. Open model.glb in Blender/Godot/Unity/Three.js.',
    '  2. Or put model.glb next to scatter.py and Run Script in Blender 4.2+.',
    '  3. Press play for the wind animation on grass and canopy groups.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  if (a.export_downloads !== false) {
    try { written.downloads = await exportDownloads(io, files, model); } catch (e) { /* optional */ }
  }
  const res = v5Result('blender_scatter', model, { dir, files, downloads: written.downloads }, {
    scatter: {
      preset: info.id, label: info.label, seed, size_m: [round(width, 2), round(depth, 2)],
      height_m: heightM, counts, placed: meta, season: season.id,
      wind_groups: windGroups.length, render: renderInfo
    }
  }, [
    'Open environment.png for the preview and scatter-map.png for the top-down layout.',
    'Run scatter.py in Blender 4.2+ for the sky, lights and wind animation.',
    'Try preset forest/autumn/winter/desert/tropical/night/mountain/cherry, or density:1.6.'
  ]);
  res.version = V7_VERSION;
  return res;
}
