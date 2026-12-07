/* ===== 38-pack5.js ===== */

/* Pack 2.1: cutaway, mirror/array, brand kit and scale reference.
   (Scene Composer 2.0 lives in 50-tools.js where the original tool is.) */

function mergeGroupList(groups) {
  const byKey = new Map();
  const order = [];
  for (const g of groups) {
    if (!g.indices || !g.indices.length) continue;
    const key = [g.name, g.color, g.metallic, g.roughness, g.alpha == null ? 1 : g.alpha, g.emissive || 0, g.clearcoat || 0].join('|');
    let out = byKey.get(key);
    if (!out) {
      out = {
        name: g.name, color: g.color, metallic: g.metallic, roughness: g.roughness,
        emissive: g.emissive || 0, alpha: g.alpha == null ? 1 : g.alpha,
        procedural: g.procedural || null,
        clearcoat: g.clearcoat || 0,
        positions: [], normals: [], indices: [], uvs: null
      };
      byKey.set(key, out);
      order.push(out);
    }
    const base = out.positions.length / 3;
    for (let i = 0; i < g.positions.length; i++) out.positions.push(g.positions[i]);
    for (let i = 0; i < g.normals.length; i++) out.normals.push(g.normals[i]);
    if (g.uvs && g.uvs.length) {
      if (!out.uvs) out.uvs = [];
      for (let i = 0; i < g.uvs.length; i++) out.uvs.push(g.uvs[i]);
    } else if (out.uvs) {
      for (let i = 0; i < g.positions.length / 3 * 2; i++) out.uvs.push(0, 0);
    }
    for (const idx of g.indices) out.indices.push(base + idx);
  }
  return order;
}

function expandGroupToSoup(g) {
  const positions = [], normals = [], indices = [], uvs = [];
  const hasUvs = g.uvs && g.uvs.length === g.positions.length / 3 * 2;
  for (let t = 0; t + 2 < g.indices.length; t += 3) {
    const base = positions.length / 3;
    for (let k = 0; k < 3; k++) {
      const vi = g.indices[t + k];
      positions.push(g.positions[vi * 3], g.positions[vi * 3 + 1], g.positions[vi * 3 + 2]);
      normals.push(g.normals[vi * 3], g.normals[vi * 3 + 1], g.normals[vi * 3 + 2]);
      if (hasUvs) uvs.push(g.uvs[vi * 2], g.uvs[vi * 2 + 1]);
    }
    indices.push(base, base + 1, base + 2);
  }
  const out = {
    name: g.name, color: g.color, metallic: g.metallic, roughness: g.roughness,
    emissive: g.emissive || 0, alpha: g.alpha == null ? 1 : g.alpha, procedural: g.procedural || null,
    clearcoat: g.clearcoat || 0,
    positions, normals, indices
  };
  if (hasUvs) out.uvs = uvs;
  return out;
}

function recomputeSoupNormals(g) {
  for (let t = 0; t + 2 < g.indices.length; t += 3) {
    const ia = g.indices[t] * 3, ib = g.indices[t + 1] * 3, ic = g.indices[t + 2] * 3;
    const a = [g.positions[ia], g.positions[ia + 1], g.positions[ia + 2]];
    const b = [g.positions[ib], g.positions[ib + 1], g.positions[ib + 2]];
    const c = [g.positions[ic], g.positions[ic + 1], g.positions[ic + 2]];
    const n = impFaceNormal(a, b, c);
    for (const base of [ia, ib, ic]) {
      g.normals[base] = round(n[0], 5);
      g.normals[base + 1] = round(n[1], 5);
      g.normals[base + 2] = round(n[2], 5);
    }
  }
  return g;
}

function translateGroupPositions(g, offset) {
  for (let i = 0; i < g.positions.length; i += 3) {
    g.positions[i] = round(g.positions[i] + offset[0], 5);
    g.positions[i + 1] = round(g.positions[i + 1] + offset[1], 5);
    g.positions[i + 2] = round(g.positions[i + 2] + offset[2], 5);
  }
  return g;
}

/* ---------------------------------------------------------------- cutaway */

function buildCutModel(model, opts) {
  const o = opts || {};
  const axisName = String(o.axis || 'x').toLowerCase();
  const axis = axisName === 'y' ? 1 : axisName === 'z' ? 2 : 0;
  const b = model.bounds;
  const plane = o.at_m != null ? Number(o.at_m) : b.min[axis] + clamp(Number(o.at == null ? 0.5 : o.at), 0, 1) * b.size[axis];
  const keepPositive = String(o.keep || 'positive').toLowerCase() !== 'negative';
  let removed = 0, kept = 0;
  const groups = [];
  for (const g of model.groups) {
    const keepIdx = [];
    for (let t = 0; t + 2 < g.indices.length; t += 3) {
      let c = 0;
      for (let k = 0; k < 3; k++) c += g.positions[g.indices[t + k] * 3 + axis] / 3;
      const keep = keepPositive ? c >= plane : c <= plane;
      if (keep) { keepIdx.push(g.indices[t], g.indices[t + 1], g.indices[t + 2]); kept++; }
      else removed++;
    }
    if (!keepIdx.length) continue;
    const filtered = Object.assign({}, g, { indices: keepIdx });
    const welded = impWeldGroup(filtered, { weld: false, normals: 'keep' });
    if (welded.group.indices.length) groups.push(welded.group);
  }
  if (!groups.length) throw new Error('Cut plane removes the whole model — move "at" or flip "keep".');
  const cut = modelStatsFromGroups(model, groups);
  cut.imported = true;
  cut.imported_source = {
    format: 'cutaway', file: '', skipped_primitives: 0, textured_materials: 0,
    note: 'Cutaway along ' + axisName + ' at ' + round(plane, 4) + ' (kept ' + (keepPositive ? 'positive' : 'negative') + ' side).'
  };
  return {
    model: cut,
    stats: {
      axis: axisName, plane: round(plane, 4),
      keep: keepPositive ? 'positive' : 'negative',
      before_triangles: model.triangles,
      after_triangles: cut.triangles,
      removed_triangles: removed,
      kept_triangles: kept
    }
  };
}

async function toolCutaway(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const built = buildCutModel(loaded.model, { axis: a.axis, at: a.at, at_m: a.at_m, keep: a.keep });
  const model = built.model;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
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
  files.cutaway_json = await writeText(io, dir + '/cutaway.json', JSON.stringify({
    format: 'blender-forge-cutaway', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), cut: built.stats, bounds: model.bounds
  }, null, 2));
  files.readme = await writeText(io, dir + '/README-CUTAWAY.txt', [
    'BLENDER FORGE — CUTAWAY VIEW',
    '='.repeat(48), '',
    'Model   : ' + model.name,
    'Plane   : ' + built.stats.axis + ' = ' + built.stats.plane + ' m (kept ' + built.stats.keep + ' side)',
    'Mesh    : ' + built.stats.before_triangles + ' -> ' + built.stats.after_triangles + ' triangles (' + built.stats.removed_triangles + ' removed)',
    '', 'Open render.png for the cut hero shot, or import model.glb to orbit the sectioned mesh.',
    'Note: the cut face is open (no cap geometry) — a presentation section, not a solid.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    cutaway: built.stats,
    files, folder: dir, downloads: out.downloads,
    next_steps: [
      'Open render.png for the cutaway hero shot.',
      'Move the plane with at (0-1 fraction) or at_m (metres), flip side with keep:"negative".'
    ]
  };
}

/* ------------------------------------------------------------- mirror/array */

function buildArrayModel(model, opts) {
  const o = opts || {};
  const mode = String(o.mode || 'array').toLowerCase();
  const soup = model.groups.map(expandGroupToSoup);
  const all = [];
  let count = 0;
  const pushCopy = (transform) => {
    for (const g of soup) {
      const copy = Object.assign({}, g, {
        positions: g.positions.slice(), normals: g.normals.slice(),
        indices: g.indices.slice(), uvs: g.uvs ? g.uvs.slice() : undefined
      });
      transform(copy);
      recomputeSoupNormals(copy);
      all.push(copy);
    }
    count++;
  };
  if (mode === 'mirror' || mode === 'flip') {
    const axisName = String(o.axis || 'x').toLowerCase();
    const axis = axisName === 'y' ? 1 : axisName === 'z' ? 2 : 0;
    const plane = o.at_m != null ? Number(o.at_m) : model.bounds.center[axis];
    if (mode === 'mirror' && o.include_original !== false) pushCopy(() => {});
    pushCopy((g) => {
      for (let i = 0; i < g.positions.length; i += 3) g.positions[i + axis] = round(2 * plane - g.positions[i + axis], 5);
      for (let t = 0; t + 2 < g.indices.length; t += 3) {
        const tmp = g.indices[t + 1];
        g.indices[t + 1] = g.indices[t + 2];
        g.indices[t + 2] = tmp;
      }
    });
    var stats = { mode, axis: axisName, plane: round(plane, 4), copies: count, include_original: mode === 'mirror' && o.include_original !== false };
  } else {
    const cols = clamp(Math.round(Number(o.cols) || 2), 1, 6);
    const rows = clamp(Math.round(Number(o.rows) || cols), 1, 6);
    const gap = o.gap == null ? 0.3 : clamp(Number(o.gap) || 0, 0, 20);
    const cw = model.bounds.size[0] + gap, cd = model.bounds.size[2] + gap;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ox = (c - (cols - 1) / 2) * cw;
        const oz = (r - (rows - 1) / 2) * cd;
        pushCopy((g) => translateGroupPositions(g, [ox, 0, oz]));
      }
    }
    var stats = { mode: 'array', cols, rows, gap: round(gap, 4), copies: count };
  }
  const merged = mergeGroupList(all);
  const combined = modelStatsFromGroups(model, merged);
  combined.imported = true;
  combined.imported_source = {
    format: 'array', file: '', skipped_primitives: 0, textured_materials: 0,
    note: 'Mirror/array result (' + mode + ') derived from "' + model.name + '".'
  };
  return { model: combined, stats };
}

async function toolArray(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const built = buildArrayModel(loaded.model, {
    mode: a.mode, axis: a.axis, at_m: a.at_m, include_original: a.include_original,
    cols: a.cols, rows: a.rows, gap: a.gap
  });
  const model = built.model;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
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
  files.array_json = await writeText(io, dir + '/array.json', JSON.stringify({
    format: 'blender-forge-array', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), array: built.stats,
    before_triangles: loaded.model.triangles, after_triangles: model.triangles,
    bounds: model.bounds
  }, null, 2));
  files.readme = await writeText(io, dir + '/README-ARRAY.txt', [
    'BLENDER FORGE — MIRROR & ARRAY',
    '='.repeat(48), '',
    'Mode    : ' + built.stats.mode,
    'Copies  : ' + built.stats.copies,
    'Mesh    : ' + loaded.model.triangles + ' -> ' + model.triangles + ' triangles',
    '', 'Open render.png for the lineup shot, or import model.glb to orbit the copies in 3D.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    array: built.stats,
    files, folder: dir, downloads: out.downloads,
    next_steps: [
      'Open render.png for the mirror/array lineup shot.',
      'Use mode:"mirror" with axis/at_m, or mode:"array" with cols/rows/gap, to reshape it.'
    ]
  };
}

/* ---------------------------------------------------------------- brand kit */

const PIXEL_FONT = {
  A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'],
  C: ['011', '100', '100', '100', '011'], D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'], J: ['001', '001', '001', '101', '010'],
  K: ['101', '110', '100', '110', '101'], L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'], N: ['110', '101', '101', '101', '101'],
  O: ['010', '101', '101', '101', '010'], P: ['110', '101', '110', '100', '100'],
  Q: ['010', '101', '101', '110', '011'], R: ['110', '101', '110', '101', '101'],
  S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'], V: ['101', '101', '101', '101', '010'],
  W: ['101', '101', '111', '111', '101'], X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'], Z: ['111', '001', '010', '100', '111'],
  '0': ['010', '101', '101', '101', '010'], '1': ['010', '110', '010', '010', '111'],
  '2': ['010', '101', '001', '010', '111'], '3': ['110', '001', '010', '001', '110'],
  '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '110', '001', '110'],
  '6': ['011', '100', '110', '101', '010'], '7': ['111', '001', '010', '010', '010'],
  '8': ['010', '101', '010', '101', '010'], '9': ['010', '101', '011', '001', '110'],
  ' ': ['000', '000', '000', '000', '000'], '.': ['000', '000', '000', '000', '010'],
  ',': ['000', '000', '000', '010', '100'], '-': ['000', '000', '111', '000', '000'],
  '+': ['000', '010', '111', '010', '000'], '/': ['001', '001', '010', '100', '100'],
  "'": ['010', '010', '000', '000', '000'], '!': ['010', '010', '010', '000', '010'],
  ':': ['000', '010', '000', '010', '000'], '&': ['010', '101', '010', '101', '011'],
  '?': ['010', '101', '001', '010', '010'], '(': ['001', '010', '010', '010', '001'],
  ')': ['100', '010', '010', '010', '100']
};

function pixelTextWidth(text, scale) {
  const s = String(text || '');
  return s.length ? s.length * 4 * scale - scale : 0;
}

function drawPixelText(pixels, w, h, text, x, y, scale, rgb) {
  const s = clamp(Math.round(Number(scale) || 1), 1, 10);
  const str = String(text || '').toUpperCase();
  let cx = Math.round(x);
  for (const ch of str) {
    const glyph = PIXEL_FONT[ch] || PIXEL_FONT[' '];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 3; c++) {
        if (glyph[r][c] !== '1') continue;
        for (let dy = 0; dy < s; dy++) {
          for (let dx = 0; dx < s; dx++) {
            const px = cx + c * s + dx, py = Math.round(y) + r * s + dy;
            if (px < 0 || px >= w || py < 0 || py >= h) continue;
            const i = (py * w + px) * 4;
            pixels[i] = Math.round(rgb[0] * 255);
            pixels[i + 1] = Math.round(rgb[1] * 255);
            pixels[i + 2] = Math.round(rgb[2] * 255);
            pixels[i + 3] = 255;
          }
        }
      }
    }
    cx += 4 * s;
  }
  return pixelTextWidth(str, s);
}

function applyBrandOverlay(pixels, w, h, brand) {
  const b = brand || {};
  const barH = clamp(Math.round(Number(b.bar_height) || Math.round(h * 0.16)), 36, 200);
  const barY = h - barH;
  const accent = hexToRgb(b.color || '#FF9D4D');
  const dark = hexToRgb('#070A0F');
  for (let y = barY; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      pixels[i] = Math.round(dark[0] * 255);
      pixels[i + 1] = Math.round(dark[1] * 255);
      pixels[i + 2] = Math.round(dark[2] * 255);
      pixels[i + 3] = 255;
    }
  }
  if (b.bar !== false) {
    for (let y = Math.max(0, barY - 6); y < barY; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        pixels[i] = Math.round(accent[0] * 255);
        pixels[i + 1] = Math.round(accent[1] * 255);
        pixels[i + 2] = Math.round(accent[2] * 255);
        pixels[i + 3] = 255;
      }
    }
  }
  const name = String(b.name || '').toUpperCase();
  const tagline = String(b.tagline || '').toUpperCase();
  const avail = Math.max(40, w - 48);
  let titleScale = clamp(Math.floor(avail / Math.max(1, pixelTextWidth(name, 1))), 1, 8);
  if (tagline) titleScale = Math.min(titleScale, 5);
  const titleH = 5 * titleScale;
  const tagScale = clamp(Math.floor(titleScale * 0.6), 1, 4);
  const totalH = titleH + (tagline ? tagScale * 5 + 8 : 0);
  const textY = barY + Math.max(6, Math.floor((barH - totalH) / 2));
  const usedW = drawPixelText(pixels, w, h, name, 24, textY, titleScale, [1, 1, 1]);
  if (tagline) drawPixelText(pixels, w, h, tagline, 24, textY + titleH + 8, tagScale, accent);
  return { bar_height: barH, title_scale: titleScale, text_width: usedW };
}

async function toolBrand(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  let model = loaded.model;
  if (a.render_style) model = applyRenderStyle(model, a.render_style);
  const width = clamp(Math.round(Number(a.width) || 960), 320, 1600);
  const height = clamp(Math.round(Number(a.height) || 720), 240, 1600);
  const still = rRenderStills(model, {
    width, height, background: a.background || 'studio', shadow: a.shadow !== false,
    views: ['hero'], ss: a.ss || 1,
    grade: a.grade, bloom: a.bloom, dof: a.dof, dof_strength: a.dof_strength,
    fog: a.fog, fog_density: a.fog_density,
    ink: a.ink, pixelate: a.pixelate,
    glitch: a.glitch, glitch_seed: a.glitch_seed, film: a.film,
    weather: a.weather, weather_seed: a.weather_seed, weather_amount: a.weather_amount
  });
  const pixels = still.views[0].pixels;
  const brand = {
    name: a.brand_name || a.name || model.name,
    tagline: a.tagline || a.text || '',
    color: detectColor(a.color) || normalizeColorInput(a.color) || '#FF9D4D',
    bar: a.bar !== false,
    bar_height: a.bar_height
  };
  const applied = applyBrandOverlay(pixels, width, height, brand);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.branded_png = await writeBinary(io, dir + '/branded.png', rEncodePNG(width, height, pixels));
  files.brand_json = await writeText(io, dir + '/brand.json', JSON.stringify({
    format: 'blender-forge-brand', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), brand,
    overlay: applied, width, height
  }, null, 2));
  files.readme = await writeText(io, dir + '/README-BRAND.txt', [
    'BLENDER FORGE — BRAND KIT',
    '='.repeat(48), '',
    'Brand   : ' + brand.name,
    'Tagline : ' + (brand.tagline || '(none)'),
    'Accent  : ' + brand.color,
    '', 'branded.png has your name/tagline burnt into a bottom bar (Latin A-Z/0-9 pixel font).',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    brand: Object.assign({}, brand, applied),
    files, folder: dir, downloads: null,
    next_steps: [
      'Share branded.png — your name appears on every render.',
      'Try tagline + brand_name + color to match your channel/post style.'
    ]
  };
}

/* ----------------------------------------------------------- scale reference */

function buildScaleReferenceModel(model, opts) {
  const o = opts || {};
  const gap = o.gap == null ? 0.35 : clamp(Number(o.gap) || 0, 0, 5);
  const b = model.bounds;
  const groundY = -b.min[1];
  const groups = [];
  for (const g of model.groups) {
    const ng = cloneGroup(g);
    translateGroupPositions(ng, [0, groundY, 0]);
    groups.push(ng);
  }
  // Human reference (own builder height ~1.87 m), greyscaled, standing to the right.
  const human = buildModel({ prompt: 'a reference human', kind: 'human', color: '#5B6B82' });
  const humanH = human.bounds.size[1];
  const hx = b.max[0] + gap - human.bounds.min[0];
  const hy = -human.bounds.min[1];
  const hz = b.center[2] - human.bounds.center[2];
  for (const g of human.groups) {
    const ng = cloneGroup(g);
    ng.name = 'ref_' + g.name;
    ng.color = '#5B6B82';
    ng.metallic = 0; ng.roughness = 0.9; ng.emissive = 0; ng.alpha = 1; ng.procedural = null;
    translateGroupPositions(ng, [hx, hy, hz]);
    groups.push(ng);
  }
  // Ruler: vertical bar + 0.5 m ticks on the left.
  const topY = Math.max(b.size[1], humanH);
  const ticks = Math.max(1, Math.ceil(topY / 0.5));
  const rulerMesh = new Mesh('ruler');
  const rx = b.min[0] - gap - 0.06;
  addBox(rulerMesh, [rx, topY / 2, b.center[2] - 0.02], [0.05, topY, 0.04]);
  for (let i = 0; i <= ticks; i++) {
    addBox(rulerMesh, [rx, i * 0.5, b.center[2]], [0.28, i % 2 === 0 ? 0.045 : 0.03, 0.045]);
  }
  groups.push({
    name: 'ruler', color: '#F4C430', metallic: 0.1, roughness: 0.5, emissive: 0.25, alpha: 1,
    positions: rulerMesh.pos.slice(), normals: rulerMesh.nrm.slice(), indices: rulerMesh.idx.slice()
  });
  const proto = Object.assign({}, model, { name: model.name + ' (scale reference)' });
  const combined = modelStatsFromGroups(proto, groups);
  return {
    model: combined,
    stats: {
      model_size_m: b.size.map((v) => round(v, 4)),
      human_height_m: round(humanH, 4),
      model_height_humans: round(b.size[1] / Math.max(humanH, 1e-6), 3),
      model_width_humans: round(b.size[0] / Math.max(humanH, 1e-6), 3),
      ruler_m: round(ticks * 0.5, 2),
      human_offset_m: [round(hx, 4), round(hy, 4), round(hz, 4)]
    }
  };
}

async function toolMeasure(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const built = buildScaleReferenceModel(loaded.model, { gap: a.gap });
  const model = built.model;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(loaded.model));
  const files = {};
  files.glb = await writeBinary(io, dir + '/model-reference.glb', exportGLB(model));
  const width = clamp(Math.round(Number(a.width) || 960), 320, 1600);
  const height = clamp(Math.round(Number(a.height) || 720), 240, 1600);
  try {
    const still = rRenderStills(model, {
      width, height, background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(width, height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files.scale_json = await writeText(io, dir + '/scale.json', JSON.stringify({
    format: 'blender-forge-scale-reference', version: 1, plugin_version: PLUGIN_VERSION,
    name: loaded.model.name, created_at: timestamp(), scale: built.stats
  }, null, 2));
  const s = built.stats;
  files.readme = await writeText(io, dir + '/README-SCALE.txt', [
    'BLENDER FORGE — SCALE REFERENCE',
    '='.repeat(48), '',
    'Model    : ' + loaded.model.name,
    'Size     : ' + s.model_size_m.join(' x ') + ' m (W x H x D)',
    'Human    : ' + s.human_height_m + ' m tall (grey figure on the right)',
    'Ruler    : yellow bar with 0.5 m ticks on the left, up to ' + s.ruler_m + ' m',
    '', 'This model is ' + s.model_height_humans + ' humans tall and ' + s.model_width_humans + ' humans wide.',
    'Open render.png to see the model next to the person and ruler.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(loaded.model),
    scale: built.stats,
    files, folder: dir, downloads: null,
    next_steps: [
      'Open render.png — grey human and yellow ruler show the true size at a glance.',
      'model-reference.glb contains model + human + ruler for your own scenes.'
    ]
  };
}

