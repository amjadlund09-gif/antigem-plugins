/* ===== 49d-v6-gameexport.js ===== */

/* Game Export 2.0: Unity package + editor setup script, Godot .tscn,
   Unreal import script, LOD ladder, collision mesh, sockets and a manifest. */

function v6Guid(seed) {
  let h = packHashSeed(seed).toString(16).padStart(8, '0');
  while (h.length < 32) h += packHashSeed(h).toString(16).padStart(8, '0');
  return h.slice(0, 32);
}

function v6UnityMeta(guid, isModel) {
  return [
    'fileFormatVersion: 2',
    'guid: ' + guid,
    isModel ? 'ModelImporter:' : 'DefaultImporter:',
    '  externalObjects: {}',
    '  userData:',
    '  assetBundleName:',
    '  assetBundleVariant:',
    ''
  ].join('\n');
}

function v6UnityEditorScript(slug) {
  return [
    'using UnityEditor;',
    'using UnityEngine;',
    '',
    'public static class BlenderForgeSetup',
    '{',
    '    [MenuItem("Tools/Blender Forge/Create Prefab")]',
    '    public static void CreatePrefab()',
    '    {',
    '        string folder = "Assets/BlenderForge/' + slug + '";',
    '        GameObject source = AssetDatabase.LoadAssetAtPath<GameObject>(folder + "/model.glb");',
    '        if (source == null) { Debug.LogError("Blender Forge: model.glb not found in " + folder); return; }',
    '        GameObject instance = (GameObject)PrefabUtility.InstantiatePrefab(source);',
    '        instance.name = "' + slug + '";',
    '        var box = instance.AddComponent<BoxCollider>();',
    '        var renderer = instance.GetComponentInChildren<Renderer>();',
    '        if (renderer != null) box.center = renderer.bounds.center - instance.transform.position;',
    '        box.size = renderer != null ? renderer.bounds.size : Vector3.one;',
    '        PrefabUtility.SaveAsPrefabAsset(instance, folder + "/' + slug + '.prefab");',
    '        Object.DestroyImmediate(instance);',
    '        Debug.Log("Blender Forge prefab created: " + folder + "/' + slug + '.prefab");',
    '    }',
    '}',
    ''
  ].join('\n');
}

function v6GodotScene(slug) {
  return [
    '[gd_scene load_steps=2 format=3]',
    '',
    '[ext_resource type="PackedScene" path="res://model.glb" id="1_model"]',
    '',
    '[node name="' + slug + '" instance=ExtResource("1_model")]',
    ''
  ].join('\n');
}

function v6UnrealImportScript(slug) {
  return [
    '"""Blender Forge Unreal import helper. Run inside Unreal Editor Python."""',
    'import unreal, os',
    'base = os.path.dirname(os.path.abspath(__file__))',
    'glb = os.path.join(base, "model.glb")',
    'task = unreal.AssetImportTask()',
    'task.filename = glb',
    'task.destination_path = "/Game/BlenderForge/' + slug + '"',
    'task.automated = True',
    'task.replace_existing = True',
    'task.save = True',
    'unreal.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])',
    'print("Blender Forge imported:", glb)',
    ''
  ].join('\n');
}

function v6SocketsFor(model, kind) {
  const b = model.bounds, c = b.center;
  const out = [];
  const add = (name, p) => out.push({ name, position: p.map((v) => round(v, 4)) });
  add('root', [0, 0, 0]);
  add('center', c);
  add('top', [c[0], b.max[1], c[2]]);
  add('front', [c[0], c[1], b.max[2]]);
  if (['sword', 'axe', 'hammer', 'mace', 'bow'].includes(kind)) add('grip', [c[0], b.min[1] + b.size[1] * 0.18, c[2]]);
  if (['rocket', 'plane', 'car', 'train'].includes(kind)) {
    add('muzzle', [c[0], c[1], b.max[2]]);
    add('exhaust', [c[0], c[1], b.min[2]]);
  }
  if (['chair', 'sofa', 'bed'].includes(kind)) add('seat', [c[0], b.min[1] + b.size[1] * 0.45, c[2]]);
  if (['robot', 'human'].includes(kind)) {
    add('hand.L', [b.min[0] + b.size[0] * 0.15, b.min[1] + b.size[1] * 0.55, c[2]]);
    add('hand.R', [b.max[0] - b.size[0] * 0.15, b.min[1] + b.size[1] * 0.55, c[2]]);
  }
  return out;
}

async function toolGameExport(args, io) {
  const a = args || {};
  const loaded = await v6Load(a, io);
  let model = applyPivot(loaded.model, a.pivot || 'feet');
  const scale = v6Num(a.scale, 1, 0.01, 1000);
  if (scale !== 1) model = impScaleModel(model, scale);
  const engineArg = String(a.engine || a.platform || 'all').toLowerCase();
  const engines = engineArg === 'all' ? ['unity', 'godot', 'unreal'] : engineArg.split(/[,+\s]+/).filter(Boolean);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const fin = await v6Finish(io, a, model, 'gameexport', {
    engine: engines, pivot: a.pivot || 'feet', scale, triangles: model.triangles
  });
  const slug = slugify(model.name);
  const files = {};
  const lodLevels = v6Num(a.lods, 4, 1, 5);
  const lodSet = buildLODSet(model, { levels: lodLevels, pivot: a.pivot || 'feet' });
  const lods = [];
  for (let i = 0; i < lodSet.levels.length; i++) {
    const lv = lodSet.levels[i];
    const f = dir + '/lods/model-lod' + i + '.glb';
    const written = await writeBinary(io, f, exportGLB(lv.model));
    files['lod' + i] = written;
    lods.push({ level: i, ratio: lv.ratio, triangles: lv.triangles, file: written });
  }
  let collision = null;
  if (a.collision !== false) {
    collision = buildCollisionModel(model);
    const f = dir + '/collision/model-collision.glb';
    files.collision = await writeBinary(io, f, exportGLB(collision));
  }
  const sockets = v6SocketsFor(model, model.kind);
  const manifest = {
    format: 'blender-forge-gameexport', version: 2, plugin_version: PLUGIN_VERSION,
    name: model.name, kind: model.kind, created_at: timestamp(),
    units: 'metres', engines, pivot: a.pivot || 'feet',
    bounds: model.bounds, triangles: model.triangles, vertices: model.vertices,
    materials: model.groups.map((g) => ({ name: g.name, color: g.color })),
    lods, collision: collision ? { triangles: collision.triangles, file: files.collision } : null,
    sockets, notes: [
      'Unity: copy the unity/ folder into Assets/, then Tools > Blender Forge > Create Prefab.',
      'Godot: copy godot/ into res://; open model.tscn.',
      'Unreal: copy unreal/ and run unreal_import.py in the editor Python console.'
    ]
  };
  for (const engine of engines) {
    if (engine === 'unity' || engine === 'unity3d') {
      const base = dir + '/unity/Assets/BlenderForge/' + slug;
      const glb = base + '/model.glb';
      const glbWritten = await writeBinary(io, glb, exportGLB(model));
      const guid = v6Guid('unity:' + slug);
      await writeText(io, glb + '.meta', v6UnityMeta(guid, true));
      await writeText(io, base + '/Editor/BlenderForgeSetup.cs', v6UnityEditorScript(slug));
      await writeText(io, base + '/Editor/BlenderForgeSetup.cs.meta', v6UnityMeta(v6Guid('cs:' + slug), false));
      await writeText(io, base + '/README-UNITY.txt', [
        'BLENDER FORGE — UNITY PACKAGE',
        '='.repeat(48), '',
        '1. Copy this folder into Assets/BlenderForge/ (keep the Editor/ folder).',
        '2. Wait for Unity to import model.glb.',
        '3. Run Tools > Blender Forge > Create Prefab.',
        '4. LODs are in lods/; drag them into the LOD Group component.',
        '5. collision/model-collision.glb is a box-hull collision mesh.',
        '', 'Sockets: ' + sockets.map((s) => s.name).join(', '),
        'Scale: metres (Unity 1 unit = 1 m).',
        '', 'Generated by Blender Forge v' + PLUGIN_VERSION, ''
      ].join('\n'));
      files.unity = String(glbWritten).replace(/[\\/]model\.glb$/, '');
    }
    if (engine === 'godot' || engine === 'godot4') {
      const base = dir + '/godot';
      const glbWritten = await writeBinary(io, base + '/model.glb', exportGLB(model));
      await writeText(io, base + '/model.tscn', v6GodotScene(slug));
      await writeText(io, base + '/README-GODOT.txt', [
        'BLENDER FORGE — GODOT 4 PACKAGE',
        '='.repeat(48), '',
        '1. Copy this folder into res://BlenderForge/' + slug + '/.',
        '2. Open model.tscn — it instances model.glb.',
        '3. Add an AnimationPlayer and play the BF_* clips if the model is rigged.',
        '4. LODs are in lods/; use VisibilityRange on MeshInstance3D.',
        '', 'Scale: metres. Generated by Blender Forge v' + PLUGIN_VERSION, ''
      ].join('\n'));
      files.godot = String(glbWritten).replace(/[\\/]model\.glb$/, '');
    }
    if (engine === 'unreal' || engine === 'ue5') {
      const base = dir + '/unreal';
      const glbWritten = await writeBinary(io, base + '/model.glb', exportGLB(model));
      await writeText(io, base + '/unreal_import.py', v6UnrealImportScript(slug));
      await writeText(io, base + '/README-UNREAL.txt', [
        'BLENDER FORGE — UNREAL ENGINE PACKAGE',
        '='.repeat(48), '',
        '1. Copy the unreal/ folder into your project Content/BlenderForge/.',
        '2. Run unreal_import.py from the Unreal Python console (or import model.glb manually).',
        '3. Unreal works in centimetres: scale the imported asset by 100, or enable "Convert Scene Unit".',
        '4. Add simple collision from collision/model-collision.glb or use auto-convex hull.',
        '', 'Sockets: ' + sockets.map((s) => s.name).join(', '),
        '', 'Generated by Blender Forge v' + PLUGIN_VERSION, ''
      ].join('\n'));
      files.unreal = String(glbWritten).replace(/[\\/]model\.glb$/, '');
    }
  }
  fin.files.game_manifest = await v6WriteJson(io, dir + '/game.json', manifest);
  fin.files.sockets_json = await v6WriteJson(io, dir + '/sockets.json', { format: 'blender-forge-sockets', version: 1, sockets });
  Object.assign(fin.files, files);
  fin.files.game_readme = await writeText(io, dir + '/README-GAME.txt', [
    'BLENDER FORGE — GAME EXPORT 2.0',
    '='.repeat(48), '',
    'Model    : ' + model.name,
    'Engines  : ' + engines.join(', '),
    'Pivot    : ' + (a.pivot || 'feet'),
    'LODs     : ' + lods.map((l) => 'lod' + l.level + '=' + l.triangles + ' tris').join(', '),
    'Collision: ' + (collision ? collision.triangles + ' tris' : 'off'),
    '', 'FILES',
    '  model.glb          Base mesh, metres, ' + (a.pivot || 'feet') + ' pivot.',
    '  lods/              LOD ladder for Unity/Godot/Unreal.',
    '  collision/         Box-hull collision mesh.',
    '  unity/             Assets folder + editor prefab script.',
    '  godot/             model.tscn + model.glb.',
    '  unreal/            model.glb + unreal_import.py.',
    '  game.json          Triangle counts, sockets, materials, import notes.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return v6Result('blender_gameexport', model, fin, {
    gameexport: {
      engines, pivot: a.pivot || 'feet', lods,
      collision: collision ? { triangles: collision.triangles, file: files.collision } : null,
      sockets, folders: files, manifest: fin.files.game_manifest
    }
  }, [
    'Unity: copy unity/ into Assets/ and run Tools > Blender Forge > Create Prefab.',
    'Godot: copy godot/ into the project and open model.tscn.',
    'Unreal: run unreal_import.py inside the editor; scale by 100 for centimetres.'
  ]);
}
