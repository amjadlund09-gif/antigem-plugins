/* ===== 49c-v6-director.js ===== */

/* Scene Director 2.0: prompt -> multi-object scene with floor-snapped,
   collision-free placement, a room shell, lighting plan, individual assets
   and a top-down layout render. */

const V6_DIRECTOR_WORDS = [
  { kind: 'sofa', words: ['sofa', 'couch', 'diwan', 'settee'] },
  { kind: 'table', words: ['table', 'desk', 'mez', 'dining'] },
  { kind: 'chair', words: ['chair', 'kursi', 'stool'] },
  { kind: 'lamp', words: ['lamp', 'light', 'batti', 'diya'] },
  { kind: 'bed', words: ['bed', 'palang', 'cot'] },
  { kind: 'bookshelf', words: ['bookshelf', 'shelf', 'almari', 'bookcase'] },
  { kind: 'tvstand', words: ['tv', 'television', 'console'] },
  { kind: 'tree', words: ['plant', 'tree', 'ped', 'palm'] },
  { kind: 'flower', words: ['flower', 'phool', 'vase'] },
  { kind: 'rock', words: ['rock', 'stone'] },
  { kind: 'mug', words: ['mug', 'cup', 'chai'] },
  { kind: 'furniture', words: ['furniture', 'furni'] }
];

const V6_DIRECTOR_PRESETS = {
  living: ['sofa', 'table', 'lamp', 'tree', 'tvstand'],
  bedroom: ['bed', 'bookshelf', 'lamp', 'chair'],
  office: ['table', 'chair', 'bookshelf', 'lamp'],
  cafe: ['table', 'chair', 'mug', 'flower', 'lamp'],
  garden: ['tree', 'flower', 'rock', 'chair'],
  shop: ['table', 'bookshelf', 'lamp', 'mug']
};

function v6DirectorParse(prompt) {
  const p = String(prompt || '').toLowerCase();
  const found = [];
  for (const entry of V6_DIRECTOR_WORDS) {
    for (const w of entry.words) {
      if (new RegExp('\\b' + w + '\\b').test(p)) { found.push(entry.kind); break; }
    }
  }
  if (found.length) return Array.from(new Set(found));
  if (/living|lounge|hall|drawing/.test(p)) return V6_DIRECTOR_PRESETS.living.slice();
  if (/bed|sleep|bedroom/.test(p)) return V6_DIRECTOR_PRESETS.bedroom.slice();
  if (/office|study|work/.test(p)) return V6_DIRECTOR_PRESETS.office.slice();
  if (/cafe|coffee|restaurant|dhaba/.test(p)) return V6_DIRECTOR_PRESETS.cafe.slice();
  if (/garden|park|outdoor|terrace/.test(p)) return V6_DIRECTOR_PRESETS.garden.slice();
  if (/shop|store|market/.test(p)) return V6_DIRECTOR_PRESETS.shop.slice();
  return ['sofa', 'table', 'lamp', 'tree'];
}

function v6DirectorItemWidth(kind) {
  const map = {
    sofa: 2.2, table: 1.25, chair: 0.62, lamp: 0.45, bed: 1.9,
    bookshelf: 1.15, tvstand: 1.45, tree: 1.4, flower: 0.55,
    rock: 0.8, mug: 0.28, furniture: 1.2
  };
  return map[kind] || 1;
}

function v6DirectorBuildItem(spec, index, palette) {
  const kind = detectKind(spec.kind || spec.prompt || '', spec.kind) || 'cube';
  const color = spec.color || palette[index % palette.length];
  const prompt = spec.prompt || ('a low-poly ' + kind);
  let model;
  try {
    model = buildModel({ prompt, kind, color, detail: spec.detail || 'medium', smooth: spec.smooth });
  } catch (e) {
    model = buildModel({ prompt: 'a low-poly cube', kind: 'cube', color });
  }
  const targetW = clamp(Number(spec.width_m || spec.scale_width) || v6DirectorItemWidth(kind), 0.12, 8);
  model = v6ScaleToWidth(model, targetW);
  model.name = v6Str(spec.name, titleCase(kind) + ' ' + (index + 1));
  return { kind, color, model };
}

function v6DirectorLayout(items, opts) {
  const o = opts || {};
  const gap = clamp(Number(o.gap) || 0.4, 0.1, 2);
  const perRow = clamp(Math.round(Number(o.per_row) || 4), 1, 8);
  const rows = [];
  for (let i = 0; i < items.length; i += perRow) rows.push(items.slice(i, i + perRow));
  const rowInfo = rows.map((row) => {
    const widths = row.map((it) => Math.max(0.12, it.model.bounds.size[0]));
    const depths = row.map((it) => Math.max(0.12, it.model.bounds.size[2]));
    return { row, widths, depths, width: widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, row.length - 1), depth: Math.max.apply(null, depths.concat([0.2])) };
  });
  const roomW = Math.max(4, Math.max.apply(null, rowInfo.map((r) => r.width).concat([0])) + 2.2);
  const roomD = Math.max(3.2, rowInfo.reduce((s, r) => s + r.depth, 0) + gap * Math.max(0, rowInfo.length - 1) + 2.2);
  let cursorZ = -roomD / 2 + 1.1;
  const placed = [];
  for (const info of rowInfo) {
    let cursorX = -info.width / 2;
    const z = cursorZ + info.depth / 2;
    for (let i = 0; i < info.row.length; i++) {
      const it = info.row[i];
      const w = info.widths[i], d = info.depths[i];
      const x = cursorX + w / 2;
      const y = -it.model.bounds.min[1];
      placed.push({
        name: it.model.name, kind: it.kind, color: it.color,
        model: it.model,
        position: [round(x, 4), round(y, 4), round(z - info.depth / 2 + d / 2, 4)],
        rotation: [0, 0, 0],
        size: it.model.bounds.size.map((v) => round(v, 3)),
        footprint: [round(w, 3), round(d, 3)]
      });
      cursorX += w + gap;
    }
    cursorZ += info.depth + gap;
  }
  return { placed, roomW: round(roomW, 3), roomD: round(roomD, 3), gap };
}

async function toolDirector(args, io) {
  const a = args || {};
  const prompt = v6Str(a.prompt, 'a cozy living room scene');
  const palette = ['#B08968', '#7F5539', '#2F9E44', '#3B4A5A', '#C9A227', '#E84A8A', '#38BDF8', '#9AA7B8'];
  let specs;
  if (Array.isArray(a.items) && a.items.length) {
    specs = a.items.map((it) => typeof it === 'string' ? { kind: detectKind(it, it), prompt: it } : (it || {}));
  } else {
    const kinds = v6DirectorParse(prompt);
    const count = clamp(Math.round(Number(a.count) || kinds.length), 1, 12);
    specs = [];
    for (let i = 0; i < count; i++) specs.push({ kind: kinds[i % kinds.length], prompt: prompt + ' ' + kinds[i % kinds.length] });
  }
  const built = specs.map((s, i) => v6DirectorBuildItem(s, i, palette));
  const layout = v6DirectorLayout(built, { gap: a.gap, per_row: a.per_row });
  const room = a.room !== false;
  const groups = [];
  for (const p of layout.placed) {
    for (const g of p.model.groups) {
      if (!g.indices.length) continue;
      groups.push(v6TransformGroup(g, { position: p.position, rotation: p.rotation }));
    }
  }
  const floorColor = normalizeColorInput(a.floor_color || '#8B5A2B') || '#8B5A2B';
  if (room) {
    groups.push(v6BoxGroup('floor', [0, -0.06, 0], [layout.roomW, 0.12, layout.roomD], floorColor, { roughness: 0.85 }));
    groups.push(v6BoxGroup('wall_back', [0, 1.4, -layout.roomD / 2], [layout.roomW, 2.8, 0.12], '#E8E2D6', { roughness: 0.9 }));
    groups.push(v6BoxGroup('wall_left', [-layout.roomW / 2, 1.4, 0], [0.12, 2.8, layout.roomD], '#DDD6C8', { roughness: 0.9 }));
  } else {
    groups.push(v6BoxGroup('floor', [0, -0.06, 0], [layout.roomW, 0.12, layout.roomD], floorColor, { roughness: 0.85 }));
  }
  const scene = v6ModelFromGroups(v6Str(a.name, 'Director Scene'), groups);
  scene.kind = 'interior';
  const dir = resolveOutDir(a.out_dir, defaultExportDir(scene));
  const fin = await v6Finish(io, a, scene, 'director', {
    prompt, room, room_size: [layout.roomW, layout.roomD],
    items: layout.placed.map((p) => ({ name: p.name, kind: p.kind, position: p.position, size: p.size })),
    lighting: { key: 'area 800W at 3,5,4', fill: 'area 250W at -4,3,2', rim: 'area 400W at 0,4,-4' }
  });
  const assets = {};
  for (let i = 0; i < layout.placed.length; i++) {
    const p = layout.placed[i];
    const file = dir + '/assets/' + String(i + 1).padStart(2, '0') + '-' + slugify(p.name) + '.glb';
    assets[p.name] = await writeBinary(io, file, exportGLB(p.model));
  }
  fin.files.assets_index = await v6WriteJson(io, dir + '/assets/index.json', {
    format: 'blender-forge-director-assets', version: 1, scene: scene.name, assets
  });
  let layoutPng = null;
  try {
    const still = rRenderStills(scene, { width: 900, height: 650, view: 'top', ss: 1, background: 'studio', shadow: true });
    layoutPng = await writeBinary(io, dir + '/layout-top.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
    fin.files.layout_png = layoutPng;
  } catch (e) { /* render optional */ }
  fin.files.director_json = await v6WriteJson(io, dir + '/director.json', {
    format: 'blender-forge-director', version: 2, plugin_version: PLUGIN_VERSION,
    name: scene.name, prompt, created_at: timestamp(),
    room: { enabled: room, width_m: layout.roomW, depth_m: layout.roomD, height_m: 2.8 },
    items: layout.placed.map((p) => ({
      name: p.name, kind: p.kind, color: p.color, position: p.position, rotation: p.rotation,
      size_m: p.size, footprint_m: p.footprint
    })),
    lighting: [
      { name: 'BF_Key', type: 'AREA', location: [3, 5, 4], energy: 800, size: 4, color: '#FFF3E0' },
      { name: 'BF_Fill', type: 'AREA', location: [-4, 3, 2], energy: 250, size: 5, color: '#DCEBFF' },
      { name: 'BF_Rim', type: 'AREA', location: [0, 4, -4], energy: 400, size: 3, color: '#FFFFFF' }
    ],
    cameras: [
      { name: 'BF_Hero', location: [layout.roomW * 0.45, 2.2, layout.roomD * 0.55], look_at: [0, 0.8, 0] },
      { name: 'BF_Wide', location: [0, 3.4, layout.roomD * 0.75], look_at: [0, 0.7, 0] },
      { name: 'BF_Top', location: [0, 7, 0], look_at: [0, 0, 0] }
    ],
    assets
  });
  fin.files.director_python = await writeText(io, dir + '/director.py', [
    'import bpy, json, os',
    'base = os.path.dirname(os.path.abspath(__file__))',
    'scene = json.load(open(os.path.join(base, "director.json")))',
    'for light in scene.get("lighting", []):',
    '    data = bpy.data.lights.new(light["name"], light.get("type", "AREA"))',
    '    data.energy = light.get("energy", 500)',
    '    obj = bpy.data.objects.new(light["name"], data)',
    '    obj.location = light.get("location", [3, 5, 4])',
    '    bpy.context.collection.objects.link(obj)',
    'for cam in scene.get("cameras", []):',
    '    data = bpy.data.cameras.new(cam["name"])',
    '    obj = bpy.data.objects.new(cam["name"], data)',
    '    obj.location = cam["location"]',
    '    bpy.context.collection.objects.link(obj)',
    'print("Director lights/cameras added. Import model.glb next.")',
    ''
  ].join('\n'));
  return v6Result('blender_director', scene, fin, {
    director: {
      prompt, room: { width_m: layout.roomW, depth_m: layout.roomD, enabled: room },
      items: layout.placed.map((p) => ({ name: p.name, kind: p.kind, position: p.position, size_m: p.size })),
      assets, layout_png: layoutPng
    }
  }, [
    'Import model.glb for the full scene, or individual assets/*.glb for reusable props.',
    'Run director.py in Blender to add the key/fill/rim area lights and three cameras.',
    'Use items:[{kind:"sofa",position:[0,0,0]}] for manual placement.'
  ]);
}
