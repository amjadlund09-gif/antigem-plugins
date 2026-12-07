/* ===== 25-materials.js ===== */

/* Material Lab: procedural PBR presets and per-part colour overrides. */

const MATERIAL_PRESETS = [
  {
    id: 'original', label: 'Original', description: 'Keep the generated palette and PBR values.',
    metallic: null, roughness: null, color: null, procedural: null
  },
  {
    id: 'wood', label: 'Wood', description: 'Warm timber with a procedural grain and soft roughness.',
    metallic: 0.0, roughness: 0.78, color: '#8B5A2B', procedural: 'wood'
  },
  {
    id: 'marble', label: 'Marble', description: 'Pale stone with a procedural vein pattern.',
    metallic: 0.0, roughness: 0.34, color: '#E7E3DC', procedural: 'marble'
  },
  {
    id: 'rust', label: 'Rust', description: 'Weathered iron with orange corrosion and a rough surface.',
    metallic: 0.18, roughness: 0.92, color: '#A9552B', procedural: 'rust'
  },
  {
    id: 'chrome', label: 'Chrome', description: 'Mirror-polished metal with a near-zero roughness.',
    metallic: 1.0, roughness: 0.05, color: null, procedural: null
  },
  {
    id: 'gold', label: 'Gold', description: 'Warm polished gold with a soft metallic sheen.',
    metallic: 1.0, roughness: 0.18, color: '#D4A017', procedural: null
  },
  {
    id: 'copper', label: 'Copper', description: 'Brushed copper with a reddish metallic glow.',
    metallic: 1.0, roughness: 0.28, color: '#B87333', procedural: null
  },
  {
    id: 'carbon', label: 'Carbon Fibre', description: 'Dark woven composite with a subtle checker weave.',
    metallic: 0.65, roughness: 0.35, color: '#1B1D22', procedural: 'carbon'
  },
  {
    id: 'glass', label: 'Glass', description: 'Transparent body panels with sharp reflections.',
    metallic: 0.0, roughness: 0.05, color: null, alpha: 0.35, procedural: 'glass'
  },
  {
    id: 'ceramic', label: 'Ceramic', description: 'Glossy porcelain with a clean, soft finish.',
    metallic: 0.0, roughness: 0.18, color: '#F2F4F8', procedural: null
  },
  {
    id: 'rubber', label: 'Rubber', description: 'Matte industrial rubber with almost no reflection.',
    metallic: 0.0, roughness: 0.95, color: '#141518', procedural: null
  },
  {
    id: 'neon', label: 'Neon', description: 'Emissive body and accent glow for cyberpunk shots.',
    metallic: 0.0, roughness: 0.30, color: null, emissive: 1.1, procedural: null
  },
  {
    id: 'holographic', label: 'Holographic', description: 'Iridescent metal that shifts through rainbow hues.',
    metallic: 1.0, roughness: 0.12, color: null, procedural: 'holo'
  },
  {
    id: 'ice', label: 'Ice', description: 'Frosted translucent blue with a cold, glossy surface.',
    metallic: 0.0, roughness: 0.08, color: '#BFE8FF', alpha: 0.72, procedural: 'ice'
  },
  {
    id: 'lava', label: 'Lava', description: 'Cracked volcanic rock with glowing orange seams.',
    metallic: 0.1, roughness: 0.70, color: '#2A0E08', emissive: 1.2, procedural: 'lava'
  },
  {
    id: 'concrete', label: 'Concrete', description: 'Rough cast concrete with subtle mottling.',
    metallic: 0.0, roughness: 0.90, color: '#9A9A94', procedural: 'concrete'
  },
  {
    id: 'obsidian', label: 'Obsidian', description: 'Dark volcanic glass with a sharp glossy reflection.',
    metallic: 0.6, roughness: 0.15, color: '#0B0B12', procedural: null
  }
];

const MATERIAL_ALIASES = {
  original: 'original', default: 'original', none: 'original', keep: 'original',
  wood: 'wood', wooden: 'wood', timber: 'wood',
  marble: 'marble', stone: 'marble',
  rust: 'rust', rusty: 'rust', corroded: 'rust',
  chrome: 'chrome', silver: 'chrome', mirror: 'chrome',
  gold: 'gold', golden: 'gold',
  copper: 'copper', bronze: 'copper',
  carbon: 'carbon', 'carbon-fibre': 'carbon', 'carbon-fiber': 'carbon',
  glass: 'glass', transparent: 'glass',
  ceramic: 'ceramic', porcelain: 'ceramic',
  rubber: 'rubber', matte: 'rubber',
  neon: 'neon', glow: 'neon', emissive: 'neon',
  holographic: 'holographic', holo: 'holographic', iridescent: 'holographic',
  ice: 'ice', frosted: 'ice',
  lava: 'lava', magma: 'lava', volcanic: 'lava',
  concrete: 'concrete', cement: 'concrete',
  obsidian: 'obsidian', volcanicglass: 'obsidian'
};

const MATERIAL_KEEP_GROUPS = new Set([
  'glass', 'light', 'tail', 'screen', 'rubber', 'rim', 'chrome',
  'coffee', 'skin', 'leaf', 'leafDark', 'dark'
]);

const MATERIAL_PART_ALIASES = {
  body: ['paint'],
  paint: ['paint'],
  shell: ['paint'],
  accent: ['accent'],
  trim: ['chrome', 'accent'],
  chrome: ['chrome'],
  wheels: ['rubber'],
  wheel: ['rubber'],
  tires: ['rubber'],
  tyres: ['rubber'],
  rubber: ['rubber'],
  rims: ['rim'],
  rim: ['rim'],
  windows: ['glass'],
  window: ['glass'],
  windshield: ['glass'],
  glass: ['glass'],
  lights: ['light'],
  headlights: ['light'],
  light: ['light'],
  taillights: ['tail'],
  tail: ['tail'],
  roof: ['roof'],
  leaves: ['leaf', 'leafDark'],
  leaf: ['leaf'],
  foliage: ['leaf', 'leafDark'],
  trunk: ['wood', 'woodDark'],
  wood: ['wood', 'woodDark'],
  handle: ['accent', 'chrome'],
  screen: ['screen'],
  display: ['screen'],
  fabric: ['fabric'],
  seat: ['fabric'],
  cushion: ['fabric'],
  skin: ['skin'],
  metal: ['metal'],
  ceramic: ['ceramic'],
  gold: ['gold'],
  dark: ['dark']
};

function normalizeMaterialPreset(value) {
  const v = String(value || '').trim().toLowerCase().replace(/\s+/g, '-');
  return MATERIAL_ALIASES[v] || (MATERIAL_PRESETS.some((p) => p.id === v) ? v : 'original');
}

function isBodyMaterialGroup(name) {
  return !MATERIAL_KEEP_GROUPS.has(String(name || ''));
}

function parsePartOverrides(parts) {
  const out = [];
  if (!parts) return out;
  if (Array.isArray(parts)) {
    for (const p of parts) {
      if (p && p.color && (p.group || p.part)) out.push({ key: p.group || p.part, value: p.color });
    }
    return out;
  }
  if (typeof parts === 'string') {
    const chunks = parts.split(/[,;\n]+/);
    for (const chunk of chunks) {
      const m = chunk.match(/^\s*([a-zA-Z0-9_ -]+?)\s*[:=]\s*(.+?)\s*$/);
      if (m) out.push({ key: m[1].trim(), value: m[2].trim() });
    }
    return out;
  }
  if (typeof parts === 'object') {
    for (const [key, value] of Object.entries(parts)) {
      if (value != null) out.push({ key, value: String(value) });
    }
  }
  return out;
}

function resolvePartGroups(model, key) {
  const names = model.groups.map((g) => g.name);
  const exact = names.find((n) => n.toLowerCase() === String(key).toLowerCase());
  if (exact) return [exact];
  const aliases = MATERIAL_PART_ALIASES[String(key).toLowerCase()] || [];
  return aliases.filter((n) => names.includes(n));
}

function applyMaterialLab(model, spec) {
  const s = spec || {};
  const presetId = normalizeMaterialPreset(s.preset || s.material || s.finish || 'original');
  const preset = MATERIAL_PRESETS.find((p) => p.id === presetId) || MATERIAL_PRESETS[0];
  const mainColor = s.color ? (detectColor(s.color) || null) : null;
  const accentColor = s.accent_color ? (detectColor(s.accent_color) || null) : null;
  const overrides = parsePartOverrides(s.parts || s.groups);
  const resolvedParts = [];
  const unresolvedParts = [];

  for (const g of model.groups) {
    const body = isBodyMaterialGroup(g.name);
    if (preset.id !== 'original' && body) {
      if (preset.metallic != null) g.metallic = preset.metallic;
      if (preset.roughness != null) g.roughness = preset.roughness;
      if (preset.emissive != null) g.emissive = preset.emissive;
      if (preset.alpha != null) g.alpha = preset.alpha;
      g.procedural = preset.procedural || null;
      if (preset.color) g.color = /accent|woodDark|roof/i.test(g.name) ? shade(preset.color, -0.16) : preset.color;
      if (preset.id === 'neon') {
        g.emissive = g.name === 'accent' ? 2.2 : 1.1;
        if (!mainColor && !preset.color) g.color = g.color || '#F28C28';
      }
    } else if (preset.id !== 'original' && !body) {
      g.procedural = null;
    }
    if (mainColor && body) g.color = mainColor;
    if (accentColor && g.name === 'accent') g.color = accentColor;
    if (s.clearcoat != null && body) {
      g.clearcoat = s.clearcoat === true ? 1 : clamp(Number(s.clearcoat) || 0, 0, 1);
    }
  }

  for (const override of overrides) {
    const color = detectColor(override.value);
    if (!color) {
      unresolvedParts.push(override.key);
      continue;
    }
    const groups = resolvePartGroups(model, override.key);
    if (!groups.length) {
      unresolvedParts.push(override.key);
      continue;
    }
    for (const name of groups) {
      const g = model.groups.find((x) => x.name === name);
      if (g) {
        g.color = color;
        resolvedParts.push({ part: override.key, group: name, color });
      }
    }
  }

  model.material_lab = {
    preset: preset.id,
    label: preset.label,
    description: preset.description,
    parts: resolvedParts,
    unresolved: unresolvedParts
  };
  return model.material_lab;
}

function materialLabCatalog() {
  return MATERIAL_PRESETS.map((p) => ({
    id: p.id,
    label: p.label,
    description: p.description,
    procedural: p.procedural || null,
    metallic: p.metallic,
    roughness: p.roughness,
    color: p.color,
    alpha: p.alpha == null ? 1 : p.alpha,
    emissive: p.emissive || 0
  }));
}

