/* ===== 51-v7-core.js ===== */

/* Blender Forge v7 shared helpers: a small low-poly mesh builder, curved
   tubes/blades for vegetation, season palettes and model utilities used by
   the anime, toon, scatter, library and bridge tools. */

const V7_VERSION = '7.0.0';

function v7Num(v, def, lo, hi) {
  const n = Number(v);
  const x = Number.isFinite(n) ? n : def;
  return clamp(x, lo, hi);
}
function v7Str(v, def) {
  const s = String(v == null ? '' : v).trim();
  return s || def || '';
}
function v7Bool(v, def) {
  if (v == null) return !!def;
  return v === true || v === 'true' || v === 1 || v === '1' || v === 'yes' || v === 'on';
}
function v7Rng(seed) { return mulberry32(packHashSeed(seed == null ? 'forge-v7' : seed)); }
function v7Pick(rnd, list) { return list[Math.floor(rnd() * list.length) % list.length]; }
function v7Jitter(rnd, amount) { return (rnd() * 2 - 1) * amount; }

/* ------------------------------------------------------------- mesh builder */

class V7Builder {
  constructor() { this.items = []; }
  mesh(name, color, opts) {
    const m = new Mesh(name);
    this.items.push({ name: String(name), color: color || '#B8C2CF', opts: opts || {}, m });
    return m;
  }
  pushMesh(name, color, m, opts) {
    if (!m || !m.idx.length) return;
    this.items.push({ name: String(name), color: color || '#B8C2CF', opts: opts || {}, m });
  }
  box(name, color, center, size, rot, opts) {
    const m = this.mesh(name, color, opts);
    addBox(m, center, size, rot);
    return m;
  }
  cyl(name, color, center, radius, height, axis, segments, opts) {
    const m = this.mesh(name, color, opts);
    addCylinder(m, center, radius, height, axis, segments, opts);
    return m;
  }
  sphere(name, color, center, radius, segments, rings, opts) {
    const m = this.mesh(name, color, opts);
    addSphere(m, center, radius, segments, rings, opts);
    return m;
  }
  tube(name, color, p0, p1, r0, r1, segments, opts) {
    const m = this.mesh(name, color, opts);
    v7TubeMesh(m, p0, p1, r0, r1, segments, opts);
    return m;
  }
  blade(name, color, base, tip, width, side, opts) {
    const m = this.mesh(name, color, opts);
    v7BladeMesh(m, base, tip, width, side || [1, 0, 0]);
    return m;
  }
  quad(name, color, a, b, c, d, opts) {
    const m = this.mesh(name, color, opts);
    v7DoubleQuad(m, a, b, c, d);
    return m;
  }
  finish(name, extra) {
    const groups = [];
    const byName = new Map();
    for (const it of this.items) {
      if (!it.m || !it.m.idx.length) continue;
      let g = byName.get(it.name);
      if (!g) {
        g = {
          name: it.name,
          color: it.opts.color || it.color,
          metallic: it.opts.metallic == null ? 0.05 : it.opts.metallic,
          roughness: it.opts.roughness == null ? 0.78 : it.opts.roughness,
          emissive: it.opts.emissive || 0,
          alpha: it.opts.alpha == null ? 1 : it.opts.alpha,
          procedural: null,
          positions: [], normals: [], indices: []
        };
        byName.set(it.name, g);
        groups.push(g);
      }
      const off = g.positions.length / 3;
      for (let i = 0; i < it.m.pos.length; i++) g.positions.push(it.m.pos[i]);
      for (let i = 0; i < it.m.nrm.length; i++) g.normals.push(it.m.nrm[i]);
      for (let i = 0; i < it.m.idx.length; i++) g.indices.push(off + it.m.idx[i]);
    }
    if (!groups.length) {
      const m = new Mesh('default');
      addBox(m, [0, 0.5, 0], [1, 1, 1]);
      groups.push({
        name: 'default', color: '#B8C2CF', metallic: 0.05, roughness: 0.8, emissive: 0,
        alpha: 1, procedural: null, positions: m.pos, normals: m.nrm, indices: m.idx
      });
    }
    const model = v6ModelFromGroups(name || 'Forge v7 Asset', groups, extra || {});
    model.kind = (extra && extra.kind) || 'anime';
    model.style = (extra && extra.style) || 'anime';
    return model;
  }
}

function v7TubeMesh(m, p0, p1, r0, r1, segments, opts) {
  const o = opts || {};
  const seg = clamp(Math.round(segments || 7), 4, 24);
  const a = [p0[0], p0[1], p0[2]], b = [p1[0], p1[1], p1[2]];
  const axis = vNorm(vSub(b, a));
  const helper = Math.abs(axis[1]) < 0.88 ? [0, 1, 0] : [1, 0, 0];
  const u = vNorm(vCross(helper, axis));
  const v = vNorm(vCross(axis, u));
  const ring = (p, radius) => {
    const out = [];
    for (let i = 0; i < seg; i++) {
      const ang = (i / seg) * Math.PI * 2;
      const dir = vAdd(vMul(u, Math.cos(ang)), vMul(v, Math.sin(ang)));
      out.push({ p: vAdd(p, vMul(dir, radius)), n: vNorm(dir) });
    }
    return out;
  };
  const A = ring(a, r0), B = ring(b, r1);
  for (let i = 0; i < seg; i++) {
    const j = (i + 1) % seg;
    m.quadN(A[i].p, A[j].p, B[j].p, B[i].p, A[i].n, A[j].n, B[j].n, B[i].n);
  }
  if (r0 > 0.0001) {
    const n0 = vMul(axis, -1);
    for (let i = 0; i < seg; i++) m.triN(a, A[(i + 1) % seg].p, A[i].p, n0, n0, n0);
  }
  if (r1 > 0.0001) {
    const n1 = axis;
    for (let i = 0; i < seg; i++) m.triN(b, B[i].p, B[(i + 1) % seg].p, n1, n1, n1);
  }
}

function v7BladeMesh(m, base, tip, width, side) {
  const s = vNorm(side || [1, 0, 0]);
  const mid = [
    (base[0] + tip[0]) * 0.5 + s[0] * width * 0.18,
    (base[1] + tip[1]) * 0.5 + s[1] * width * 0.18,
    (base[2] + tip[2]) * 0.5 + s[2] * width * 0.18
  ];
  const leftBase = vAdd(base, vMul(s, width * 0.5));
  const rightBase = vSub(base, vMul(s, width * 0.5));
  const leftMid = vAdd(mid, vMul(s, width * 0.35));
  const rightMid = vSub(mid, vMul(s, width * 0.35));
  const n = vNorm(vCross(vSub(tip, base), vSub(leftBase, base)));
  m.triN(leftBase, rightBase, leftMid, n, n, n);
  m.triN(rightBase, rightMid, leftMid, n, n, n);
  m.triN(leftMid, rightMid, tip, n, n, n);
  // Reverse winding so the blade is visible from both sides in glTF viewers.
  const nn = vMul(n, -1);
  m.triN(rightBase, leftBase, leftMid, nn, nn, nn);
  m.triN(rightMid, rightBase, leftMid, nn, nn, nn);
  m.triN(rightMid, leftMid, tip, nn, nn, nn);
}

function v7DoubleQuad(m, a, b, c, d) {
  const n = vNorm(vCross(vSub(b, a), vSub(c, a)));
  m.quadN(a, b, c, d, n, n, n, n);
  const nn = vMul(n, -1);
  m.quadN(d, c, b, a, nn, nn, nn, nn);
}

/* --------------------------------------------------------------- palettes */

const V7_SEASONS = ['spring', 'summer', 'autumn', 'winter'];

const V7_SEASON_PALETTES = {
  spring: {
    label: 'Spring', sky: 'pastel', grass: '#7BC96F', grass2: '#A8D672', dirt: '#B08968',
    leaf: ['#F2A7C3', '#F7C8D8', '#E87FA8'], leaf2: ['#7BC96F', '#A8D672'], blossom: '#FFD9E8',
    trunk: '#6B4A32', snow: '#F4F7FB', water: '#6EC6E8'
  },
  summer: {
    label: 'Summer', sky: 'day', grass: '#2E9E5B', grass2: '#55C567', dirt: '#9C7A4F',
    leaf: ['#2F9E44', '#1F7A33', '#55C567'], leaf2: ['#2E8B57', '#3FAE63'], blossom: '#F2E86D',
    trunk: '#6B4A32', snow: '#F4F7FB', water: '#38BDF8'
  },
  autumn: {
    label: 'Autumn', sky: 'sunset', grass: '#8FA34A', grass2: '#C9B458', dirt: '#B07A3E',
    leaf: ['#E07A2E', '#C94C2A', '#F2C14E'], leaf2: ['#D9822B', '#B23A2E'], blossom: '#F2C14E',
    trunk: '#5A3A24', snow: '#F4F7FB', water: '#4AA3C7'
  },
  winter: {
    label: 'Winter', sky: 'storm', grass: '#DCE6EE', grass2: '#F2F6FA', dirt: '#8A7A6A',
    leaf: ['#4A6B57', '#31513F', '#DCE6EE'], leaf2: ['#3C5A49', '#587A65'], blossom: '#F4F7FB',
    trunk: '#5A4232', snow: '#F4F7FB', water: '#9CC7DE'
  }
};

function v7SeasonInfo(value, prompt) {
  const text = String(prompt || '').toLowerCase();
  let id = String(value || '').trim().toLowerCase();
  if (!V7_SEASON_PALETTES[id]) {
    if (/\b(winter|snow|christmas|barf|thand)\b/.test(text)) id = 'winter';
    else if (/\b(autumn|fall|maple|orange leaves|patjhad)\b/.test(text)) id = 'autumn';
    else if (/\b(spring|sakura|cherry|blossom|bahaar)\b/.test(text)) id = 'spring';
    else id = 'summer';
  }
  return { id, label: V7_SEASON_PALETTES[id].label, palette: V7_SEASON_PALETTES[id] };
}

/* --------------------------------------------------------------- trees */

const V7_TREE_SPECIES = {
  sakura: {
    label: 'Sakura Cherry', form: 'round', height: [2.6, 4.4], trunk: 0.17, spread: 1.45,
    leaf: ['#F2A7C3', '#F7C8D8', '#E87FA8'], flower: true, blurb: 'pink cherry blossom crown'
  },
  pine: {
    label: 'Pine', form: 'conifer', height: [3.2, 6.4], trunk: 0.18, spread: 1.15,
    leaf: ['#1F5E3D', '#2E7D4F', '#3C8F5C'], blurb: 'layered evergreen cone'
  },
  cedar: {
    label: 'Cedar', form: 'conifer', height: [4.0, 7.0], trunk: 0.22, spread: 1.30,
    leaf: ['#24523A', '#2F6B47', '#3D7C54'], blurb: 'tall layered cedar'
  },
  birch: {
    label: 'Birch', form: 'column', height: [3.0, 5.4], trunk: 0.12, spread: 0.85,
    leaf: ['#8FD06A', '#B5DD7E', '#6FB84F'], trunkColor: '#E8E2D0', blurb: 'white bark and airy leaves'
  },
  maple: {
    label: 'Maple', form: 'round', height: [2.8, 4.8], trunk: 0.18, spread: 1.55,
    leaf: ['#D94F2B', '#E07A2E', '#F2C14E'], autumnLeaf: ['#C62828', '#E53935', '#F57C00'], blurb: 'broad red-orange crown'
  },
  oak: {
    label: 'Oak', form: 'round', height: [3.2, 5.6], trunk: 0.26, spread: 1.85,
    leaf: ['#2F7D32', '#3E9B4F', '#5AAE5E'], blurb: 'wide sturdy oak'
  },
  willow: {
    label: 'Willow', form: 'willow', height: [3.0, 5.2], trunk: 0.20, spread: 1.60,
    leaf: ['#7CB342', '#9CCC65', '#558B2F'], blurb: 'drooping willow strands'
  },
  palm: {
    label: 'Palm', form: 'palm', height: [3.4, 5.8], trunk: 0.16, spread: 1.90,
    leaf: ['#2E9E5B', '#55C567', '#1F7A33'], blurb: 'curved trunk with fronds'
  },
  bamboo: {
    label: 'Bamboo', form: 'bamboo', height: [3.5, 6.0], trunk: 0.06, spread: 0.70,
    leaf: ['#65A30D', '#84CC16', '#A3E635'], trunkColor: '#7A9A3A', blurb: 'thin bamboo culms'
  },
  cypress: {
    label: 'Cypress', form: 'column', height: [4.0, 7.5], trunk: 0.16, spread: 0.75,
    leaf: ['#1F4D36', '#2E6B48', '#3D7C54'], blurb: 'tall narrow cypress'
  },
  poplar: {
    label: 'Poplar', form: 'column', height: [4.0, 7.0], trunk: 0.17, spread: 0.90,
    leaf: ['#4CAF50', '#66BB6A', '#81C784'], blurb: 'upright poplar'
  },
  acacia: {
    label: 'Acacia', form: 'flat', height: [2.8, 4.6], trunk: 0.18, spread: 2.10,
    leaf: ['#558B2F', '#689F38', '#7CB342'], blurb: 'flat umbrella canopy'
  },
  baobab: {
    label: 'Baobab', form: 'baobab', height: [3.0, 5.0], trunk: 0.48, spread: 1.25,
    leaf: ['#4E7A3A', '#5F8F45', '#6FA050'], blurb: 'fat trunk and small crown'
  },
  dead: {
    label: 'Dead Tree', form: 'bare', height: [2.6, 5.4], trunk: 0.19, spread: 1.25,
    leaf: ['#6B4A32', '#5A3A24', '#8A6A4A'], blurb: 'bare twisted branches'
  },
  bonsai: {
    label: 'Bonsai', form: 'bonsai', height: [1.1, 1.8], trunk: 0.10, spread: 0.95,
    leaf: ['#2F9E44', '#55C567', '#1F7A33'], blurb: 'small curved bonsai'
  }
};

const V7_TREE_ALIASES = {
  cherry: 'sakura', blossom: 'sakura', fir: 'pine', conifer: 'pine', christmas: 'pine',
  'white birch': 'birch', 'japanese maple': 'maple', 'weeping willow': 'willow',
  coconut: 'palm', bamboo: 'bamboo', 'italian cypress': 'cypress', aspen: 'poplar',
  'umbrella tree': 'acacia', 'dead tree': 'dead', 'dry tree': 'dead', bonsai: 'bonsai'
};

function v7SpeciesInfo(value, prompt) {
  const text = String(prompt || '').toLowerCase();
  let id = String(value || '').trim().toLowerCase().replace(/^tree[_-]/, '');
  if (!V7_TREE_SPECIES[id]) {
    const keys = Object.keys(V7_TREE_SPECIES).sort((a, b) => b.length - a.length);
    for (const k of keys) if (text.includes(k)) { id = k; break; }
  }
  if (!V7_TREE_SPECIES[id]) {
    for (const [alias, target] of Object.entries(V7_TREE_ALIASES)) {
      if (text.includes(alias)) { id = target; break; }
    }
  }
  if (id === 'tree' || !V7_TREE_SPECIES[id]) {
    if (/\bpine|fir|snow\b/.test(text)) id = 'pine';
    else if (/\bsakura|pink\b/.test(text)) id = 'sakura';
    else if (/\bpalm\b/.test(text)) id = 'palm';
    else if (/\bautumn|maple|red leaves\b/.test(text)) id = 'maple';
    else id = 'oak';
  }
  const spec = V7_TREE_SPECIES[id];
  return Object.assign({ id }, spec);
}

function v7TreeLeafColors(species, season) {
  const pal = V7_SEASON_PALETTES[season.id] || V7_SEASON_PALETTES.summer;
  if (season.id === 'winter') {
    if (species.form === 'conifer' || species.form === 'column') {
      return { leaf: species.leaf, leaf2: [species.leaf[0], species.leaf[1]], trunk: pal.trunk, snow: pal.snow };
    }
    return { leaf: null, leaf2: null, trunk: pal.trunk, snow: pal.snow };
  }
  if (season.id === 'autumn' && species.autumnLeaf) {
    return { leaf: species.autumnLeaf, leaf2: [species.autumnLeaf[0], species.autumnLeaf[2]], trunk: pal.trunk, snow: null };
  }
  if (season.id === 'spring' && species.flower) {
    return { leaf: species.leaf, leaf2: [species.leaf[1], species.leaf[2]], trunk: pal.trunk, snow: null };
  }
  if (species.id === 'sakura' && season.id !== 'spring') return { leaf: species.leaf, leaf2: [species.leaf[1], species.leaf[2]], trunk: pal.trunk, snow: null };
  return { leaf: species.leaf, leaf2: species.leaf.length > 1 ? [species.leaf[1], species.leaf[2] || species.leaf[0]] : species.leaf, trunk: species.trunkColor || pal.trunk, snow: null };
}

/* --------------------------------------------------------------- misc math */

function v7LerpPoint(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
function v7CurvePoint(p0, p1, p2, t) {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
    u * u * p0[2] + 2 * u * t * p1[2] + t * t * p2[2]
  ];
}
function v7RotateY(p, angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
}
function v7ModelHash(model) {
  let parts = [model.name || '', model.kind || '', String(model.triangles || 0), String(model.groups.length)];
  for (const g of model.groups.slice(0, 12)) {
    parts.push(g.name, String(g.indices.length), String(g.positions.length));
    const step = Math.max(3, Math.floor(g.positions.length / 60));
    for (let i = 0; i < g.positions.length; i += step) parts.push(String(Math.round(g.positions[i] * 1000)));
  }
  return packHashSeed(parts.join('|')).toString(16);
}

function v7ScaleModel(model, factor) {
  const k = Number(factor);
  if (!Number.isFinite(k) || k <= 0 || k === 1) return model;
  for (const g of model.groups) {
    for (let i = 0; i < g.positions.length; i++) g.positions[i] = round(g.positions[i] * k, 5);
  }
  return p50RecalcModel(model);
}

function v7MergeSameNameGroups(model) {
  const map = new Map();
  const groups = [];
  for (const g of model.groups) {
    if (!g.indices.length) continue;
    const key = [g.name, g.color, g.metallic, g.roughness, g.alpha, g.emissive].join('|');
    let out = map.get(key);
    if (!out) {
      out = {
        name: g.name, color: g.color, metallic: g.metallic, roughness: g.roughness,
        emissive: g.emissive || 0, alpha: g.alpha == null ? 1 : g.alpha,
        procedural: g.procedural || null, positions: [], normals: [], indices: [],
        uvs: g.uvs ? [] : undefined, doubleSided: g.doubleSided
      };
      map.set(key, out);
      groups.push(out);
    }
    const off = out.positions.length / 3;
    for (let i = 0; i < g.positions.length; i++) out.positions.push(g.positions[i]);
    for (let i = 0; i < g.normals.length; i++) out.normals.push(g.normals[i]);
    for (let i = 0; i < g.indices.length; i++) out.indices.push(off + g.indices[i]);
    if (out.uvs && g.uvs) for (let i = 0; i < g.uvs.length; i++) out.uvs.push(g.uvs[i]);
  }
  const merged = v6ModelFromGroups(model.name, groups, {
    kind: model.kind, style: model.style, color: model.color, accent: model.accent,
    prompt: model.prompt, palette: model.palette, spec: model.spec
  });
  merged.kind = model.kind;
  merged.style = model.style;
  merged.color = model.color;
  merged.accent = model.accent;
  merged.prompt = model.prompt;
  merged.palette = model.palette;
  merged.spec = model.spec;
  return merged;
}

function v7RecolorModel(model, color, accent) {
  const main = normalizeColorInput(color);
  const acc = normalizeColorInput(accent);
  if (!main && !acc) return model;
  for (const g of model.groups) {
    if (main) {
      const low = g.name.toLowerCase();
      if (/paint|leaf|canopy|body|main/.test(low)) g.color = main;
      else if (/accent|trim|flower|blossom/.test(low) && acc) g.color = acc;
    }
    if (acc && /accent|trim|flower|blossom/.test(g.name.toLowerCase())) g.color = acc;
  }
  if (main) model.color = main;
  if (acc) model.accent = acc;
  return model;
}
