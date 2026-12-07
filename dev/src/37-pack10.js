/* ===== 37-pack10.js ===== */

/* Ten-Pack v2.0.0: random dice, material transfer, variants, sprite sheets,
   texture packs, hero shots, blueprints, exploded views, render styles and
   festive batch packs. All tools share the packLoadModel helper. */

function packHashSeed(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.floor(Math.abs(value)) >>> 0;
  const s = String(value == null ? 'dice' : value);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t = (t + 0x6D2B79F5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

async function packLoadModel(a, io) {
  const args = a || {};
  let filePath = String(args.file_path || args.path || args.file || '').trim();
  if (!filePath && args.model_path && /\.(glb|obj|stl|gltf)$/i.test(String(args.model_path))) filePath = String(args.model_path).trim();
  if (filePath) {
    const bytes = await readBytesForZip(io, filePath);
    if (!bytes.length) throw new Error('Could not read file: ' + filePath);
    const filename = filenameOf(filePath);
    const raw = parseImported(bytes, filename, { up_axis: args.up_axis, z_up: args.z_up, color: args.color });
    let model = importedToModel(raw, {
      name: args.name || titleCase(filename.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')),
      kind: args.kind, color: args.color, sourceName: filename
    });
    model = optimizeImportedModel(model, { weld: args.weld, normals: args.normals, pivot: 'none' }).model;
    if (args.smart_smooth || args.smooth_angle != null) {
      model = smartSmoothModel(model, { angle: args.smooth_angle || (args.smart_smooth === true ? 35 : args.smart_smooth) });
    }
    return { model, dir: '', scenePath: '', source: { type: 'import', file: filePath, format: raw.format } };
  }
  if (args.model_path) {
    const r = await readScene(io, args.model_path);
    return {
      model: modelFromScene(r.scene), dir: dirnameOf(r.scenePath), scenePath: r.scenePath,
      scene: r.scene, source: { type: 'scene', scene: r.scenePath }
    };
  }
  if (args.prompt || args.kind) {
    return { model: buildModel(args), dir: '', scenePath: '', source: { type: 'prompt', prompt: args.prompt || '' } };
  }
  throw new Error('Provide model_path or file_path (.glb/.obj/.stl), or a prompt/kind.');
}

function packModelSummary(model) {
  return {
    name: model.name, kind: model.kind, style: model.style,
    triangles: model.triangles, vertices: model.vertices, materials: model.groups.length,
    size_m: model.bounds.size.map((v) => round(v, 4)), bounds: model.bounds
  };
}

/* ------------------------------------------------------------ render styles */

const RENDER_STYLE_IDS = ['normal', 'clay', 'wireframe', 'xray', 'hologram', 'holofoil'];

function normalizeRenderStyle(value) {
  const v = String(value == null ? 'normal' : value).trim().toLowerCase().replace(/_/g, '-');
  const aliases = {
    '': 'normal', normal: 'normal', standard: 'normal', color: 'normal', colour: 'normal',
    clay: 'clay', matte: 'clay',
    wireframe: 'wireframe', wire: 'wireframe', edges: 'wireframe',
    xray: 'xray', 'x-ray': 'xray', ghost: 'xray',
    hologram: 'hologram', holo: 'hologram', neon: 'hologram',
    holofoil: 'holofoil', foil: 'holofoil', rainbow: 'holofoil', iridescent: 'holofoil'
  };
  return aliases[v] || 'normal';
}

function applyRenderStyle(model, style) {
  const s = normalizeRenderStyle(style);
  const m = cloneModelDeep(model);
  if (s === 'normal') return m;
  for (const g of m.groups) {
    g.procedural = null;
    if (s === 'clay') {
      g.color = '#8E97A3'; g.metallic = 0; g.roughness = 0.95; g.emissive = 0; g.alpha = 1;
    } else if (s === 'hologram') {
      g.color = '#22D3EE'; g.metallic = 0; g.roughness = 0.25; g.emissive = 1.4; g.alpha = 0.85;
    } else if (s === 'xray') {
      g.alpha = 0.32; g.metallic = 0; g.roughness = 0.4; g.emissive = Math.max(g.emissive || 0, 0.25);
    } else if (s === 'holofoil') {
      g.color = '#DCE9F5'; g.metallic = 0.85; g.roughness = 0.22; g.emissive = 0.12; g.alpha = 1; g.holofoil = 1;
    } else if (s === 'wireframe') {
      g.color = '#0B2530'; g.metallic = 0; g.roughness = 0.6; g.emissive = 0.5; g.alpha = 0.92;
    }
  }
  return m;
}

function drawLinePixels(pixels, w, h, x0, y0, x1, y1, rgb) {
  let ax = Math.round(x0), ay = Math.round(y0);
  const bx = Math.round(x1), by = Math.round(y1);
  const dx = Math.abs(bx - ax), dy = -Math.abs(by - ay);
  const sx = ax < bx ? 1 : -1, sy = ay < by ? 1 : -1;
  let err = dx + dy;
  for (let guard = 0; guard < w + h + 4; guard++) {
    if (ax >= 0 && ax < w && ay >= 0 && ay < h) {
      const i = (ay * w + ax) * 4;
      pixels[i] = Math.round(rgb[0] * 255);
      pixels[i + 1] = Math.round(rgb[1] * 255);
      pixels[i + 2] = Math.round(rgb[2] * 255);
      pixels[i + 3] = 255;
    }
    if (ax === bx && ay === by) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; ax += sx; }
    if (e2 <= dx) { err += dx; ay += sy; }
  }
}

function drawWireframeOnPixels(pixels, w, h, model, viewId, spin, camOverride) {
  const preset = RENDER_VIEWS.find((v) => v.id === viewId) || RENDER_VIEWS[0];
  const cam = camOverride || rCameraFor(model, preset, w / h, 0, rModelFitPoints(model, [0]));
  const spinCos = Math.cos(spin || 0), spinSin = Math.sin(spin || 0);
  const spinCenter = model.bounds.center;
  const seen = new Set();
  for (const g of model.groups) {
    const base = hexToRgb(g.color || '#38BDF8');
    const rgb = base.map((c) => clamp(c * 0.45 + 0.55, 0, 1));
    const pairs = [[0, 1], [1, 2], [2, 0]];
    for (let t = 0; t + 2 < g.indices.length; t += 3) {
      for (const [a, b] of pairs) {
        const ia = g.indices[t + a], ib = g.indices[t + b];
        const key = g.name + ':' + Math.min(ia, ib) + '-' + Math.max(ia, ib);
        if (seen.has(key)) continue;
        seen.add(key);
        const spinPt = (vi) => {
          const dx = g.positions[vi * 3] - spinCenter[0], dz = g.positions[vi * 3 + 2] - spinCenter[2];
          return [spinCenter[0] + dx * spinCos + dz * spinSin, g.positions[vi * 3 + 1], spinCenter[2] - dx * spinSin + dz * spinCos];
        };
        const pa3 = spinPt(ia), pb3 = spinPt(ib);
        const pa = rProject(cam, pa3[0], pa3[1], pa3[2], w, h);
        const pb = rProject(cam, pb3[0], pb3[1], pb3[2], w, h);
        if (!pa || !pb) continue;
        drawLinePixels(pixels, w, h, pa.x, pa.y, pb.x, pb.y, rgb);
      }
    }
  }
  return pixels;
}

/* --------------------------------------------------------------- blueprint */

function buildBlueprintSvg(model, opts) {
  const o = opts || {};
  const width = clamp(Math.round(Number(o.width) || 1440), 720, 2400);
  const height = 520;
  const panelW = width / 3;
  const b = model.bounds;
  const views = [
    { id: 'front', label: 'FRONT', proj: (p) => [p[0], p[1]], dimH: b.size[0], dimV: b.size[1], dimHLabel: 'Width' },
    { id: 'side', label: 'SIDE', proj: (p) => [p[2], p[1]], dimH: b.size[2], dimV: b.size[1], dimHLabel: 'Depth' },
    { id: 'top', label: 'TOP', proj: (p) => [p[0], p[2]], dimH: b.size[0], dimV: b.size[2], dimHLabel: 'Width' }
  ];
  const safeColor = (c) => (/^#[0-9a-f]{6}$/i.test(String(c || '')) ? c : '#7DD3FC');
  let out = '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '">';
  out += '<rect width="100%" height="100%" fill="#0B1220"/>';
  out += '<text x="18" y="28" fill="#FF9D4D" font-family="monospace" font-size="16" font-weight="bold">BLENDER FORGE BLUEPRINT — ' + escapeHtml(String(model.name).toUpperCase()) + '</text>';
  out += '<text x="' + (width - 18) + '" y="28" fill="#93A4BB" font-family="monospace" font-size="12" text-anchor="end">' + b.size.map((v) => v.toFixed(2) + ' m').join(' × ') + ' · ' + model.triangles + ' tris</text>';
  let totalEdges = 0;

  views.forEach((view, vi) => {
    const ox = vi * panelW;
    const top = 48, ph = height - top - 64;
    // Collect projected bounds.
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const projected = [];
    for (const g of model.groups) {
      const pts = [];
      for (let i = 0; i < g.positions.length; i += 3) {
        const p2 = view.proj([g.positions[i], g.positions[i + 1], g.positions[i + 2]]);
        pts.push(p2);
        if (p2[0] < minX) minX = p2[0];
        if (p2[1] < minY) minY = p2[1];
        if (p2[0] > maxX) maxX = p2[0];
        if (p2[1] > maxY) maxY = p2[1];
      }
      projected.push({ group: g, pts });
    }
    if (!Number.isFinite(minX)) { minX = minY = 0; maxX = maxY = 1; }
    const bw = Math.max(maxX - minX, 1e-6), bh = Math.max(maxY - minY, 1e-6);
    const scale = Math.min((panelW - 84) / bw, (ph - 56) / bh);
    const fitW = bw * scale, fitH = bh * scale;
    const startX = ox + (panelW - fitW) / 2;
    const startY = top + (ph - fitH) / 2;
    const mapPt = (p2, flipY) => {
      const x = startX + (p2[0] - minX) * scale;
      const y = flipY ? startY + (p2[1] - minY) * scale : startY + (maxY - p2[1]) * scale;
      return [x, y];
    };
    const flipY = view.id === 'top';
    out += '<rect x="' + (ox + 6) + '" y="' + (top - 6) + '" width="' + (panelW - 12) + '" height="' + (ph + 34) + '" fill="none" stroke="#22304A"/>';
    out += '<text x="' + (ox + 16) + '" y="' + (top + 14) + '" fill="#FF9D4D" font-family="monospace" font-size="13" font-weight="bold">' + view.label + '</text>';
    const seen = new Set();
    for (const { group, pts } of projected) {
      const stroke = safeColor(group.color);
      for (let t = 0; t + 2 < group.indices.length; t += 3) {
        const corners = [group.indices[t], group.indices[t + 1], group.indices[t + 2]];
        for (const [a, b2] of [[0, 1], [1, 2], [2, 0]]) {
          const ia = corners[a], ib = corners[b2];
          const key = Math.min(ia, ib) + '-' + Math.max(ia, ib);
          const ekey = group.name + ':' + key;
          if (seen.has(ekey)) continue;
          seen.add(ekey);
          const pa = mapPt(pts[ia], flipY), pb = mapPt(pts[ib], flipY);
          out += '<line x1="' + round(pa[0], 1) + '" y1="' + round(pa[1], 1) + '" x2="' + round(pb[0], 1) + '" y2="' + round(pb[1], 1) + '" stroke="' + stroke + '" stroke-width="1" opacity="0.85"/>';
          totalEdges++;
        }
      }
    }
    // Dimensions: horizontal below, vertical at left.
    const dimY = startY + fitH + 18;
    out += '<line x1="' + round(startX, 1) + '" y1="' + dimY + '" x2="' + round(startX + fitW, 1) + '" y2="' + dimY + '" stroke="#FF9D4D" stroke-width="1"/>';
    out += '<line x1="' + round(startX, 1) + '" y1="' + (dimY - 5) + '" x2="' + round(startX, 1) + '" y2="' + (dimY + 5) + '" stroke="#FF9D4D"/>';
    out += '<line x1="' + round(startX + fitW, 1) + '" y1="' + (dimY - 5) + '" x2="' + round(startX + fitW, 1) + '" y2="' + (dimY + 5) + '" stroke="#FF9D4D"/>';
    out += '<text x="' + round(startX + fitW / 2, 1) + '" y="' + (dimY + 16) + '" fill="#F4C430" font-family="monospace" font-size="12" text-anchor="middle">' + view.dimHLabel + ' ' + round(view.dimH, 2) + ' m</text>';
    const dimX = startX - 16;
    const yTop = startY, yBot = startY + fitH;
    const vLabel = view.id === 'side' ? 'Height' : view.id === 'top' ? 'Depth' : 'Height';
    out += '<line x1="' + dimX + '" y1="' + round(yTop, 1) + '" x2="' + dimX + '" y2="' + round(yBot, 1) + '" stroke="#FF9D4D" stroke-width="1"/>';
    out += '<text x="' + (dimX - 4) + '" y="' + round(startY + fitH / 2, 1) + '" fill="#F4C430" font-family="monospace" font-size="12" text-anchor="middle" transform="rotate(-90 ' + (dimX - 4) + ' ' + round(startY + fitH / 2, 1) + ')">' + vLabel + ' ' + round(view.dimV, 2) + ' m</text>';
  });
  out += '<text x="18" y="' + (height - 12) + '" fill="#7F92AA" font-family="monospace" font-size="11">Generated by Blender Forge v' + PLUGIN_VERSION + ' · hidden lines shown</text>';
  out += '</svg>';
  return {
    svg: out,
    stats: {
      width, height,
      views: views.map((v) => v.id),
      edges: totalEdges,
      dimensions_m: b.size.map((v) => round(v, 4)),
      triangles: model.triangles
    }
  };
}

async function toolBlueprint(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const built = buildBlueprintSvg(model, { width: a.width });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.blueprint_svg = await writeText(io, dir + '/blueprint.svg', built.svg);
  files.blueprint_json = await writeText(io, dir + '/blueprint.json', JSON.stringify({
    format: 'blender-forge-blueprint', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), model: packModelSummary(model), blueprint: built.stats
  }, null, 2));
  files.readme = await writeText(io, dir + '/README-BLUEPRINT.txt', [
    'BLENDER FORGE — BLUEPRINT',
    '='.repeat(48), '',
    'Model    : ' + model.name,
    'Views    : front / side / top (orthographic, hidden lines shown)',
    'Size     : ' + model.bounds.size.map((v) => v.toFixed(2) + ' m').join(' x '),
    'Edges    : ' + built.stats.edges,
    'Triangles: ' + model.triangles,
    '', 'Open blueprint.svg in any browser or vector editor (Inkscape, Illustrator).',
    'Scale: panel dimensions are labelled in metres.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    blueprint: built.stats,
    files, folder: dir, downloads: null,
    next_steps: [
      'Open blueprint.svg in a browser or vector editor and zoom to any view.',
      'Print it via the browser (Ctrl+P) for a paper technical drawing.'
    ]
  };
}

/* ------------------------------------------------------------- exploded view */

function buildExplodedModel(model, opts) {
  const o = opts || {};
  const factor = clamp(o.factor == null ? 0.35 : Number(o.factor) || 0, 0, 1.5);
  const center = model.bounds.center.slice();
  const maxDim = Math.max(model.bounds.size[0], model.bounds.size[1], model.bounds.size[2], 1e-6);
  const parts = [];
  const groups = model.groups.map((g) => {
    const count = Math.max(1, g.positions.length / 3);
    const centroid = [0, 0, 0];
    for (let i = 0; i < g.positions.length; i += 3) {
      centroid[0] += g.positions[i] / count;
      centroid[1] += g.positions[i + 1] / count;
      centroid[2] += g.positions[i + 2] / count;
    }
    let dir = vSub(centroid, center);
    let len = vLen(dir);
    if (len < 1e-6) { dir = [0, 1, 0]; len = 0; }
    else dir = vMul(dir, 1 / len);
    const mag = len * factor + maxDim * factor * 0.15;
    const offset = vMul(dir, mag);
    const ng = cloneGroup(g);
    for (let i = 0; i < ng.positions.length; i += 3) {
      ng.positions[i] = round(ng.positions[i] + offset[0], 5);
      ng.positions[i + 1] = round(ng.positions[i + 1] + offset[1], 5);
      ng.positions[i + 2] = round(ng.positions[i + 2] + offset[2], 5);
    }
    parts.push({
      group: g.name,
      centroid: centroid.map((v) => round(v, 4)),
      offset: offset.map((v) => round(v, 4)),
      triangles: Math.round(g.indices.length / 3)
    });
    return ng;
  });
  const exploded = modelStatsFromGroups(model, groups);
  exploded.imported = true;
  exploded.imported_source = {
    format: 'exploded', file: '', skipped_primitives: 0, textured_materials: 0,
    note: 'Exploded view (factor ' + factor + ') derived from "' + model.name + '".'
  };
  return { model: exploded, factor, parts };
}

async function toolExploded(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const before = packModelSummary(loaded.model);
  const built = buildExplodedModel(loaded.model, { factor: a.factor });
  const model = built.model;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir,
    format: a.format || 'all',
    camera: a.camera || 'orbit',
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  try {
    const still = rRenderStills(model, {
      width: clamp(Math.round(Number(a.width) || 960), 320, 1600),
      height: clamp(Math.round(Number(a.height) || 720), 240, 1600),
      background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files.exploded_json = await writeText(io, dir + '/exploded.json', JSON.stringify({
    format: 'blender-forge-exploded', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), factor: built.factor,
    before_bounds: loaded.model.bounds, after_bounds: model.bounds, parts: built.parts
  }, null, 2));
  files.readme = await writeText(io, dir + '/README-EXPLODED.txt', [
    'BLENDER FORGE — EXPLODED VIEW',
    '='.repeat(48), '',
    'Model   : ' + model.name,
    'Factor  : ' + built.factor + ' (0 = assembled, 1 = fully exploded)',
    '', 'PARTS',
    ...built.parts.map((p) => '  ' + p.group.padEnd(16) + p.triangles + ' tris  offset [' + p.offset.join(', ') + ']'),
    '', 'Open render.png for the exploded hero shot, or import model.glb to see the separated parts in 3D.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    exploded: { factor: built.factor, parts: built.parts, before_size_m: before.size_m, after_size_m: model.bounds.size.map((v) => round(v, 4)) },
    files, folder: dir, downloads: out.downloads,
    next_steps: [
      'Open render.png for the exploded hero shot.',
      'Import model.glb into Blender/Godot/Unity to orbit the separated parts in 3D.'
    ]
  };
}

/* ------------------------------------------------------------------ dice */

const DICE_KINDS = ['car', 'chair', 'table', 'house', 'tree', 'robot', 'mug', 'sword', 'lamp', 'rocket', 'plane', 'human', 'cube', 'sphere', 'torus', 'abstract'];
const DICE_COLORS = ['#D62828', '#2563EB', '#2E9E5B', '#F4C430', '#7C3AED', '#F28C28', '#E84A8A', '#14B8A6', '#F2F4F8', '#15171C', '#D4A017', '#38BDF8'];
const DICE_ANIMATIONS = ['none', 'none', 'spin', 'hover', 'bob', 'sway', 'walk', 'drive', 'pulse', 'float'];

function rollDice(args) {
  const a = args || {};
  const seed = a.seed == null ? (Date.now() & 0xffffffff) >>> 0 : packHashSeed(a.seed);
  const rnd = mulberry32(seed);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length) % arr.length];
  const kind = (a.kind && a.kind !== 'auto' && MODEL_KINDS.includes(a.kind)) ? a.kind : pick(DICE_KINDS);
  const style = kind === 'car' ? pick(['sports', 'sedan', 'suv', 'pickup', 'race']) : 'default';
  const color = a.color ? (detectColor(a.color) || a.color) : pick(DICE_COLORS);
  const camera = a.camera ? normalizeCamera(a.camera) : pick(CAMERA_PRESETS.map((c) => c.id));
  const animation = a.animation != null ? String(a.animation).toLowerCase() : pick(DICE_ANIMATIONS);
  const colorNamePart = colorName(color);
  const article = /^[aeiou]/i.test(colorNamePart) ? 'an' : 'a';
  const prompt = a.prompt ? cleanPrompt(a.prompt)
    : kind === 'car' ? article + ' ' + colorNamePart + ' ' + style + ' car'
    : article + ' ' + colorNamePart + ' ' + kind;
  return {
    seed: a.seed == null ? seed : a.seed,
    kind, style, color,
    color_name: colorNamePart,
    camera, animation, prompt
  };
}

async function toolRandom(args, io) {
  const a = args || {};
  const roll = rollDice(a);
  if (a.game_ready) {
    let r;
    try {
      r = await toolGameReady({
        prompt: roll.prompt, kind: roll.kind, style: roll.style, color: roll.color,
        name: a.name, scale: a.scale, camera: roll.camera, animation: roll.animation,
        material: a.material || a.preset, parts: a.parts || a.groups,
        size: a.size, levels: a.levels, target_tris: a.target_tris, pivot: a.pivot,
        platform: a.platform, gif: a.gif, render: a.render,
        out_dir: a.out_dir, export_downloads: a.export_downloads
      }, io);
    } catch (e) {
      throw new Error('Dice game-ready failed: ' + (e && e.message ? e.message : e));
    }
    const files = Object.assign({}, r.files);
    files.dice_json = await writeText(io, r.folder + '/dice.json', JSON.stringify({
      format: 'blender-forge-dice', version: 1, plugin_version: PLUGIN_VERSION,
      created_at: timestamp(), roll
    }, null, 2));
    return Object.assign({}, r, { dice: roll, files });
  }
  const model = buildModel({
    prompt: roll.prompt, kind: roll.kind, style: roll.style, color: roll.color,
    accent_color: a.accent_color, scale: a.scale, name: a.name, camera: roll.camera, smooth: a.smooth,
    smart_smooth: a.smart_smooth, smooth_angle: a.smooth_angle
  });
  const animation = roll.animation && roll.animation !== 'none' ? buildAnimation(model, {
    animation: roll.animation, duration: a.duration, fps: a.fps, amplitude: a.amplitude, loop: a.loop
  }) : null;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: roll.camera,
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python, animation,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  files.dice_json = await writeText(io, dir + '/dice.json', JSON.stringify({
    format: 'blender-forge-dice', version: 1, plugin_version: PLUGIN_VERSION,
    created_at: timestamp(), roll
  }, null, 2));
  files.dice_readme = await writeText(io, dir + '/README-DICE.txt', [
    'BLENDER FORGE — RANDOM DICE ROLL',
    '='.repeat(48), '',
    'Seed     : ' + roll.seed,
    'Prompt   : ' + roll.prompt,
    'Kind     : ' + roll.kind + (roll.style !== 'default' ? ' / ' + roll.style : ''),
    'Colour   : ' + roll.color + ' (' + roll.color_name + ')',
    'Camera   : ' + roll.camera,
    'Animation: ' + roll.animation,
    '', 'Roll again with a new seed, or pass seed to reproduce this exact model.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    dice: roll,
    model: packModelSummary(model),
    files, folder: dir, downloads: out.downloads,
    next_steps: [
      'Open preview.html to see the roll, or re-roll with a different seed.',
      'Pass game_ready:true next time to bake textures + LODs + share ZIP in one go.'
    ]
  };
}

/* ------------------------------------------------------- material transfer */

async function toolTransfer(args, io) {
  const a = args || {};
  const fromPath = a.from_model_path || a.source_model_path || a.from_path || a.from;
  if (!a.model_path) throw new Error('Provide model_path (target scene) and from_model_path (source scene to copy materials from).');
  if (!fromPath) throw new Error('Provide from_model_path (source scene to copy materials from).');
  const targetLoaded = await readScene(io, a.model_path);
  const sourceLoaded = await readScene(io, fromPath);
  const target = modelFromScene(targetLoaded.scene);
  const source = modelFromScene(sourceLoaded.scene);
  const matchMode = String(a.match || 'name').toLowerCase();
  const fields = Array.isArray(a.fields) && a.fields.length
    ? a.fields.map((f) => String(f).toLowerCase())
    : ['color', 'metallic', 'roughness', 'emissive', 'alpha', 'procedural', 'clearcoat'];
  const matched = [], unmatched = [];
  const usedSource = new Set();
  for (const tg of target.groups) {
    let sg = source.groups.find((g) => g.name.toLowerCase() === tg.name.toLowerCase());
    if (!sg && matchMode === 'index' && source.groups[target.groups.indexOf(tg)]) {
      sg = source.groups[target.groups.indexOf(tg)];
    }
    if (!sg) { unmatched.push(tg.name); continue; }
    usedSource.add(sg.name);
    for (const f of fields) {
      if (f === 'color') tg.color = sg.color;
      else if (f === 'metallic') tg.metallic = sg.metallic;
      else if (f === 'roughness') tg.roughness = sg.roughness;
      else if (f === 'emissive') tg.emissive = sg.emissive || 0;
      else if (f === 'alpha') tg.alpha = sg.alpha == null ? 1 : sg.alpha;
      else if (f === 'procedural') tg.procedural = sg.procedural || null;
      else if (f === 'clearcoat') tg.clearcoat = sg.clearcoat || 0;
    }
    matched.push({ group: tg.name, from: sg.name, color: tg.color });
  }
  const animation = animationFromScene(target, targetLoaded.scene);
  const camera = normalizeCamera(a.camera || targetLoaded.scene.camera || 'orbit');
  const dir = resolveOutDir(a.out_dir, dirnameOf(targetLoaded.scenePath));
  const materials = {
    preset: 'transferred',
    label: 'Transferred from ' + source.name,
    description: 'Materials copied by blender_transfer from ' + sourceLoaded.scenePath,
    parts: matched.map((m) => ({ part: m.group, group: m.group, color: m.color })),
    unresolved: unmatched.slice(),
    source_scene: sourceLoaded.scenePath
  };
  const out = await writeModelOutputs(io, target, {
    dir, format: a.format || 'all', camera,
    duration: animation ? animation.duration : a.duration,
    fps: animation ? animation.fps : a.fps,
    resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python, animation,
    materials, export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  const newScene = Object.assign({}, out.scene, { materials, updated_at: timestamp() });
  files.scene_json = await writeText(io, dir + '/scene.json', JSON.stringify(newScene, null, 2));
  return {
    success: true,
    model: packModelSummary(target),
    transfer: {
      from: sourceLoaded.scenePath,
      from_model: source.name,
      to: a.model_path,
      matched,
      unmatched,
      unused_source_groups: source.groups.map((g) => g.name).filter((n) => !usedSource.has(n)),
      fields
    },
    files, folder: dir, downloads: out.downloads,
    next_steps: [
      'Open preview.html to check the transferred palette.',
      'Run blender_bake or blender_game_ready on this scene.json to bake the transferred look.'
    ]
  };
}

/* ----------------------------------------------------------------- variants */

async function toolVariants(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const base = loaded.model;
  const count = clamp(Math.round(Number(a.count || a.variants) || 6), 2, 12);
  const seed = a.seed == null ? (Date.now() & 0xffffffff) >>> 0 : packHashSeed(a.seed);
  const rnd = mulberry32(seed);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length) % arr.length];
  const presetPool = (Array.isArray(a.presets) && a.presets.length ? a.presets : ['original', 'wood', 'gold', 'carbon', 'chrome', 'neon', 'marble', 'matte'])
    .map((p) => normalizeMaterialPreset(p));
  const colorPool = (Array.isArray(a.colors) && a.colors.length ? a.colors : DICE_COLORS)
    .map((c) => detectColor(c) || c);
  const packName = String(a.name || (base.name + ' variants'));
  const baseDir = resolveOutDir(a.out_dir, FORGE_ROOT + '/' + slugify(packName) + '-' + sceneStamp());
  const variants = [], thumbs = [], items = [];
  for (let i = 0; i < count; i++) {
    const preset = presetPool[i % presetPool.length];
    let color = pick(colorPool);
    let guard = 0;
    while (variants.some((v) => v.preset === preset && v.color === color) && guard++ < 8) color = pick(colorPool);
    const vm = cloneModelDeep(base);
    applyMaterialLab(vm, { preset, color, parts: a.parts || a.groups });
    const label = titleCase(preset) + ' ' + colorName(color);
    const dirName = 'variant-' + String(i + 1).padStart(2, '0') + '-' + slugify(label);
    const itemDir = baseDir + '/' + dirName;
    const out = await writeModelOutputs(io, vm, {
      dir: itemDir, format: a.format || 'glb', camera: a.camera || 'orbit',
      duration: a.duration, fps: a.fps, resolution: a.resolution,
      preview: a.preview === true, blender_python: a.blender_python === true,
      materials: vm.material_lab || null, export_downloads: false
    });
    let thumbPng = null;
    try {
      const still = rRenderStills(vm, { width: 320, height: 240, background: 'studio', shadow: true, views: ['hero'], ss: 1 });
      thumbPng = rEncodePNG(320, 240, still.views[0].pixels);
      out.files.thumb_png = await writeBinary(io, itemDir + '/thumb.png', thumbPng);
      thumbs.push({ width: 320, height: 240, pixels: still.views[0].pixels, color });
    } catch (e) { /* thumb optional */ }
    const entry = {
      index: i, label, preset, color, color_name: colorName(color),
      name: vm.name, triangles: vm.triangles, dir: itemDir, files: out.files
    };
    variants.push(entry);
    items.push({
      name: label, prompt: base.prompt || '', kind: vm.kind, triangles: vm.triangles,
      materials: vm.groups.length, size_m: vm.bounds.size, thumbPng, files: out.files, dirName
    });
  }
  const files = {};
  if (thumbs.length) {
    const sheet = composeContactSheet(thumbs, { thumbWidth: 320, thumbHeight: 240, cols: a.cols });
    files.contact_sheet = await writeBinary(io, baseDir + '/contact-sheet.png', rEncodePNG(sheet.width, sheet.height, sheet.pixels));
  }
  files.variants_json = await writeText(io, baseDir + '/variants.json', JSON.stringify({
    format: 'blender-forge-variants', version: 1, plugin_version: PLUGIN_VERSION,
    name: packName, seed: a.seed == null ? seed : a.seed, created_at: timestamp(),
    base: { name: base.name, kind: base.kind, triangles: base.triangles },
    variants: variants.map((v) => ({ index: v.index, label: v.label, preset: v.preset, color: v.color, color_name: v.color_name, triangles: v.triangles, dir: v.dir }))
  }, null, 2));
  try {
    files.gallery_html = await writeText(io, baseDir + '/variants.html', buildPackHtml({ name: packName, items }));
  } catch (e) { /* gallery optional */ }
  files.readme = await writeText(io, baseDir + '/README-VARIANTS.txt', [
    'BLENDER FORGE — AUTO VARIANTS',
    '='.repeat(48), '',
    'Base    : ' + base.name + ' (' + base.triangles + ' tris)',
    'Seed    : ' + (a.seed == null ? seed : a.seed),
    '', 'VARIANTS',
    ...variants.map((v) => '  ' + String(v.index + 1).padStart(2, '0') + '  ' + v.label.padEnd(22) + v.color + '  ' + v.dir.split('/').pop()),
    '', files.contact_sheet ? 'Open contact-sheet.png to compare every variant at a glance.' : '',
    'Each variant folder has its own scene.json for paint/bake/LOD/share.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].filter((l) => l !== '').join('\n'));
  return {
    success: true,
    base: packModelSummary(base),
    variants,
    files, folder: baseDir, downloads: null,
    next_steps: [
      files.contact_sheet ? 'Open contact-sheet.png to pick a favourite variant.' : '',
      'Use any variant scene.json with blender_bake, blender_lod or blender_share.'
    ].filter((s) => s !== '')
  };
}

/* ------------------------------------------------------------------ sprites */

function composeSpriteSheet(frames, fw, fh, cols) {
  const n = Math.max(1, frames.length);
  const c = clamp(Math.round(Number(cols) || Math.ceil(Math.sqrt(n))), 1, 24);
  const rows = Math.ceil(n / c);
  const width = c * fw, height = rows * fh;
  const pixels = new Uint8Array(width * height * 4);
  frames.forEach((frame, i) => {
    const x = (i % c) * fw, y = Math.floor(i / c) * fh;
    blitThumb(pixels, width, height, frame, fw, fh, x, y);
  });
  return { width, height, pixels, cols: c, rows };
}

async function toolSprite(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const mode = String(a.mode || 'turntable').toLowerCase();
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  let frames = [], fw = 0, fh = 0;
  if (mode === 'views') {
    const views = (Array.isArray(a.views) && a.views.length ? a.views : RENDER_VIEWS.map((v) => v.id))
      .map((v) => normalizeRenderView(v));
    const width = clamp(Math.round(Number(a.width) || 480), 160, 1200);
    const height = clamp(Math.round(Number(a.height) || 360), 120, 1200);
    const stills = rRenderStills(model, {
      width, height, background: a.background || 'studio', shadow: a.shadow !== false, views, ss: 1
    });
    frames = stills.views.map((s) => s.pixels);
    fw = width; fh = height;
    var frameViews = stills.views.map((s) => s.view);
  } else {
    fw = clamp(Math.round(Number(a.frame_size) || Number(a.width) || 256), 64, 512);
    fh = clamp(Math.round(Number(a.height) || fw * 0.75), 48, 512);
    const count = clamp(Math.round(Number(a.frames) || 16), 4, 48);
    const bg = normalizeRenderBackground(a.background || 'studio') === 'transparent' ? 'dark' : normalizeRenderBackground(a.background || 'studio');
    const target = rNewTarget(fw, fh);
    const bgImg = rSolidBackground(fw, fh, bg);
    const spins = [0, Math.PI / 4, Math.PI / 2, Math.PI * 3 / 4, Math.PI, Math.PI * 5 / 4, Math.PI * 3 / 2, Math.PI * 7 / 4];
    const cam = rCameraFor(model, RENDER_VIEWS[0], fw / fh, 0, rModelFitPoints(model, spins));
    for (let f = 0; f < count; f++) {
      const spin = (f / count) * Math.PI * 2;
      target.color.set(bgImg);
      target.depth.fill(2);
      if (a.shadow !== false) rDrawShadow(target, model, cam);
      rDrawModel(target, model, cam, spin, bg);
      frames.push(rDownsample(target.color, fw, fh, fw, fh));
    }
    var frameViews = null;
  }
  const sheet = composeSpriteSheet(frames, fw, fh, a.cols);
  const files = {};
  files.sprite_sheet = await writeBinary(io, dir + '/sprite-sheet.png', rEncodePNG(sheet.width, sheet.height, sheet.pixels));
  files.sprites_json = await writeText(io, dir + '/sprites.json', JSON.stringify({
    format: 'blender-forge-sprites', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), mode,
    frames: frames.length, cols: sheet.cols, rows: sheet.rows,
    frame_width: fw, frame_height: fh, fps: clamp(Math.round(Number(a.fps) || 12), 1, 60),
    views: frameViews
  }, null, 2));
  files.readme = await writeText(io, dir + '/README-SPRITES.txt', [
    'BLENDER FORGE — SPRITE SHEET',
    '='.repeat(48), '',
    'Model   : ' + model.name,
    'Mode    : ' + mode,
    'Frames  : ' + frames.length + ' (' + fw + 'x' + fh + ' each, ' + sheet.cols + ' cols x ' + sheet.rows + ' rows)',
    '', 'Import sprite-sheet.png into your engine as a sprite atlas; frame size and grid are in sprites.json.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    sprites: { mode, frames: frames.length, cols: sheet.cols, rows: sheet.rows, frame_width: fw, frame_height: fh, sheet_width: sheet.width, sheet_height: sheet.height },
    files, folder: dir, downloads: null,
    next_steps: [
      'Use sprite-sheet.png as a texture atlas in Unity/Godot/Three.js sprite animations.',
      'Adjust cols/frames with mode:"views" for a 6-angle character sheet.'
    ]
  };
}

/* -------------------------------------------------------------- texture pack */

function makeTextureModel(presetId) {
  const preset = normalizeMaterialPreset(presetId || 'wood');
  const usePreset = preset === 'original' ? 'wood' : preset;
  const positions = [-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5];
  const normals = [];
  for (let i = 0; i < 6; i++) normals.push(0, 1, 0);
  const proto = {
    name: titleCase(usePreset) + ' Texture', kind: 'abstract', style: 'default',
    color: '#B8C2CF', accent: '#B8C2CF', prompt: 'a flat ' + usePreset + ' texture plane',
    scale: 1, bounds: { min: [0, 0, 0], max: [1, 1, 1], size: [1, 1, 1], center: [0.5, 0.5, 0.5] }
  };
  const model = modelStatsFromGroups(proto, [{
    name: 'paint', color: '#B8C2CF', metallic: 0, roughness: 0.8, emissive: 0, alpha: 1,
    positions, normals, indices: [0, 1, 2, 3, 4, 5]
  }]);
  const lab = applyMaterialLab(model, { preset: usePreset });
  model.material_lab = lab;
  return model;
}

async function toolTexture(args, io) {
  const a = args || {};
  const requested = String(a.material || a.preset || a.pattern || 'wood');
  const model = a.model_path || a.prompt || a.kind
    ? (await packLoadModel(a, io)).model
    : makeTextureModel(requested);
  if (a.model_path || a.prompt || a.kind) {
    if (a.material || a.preset) applyMaterialLab(model, { preset: a.material || a.preset, color: a.color, parts: a.parts || a.groups });
  }
  const baked = bakeTextures(model, {
    size: a.size || a.texture_size || 512,
    padding: a.padding == null ? 0 : a.padding,
    normal_strength: a.normal_strength,
    wear: a.wear
  });
  const dir = resolveOutDir(a.out_dir, FORGE_ROOT + '/' + slugify(model.name) + '-texture-' + sceneStamp());
  const texDir = dir + '/textures';
  const files = {};
  files.basecolor_png = await writeBinary(io, texDir + '/basecolor.png', baked.baseColorPng);
  files.normal_png = await writeBinary(io, texDir + '/normal.png', baked.normalPng);
  files.orm_png = await writeBinary(io, texDir + '/orm.png', baked.ormPng);
  files.glb = await writeBinary(io, dir + '/model-baked.glb', exportGLB(baked.model, { textures: baked.textures }));
  files.texture_json = await writeText(io, dir + '/texture.json', JSON.stringify({
    format: 'blender-forge-texture', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(),
    preset: model.material_lab ? model.material_lab.preset : null,
    texture_size: baked.atlas.size, stats: baked.stats,
    groups: baked.atlas.groupStats
  }, null, 2));
  files.readme = await writeText(io, dir + '/README-TEXTURE.txt', [
    'BLENDER FORGE — TEXTURE PACK',
    '='.repeat(48), '',
    'Preset  : ' + (model.material_lab ? model.material_lab.label : 'original'),
    'Size    : ' + baked.atlas.size + 'px (' + baked.stats.grid + ' cells)',
    'Maps    : textures/basecolor.png, textures/normal.png, textures/orm.png',
    '', 'Use the PNGs as tiling albedo/normal/ORM maps in Blender, Unity, Godot or Unreal.',
    'Note: pattern-only preview bake — perfect seamless tiling is not guaranteed for every preset.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    texture: {
      preset: model.material_lab ? model.material_lab.preset : null,
      label: model.material_lab ? model.material_lab.label : null,
      texture_size: baked.atlas.size,
      maps: ['basecolor', 'normal', 'orm']
    },
    files, folder: dir, downloads: null,
    next_steps: [
      'Drop the three PNGs into your engine material (albedo / normal / ORM).',
      'Try preset wood, marble, rust, carbon, holo, ice, lava or concrete.'
    ]
  };
}

/* ---------------------------------------------------------------- hero shot */

function scoreStillPixels(pixels, w, h) {
  const bg = [pixels[0] || 0, pixels[1] || 0, pixels[2] || 0];
  let covered = 0;
  const total = w * h;
  for (let i = 0; i < pixels.length; i += 4) {
    const d = Math.abs(pixels[i] - bg[0]) + Math.abs(pixels[i + 1] - bg[1]) + Math.abs(pixels[i + 2] - bg[2]);
    if (d > 48) covered++;
  }
  const coverage = total ? covered / total : 0;
  return { coverage: round(coverage, 4), score: round(coverage, 4), background: bg };
}

async function toolHero(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const width = clamp(Math.round(Number(a.width) || 960), 320, 1600);
  const height = clamp(Math.round(Number(a.height) || 720), 240, 1600);
  const views = (Array.isArray(a.views) && a.views.length ? a.views : RENDER_VIEWS.map((v) => v.id))
    .map((v) => normalizeRenderView(v));
  const stills = rRenderStills(model, {
    width, height, background: a.background || 'studio', shadow: a.shadow !== false, views, ss: a.ss || 1,
    grade: a.grade, bloom: a.bloom, dof: a.dof, dof_strength: a.dof_strength,
    fog: a.fog, fog_density: a.fog_density,
    ink: a.ink, pixelate: a.pixelate,
    glitch: a.glitch, glitch_seed: a.glitch_seed, film: a.film,
    passMode: a.pass_mode, depthMap: a.depth_map,
    weather: a.weather, weather_seed: a.weather_seed, weather_amount: a.weather_amount
  });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  const scored = [];
  let best = null;
  for (const still of stills.views) {
    const score = scoreStillPixels(still.pixels, width, height);
    const entry = { view: still.view, coverage: score.coverage, score: score.score, file: null, is_best: false };
    if (!best || score.score > best.score) best = entry;
    scored.push({ entry, pixels: still.pixels });
  }
  for (const s of scored) {
    const name = s.entry.view === (best && best.view) ? 'hero.png' : 'render-' + s.entry.view + '.png';
    const path = await writeBinary(io, dir + '/' + name, rEncodePNG(width, height, s.pixels));
    s.entry.file = path;
    if (s.entry === best) {
      s.entry.is_best = true;
      files.hero_png = path;
    } else {
      files['render_' + s.entry.view + '_png'] = path;
    }
  }
  files.hero_json = await writeText(io, dir + '/hero.json', JSON.stringify({
    format: 'blender-forge-hero', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(),
    best_view: best ? best.view : null, best_coverage: best ? best.coverage : 0,
    views: scored.map((s) => s.entry)
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    hero: {
      best_view: best ? best.view : null,
      best_coverage: best ? best.coverage : 0,
      views: scored.map((s) => s.entry)
    },
    files, folder: dir, downloads: null,
    next_steps: [
      'Use hero.png as the share/thumbnail image — it had the largest silhouette coverage.',
      'All other angles are saved as render-<view>.png next to it.'
    ]
  };
}

/* ----------------------------------------------------------------- festivals */

const FESTIVAL_PRESETS = {
  diwali: {
    label: 'Diwali',
    items: [
      { prompt: 'a golden diya lamp', kind: 'lamp', color: '#F4A825', material: 'gold' },
      { prompt: 'a warm cottage house', kind: 'house', color: '#F7B267', material: 'wood' },
      { prompt: 'a glowing orange cube', kind: 'cube', color: '#FF7B00', material: 'neon' },
      { prompt: 'a red sports car', kind: 'car', color: '#D62828', material: 'gold' },
      { prompt: 'a green pine tree', kind: 'tree', color: '#2E9E5B' }
    ]
  },
  holi: {
    label: 'Holi',
    items: [
      { prompt: 'a pink cube', kind: 'cube', color: '#E84A8A', material: 'neon' },
      { prompt: 'a yellow cottage house', kind: 'house', color: '#F4C430' },
      { prompt: 'a blue robot', kind: 'robot', color: '#2563EB', material: 'chrome' },
      { prompt: 'a green tree', kind: 'tree', color: '#2E9E5B' },
      { prompt: 'a purple lamp', kind: 'lamp', color: '#7C3AED', material: 'neon' }
    ]
  },
  christmas: {
    label: 'Christmas',
    items: [
      { prompt: 'a green pine tree', kind: 'tree', color: '#1F7A33', material: 'original' },
      { prompt: 'a snow cottage house', kind: 'house', color: '#F2F4F8' },
      { prompt: 'a red sports car', kind: 'car', color: '#D62828', material: 'chrome' },
      { prompt: 'a golden lamp', kind: 'lamp', color: '#D4A017', material: 'gold' },
      { prompt: 'a silver sword', kind: 'sword', color: '#C9D1DB', material: 'chrome' }
    ]
  },
  eid: {
    label: 'Eid',
    items: [
      { prompt: 'a golden lamp', kind: 'lamp', color: '#D4A017', material: 'gold' },
      { prompt: 'a cream cottage house', kind: 'house', color: '#F4EEDF', material: 'wood' },
      { prompt: 'a white mug', kind: 'mug', color: '#F2F4F8', material: 'original' },
      { prompt: 'a green tree', kind: 'tree', color: '#10B981' },
      { prompt: 'a teal cube', kind: 'cube', color: '#14B8A6', material: 'neon' }
    ]
  }
};

function normalizeFestival(value) {
  const v = String(value == null ? '' : value).trim().toLowerCase().replace(/[\s-]+/g, '_');
  const aliases = {
    diwali: 'diwali', deepavali: 'diwali', holi: 'holi', rang: 'holi',
    christmas: 'christmas', xmas: 'christmas',
    eid: 'eid', ramadan: 'eid', ramzan: 'eid'
  };
  return aliases[v] || null;
}

function festivalItems(value) {
  const id = normalizeFestival(value);
  if (!id) return null;
  return FESTIVAL_PRESETS[id].items.map((item) => Object.assign({}, item));
}

function festivalCatalog() {
  return Object.keys(FESTIVAL_PRESETS).map((id) => ({
    id, label: FESTIVAL_PRESETS[id].label, items: FESTIVAL_PRESETS[id].items.length
  }));
}

