/* ===== 36-platform.js ===== */

/* Platform Presets: Unity / Godot / Unreal / Three.js export profiles.
   A preset only supplies defaults (pivot, LOD levels, bake size, LOD format,
   collision) — every explicit argument still wins. */

const PLATFORM_PRESETS = [
  {
    id: 'generic', label: 'Generic', units: 'metres', up_axis: 'Y',
    pivot: 'feet', levels: 4, bake_size: 1024, lod_format: 'glb', collision: true,
    notes: [
      'GLB is the interchange format; OBJ copies are available with lod_format "glb_obj".',
      'Feet pivot: drop the model at the origin and it stands on the ground.'
    ]
  },
  {
    id: 'unity', label: 'Unity', units: 'metres', up_axis: 'Y',
    pivot: 'feet', levels: 4, bake_size: 1024, lod_format: 'glb', collision: true,
    notes: [
      'Import with glTFast or UnityGLTF; metres and Y-up are native to glTF.',
      'Assign collision.glb (or a part of it) to a Mesh Collider or Rigidbody.',
      'Feed model-lod0..3.glb into an LOD Group with your screen-relative transition heights.'
    ]
  },
  {
    id: 'godot', label: 'Godot 4', units: 'metres', up_axis: 'Y',
    pivot: 'feet', levels: 4, bake_size: 1024, lod_format: 'glb', collision: true,
    notes: [
      'Godot 4 imports .glb directly; keep the feet pivot for StaticBody3D placement.',
      'Use visibility ranges (or an LOD node) to switch between lod0..3.',
      'Convert collision.glb to a CollisionShape3D with a ConvexPolygon/Box shape.'
    ]
  },
  {
    id: 'unreal', label: 'Unreal Engine', units: 'centimetres in-engine (glTF importer converts from metres)', up_axis: 'Y',
    pivot: 'feet', levels: 5, bake_size: 2048, lod_format: 'glb', collision: true,
    notes: [
      'Unreal works in centimetres: the glTF importer converts metre assets automatically — do not scale the GLB by 100.',
      'Use 2048px baked textures for hero-tier desktop meshes.',
      'Assign LODs in the Static Mesh editor; use collision.glb as generated collision or a UCX hull.'
    ]
  },
  {
    id: 'threejs', label: 'Three.js / Web', units: 'metres', up_axis: 'Y',
    pivot: 'center', levels: 3, bake_size: 1024, lod_format: 'glb', collision: false,
    notes: [
      'Load model-baked.glb with GLTFLoader; embedded PNG textures need no extra requests.',
      'Centre pivot keeps OrbitControls rotating around the model centre.',
      'Use THREE.LOD with distance thresholds for lod0..2; collision mesh is optional on the web.'
    ]
  }
];

const PLATFORM_ALIASES = {
  generic: 'generic', auto: 'generic', default: 'generic',
  unity: 'unity', unity3d: 'unity', u3d: 'unity',
  godot: 'godot', godot4: 'godot',
  unreal: 'unreal', unrealengine: 'unreal', ue: 'unreal', ue5: 'unreal', ue4: 'unreal',
  threejs: 'threejs', three: 'threejs', three_js: 'threejs', web: 'threejs', webgl: 'threejs'
};

function normalizePlatform(value) {
  const v = String(value == null ? 'generic' : value).trim().toLowerCase().replace(/[\s-]+/g, '_');
  return PLATFORM_ALIASES[v] || 'generic';
}

function platformPreset(value) {
  const id = normalizePlatform(value);
  const preset = PLATFORM_PRESETS.find((p) => p.id === id) || PLATFORM_PRESETS[0];
  return Object.assign({}, preset, { notes: preset.notes.slice() });
}

function platformCatalog() {
  return PLATFORM_PRESETS.map((p) => ({
    id: p.id,
    label: p.label,
    units: p.units,
    up_axis: p.up_axis,
    pivot: p.pivot,
    levels: p.levels,
    bake_size: p.bake_size,
    lod_format: p.lod_format,
    collision: p.collision
  }));
}

function applyPlatformPreset(args) {
  const a = Object.assign({}, args || {});
  const requested = a.platform || a.preset || 'generic';
  const preset = platformPreset(requested);
  if (a.pivot == null) a.pivot = preset.pivot;
  if (a.levels == null) a.levels = preset.levels;
  if (a.size == null && a.texture_size == null) a.size = preset.bake_size;
  if (!a.lod_format) a.lod_format = preset.lod_format;
  if (a.collision == null) a.collision = preset.collision;
  a.platform = preset.id;
  return { args: a, preset: Object.assign({}, preset, { requested: String(requested) }) };
}

