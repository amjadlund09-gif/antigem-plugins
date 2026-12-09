/* ===== 59a-v9-core.js ===== */

/* v9 Studio OS core: focused tool packs, versioned projects, approve-then-run
   plans and a resumable job queue. Everything is file-backed so it survives
   worker restarts and works on Android without a background service. */

const V9_VERSION = '9.0.0';
const V9_PROJECTS_ROOT = FORGE_ROOT + '/projects';
const V9_PLANS_ROOT = FORGE_ROOT + '/plans';
const V9_QUEUE_PATH = FORGE_ROOT + '/jobs/queue.json';

function v9Id(prefix) {
  return String(prefix || 'v9') + '_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e8).toString(36);
}

function v9HashBytes(bytes) {
  let h = 0x811c9dc5;
  const b = bytes || new Uint8Array(0);
  for (let i = 0; i < b.length; i++) {
    h ^= b[i];
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function v9List(value) {
  if (Array.isArray(value)) return value.map((x) => String(x).trim()).filter(Boolean);
  return String(value == null ? '' : value).split(/[,;]+/).map((x) => x.trim()).filter(Boolean);
}

function v9Bool(value, def) {
  if (value == null) return !!def;
  return value === true || value === 1 || value === '1' || /^(true|yes|on|haan|ha)$/i.test(String(value));
}

function v9ReadJsonSafe(io, path, fallback) {
  return v7ReadJsonSafe(io, path, fallback);
}

async function v9WriteJson(io, path, value) {
  return await v6WriteJson(io, path, value);
}

async function v9FileRecord(io, path) {
  try {
    const st = await io.stat({ path });
    if (!st || st.isFile === false) return null;
    const bytes = await readBytesForZip(io, path);
    return { path, size: bytes.length || st.size || 0, hash: v9HashBytes(bytes) };
  } catch (e) {
    return null;
  }
}

async function v9Inventory(io, files) {
  const paths = [];
  const push = (v) => {
    if (typeof v === 'string' && v.includes('/') && !paths.includes(v)) paths.push(v);
    else if (Array.isArray(v)) v.forEach(push);
    else if (v && typeof v === 'object') Object.values(v).forEach(push);
  };
  push(files || {});
  const out = [];
  for (const path of paths.slice(0, 80)) {
    const rec = await v9FileRecord(io, path);
    if (rec) out.push(rec);
  }
  return out;
}

function v9FileSizeSummary(files) {
  return (files || []).reduce((n, f) => n + (Number(f.size) || 0), 0);
}

function v9ProjectSlug(name) {
  return slugify(String(name || 'default').slice(0, 48)) || 'default';
}
function v9ProjectDir(name) {
  return V9_PROJECTS_ROOT + '/' + v9ProjectSlug(name);
}
function v9ProjectFile(name) {
  return v9ProjectDir(name) + '/project.json';
}
function v9ProjectsIndexPath() { return V9_PROJECTS_ROOT + '/index.json'; }

async function v9ProjectsIndex(io) {
  const data = await v9ReadJsonSafe(io, v9ProjectsIndexPath(), null);
  if (data && Array.isArray(data.projects)) return data;
  return { format: 'blender-forge-projects', version: 1, active: null, pack: 'all', projects: [] };
}

async function v9SaveProjectsIndex(io, index) {
  await v9WriteJson(io, v9ProjectsIndexPath(), index);
  return index;
}

async function v9LoadProject(io, name) {
  const wanted = String(name || '').trim();
  if (!wanted) return null;
  const index = await v9ProjectsIndex(io);
  const hit = index.projects.find((p) => p.name === wanted || p.slug === v9ProjectSlug(wanted));
  if (hit) {
    const full = await v9ReadJsonSafe(io, v9ProjectFile(hit.name), null);
    return full || hit;
  }
  return await v9ReadJsonSafe(io, v9ProjectFile(wanted), null);
}

async function v9ResolveProject(io, wanted, createDefault) {
  let name = String(wanted || '').trim();
  const index = await v9ProjectsIndex(io);
  if (!name && index.active) name = index.active;
  if (!name && createDefault) name = 'default';
  if (!name) return { project: null, index };
  let project = await v9LoadProject(io, name);
  if (!project && createDefault) {
    project = {
      format: 'blender-forge-project', version: 1,
      name, slug: v9ProjectSlug(name), description: '', pack: index.pack || 'all',
      created_at: timestamp(), updated_at: timestamp(), assets: [], snapshots: []
    };
    index.projects = index.projects.filter((p) => p.slug !== project.slug);
    index.projects.unshift(project);
    if (!index.active) index.active = project.name;
    await v9SaveProjectsIndex(io, index);
    await v9WriteJson(io, v9ProjectFile(project.name), project);
  }
  return { project, index };
}

async function v9SaveProject(io, project) {
  project.updated_at = timestamp();
  await v9WriteJson(io, v9ProjectFile(project.name), project);
  const index = await v9ProjectsIndex(io);
  index.projects = index.projects.filter((p) => p.slug !== project.slug && p.name !== project.name);
  index.projects.unshift(project);
  if (!index.active) index.active = project.name;
  await v9SaveProjectsIndex(io, index);
  return project;
}

/* ------------------------------------------------------------- tool packs */

const V9_PACK_DEFS = [
  {
    id: 'game', label: 'Game Kit', icon: '🎮',
    description: 'Game-ready asset pipeline: model, LOD, bake, rig, engine export, modular kits and presentation.',
    categories: ['core', 'game', 'studio', 'anime'],
    focus: ['model', 'import', 'lod', 'bake', 'game_ready', 'platform', 'gameexport', 'meshcheck', 'rig', 'retopo', 'kit', 'animation', 'timeline', 'art_director', 'bridge'],
    first: 'blender_core({tool:"model", prompt:"a low-poly game prop"})',
    prompt: 'a game-ready low-poly prop with LODs and a collision mesh'
  },
  {
    id: 'print', label: 'Print Lab', icon: '🖨️',
    description: '3D printing and CAD: print checks, repair, hollowing, supports, profiles and plate packing.',
    categories: ['core', 'print', 'studio', 'scene'],
    focus: ['model', 'import', 'printcheck', 'meshdoctor', 'printpro', 'print_profile', 'blueprint', 'exploded', 'cutaway', 'lithophane', 'relief', 'subdivide', 'boolean', 'symmetry', 'art_director'],
    first: 'blender_core({tool:"model", prompt:"a printable low-poly figurine"})',
    prompt: 'a printable low-poly figurine with supports and a cost estimate'
  },
  {
    id: 'anime', label: 'Anime Studio', icon: '🌸',
    description: 'Anime and toon assets, cel shading, environment scatter, timeline animation and the Blender bridge.',
    categories: ['core', 'anime', 'scene', 'studio'],
    focus: ['anime', 'toon', 'scatter', 'bridge', 'library', 'render', 'animation', 'timeline', 'art_director', 'character'],
    first: 'blender_anime_studio({tool:"anime", prompt:"a sakura tree in spring wind"})',
    prompt: 'a sakura tree at sunset with cel shading and a wind loop'
  },
  {
    id: 'presenter', label: 'Presenter', icon: '🎬',
    description: 'Hero shots, turntables, art direction, comparisons and social-ready presentation packs.',
    categories: ['core', 'studio', 'anime'],
    focus: ['model', 'render', 'hero', 'art_director', 'timeline', 'compare', 'panorama', 'sprite', 'sticker', 'brand', 'qr3d', 'storyboard'],
    first: 'blender_core({tool:"model", prompt:"a premium product shot subject"})',
    prompt: 'a premium hero shot with a turntable and an art-directed render'
  },
  {
    id: 'archviz', label: 'Archviz', icon: '🏛️',
    description: 'Buildings, interiors, levels, worlds, dioramas and presentation-ready architecture.',
    categories: ['core', 'scene', 'print', 'studio'],
    focus: ['architecture', 'building', 'interior', 'level', 'panel', 'world', 'diorama', 'blueprint', 'exploded', 'cutaway', 'terrain', 'procedural', 'art_director'],
    first: 'blender_scene({tool:"architecture", prompt:"a modern two-floor house"})',
    prompt: 'a modern two-floor house with an interior and a hero render'
  },
  {
    id: 'bharat', label: 'Bharat Pack', icon: '🛺',
    description: 'India-inspired assets: auto-rickshaw, truck art, temples, diyas, festival props and street scenes.',
    categories: ['scene', 'core', 'studio', 'anime'],
    focus: ['bharat', 'model', 'render', 'hero', 'art_director', 'timeline', 'world', 'scatter', 'character'],
    first: 'blender_scene({tool:"bharat", subject:"auto_rickshaw"})',
    prompt: 'a colorful auto-rickshaw on a festive Indian street'
  },
  {
    id: 'all', label: 'Everything', icon: '🧰',
    description: 'All 98 actions across six category hubs. Use for exploration or mixed pipelines.',
    categories: ['core', 'studio', 'game', 'print', 'scene', 'anime'],
    focus: [],
    first: 'blender_tools({})',
    prompt: 'surprise me with a complete 3D scene'
  }
];

function v9PackById(id) {
  const key = String(id || '').trim().toLowerCase();
  return V9_PACK_DEFS.find((p) => p.id === key) || null;
}

function v9ActionRef(tool) {
  for (const g of FORGE_TOOL_GROUPS) {
    const a = g.actions.find((x) => x.tool === tool);
    if (a) return { category: g.id, hub: g.tool, action: a.name, tool: a.tool, summary: forgeShort((FORGE_TOOL_SPECS[tool] || {}).description, 150) };
  }
  return null;
}

function v9PackInfo(id) {
  const pack = v9PackById(id || 'all') || v9PackById('all');
  const groups = FORGE_TOOL_GROUPS.filter((g) => pack.categories.includes(g.id));
  const actions = [];
  for (const g of groups) {
    for (const a of g.actions) {
      const ref = v9ActionRef(a.tool);
      if (!ref) continue;
      actions.push({
        category: g.id, hub: g.tool, action: a.name, legacy_tool: a.tool,
        focus: pack.focus.length ? pack.focus.includes(a.name) : true,
        summary: ref.summary
      });
    }
  }
  const focused = pack.focus.length ? actions.filter((a) => a.focus) : actions;
  return {
    id: pack.id, label: pack.label, icon: pack.icon, description: pack.description,
    categories: groups.map((g) => ({ category: g.id, hub: g.tool, label: g.label, actions: g.actions.length })),
    action_count: actions.length,
    focus_actions: focused.map((a) => a.category + '.' + a.action),
    actions,
    first_call: pack.first,
    example_prompt: pack.prompt,
    estimated_tokens: Math.round(140 + actions.length * 11 + focused.length * 5)
  };
}

function v9PackCatalog(id) {
  const info = v9PackInfo(id || 'all');
  return {
    success: true,
    pack: info.id, label: info.label, description: info.description,
    categories: info.categories,
    action_count: info.action_count,
    focus_actions: info.focus_actions,
    first_call: info.first_call,
    example_prompt: info.example_prompt,
    estimated_tokens: info.estimated_tokens,
    hint: 'Call blender_tools({pack:"' + info.id + '", tool:"<action>"}) or the matching hub. Apply it to a project with blender_packs({pack:"' + info.id + '", apply:true}).'
  };
}

async function toolPacks(args, io) {
  const a = args || {};
  const id = a.pack || a.packs || a.id;
  if (!id) {
    return {
      success: true,
      tool: 'blender_packs', version: V9_VERSION,
      packs: V9_PACK_DEFS.map((p) => {
        const info = v9PackInfo(p.id);
        return {
          id: p.id, label: p.label, icon: p.icon, description: p.description,
          categories: p.categories, actions: info.action_count,
          focus_actions: info.focus_actions.length, first_call: p.first, example_prompt: p.prompt
        };
      }),
      usage: 'blender_packs({pack:"game"}) to inspect a pack, or {pack:"game", apply:true} to save it on the active project.',
      next_steps: ['Pick a pack, then create a plan with blender_plan({prompt:"...", pack:"<pack>"}).']
    };
  }

  const info = v9PackInfo(id);
  if (!v9PackById(id)) {
    return { success: false, error: 'Unknown pack: ' + id, available: V9_PACK_DEFS.map((p) => p.id) };
  }

  let saved = null;
  if (v9Bool(a.apply, false)) {
    const resolved = await v9ResolveProject(io, a.project, true);
    if (resolved.project) {
      resolved.project.pack = info.id;
      await v9SaveProject(io, resolved.project);
      resolved.index.pack = info.id;
      await v9SaveProjectsIndex(io, resolved.index);
      saved = { project: resolved.project.name, pack: info.id };
    }
  }

  return {
    success: true, tool: 'blender_packs', version: V9_VERSION,
    pack: info.id, label: info.label, description: info.description,
    categories: info.categories,
    action_count: info.action_count,
    focus_actions: info.focus_actions,
    actions: info.actions.map((x) => ({ category: x.category, hub: x.hub, action: x.action, focus: x.focus, summary: x.summary })),
    first_call: info.first_call,
    example_prompt: info.example_prompt,
    estimated_tokens: info.estimated_tokens,
    saved_to: saved,
    next_steps: [
      'Call the hub directly, or blender_tools({category:"<category>", tool:"<action>"}) for a schema.',
      'Create a reviewable multi-step plan with blender_plan({prompt:"' + info.example_prompt + '", pack:"' + info.id + '"}).'
    ]
  };
}

/* --------------------------------------------------------------- projects */

async function v9SnapshotCreate(io, project, opts) {
  const o = opts || {};
  const id = v9Id('snp');
  const dir = v9ProjectDir(project.name) + '/snapshots/' + id;
  const entries = [];
  let count = 0;
  for (const asset of (project.assets || []).slice(0, 12)) {
    const inv = asset.inventory || [];
    for (const rec of inv) {
      if (count >= 36) break;
      const base = filenameOf(rec.path) || ('file-' + count);
      const backup = dir + '/files/' + String(count + 1).padStart(2, '0') + '-' + base;
      try {
        await io.copyFile({ from: rec.path, to: backup });
        entries.push({ asset_id: asset.id, original: rec.path, backup, size: rec.size, hash: rec.hash });
        count++;
      } catch (e) { /* skip unreadable file */ }
    }
  }
  const manifest = {
    format: 'blender-forge-snapshot', version: 1, id,
    project: project.name, note: v6Str(o.note, 'snapshot'),
    created_at: timestamp(), files: entries,
    assets: (project.assets || []).map((a) => ({ id: a.id, label: a.label, scene: a.scene_path }))
  };
  await v9WriteJson(io, dir + '/snapshot.json', manifest);
  project.snapshots = project.snapshots || [];
  project.snapshots.unshift({
    id, note: manifest.note, created_at: manifest.created_at,
    files: entries.length, assets: (project.assets || []).length,
    bytes: v9FileSizeSummary(entries), path: dir + '/snapshot.json'
  });
  project.snapshots = project.snapshots.slice(0, 30);
  await v9SaveProject(io, project);
  return { manifest, dir, count: entries.length };
}

async function v9ProjectAdd(io, project, a) {
  const rawPath = String(a.asset_path || a.model_path || '').trim();
  if (!rawPath) throw new Error('asset_path (a scene.json or model folder) is required for op:"add".');
  const scenePath = resolveScenePath(rawPath);
  const raw = await io.readFile({ path: scenePath, encoding: 'utf8' });
  const scene = JSON.parse(typeof raw === 'string' ? raw : raw.data);
  if (!scene || scene.format !== 'blender-forge-scene') throw new Error('Not a Blender Forge scene.json: ' + scenePath);
  const inventory = await v9Inventory(io, scene.files || {});
  const existing = (project.assets || []).find((x) => x.scene_path === scenePath || (a.asset_id && x.id === a.asset_id));
  const asset = existing || { id: v9Id('ast'), created_at: timestamp() };
  asset.label = v6Str(a.label, scene.name || 'Asset');
  asset.name = scene.name || asset.label;
  asset.kind = scene.kind || 'custom';
  asset.prompt = scene.prompt || '';
  asset.scene_path = scenePath;
  asset.tags = v9List(a.tags);
  asset.files = scene.files || {};
  asset.inventory = inventory;
  asset.triangles = scene.triangles || 0;
  asset.updated_at = timestamp();
  asset.bytes = v9FileSizeSummary(inventory);
  project.assets = (project.assets || []).filter((x) => x.id !== asset.id);
  project.assets.unshift(asset);
  project.assets = project.assets.slice(0, 80);
  project.active_asset = asset.id;
  return asset;
}

async function toolProject(args, io) {
  const a = args || {};
  const op = String(a.op || a.action || 'status').toLowerCase();
  const index = await v9ProjectsIndex(io);

  if (op === 'list') {
    return {
      success: true, tool: 'blender_project', version: V9_VERSION, op,
      active: index.active, projects: index.projects.slice(0, clamp(Number(a.limit) || 25, 1, 100)).map((p) => ({
        name: p.name, slug: p.slug, description: p.description || '', pack: p.pack || 'all',
        assets: (p.assets || []).length, snapshots: (p.snapshots || []).length, updated_at: p.updated_at
      })),
      next_steps: ['Create with {op:"create", name:"my-project", pack:"game"}.', 'Open with {op:"open", project:"my-project"}.']
    };
  }

  if (op === 'create' || op === 'rename') {
    const name = v6Str(a.name || a.project, op === 'rename' ? '' : 'default');
    if (!name) throw new Error('name is required for op:"' + op + '".');
    let project = await v9LoadProject(io, a.project || name);
    if (op === 'rename') {
      if (!project) throw new Error('Unknown project: ' + (a.project || ''));
      const oldSlug = project.slug;
      project.name = name;
      project.slug = v9ProjectSlug(name);
      project.assets = project.assets || [];
      project.snapshots = project.snapshots || [];
      await v9SaveProject(io, project);
      index.projects = index.projects.filter((p) => p.slug !== oldSlug);
      if (index.active === a.project) index.active = name;
      await v9SaveProjectsIndex(io, index);
    } else {
      if (!project) {
        project = {
          format: 'blender-forge-project', version: 1, name, slug: v9ProjectSlug(name),
          description: '', pack: index.pack || 'all', created_at: timestamp(), updated_at: timestamp(),
          assets: [], snapshots: []
        };
      }
      if (a.description != null) project.description = String(a.description);
      if (a.pack) project.pack = v9PackById(a.pack) ? String(a.pack).toLowerCase() : project.pack;
      await v9SaveProject(io, project);
      index.active = project.name;
      index.pack = project.pack || index.pack;
      await v9SaveProjectsIndex(io, index);
    }
    return {
      success: true, tool: 'blender_project', version: V9_VERSION, op,
      project: {
        name: project.name, slug: project.slug, description: project.description,
        pack: project.pack, assets: project.assets.length, snapshots: project.snapshots.length,
        updated_at: project.updated_at
      },
      folder: v9ProjectDir(project.name),
      next_steps: ['Register a scene with {op:"add", project:"' + project.name + '", asset_path:"<scene.json>"}.', 'Snapshot with {op:"snapshot", project:"' + project.name + '"}.']
    };
  }

  if (op === 'use') {
    const project = await v9LoadProject(io, a.project || a.name);
    if (!project) throw new Error('Unknown project: ' + (a.project || a.name || ''));
    index.active = project.name;
    index.pack = project.pack || index.pack;
    await v9SaveProjectsIndex(io, index);
    return { success: true, tool: 'blender_project', version: V9_VERSION, op, active: project.name, pack: project.pack };
  }

  const resolved = await v9ResolveProject(io, a.project, false);
  const project = resolved.project;
  if (!project) throw new Error('No project selected. Create one with {op:"create", name:"..."} or pass project:"<name>".');

  if (op === 'open' || op === 'status') {
    return {
      success: true, tool: 'blender_project', version: V9_VERSION, op,
      active: index.active,
      project: {
        name: project.name, slug: project.slug, description: project.description,
        pack: project.pack, created_at: project.created_at, updated_at: project.updated_at,
        folder: v9ProjectDir(project.name),
        assets: (project.assets || []).map((x) => ({
          id: x.id, label: x.label, name: x.name, kind: x.kind, prompt: x.prompt,
          scene_path: x.scene_path, triangles: x.triangles, files: (x.inventory || []).length,
          bytes: x.bytes || 0, tags: x.tags || [], updated_at: x.updated_at
        })),
        snapshots: (project.snapshots || []).slice(0, 12)
      },
      next_steps: [
        'Add the current scene with {op:"add", project:"' + project.name + '", asset_path:"<scene.json>"}.',
        'Create a version with {op:"snapshot", project:"' + project.name + '", note:"before lighting"}.'
      ]
    };
  }

  if (op === 'add') {
    const asset = await v9ProjectAdd(io, project, a);
    const snap = await v9SnapshotCreate(io, project, { note: 'initial: ' + asset.label });
    return {
      success: true, tool: 'blender_project', version: V9_VERSION, op,
      project: project.name, asset: {
        id: asset.id, label: asset.label, name: asset.name, kind: asset.kind,
        scene_path: asset.scene_path, triangles: asset.triangles,
        files: (asset.inventory || []).length, bytes: asset.bytes, tags: asset.tags
      },
      snapshot: { id: snap.manifest.id, files: snap.count },
      next_steps: ['Render or edit the asset, then snapshot again to keep a restore point.']
    };
  }

  if (op === 'snapshot') {
    const snap = await v9SnapshotCreate(io, project, { note: a.note });
    return {
      success: true, tool: 'blender_project', version: V9_VERSION, op,
      project: project.name,
      snapshot: { id: snap.manifest.id, note: snap.manifest.note, files: snap.count, assets: snap.manifest.assets.length, path: snap.dir + '/snapshot.json', bytes: v9FileSizeSummary(snap.manifest.files) },
      snapshots: (project.snapshots || []).slice(0, 12)
    };
  }

  if (op === 'snapshots') {
    return {
      success: true, tool: 'blender_project', version: V9_VERSION, op,
      project: project.name, snapshots: (project.snapshots || []).slice(0, clamp(Number(a.limit) || 25, 1, 100)),
      next_steps: ['Diff with {op:"diff", snapshot_id:"snp_..."}.', 'Restore with {op:"restore", snapshot_id:"snp_...", confirm:true}.']
    };
  }

  if (op === 'diff') {
    const snapshots = project.snapshots || [];
    const id = String(a.snapshot_id || '').trim();
    const entry = id ? snapshots.find((s) => s.id === id) : snapshots[0];
    if (!entry) throw new Error('No snapshot found. Create one with {op:"snapshot"}.');
    const manifest = await v9ReadJsonSafe(io, entry.path, null);
    if (!manifest) throw new Error('Snapshot manifest missing: ' + entry.path);
    const changes = { added: [], removed: [], changed: [], unchanged: 0 };
    const seen = [];
    for (const file of manifest.files || []) {
      seen.push(file.original);
      const now = await v9FileRecord(io, file.original);
      if (!now) changes.removed.push({ path: file.original, before: file.hash });
      else if (now.hash !== file.hash) changes.changed.push({ path: file.original, before: file.hash, after: now.hash, before_bytes: file.size, after_bytes: now.size });
      else changes.unchanged++;
    }
    for (const asset of project.assets || []) {
      for (const rec of asset.inventory || []) {
        if (!seen.includes(rec.path)) changes.added.push({ path: rec.path, hash: rec.hash, bytes: rec.size });
      }
    }
    return {
      success: true, tool: 'blender_project', version: V9_VERSION, op,
      project: project.name, snapshot: { id: entry.id, note: entry.note, created_at: entry.created_at },
      summary: { added: changes.added.length, removed: changes.removed.length, changed: changes.changed.length, unchanged: changes.unchanged },
      changes,
      next_steps: ['Restore this snapshot with {op:"restore", snapshot_id:"' + entry.id + '", confirm:true}.']
    };
  }

  if (op === 'restore') {
    const snapshots = project.snapshots || [];
    const id = String(a.snapshot_id || '').trim();
    const entry = id ? snapshots.find((s) => s.id === id) : snapshots[0];
    if (!entry) throw new Error('No snapshot found. Create one with {op:"snapshot"}.');
    if (!v9Bool(a.confirm, false)) {
      return {
        success: false, tool: 'blender_project', version: V9_VERSION, op,
        error: 'Restore is destructive. Re-call with confirm:true to write the snapshot files back.',
        snapshot: { id: entry.id, note: entry.note, created_at: entry.created_at, files: entry.files },
        requires_confirmation: true
      };
    }
    const manifest = await v9ReadJsonSafe(io, entry.path, null);
    if (!manifest) throw new Error('Snapshot manifest missing: ' + entry.path);
    let restored = 0;
    const failed = [];
    for (const file of manifest.files || []) {
      try { await io.copyFile({ from: file.backup, to: file.original }); restored++; }
      catch (e) { failed.push({ path: file.original, error: e && e.message ? e.message : String(e) }); }
    }
    project.restored_at = timestamp();
    project.restored_from = entry.id;
    await v9SaveProject(io, project);
    return {
      success: true, tool: 'blender_project', version: V9_VERSION, op,
      project: project.name, snapshot: entry.id, restored, failed,
      next_steps: ['Run blender_render on the restored scene to refresh previews.']
    };
  }

  if (op === 'remove_asset') {
    const id = String(a.asset_id || '').trim();
    if (!id) throw new Error('asset_id is required for op:"remove_asset".');
    project.assets = (project.assets || []).filter((x) => x.id !== id);
    await v9SaveProject(io, project);
    return { success: true, tool: 'blender_project', version: V9_VERSION, op, project: project.name, removed: id, assets: project.assets.length };
  }

  throw new Error('Unknown project op: ' + op + '. Use create, open, list, use, add, snapshot, snapshots, diff, restore, rename, status or remove_asset.');
}

/* ------------------------------------------------------------- plan/run */

function v9PlansIndexPath() { return V9_PLANS_ROOT + '/index.json'; }

async function v9PlansIndex(io) {
  const data = await v9ReadJsonSafe(io, v9PlansIndexPath(), null);
  if (data && Array.isArray(data.plans)) return data;
  return { format: 'blender-forge-plans', version: 1, plans: [] };
}

async function v9SavePlan(io, plan) {
  const path = V9_PLANS_ROOT + '/' + plan.id + '/plan.json';
  await v9WriteJson(io, path, plan);
  const index = await v9PlansIndex(io);
  index.plans = index.plans.filter((p) => p.id !== plan.id);
  index.plans.unshift({
    id: plan.id, title: plan.title, prompt: plan.prompt, pack: plan.pack,
    status: plan.status, steps: plan.steps.length, project: plan.project,
    created_at: plan.created_at, updated_at: plan.updated_at, path
  });
  index.plans = index.plans.slice(0, 80);
  await v9WriteJson(io, v9PlansIndexPath(), index);
  return path;
}

async function v9LoadPlan(io, id) {
  const wanted = String(id || '').trim();
  if (!wanted) return null;
  const index = await v9PlansIndex(io);
  const hit = index.plans.find((p) => p.id === wanted);
  if (hit && hit.path) {
    const plan = await v9ReadJsonSafe(io, hit.path, null);
    if (plan) return plan;
  }
  return await v9ReadJsonSafe(io, V9_PLANS_ROOT + '/' + wanted + '/plan.json', null);
}

function v9PlanIntent(prompt) {
  const p = String(prompt || '').toLowerCase();
  return {
    bharat: /\b(rickshaw|auto rickshaw|truck art|temple|mandir|diya|rangoli|bharat|india|indian|festival|street scene|chai stall)\b/.test(p),
    kit: /\b(kit|kitbash|modular|dungeon|level kit|tile set|tileset)\b/.test(p),
    print: /\b(print|printable|stl|slicer|fdm|resin|3mf|miniature|figurine|bust)\b/.test(p),
    game: /\b(game|game-ready|unity|godot|unreal|lod|collision|rig|retopo|engine)\b/.test(p),
    anime: /\b(anime|toon|cel|manga|ghibli|sakura|shonen|chibi)\b/.test(p),
    presenter: /\b(present|presentation|hero|poster|thumbnail|showcase|turntable|compare|social)\b/.test(p),
    animation: /\b(animat|animation|walk|run cycle|wave|jump|spin|timeline|keyframe|loop)\b/.test(p),
    share: /\b(share|zip|whatsapp|export pack|bundle)\b/.test(p),
    render: /\b(render|png|image|photo|still|shot)\b/.test(p)
  };
}

function v9BharatSubject(prompt) {
  const p = String(prompt || '').toLowerCase();
  if (/truck/.test(p)) return 'truck_art';
  if (/temple|mandir/.test(p)) return 'temple';
  if (/diya|deepak|lamp/.test(p)) return 'diya';
  if (/street|bazaar|market|stall/.test(p)) return 'street';
  if (/festival|rangoli|holi|diwali/.test(p)) return 'festival';
  return 'auto_rickshaw';
}

function v9PlanStep(seq, tool, params, note) {
  const ref = v9ActionRef(tool);
  if (!ref) throw new Error('Planner cannot find action for ' + tool);
  return {
    id: 'step-' + String(seq).padStart(2, '0'),
    seq, category: ref.category, hub: ref.hub, action: ref.action, legacy_tool: tool,
    note: note || '', args: params || {}
  };
}

function v9BuildPlan(args) {
  const a = args || {};
  const prompt = v6Str(a.prompt, 'a low-poly cube');
  const intent = v9PlanIntent(prompt);
  const pack = v6Str(a.pack, '');
  const project = v6Str(a.project, '');
  const baseDir = '@workdir';
  const steps = [];
  let seq = 1;
  const modelParams = {
    prompt, camera: a.camera || 'orbit', format: a.format || 'all', out_dir: baseDir + '/step-01-model'
  };
  for (const key of ['kind', 'color', 'accent_color', 'style', 'detail', 'scale']) {
    if (a[key] != null) modelParams[key] = a[key];
  }

  let modelToken = '@step-01.scene_json';
  let custom = false;

  if (a.model_path && !a.prompt) {
    steps.push(v9PlanStep(seq++, 'blender_preview', { model_path: a.model_path, out_dir: baseDir + '/step-01-preview' }, 'Open the existing scene.'));
    modelToken = '@step-01.scene_json';
  } else if (intent.bharat) {
    const subject = v9BharatSubject(prompt);
    steps.push(v9PlanStep(seq++, 'blender_bharat', {
      prompt, subject, color: a.color, accent_color: a.accent_color, variant: a.variant,
      out_dir: baseDir + '/step-01-bharat', format: a.format || 'all'
    }, 'Build the Bharat asset (' + subject + ') with its own hero render.'));
    custom = true;
    modelToken = '@step-01.scene_json';
  } else if (intent.kit) {
    steps.push(v9PlanStep(seq++, 'blender_kit', {
      prompt, style: a.kit_style, grid: a.grid, cols: a.cols, rows: a.rows,
      out_dir: baseDir + '/step-01-kit'
    }, 'Generate the modular kit, layout and engine folders.'));
    custom = true;
    modelToken = '@step-01.scene_json';
  } else {
    steps.push(v9PlanStep(seq++, 'blender_model', modelParams, 'Build the base model and scene files.'));
  }

  if (!custom && intent.print) {
    steps.push(v9PlanStep(seq++, 'blender_print_profile', {
      model_path: modelToken, profile: a.printer || a.printer_profile, material: a.material,
      out_dir: baseDir + '/step-0' + seq + '-print'
    }, 'Fit, orient, support, cost and pack for 3D printing.'));
  } else if (!custom && (pack === 'game' || intent.game)) {
    steps.push(v9PlanStep(seq++, 'blender_lod', { model_path: modelToken, levels: 4, collision: true, out_dir: baseDir + '/step-0' + seq + '-lod' }, 'Build the LOD ladder and collision mesh.'));
    if (a.engine) {
      steps.push(v9PlanStep(seq++, 'blender_gameexport', { model_path: modelToken, engine: a.engine, lods: 4, collision: true, out_dir: baseDir + '/step-0' + seq + '-engine' }, 'Write engine-ready folders for ' + a.engine + '.'));
    }
  } else if (!custom && (pack === 'anime' || intent.anime)) {
    steps.push(v9PlanStep(seq++, 'blender_toon', { model_path: modelToken, preset: a.toon_preset || 'anime', out_dir: baseDir + '/step-0' + seq + '-toon' }, 'Apply cel shading and toon presentation.'));
  } else if (!custom && (pack === 'presenter' || intent.presenter)) {
    steps.push(v9PlanStep(seq++, 'blender_art_director', { model_path: modelToken, out_dir: baseDir + '/step-0' + seq + '-art' }, 'Render and score camera/light candidates, then pick the best.'));
  }

  if (!custom && intent.animation) {
    const anim = normalizeAnimation(a.animation || detectPromptAnimation(prompt) || 'spin');
    steps.push(v9PlanStep(seq++, 'blender_timeline', {
      model_path: modelToken, animation: anim, duration: a.duration || 4, fps: a.fps || 24,
      loop: true, out_dir: baseDir + '/step-0' + seq + '-timeline'
    }, 'Bake the ' + anim + ' animation into GLB + timeline JSON.'));
  }

  if (!custom && (intent.render || intent.presenter || steps.length === 1 && !intent.share)) {
    const renderParams = { model_path: modelToken, view: 'hero', format: 'png', out_dir: baseDir + '/step-0' + seq + '-render' };
    steps.push(v9PlanStep(seq++, 'blender_render', renderParams, 'Render a clean hero still for review.'));
  }

  if (intent.share) {
    steps.push(v9PlanStep(seq++, 'blender_share', { model_path: modelToken, out_dir: baseDir + '/step-0' + seq + '-share', gif: true }, 'Build the share ZIP, card and preview.'));
  }

  const plan = {
    format: 'blender-forge-plan', version: 1, plugin_version: V9_VERSION,
    id: v9Id('pln'), title: titleCase(prompt).slice(0, 80),
    prompt, pack: pack || 'auto', project: project || null,
    status: 'awaiting_approval', approval_required: true, approved: false,
    created_at: timestamp(), updated_at: timestamp(),
    intent, steps,
    estimate: {
      steps: steps.length,
      seconds: steps.reduce((n, s) => n + (s.action === 'render' ? 12 : s.action === 'art_director' ? 25 : s.action === 'share' ? 18 : 8), 0),
      files: steps.length * 4 + 2
    }
  };
  return plan;
}

function v9ResolveToken(value, plan, results, stepIndex) {
  if (Array.isArray(value)) return value.map((v) => v9ResolveToken(v, plan, results, stepIndex));
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = v9ResolveToken(v, plan, results, stepIndex);
    return out;
  }
  if (typeof value !== 'string') return value;
  let s = value;
  if (s.includes('@workdir')) s = s.replace(/@workdir/g, plan.work_dir || (V9_PLANS_ROOT + '/' + plan.id + '/outputs'));
  const m = s.match(/^@(step-\d+|prev)\.([A-Za-z0-9_.-]+)$/);
  if (!m) return s;
  const source = m[1] === 'prev' ? results[stepIndex - 1] : results.find((r) => r.step === m[1]);
  if (!source || !source.result) return null;
  let cur = source.result;
  const keys = m[2].split('.');
  for (const key of keys) {
    if (cur == null) break;
    cur = cur[key];
  }
  if (cur == null && source.result.files) {
    let fileCur = source.result.files;
    for (const key of keys) {
      if (fileCur == null) break;
      fileCur = fileCur[key];
    }
    if (fileCur != null) cur = fileCur;
  }
  return cur == null ? null : cur;
}

function v9PlanSummary(plan) {
  return {
    id: plan.id, title: plan.title, prompt: plan.prompt, pack: plan.pack,
    status: plan.status, approval_required: plan.approval_required !== false,
    approved: !!plan.approved, created_at: plan.created_at, updated_at: plan.updated_at,
    project: plan.project, estimate: plan.estimate,
    steps: plan.steps.map((s) => ({
      id: s.id, category: s.category, action: s.action, hub: s.hub,
      note: s.note, args: s.args
    }))
  };
}

async function v9ExecutePlan(io, plan, opts) {
  const o = opts || {};
  if (!v9Bool(o.approve, false)) {
    return {
      success: false, requires_approval: true,
      error: 'Plan not approved. Re-call with plan_id:"' + plan.id + '" and approve:true to execute.',
      plan: v9PlanSummary(plan)
    };
  }
  if (v9Bool(o.dry_run, false)) {
    return { success: true, dry_run: true, plan: v9PlanSummary(plan), message: 'Approved but dry_run:true, so nothing was executed.' };
  }
  const maxSteps = clamp(Number(o.max_steps) || 8, 1, 12);
  plan.work_dir = plan.work_dir || (V9_PLANS_ROOT + '/' + plan.id + '/outputs');
  plan.status = 'running';
  plan.approved = true;
  plan.approved_at = timestamp();
  await v9SavePlan(io, plan);
  const results = [];
  const started = Date.now();
  for (let i = 0; i < plan.steps.length && i < maxSteps; i++) {
    const step = plan.steps[i];
    const resolved = v9ResolveToken(step.args || {}, plan, results, i);
    for (const [k, v] of Object.entries(resolved)) if (v == null) delete resolved[k];
    const t0 = Date.now();
    try {
      const result = await runTool(step.legacy_tool, resolved, io);
      const ok = !result || result.success !== false;
      results.push({
        step: step.id, action: step.action, tool: step.legacy_tool,
        ok, ms: Date.now() - t0,
        result,
        error: ok ? null : (result && result.error) || 'step returned success:false'
      });
      if (!ok) {
        plan.status = 'failed';
        plan.failed_step = step.id;
        break;
      }
    } catch (e) {
      results.push({
        step: step.id, action: step.action, tool: step.legacy_tool,
        ok: false, ms: Date.now() - t0, error: e && e.message ? e.message : String(e)
      });
      plan.status = 'failed';
      plan.failed_step = step.id;
      break;
    }
  }
  if (plan.status === 'running') plan.status = 'done';
  plan.results = results.map((r) => ({
    step: r.step, action: r.action, ok: r.ok, ms: r.ms, error: r.error || null,
    folder: r.result && r.result.folder, files: r.result && r.result.files,
    model: r.result && r.result.model, bridge: r.result && r.result.bridge,
    plan_id: r.result && r.result.plan_id
  }));
  plan.updated_at = timestamp();
  plan.elapsed_ms = Date.now() - started;
  await v9SavePlan(io, plan);
  const files = {};
  for (const r of results) {
    if (r.result && r.result.files) for (const [k, v] of Object.entries(r.result.files)) files[r.step + '_' + k] = v;
  }
  return {
    success: plan.status === 'done',
    tool: 'blender_plan', version: V9_VERSION, plan_id: plan.id,
    status: plan.status, approved: true, elapsed_ms: plan.elapsed_ms,
    steps: plan.results, files, folder: plan.work_dir,
    next_steps: plan.status === 'done'
      ? ['Open the files in the step folders for review.', 'Snapshot the result with blender_project({op:"snapshot", project:"' + (plan.project || 'default') + '"}).']
      : ['Fix the failed step, or create a new plan. The completed steps are listed in plan.results.']
  };
}

async function toolPlan(args, io) {
  const a = args || {};
  const op = String(a.op || (a.plan_id ? 'show' : (a.prompt ? 'create' : 'list'))).toLowerCase();

  if (op === 'list') {
    const index = await v9PlansIndex(io);
    return {
      success: true, tool: 'blender_plan', version: V9_VERSION, op,
      count: index.plans.length,
      plans: index.plans.slice(0, clamp(Number(a.limit) || 25, 1, 100)).map((p) => ({
        id: p.id, title: p.title, status: p.status, pack: p.pack,
        steps: p.steps, project: p.project, created_at: p.created_at
      })),
      next_steps: ['Show a plan with {plan_id:"pln_..."}.', 'Execute only after review with {plan_id:"pln_...", approve:true}.']
    };
  }

  if (op === 'cancel') {
    const plan = await v9LoadPlan(io, a.plan_id);
    if (!plan) throw new Error('Unknown plan: ' + (a.plan_id || ''));
    plan.status = 'cancelled';
    plan.updated_at = timestamp();
    await v9SavePlan(io, plan);
    return { success: true, tool: 'blender_plan', version: V9_VERSION, op, plan_id: plan.id, status: plan.status };
  }

  if (op === 'show' || (a.plan_id && !a.prompt && op !== 'run' && op !== 'execute' && op !== 'approve' && op !== 'cancel')) {
    const plan = await v9LoadPlan(io, a.plan_id);
    if (!plan) throw new Error('Unknown plan: ' + (a.plan_id || ''));
    if (v9Bool(a.approve, false)) {
      plan.project = v6Str(a.project, plan.project);
      return await v9ExecutePlan(io, plan, a);
    }
    return {
      success: true, tool: 'blender_plan', version: V9_VERSION, op: 'show',
      plan: v9PlanSummary(plan),
      requires_approval: plan.status === 'awaiting_approval',
      approval_hint: 'Nothing runs until you call blender_plan({plan_id:"' + plan.id + '", approve:true}).'
    };
  }

  if (op === 'run' || op === 'execute' || op === 'approve') {
    const plan = await v9LoadPlan(io, a.plan_id);
    if (!plan) throw new Error('Unknown plan: ' + (a.plan_id || ''));
    return await v9ExecutePlan(io, plan, Object.assign({}, a, { approve: v9Bool(a.approve, false) }));
  }

  if (op === 'create' || a.prompt) {
    const resolved = await v9ResolveProject(io, a.project, false);
    const project = resolved.project;
    const plan = v9BuildPlan(Object.assign({}, a, {
      prompt: a.prompt,
      pack: a.pack || (project && project.pack) || 'all',
      project: project ? project.name : (a.project || null)
    }));
    if (project) plan.work_dir = v9ProjectDir(project.name) + '/outputs/' + plan.id;
    else plan.work_dir = V9_PLANS_ROOT + '/' + plan.id + '/outputs';
    await v9SavePlan(io, plan);
    return {
      success: true, tool: 'blender_plan', version: V9_VERSION, op: 'create',
      plan: v9PlanSummary(plan),
      work_dir: plan.work_dir,
      requires_approval: true,
      approval_hint: 'Review the steps, then call blender_plan({plan_id:"' + plan.id + '", approve:true}) to run it. Add dry_run:true to keep it review-only.',
      next_steps: [
        'Approve with {plan_id:"' + plan.id + '", approve:true}.',
        'Cancel with {plan_id:"' + plan.id + '", op:"cancel"}.'
      ]
    };
  }

  throw new Error('Unknown plan op: ' + op + '. Use create, show, list, run or cancel.');
}

/* --------------------------------------------------------------- job queue */

async function v9QueueRead(io) {
  const data = await v9ReadJsonSafe(io, V9_QUEUE_PATH, null);
  if (data && Array.isArray(data.jobs)) return data;
  return { format: 'blender-forge-jobs', version: 2, jobs: [], updated_at: timestamp() };
}

async function v9QueueWrite(io, queue) {
  queue.updated_at = timestamp();
  queue.jobs = queue.jobs.slice(0, 120);
  await v9WriteJson(io, V9_QUEUE_PATH, queue);
  return queue;
}

function v9JobSummary(job) {
  return {
    id: job.id, name: job.name, prompt: job.prompt, status: job.status,
    progress: job.progress || 0, attempts: job.attempts || 0,
    pack: job.pack || 'auto', plan_id: job.plan_id || null,
    created_at: job.created_at, started_at: job.started_at || null,
    finished_at: job.finished_at || null, error: job.error || null,
    result: job.result || null
  };
}

async function v9QueueRunJob(io, queue, job, opts) {
  job.status = 'running';
  job.started_at = timestamp();
  job.progress = 0.05;
  job.attempts = (job.attempts || 0) + 1;
  await v9QueueWrite(io, queue);
  try {
    let plan = job.plan_id ? await v9LoadPlan(io, job.plan_id) : null;
    if (!plan) {
      plan = v9BuildPlan({ prompt: job.prompt, pack: job.pack, project: job.project, kind: job.kind, color: job.color });
      plan.work_dir = FORGE_ROOT + '/jobs/' + job.id + '/outputs';
      await v9SavePlan(io, plan);
      job.plan_id = plan.id;
    }
    job.progress = 0.25;
    await v9QueueWrite(io, queue);
    const result = await v9ExecutePlan(io, plan, { approve: true, max_steps: opts.max_steps || 8 });
    job.progress = 1;
    job.status = result.success ? 'done' : 'failed';
    job.finished_at = timestamp();
    job.error = result.success ? null : 'Plan failed at ' + (plan.failed_step || 'unknown step');
    job.result = {
      plan_id: plan.id, status: plan.status, files: Object.keys(result.files || {}).length,
      folder: result.folder, steps: (result.steps || []).map((s) => ({ step: s.step, action: s.action, ok: s.ok, ms: s.ms, error: s.error }))
    };
  } catch (e) {
    job.status = 'failed';
    job.error = e && e.message ? e.message : String(e);
    job.finished_at = timestamp();
    job.progress = 1;
  }
  await v9QueueWrite(io, queue);
  return job;
}

async function v9QueueOp(args, io) {
  const a = args || {};
  const op = String(a.op || a.mode || 'status').toLowerCase();
  const queue = await v9QueueRead(io);

  if (op === 'add' || op === 'enqueue') {
    const raw = Array.isArray(a.jobs) ? a.jobs : (Array.isArray(a.prompts) ? a.prompts : (Array.isArray(a.items) ? a.items : []));
    if (!raw.length) throw new Error('Provide prompts:["..."] or jobs:[{prompt:"..."}] to add work.');
    const added = [];
    for (const item of raw.slice(0, 25)) {
      const obj = typeof item === 'string' ? { prompt: item } : (item || {});
      const prompt = v6Str(obj.prompt || obj.text, '');
      if (!prompt && !obj.plan_id) continue;
      const job = {
        id: v9Id('job'), name: v6Str(obj.name, prompt ? titleCase(prompt).slice(0, 60) : 'Queued plan'),
        prompt, plan_id: obj.plan_id || null, pack: obj.pack || a.pack || 'auto',
        project: obj.project || a.project || null, kind: obj.kind, color: obj.color,
        status: 'pending', progress: 0, attempts: 0, created_at: timestamp(),
        max_steps: obj.max_steps || a.max_steps || 8
      };
      queue.jobs.unshift(job);
      added.push(v9JobSummary(job));
    }
    await v9QueueWrite(io, queue);
    return {
      success: true, tool: 'blender_queue', version: V9_VERSION, mode: 'jobs', op,
      added: added.length, jobs: added,
      counts: v9QueueCounts(queue),
      next_steps: ['Run the next job with blender_queue({op:"run"}).', 'Poll with {op:"status"}; cancel with {op:"cancel", id:"job_..."}.']
    };
  }

  if (op === 'cancel') {
    const id = String(a.id || a.job_id || '').trim();
    let n = 0;
    for (const job of queue.jobs) {
      if (id && job.id !== id) continue;
      if (['pending', 'running'].includes(job.status)) { job.status = 'cancelled'; job.finished_at = timestamp(); n++; }
    }
    await v9QueueWrite(io, queue);
    return { success: true, tool: 'blender_queue', version: V9_VERSION, mode: 'jobs', op, cancelled: n, counts: v9QueueCounts(queue) };
  }

  if (op === 'retry') {
    const id = String(a.id || a.job_id || '').trim();
    let n = 0;
    for (const job of queue.jobs) {
      if (id && job.id !== id) continue;
      if (['failed', 'cancelled'].includes(job.status)) {
        job.status = 'pending'; job.error = null; job.progress = 0; job.finished_at = null; n++;
      }
    }
    await v9QueueWrite(io, queue);
    return { success: true, tool: 'blender_queue', version: V9_VERSION, mode: 'jobs', op, retried: n, counts: v9QueueCounts(queue) };
  }

  if (op === 'clear') {
    const before = queue.jobs.length;
    queue.jobs = queue.jobs.filter((j) => !['done', 'cancelled'].includes(j.status));
    await v9QueueWrite(io, queue);
    return { success: true, tool: 'blender_queue', version: V9_VERSION, mode: 'jobs', op, removed: before - queue.jobs.length, counts: v9QueueCounts(queue) };
  }

  if (op === 'run' || op === 'next') {
    const id = String(a.id || a.job_id || '').trim();
    const limit = clamp(Number(a.limit) || 1, 1, 3);
    const jobs = queue.jobs.filter((j) => j.status === 'pending' && (!id || j.id === id));
    if (!jobs.length) {
      return { success: true, tool: 'blender_queue', version: V9_VERSION, mode: 'jobs', op: 'run', ran: 0, message: id ? 'No pending job with id ' + id : 'Queue is empty of pending jobs.', counts: v9QueueCounts(queue) };
    }
    const ran = [];
    for (const job of jobs.slice(0, limit)) {
      const done = await v9QueueRunJob(io, queue, job, { max_steps: a.max_steps });
      ran.push(v9JobSummary(done));
    }
    return {
      success: ran.every((j) => j.status === 'done'),
      tool: 'blender_queue', version: V9_VERSION, mode: 'jobs', op: 'run',
      ran: ran.length, jobs: ran, counts: v9QueueCounts(queue),
      next_steps: ['Call {op:"status"} for the full queue.', 'Retry failed jobs with {op:"retry", id:"job_..."}.']
    };
  }

  if (op === 'status' || op === 'list') {
    return {
      success: true, tool: 'blender_queue', version: V9_VERSION, mode: 'jobs', op: 'status',
      counts: v9QueueCounts(queue),
      jobs: queue.jobs.slice(0, clamp(Number(a.limit) || 20, 1, 120)).map(v9JobSummary),
      queue_file: V9_QUEUE_PATH,
      next_steps: ['Add work with {op:"add", prompts:["..."]}.', 'Advance the queue with {op:"run", limit:1}.']
    };
  }

  throw new Error('Unknown queue op: ' + op + '. Use add, run, status, cancel, retry or clear.');
}

function v9QueueCounts(queue) {
  const counts = {};
  for (const j of queue.jobs || []) counts[j.status] = (counts[j.status] || 0) + 1;
  return counts;
}
