/* ===== 54-v7-library.js ===== */

/* Asset Library 2.0: a persistent registry of generated models with tags,
   favourites, collections, duplicate detection, remix, search, stats and a
   portable library ZIP. The worker can read/write files but cannot list
   folders, so every generated model is registered explicitly at write time. */

const V7_LIBRARY_ROOT = FORGE_ROOT + '/.forge-library';
const V7_LIBRARY_INDEX = V7_LIBRARY_ROOT + '/index.json';

function v7LibEmpty() {
  return { format: 'blender-forge-library', version: 1, updated_at: timestamp(), entries: [] };
}

async function v7ReadJsonSafe(io, path, fallback) {
  try {
    const raw = await io.readFile({ path, encoding: 'utf8' });
    const text = typeof raw === 'string' ? raw : String((raw && raw.data) || '');
    if (!text.trim()) return fallback;
    const value = JSON.parse(text);
    return value == null ? fallback : value;
  } catch (e) {
    return fallback;
  }
}

async function v7LibLoad(io, path) {
  const reg = await v7ReadJsonSafe(io, path || V7_LIBRARY_INDEX, null);
  if (!reg || !Array.isArray(reg.entries)) return v7LibEmpty();
  return reg;
}
async function v7LibSave(io, reg, path) {
  reg.format = 'blender-forge-library';
  reg.version = 1;
  reg.updated_at = timestamp();
  return await v6WriteJson(io, path || V7_LIBRARY_INDEX, reg);
}

function v7LibId(name, hash) {
  return slugify(name || 'asset') + '-' + String(hash || '').slice(0, 6);
}
function v7LibTags(value) {
  const list = Array.isArray(value) ? value : String(value == null ? '' : value).split(',');
  const out = [];
  for (const item of list) {
    const t = String(item).trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
    if (t && !out.includes(t)) out.push(t);
  }
  return out;
}
function v7LibFind(reg, key) {
  const k = String(key || '').trim().toLowerCase();
  if (!k) return null;
  return reg.entries.find((e) => e.id.toLowerCase() === k)
    || reg.entries.find((e) => e.hash === k)
    || reg.entries.find((e) => String(e.name || '').toLowerCase() === k)
    || reg.entries.find((e) => String(e.name || '').toLowerCase().includes(k))
    || null;
}
function v7LibEntry(model, opts) {
  const o = opts || {};
  const hash = o.hash || v7ModelHash(model);
  const tags = v7LibTags(o.tags);
  for (const t of [model.kind, model.style]) if (t && !tags.includes(t)) tags.push(String(t).toLowerCase());
  return {
    id: o.id || v7LibId(model.name, hash),
    name: model.name,
    kind: model.kind || 'abstract',
    style: model.style || 'default',
    hash,
    path: o.path || '',
    glb_path: o.glb_path || '',
    triangles: model.triangles,
    vertices: model.vertices,
    materials: model.groups.length,
    size_m: model.bounds ? model.bounds.size.map((v) => round(v, 2)) : [0, 0, 0],
    tags,
    favorite: !!o.favorite,
    collection: o.collection || 'default',
    source: o.source || 'generated',
    notes: o.notes || '',
    created_at: o.created_at || timestamp(),
    updated_at: timestamp()
  };
}

function v7LibFilter(reg, a) {
  const q = String(a.query || a.q || a.search || '').toLowerCase().trim();
  const tag = String(a.tag || '').toLowerCase().trim();
  const collection = String(a.collection || '').toLowerCase().trim();
  const kind = String(a.kind || '').toLowerCase().trim();
  const favorite = a.favorite == null ? null : v7Bool(a.favorite, false);
  let list = reg.entries.slice();
  if (q) list = list.filter((e) => [e.id, e.name, e.kind, e.style, e.collection, (e.tags || []).join(' '), e.notes]
    .join(' ').toLowerCase().includes(q));
  if (tag) list = list.filter((e) => (e.tags || []).includes(tag));
  if (collection) list = list.filter((e) => String(e.collection || 'default').toLowerCase() === collection);
  if (kind) list = list.filter((e) => String(e.kind || '').toLowerCase().includes(kind));
  if (favorite != null) list = list.filter((e) => !!e.favorite === favorite);
  const sort = String(a.sort || 'created').toLowerCase();
  if (sort === 'name') list.sort((x, y) => String(x.name).localeCompare(String(y.name)));
  else if (sort === 'triangles' || sort === 'size') list.sort((x, y) => (y.triangles || 0) - (x.triangles || 0));
  else if (sort === 'updated') list.sort((x, y) => String(y.updated_at).localeCompare(String(x.updated_at)));
  else list.sort((x, y) => String(y.created_at).localeCompare(String(x.created_at)));
  const offset = Math.max(0, Math.round(Number(a.offset) || 0));
  const limit = clamp(Math.round(Number(a.limit) || 50), 1, 500);
  return { total: list.length, entries: list.slice(offset, offset + limit), offset, limit };
}

function v7LibStats(reg) {
  const byKind = {};
  const byTag = {};
  const byCollection = {};
  let triangles = 0, favorites = 0;
  for (const e of reg.entries) {
    byKind[e.kind || 'abstract'] = (byKind[e.kind || 'abstract'] || 0) + 1;
    byCollection[e.collection || 'default'] = (byCollection[e.collection || 'default'] || 0) + 1;
    for (const t of e.tags || []) byTag[t] = (byTag[t] || 0) + 1;
    triangles += e.triangles || 0;
    if (e.favorite) favorites++;
  }
  return {
    assets: reg.entries.length, triangles, favorites,
    by_kind: byKind, by_collection: byCollection, by_tag: byTag,
    updated_at: reg.updated_at || null
  };
}

async function v7LibraryRegister(io, model, opts) {
  const o = opts || {};
  const path = o.registry_path || V7_LIBRARY_INDEX;
  const reg = await v7LibLoad(io, path);
  const hash = o.hash || v7ModelHash(model);
  const existing = reg.entries.find((e) => e.hash === hash);
  if (existing && !o.allow_duplicate) {
    if (o.update_path && o.path && existing.path !== o.path) {
      existing.path = o.path;
      existing.glb_path = o.glb_path || existing.glb_path;
      existing.updated_at = timestamp();
      await v7LibSave(io, reg, path);
    }
    return { entry: existing, duplicate: true, registry: path, count: reg.entries.length };
  }
  const entry = v7LibEntry(model, {
    hash, path: o.path, glb_path: o.glb_path, tags: o.tags,
    favorite: o.favorite, collection: o.collection, source: o.source, notes: o.notes
  });
  let id = entry.id, i = 2;
  while (reg.entries.some((e) => e.id === id)) id = entry.id + '-' + (i++);
  entry.id = id;
  reg.entries.push(entry);
  await v7LibSave(io, reg, path);
  return { entry, duplicate: false, registry: path, count: reg.entries.length };
}

async function v7LibraryAutoRegister(io, model, files, dir) {
  if (!model || !files) return null;
  const path = files.glb || files.glb_baked || files.model_textured_glb || files.obj || '';
  if (!path) return null;
  try {
    return await v7LibraryRegister(io, model, {
      path, glb_path: files.glb || path, source: 'auto', tags: ['auto'],
      update_path: true
    });
  } catch (e) {
    return null;
  }
}

async function v7LibraryExportModel(io, model, dir, a) {
  const slug = slugify(model.name || 'asset');
  const out = await writeModelOutputs(io, model, {
    dir: dir || (V7_LIBRARY_ROOT + '/models'),
    format: 'glb', preview: true, blender_python: false,
    camera: a.camera || 'orbit', register_library: false
  });
  const glb = out.files.glb;
  return { glb, preview: out.files.preview_html || null, files: out.files, dir: out.dir, slug };
}

function v7LibResult(reg, extra, next) {
  return Object.assign({
    success: true,
    tool: 'blender_library',
    version: V7_VERSION,
    library: Object.assign({ registry: V7_LIBRARY_INDEX, stats: v7LibStats(reg) }, extra || {}),
    next_steps: next || []
  });
}

async function toolLibrary(args, io) {
  const a = args || {};
  const action = String(a.action || (a.file_path || a.model_path || a.prompt || a.kind ? 'register' : 'list')).toLowerCase();
  const registryPath = v7Str(a.registry_path, V7_LIBRARY_INDEX);
  const reg = await v7LibLoad(io, registryPath);

  if (action === 'list' || action === 'search' || action === 'find') {
    const res = v7LibFilter(reg, a);
    return v7LibResult(reg, res, [
      'Filter with tag, collection, favorite, kind or query, then use action:"remix" to make a variant.',
      'Use action:"pack" to export the whole library as a portable ZIP.'
    ]);
  }

  if (action === 'stats') {
    return v7LibResult(reg, { stats: v7LibStats(reg) }, ['Use action:"pack" to back up every registered GLB.']);
  }

  if (action === 'register' || action === 'add') {
    const hasSource = a.file_path || a.model_path || a.prompt || a.kind;
    if (!hasSource) throw new Error('Register needs file_path, model_path, prompt or kind.');
    const loaded = await v6Load(a, io);
    let model = loaded.model;
    if (a.color || a.accent_color) model = v7RecolorModel(model, a.color, a.accent_color);
    let glbPath = '';
    let modelPath = String(a.file_path || a.model_path || '').trim();
    if (!modelPath) {
      const exported = await v7LibraryExportModel(io, model, V7_LIBRARY_ROOT + '/models', a);
      glbPath = exported.glb;
      modelPath = exported.glb;
    } else {
      glbPath = /\.glb$/i.test(modelPath) ? modelPath : '';
    }
    const result = await v7LibraryRegister(io, model, {
      registry_path: registryPath,
      path: modelPath,
      glb_path: glbPath,
      tags: a.tags || a.tag,
      favorite: a.favorite,
      collection: v7Str(a.collection, 'default'),
      source: a.source || (a.prompt ? 'prompt' : 'file'),
      notes: a.notes,
      allow_duplicate: v7Bool(a.allow_duplicate, false)
    });
    const fin = {
      dir: dirnameOf(result.registry),
      files: { library_json: result.registry, model_glb: glbPath || result.entry.glb_path || result.entry.path },
      downloads: null
    };
    const out = v6Result('blender_library', model, fin, {
      library: {
        action: 'register', entry: result.entry, duplicate: result.duplicate,
        count: result.count, registry: result.registry, stats: v7LibStats(await v7LibLoad(io, registryPath))
      }
    }, [
      result.duplicate ? 'This exact mesh is already in the library (duplicate detection by mesh hash).' : 'Registered in the Blender Forge asset library.',
      'Add tags/collection, then list or remix it any time.'
    ]);
    out.version = V7_VERSION;
    return out;
  }

  if (action === 'remix' || action === 'variant') {
    const target = v7LibFind(reg, a.id || a.hash || a.name || a.query);
    if (!target) throw new Error('No library asset found for remix. Pass id, hash or name.');
    const loaded = await v6Load({ file_path: target.glb_path || target.path, name: v7Str(a.name, target.name + ' Remix') }, io);
    let model = loaded.model;
    model.name = v7Str(a.name, loaded.model.name + ' Remix');
    if (a.color || a.accent_color) model = v7RecolorModel(model, a.color, a.accent_color);
    const factor = v7Num(a.scale, 1, 0.2, 4);
    if (factor !== 1) model = v7ScaleModel(model, factor);
    if (a.triangles && Number(a.triangles) > 0 && typeof optimizeImportedModel === 'function') {
      try {
        model = optimizeImportedModel(model, { target_tris: Number(a.triangles), weld: true }).model;
      } catch (e) { /* optional */ }
    }
    const exported = await v7LibraryExportModel(io, model, V7_LIBRARY_ROOT + '/models', a);
    const result = await v7LibraryRegister(io, model, {
      registry_path: registryPath, path: exported.glb, glb_path: exported.glb,
      tags: [].concat(v7LibTags(target.tags || []), v7LibTags(a.tags || [])).concat(['remix']),
      favorite: false, collection: v7Str(a.collection, target.collection || 'default'),
      source: 'remix', notes: 'Remix of ' + target.id
    });
    const fin = { dir: exported.dir, files: Object.assign({}, exported.files, { library_json: result.registry }), downloads: null };
    const out = v6Result('blender_library', model, fin, {
      library: {
        action: 'remix', entry: result.entry, remixed_from: target.id,
        count: result.count, registry: result.registry
      }
    }, [
      'Remix saved as a new library asset with its own mesh hash.',
      'Use blender_toon or blender_materialscan to restyle it further.'
    ]);
    out.version = V7_VERSION;
    return out;
  }

  if (action === 'tag' || action === 'favorite' || action === 'collection' || action === 'update' || action === 'remove' || action === 'delete') {
    const entry = v7LibFind(reg, a.id || a.hash || a.name || a.query);
    if (!entry) throw new Error('Library asset not found. Pass id, hash or name.');
    if (action === 'remove' || action === 'delete') {
      reg.entries = reg.entries.filter((e) => e !== entry);
      await v7LibSave(io, reg, registryPath);
      return v7LibResult(reg, { action: 'remove', removed: entry.id }, ['The model files stay on disk; only the registry entry was removed.']);
    }
    if (action === 'tag') {
      const tags = v7LibTags(a.tags || a.tag);
      if (tags.length) entry.tags = Array.from(new Set((entry.tags || []).concat(tags)));
      if (a.remove_tags) {
        const drop = v7LibTags(a.remove_tags);
        entry.tags = (entry.tags || []).filter((t) => !drop.includes(t));
      }
    }
    if (action === 'favorite') entry.favorite = a.favorite == null ? !entry.favorite : v7Bool(a.favorite, false);
    if (action === 'tag') {
      if (a.favorite != null) entry.favorite = v7Bool(a.favorite, false);
      if (a.collection) entry.collection = String(a.collection).trim();
      if (a.notes != null) entry.notes = String(a.notes);
    }
    if (action === 'collection' && a.collection) entry.collection = String(a.collection).trim();
    if (action === 'update') {
      if (a.name) entry.name = String(a.name).trim();
      if (a.notes != null) entry.notes = String(a.notes);
      if (a.tags != null) entry.tags = v7LibTags(a.tags);
    }
    entry.updated_at = timestamp();
    await v7LibSave(io, reg, registryPath);
    return v7LibResult(reg, { action, entry, stats: v7LibStats(reg) }, ['Use action:"list" to see the updated library.']);
  }

  if (action === 'pack' || action === 'export') {
    const res = v7LibFilter(reg, Object.assign({}, a, { limit: a.limit || 200 }));
    const entries = [{ name: 'library.json', data: JSON.stringify({ format: reg.format, version: reg.version, updated_at: reg.updated_at, stats: v7LibStats(reg), entries: res.entries }, null, 2) }];
    const files = [];
    let bytesTotal = 0;
    const cap = 48 * 1024 * 1024;
    const used = new Set();
    for (const e of res.entries) {
      const p = e.glb_path || e.path;
      if (!p || !/\.(glb|obj|stl)$/i.test(p)) continue;
      let bytes;
      try { bytes = await readBytesForZip(io, p); } catch (err) { continue; }
      if (!bytes || !bytes.length) continue;
      if (bytesTotal + bytes.length > cap) break;
      bytesTotal += bytes.length;
      let base = filenameOf(p).replace(/[^A-Za-z0-9._-]/g, '_');
      if (used.has(base)) base = String(e.id) + '-' + base;
      used.add(base);
      entries.push({ name: 'models/' + base, data: bytes });
      files.push({ id: e.id, file: 'models/' + base, bytes: bytes.length });
    }
    entries.push({
      name: 'README.txt', data: [
        'BLENDER FORGE — ASSET LIBRARY PACK',
        '='.repeat(48), '',
        'Assets : ' + res.entries.length,
        'Packed : ' + files.length + ' model files (' + Math.round(bytesTotal / 1024) + ' KB)',
        'Created: ' + timestamp(), '',
        'library.json lists every asset with tags, collections and triangle counts.',
        'models/ contains the GLB/OBJ/STL files. Import them into Blender, Godot, Unity or Three.js.',
        ''
      ].join('\n')
    });
    const dir = resolveOutDir(a.out_dir, V7_LIBRARY_ROOT + '/packs');
    const zip = zipStore(entries);
    const zipPath = dir + '/blender-forge-library-' + sceneStamp() + '.zip';
    const written = await writeBinary(io, zipPath, zip);
    return v7LibResult(reg, {
      action: 'pack', zip: written, files, bytes: bytesTotal, assets: res.entries.length
    }, ['Share this ZIP or import its models/ folder into any 3D app.']);
  }

  throw new Error('Unknown library action: ' + action + '. Use register, list, search, tag, favorite, collection, remix, pack, stats or remove.');
}
