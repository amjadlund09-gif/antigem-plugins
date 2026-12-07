/* ===== 49i-v6-addon.js ===== */

/* Blender Bridge Add-on: generates an installable Blender add-on ZIP that
   imports generated GLBs, refreshes the latest asset and applies materials. */

function v6BridgeInit() {
  return [
    'bl_info = {',
    '    "name": "Blender Forge Bridge",',
    '    "author": "Blender Forge",',
    '    "version": (6, 0, 0),',
    '    "blender": (4, 2, 0),',
    '    "location": "View3D > Sidebar > Forge",',
    '    "description": "Import and refresh Blender Forge GLB assets.",',
    '    "category": "Import-Export",',
    '}',
    '',
    'import bpy, os, glob',
    'from bpy.props import StringProperty, BoolProperty',
    'from bpy.types import Operator, Panel, AddonPreferences',
    '',
    'ADDON_ID = __name__',
    '',
    'class BF_AddonPreferences(AddonPreferences):',
    '    bl_idname = ADDON_ID',
    '    models_folder: StringProperty(',
    '        name="Models folder",',
    '        subtype="DIR_PATH",',
    '        default="//",',
    '        description="Folder containing Blender Forge GLB exports",',
    '    )',
    '    auto_frame: BoolProperty(name="Frame imported model", default=True)',
    '',
    '    def draw(self, context):',
    '        layout = self.layout',
    '        layout.prop(self, "models_folder")',
    '        layout.prop(self, "auto_frame")',
    '',
    'def _prefs(context):',
    '    return context.preferences.addons[ADDON_ID].preferences',
    '',
    'def _glb_files(folder):',
    '    root = bpy.path.abspath(folder)',
    '    if not root or not os.path.isdir(root):',
    '        return []',
    '    files = glob.glob(os.path.join(root, "**", "*.glb"), recursive=True)',
    '    return sorted(files, key=lambda p: os.path.getmtime(p), reverse=True)',
    '',
    'def _import(path, frame):',
    '    before = set(bpy.data.objects)',
    '    bpy.ops.import_scene.gltf(filepath=path)',
    '    imported = [o for o in bpy.data.objects if o not in before]',
    '    if frame:',
    '        for obj in imported:',
    '            obj.select_set(True)',
    '        if imported:',
    '            bpy.context.view_layer.objects.active = imported[0]',
    '            bpy.ops.view3d.camera_to_view_selected()',
    '    return imported',
    '',
    'class BF_OT_ImportLatest(Operator):',
    '    bl_idname = "bf.import_latest"',
    '    bl_label = "Import Latest GLB"',
    '    bl_description = "Import the newest GLB in the configured models folder"',
    '    bl_options = {"REGISTER", "UNDO"}',
    '',
    '    def execute(self, context):',
    '        files = _glb_files(_prefs(context).models_folder)',
    '        if not files:',
    '            self.report({"WARNING"}, "No GLB files found. Set the models folder in Add-on Preferences.")',
    '            return {"CANCELLED"}',
    '        imported = _import(files[0], _prefs(context).auto_frame)',
    '        self.report({"INFO"}, "Blender Forge imported %d object(s) from %s" % (len(imported), os.path.basename(files[0])))',
    '        return {"FINISHED"}',
    '',
    'class BF_OT_ImportAll(Operator):',
    '    bl_idname = "bf.import_all"',
    '    bl_label = "Import All GLBs"',
    '    bl_description = "Import every GLB in the configured models folder"',
    '    bl_options = {"REGISTER", "UNDO"}',
    '',
    '    def execute(self, context):',
    '        files = _glb_files(_prefs(context).models_folder)',
    '        if not files:',
    '            self.report({"WARNING"}, "No GLB files found.")',
    '            return {"CANCELLED"}',
    '        count = 0',
    '        for path in files:',
    '            count += len(_import(path, False))',
    '        self.report({"INFO"}, "Blender Forge imported %d object(s) from %d file(s)" % (count, len(files)))',
    '        return {"FINISHED"}',
    '',
    'class BF_OT_ApplyForgeMaterial(Operator):',
    '    bl_idname = "bf.apply_forge_material"',
    '    bl_label = "Apply Forge Material"',
    '    bl_description = "Apply a Principled material with the selected base colour"',
    '    bl_options = {"REGISTER", "UNDO"}',
    '    color: StringProperty(name="Colour", default="#FF9D4D")',
    '',
    '    def execute(self, context):',
    '        import re',
    '        h = self.color.lstrip("#")',
    '        if len(h) == 3:',
    '            h = "".join(c * 2 for c in h)',
    '        try:',
    '            rgb = tuple(int(h[i:i+2], 16) / 255 for i in (0, 2, 4))',
    '        except Exception:',
    '            rgb = (1.0, 0.62, 0.30)',
    '        mat = bpy.data.materials.new("BF_ForgeMaterial")',
    '        mat.use_nodes = True',
    '        bsdf = mat.node_tree.nodes.get("Principled BSDF")',
    '        if bsdf:',
    '            bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)',
    '            bsdf.inputs["Roughness"].default_value = 0.45',
    '        for obj in context.selected_objects:',
    '            if obj.type == "MESH":',
    '                obj.data.materials.clear()',
    '                obj.data.materials.append(mat)',
    '        return {"FINISHED"}',
    '',
    'class BF_PT_Panel(Panel):',
    '    bl_label = "Blender Forge"',
    '    bl_space_type = "VIEW_3D"',
    '    bl_region_type = "UI"',
    '    bl_category = "Forge"',
    '',
    '    def draw(self, context):',
    '        layout = self.layout',
    '        prefs = _prefs(context)',
    '        layout.prop(prefs, "models_folder")',
    '        col = layout.column(align=True)',
    '        col.operator("bf.import_latest", icon="IMPORT")',
    '        col.operator("bf.import_all", icon="FILE_REFRESH")',
    '        layout.separator()',
    '        layout.operator("bf.apply_forge_material", icon="MATERIAL")',
    '        layout.label(text="Assets are generated by the Blender Forge plugin.", icon="INFO")',
    '',
    'classes = (BF_AddonPreferences, BF_OT_ImportLatest, BF_OT_ImportAll, BF_OT_ApplyForgeMaterial, BF_PT_Panel)',
    '',
    'def register():',
    '    for cls in classes:',
    '        bpy.utils.register_class(cls)',
    '',
    'def unregister():',
    '    for cls in reversed(classes):',
    '        bpy.utils.unregister_class(cls)',
    '',
    'if __name__ == "__main__":',
    '    register()',
    ''
  ].join('\n');
}

function v6BridgeManifest(slug) {
  return [
    'schema_version = "1.0.0"',
    'id = "blender_forge_bridge"',
    'version = "6.0.0"',
    'name = "Blender Forge Bridge"',
    'tagline = "Import and refresh Blender Forge GLB assets"',
    'maintainer = "Blender Forge"',
    'type = "add-on"',
    'blender_version_min = "4.2.0"',
    'license = ["SPDX:GPL-3.0-or-later"]',
    'tags = ["Import-Export", "3D View"]',
    'website = "https://github.com/amjadlund09-gif/antigem-plugins"',
    '[permissions]',
    'files = "Read GLB files from the configured models folder"',
    ''
  ].join('\n');
}

async function toolAddon(args, io) {
  const a = args || {};
  const loaded = await v6Load(a, io);
  const model = loaded.model;
  const addonName = v6Str(a.addon_name, 'blender_forge_bridge');
  const slug = slugify(model.name);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const fin = await v6Finish(io, a, model, 'addon', {
    addon_name: addonName, include_model: a.include_model !== false
  });
  const entries = [
    { name: addonName + '/__init__.py', data: v6BridgeInit() },
    { name: addonName + '/blender_manifest.toml', data: v6BridgeManifest(slug) },
    { name: addonName + '/README.txt', data: [
      'BLENDER FORGE BRIDGE',
      '='.repeat(48), '',
      'Blender 4.2+ add-on generated by Blender Forge v' + PLUGIN_VERSION + '.',
      '',
      'INSTALL (Blender 4.2+ extension):',
      '  Edit > Preferences > Get Extensions > Install from Disk > select this ZIP.',
      '',
      'INSTALL (legacy add-on):',
      '  Edit > Preferences > Add-ons > Install > select this ZIP, then enable "Blender Forge Bridge".',
      '',
      'USE:',
      '  1. Open the 3D View sidebar (N) and choose the Forge tab.',
      '  2. Set "Models folder" to your Blender Forge exports folder.',
      '  3. Click Import Latest GLB or Import All GLBs.',
      '',
      'Generated for: ' + model.name,
      ''
    ].join('\n') },
    { name: addonName + '/install.txt', data: [
      '1. Blender > Edit > Preferences > Add-ons.',
      '2. Click Install..., choose ' + addonName + '.zip.',
      '3. Enable "Blender Forge Bridge".',
      '4. Sidebar (N) > Forge > set models folder > Import Latest GLB.',
      ''
    ].join('\n') }
  ];
  if (a.include_model !== false) {
    entries.push({ name: addonName + '/assets/model.glb', data: exportGLB(model) });
    if (fin.files.scene_py || fin.files.blender_python) {
      const scenePath = fin.files.blender_python || fin.files.scene_py;
      try {
        const py = await io.readFile({ path: scenePath, encoding: 'utf8' });
        entries.push({ name: addonName + '/assets/scene.py', data: typeof py === 'string' ? py : String((py && py.data) || '') });
      } catch (e) { /* optional */ }
    }
  }
  const zip = zipStore(entries);
  const zipPath = dir + '/' + addonName + '.zip';
  fin.files.addon_zip = await writeBinary(io, zipPath, zip);
  fin.files.addon_manifest = await v6WriteJson(io, dir + '/bridge.json', {
    format: 'blender-forge-bridge', version: 1, plugin_version: PLUGIN_VERSION,
    addon_name: addonName, model: model.name, zip: zipPath,
    entries: entries.map((e) => e.name),
    install: 'Blender > Edit > Preferences > Add-ons > Install > ' + addonName + '.zip'
  });
  fin.files.addon_readme = await writeText(io, dir + '/README-ADDON.txt', [
    'BLENDER FORGE BRIDGE ADD-ON',
    '='.repeat(48), '',
    'ZIP      : ' + addonName + '.zip',
    'Add-on   : ' + addonName,
    'Model    : ' + model.name + (a.include_model !== false ? ' (bundled in assets/)' : ''),
    '', 'INSTALL',
    '  Blender 4.2+: Edit > Preferences > Get Extensions > Install from Disk.',
    '  Blender 4.1 and older: Edit > Preferences > Add-ons > Install.',
    '', 'USE',
    '  3D View > N sidebar > Forge > Import Latest GLB / Import All GLBs.',
    '  Set the models folder to your ~/blender-forge exports.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return v6Result('blender_addon', model, fin, {
    addon: {
      name: addonName, zip: fin.files.addon_zip, entries: entries.map((e) => e.name),
      bundled_model: a.include_model !== false
    }
  }, [
    'Install ' + addonName + '.zip in Blender 4.2+ via Get Extensions > Install from Disk.',
    'The Forge sidebar panel imports the latest GLB from your exports folder.',
    'Pass include_model:false for a lightweight bridge-only add-on.'
  ]);
}
