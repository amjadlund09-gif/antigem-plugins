/* ===== 56-v7-bridge.js ===== */

/* Live Blender Bridge 3.0: a watched job queue plus delta sync, and an
   installable Blender 4.2+ add-on that auto-imports GLBs, builds a
   camera/lights, applies toon materials and writes render status back. */

function v7BridgeInit() {
  return [
    'bl_info = {',
    '    "name": "Blender Forge Bridge 3",',
    '    "author": "Blender Forge",',
    '    "version": (9, 0, 0),',
    '    "blender": (4, 2, 0),',
    '    "location": "View3D > Sidebar > Forge",',
    '    "description": "Watch a job queue, delta-sync folders, auto-import Blender Forge GLBs and render previews.",',
    '    "category": "Import-Export",',
    '}',
    '',
    'import bpy, os, glob, json, math, time, traceback',
    'from bpy.props import StringProperty, BoolProperty, FloatProperty',
    'from bpy.types import Operator, Panel, AddonPreferences',
    '',
    'ADDON_ID = __name__',
    '',
    'class BF_AddonPreferences(AddonPreferences):',
    '    bl_idname = ADDON_ID',
    '    models_folder: StringProperty(',
    '        name="Models folder", subtype="DIR_PATH", default="//",',
    '        description="Folder containing Blender Forge GLB exports")',
    '    queue_folder: StringProperty(',
    '        name="Bridge queue", subtype="DIR_PATH",',
    '        default="~/blender-forge/.forge-bridge/queue",',
    '        description="Folder watched for .job.json files")',
    '    auto_watch: BoolProperty(name="Auto-process queue", default=True)',
    '    auto_frame: BoolProperty(name="Frame imported models", default=True)',
    '    auto_toon: BoolProperty(name="Apply toon materials when requested", default=True)',
    '    last_status: StringProperty(name="Last status", default="Idle")',
    '',
    '    def draw(self, context):',
    '        layout = self.layout',
    '        layout.prop(self, "models_folder")',
    '        layout.prop(self, "queue_folder")',
    '        layout.prop(self, "auto_watch")',
    '        layout.prop(self, "auto_frame")',
    '        layout.prop(self, "auto_toon")',
    '        layout.label(text="Last: " + self.last_status)',
    '',
    'def _prefs(context):',
    '    return context.preferences.addons[ADDON_ID].preferences',
    '',
    'def _abs(path):',
    '    return bpy.path.abspath(path)',
    '',
    'def _ensure(path):',
    '    if path and not os.path.isdir(path):',
    '        os.makedirs(path, exist_ok=True)',
    '    return path',
    '',
    'def _write_json(path, value):',
    '    _ensure(os.path.dirname(path))',
    '    with open(path, "w", encoding="utf-8") as fh:',
    '        json.dump(value, fh, indent=2)',
    '',
    'def _status(job, state, message, extra=None):',
    '    queue = _abs(_prefs(bpy.context).queue_folder)',
    '    base = {"job_id": job.get("id", ""), "name": job.get("name", ""),',
    '            "state": state, "message": message, "updated_at": time.strftime("%Y-%m-%dT%H:%M:%S")}',
    '    if extra:',
    '        base.update(extra)',
    '    _write_json(os.path.join(queue, "status", str(base["job_id"]) + ".json"), base)',
    '    try:',
    '        _prefs(bpy.context).last_status = state + ": " + message',
    '    except Exception:',
    '        pass',
    '',
    'def _glb_files(folder):',
    '    root = _abs(folder)',
    '    if not root or not os.path.isdir(root):',
    '        return []',
    '    return sorted(glob.glob(os.path.join(root, "**", "*.glb"), recursive=True),',
    '                  key=lambda p: os.path.getmtime(p), reverse=True)',
    '',
    'def _frame(objects):',
    '    if not objects:',
    '        return',
    '    for obj in bpy.context.selected_objects:',
    '        obj.select_set(False)',
    '    for obj in objects:',
    '        obj.select_set(True)',
    '    bpy.context.view_layer.objects.active = objects[0]',
    '    try:',
    '        bpy.ops.view3d.camera_to_view_selected()',
    '    except Exception:',
    '        pass',
    '',
    'def _import(path, frame=True):',
    '    before = set(bpy.data.objects)',
    '    bpy.ops.import_scene.gltf(filepath=path)',
    '    imported = [o for o in bpy.data.objects if o not in before]',
    '    if frame:',
    '        _frame(imported)',
    '    return imported',
    '',
    'def _toon_material(name, color, bands=3):',
    '    mat = bpy.data.materials.new(name)',
    '    mat.use_nodes = True',
    '    nt = mat.node_tree',
    '    nt.nodes.clear()',
    '    out = nt.nodes.new("ShaderNodeOutputMaterial")',
    '    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")',
    '    s2rgb = nt.nodes.new("ShaderNodeShaderToRGB")',
    '    ramp = nt.nodes.new("ShaderNodeValToRGB")',
    '    ramp.color_ramp.interpolation = "CONSTANT"',
    '    ramp.color_ramp.elements[0].position = 0.0',
    '    ramp.color_ramp.elements[0].color = (color[0] * 0.42, color[1] * 0.42, color[2] * 0.42, 1)',
    '    ramp.color_ramp.elements[1].position = 0.98',
    '    ramp.color_ramp.elements[1].color = (color[0], color[1], color[2], 1)',
    '    for i in range(1, max(2, bands) - 1):',
    '        t = i / max(1, bands - 1)',
    '        el = ramp.color_ramp.elements.new(min(0.96, t))',
    '        el.color = (color[0] * (0.42 + 0.58 * t), color[1] * (0.42 + 0.58 * t), color[2] * (0.42 + 0.58 * t), 1)',
    '    emit = nt.nodes.new("ShaderNodeEmission")',
    '    nt.links.new(diff.outputs[0], s2rgb.inputs[0])',
    '    nt.links.new(s2rgb.outputs[0], ramp.inputs[0])',
    '    nt.links.new(ramp.outputs[0], emit.inputs["Color"])',
    '    nt.links.new(emit.outputs[0], out.inputs["Surface"])',
    '    return mat',
    '',
    'def _apply_toon(objects, bands=3):',
    '    for obj in objects:',
    '        if obj.type != "MESH":',
    '            continue',
    '        for slot in list(obj.material_slots):',
    '            old = slot.material',
    '            if old is None:',
    '                continue',
    '            color = tuple(old.diffuse_color)[:3] if old.diffuse_color else (0.5, 0.6, 0.4)',
    '            if old.use_nodes:',
    '                bsdf = old.node_tree.nodes.get("Principled BSDF")',
    '                if bsdf and "Base Color" in bsdf.inputs:',
    '                    color = tuple(bsdf.inputs["Base Color"].default_value)[:3]',
    '            slot.material = _toon_material("BF_Toon_" + old.name, color, bands)',
    '',
    'def _ensure_camera_light(objects):',
    '    scene = bpy.context.scene',
    '    if scene.camera is None:',
    '        cam = bpy.data.cameras.new("BF_BridgeCamera")',
    '        obj = bpy.data.objects.new("BF_BridgeCamera", cam)',
    '        bpy.context.collection.objects.link(obj)',
    '        scene.camera = obj',
    '        obj.location = (6.0, 3.6, 8.0)',
    '        obj.rotation_euler = (math.radians(76), 0, math.radians(36))',
    '    if not any(o.type == "LIGHT" for o in bpy.data.objects):',
    '        sun = bpy.data.lights.new("BF_BridgeSun", "SUN")',
    '        sun.energy = 3.0',
    '        sobj = bpy.data.objects.new("BF_BridgeSun", sun)',
    '        bpy.context.collection.objects.link(sobj)',
    '        sobj.rotation_euler = (math.radians(52), 0, math.radians(-38))',
    '    if not any(o.type == "MESH" and o.name == "BF_BridgeGround" for o in bpy.data.objects):',
    '        bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, 0))',
    '        ground = bpy.context.object',
    '        ground.name = "BF_BridgeGround"',
    '        mat = bpy.data.materials.new("BF_BridgeGround")',
    '        mat.use_nodes = True',
    '        bsdf = mat.node_tree.nodes.get("Principled BSDF")',
    '        if bsdf:',
    '            bsdf.inputs["Base Color"].default_value = (0.23, 0.42, 0.27, 1)',
    '            bsdf.inputs["Roughness"].default_value = 0.95',
    '        ground.data.materials.append(mat)',
    '',
    'def _render(job, objects):',
    '    scene = bpy.context.scene',
    '    engines = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]',
    '    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"',
    '    r = job.get("render", {})',
    '    scene.render.resolution_x = int(r.get("width", 1080))',
    '    scene.render.resolution_y = int(r.get("height", 1080))',
    '    scene.render.resolution_percentage = 100',
    '    scene.render.image_settings.file_format = "PNG"',
    '    scene.render.film_transparent = bool(r.get("transparent", False))',
    '    out = r.get("output", "")',
    '    if not out:',
    '        out = os.path.join(_abs(_prefs(bpy.context).queue_folder), "renders", str(job.get("id", "preview")) + ".png")',
    '    _ensure(os.path.dirname(out))',
    '    scene.render.filepath = out',
    '    scene.frame_set(1)',
    '    bpy.ops.render.render(write_still=True)',
    '    return out',
    '',
    'def _process_job(path):',
    '    with open(path, "r", encoding="utf-8") as fh:',
    '        job = json.load(fh)',
    '    _status(job, "running", "processing " + os.path.basename(path))',
    '    model = job.get("model") or job.get("model_path") or ""',
    '    if model and not os.path.isabs(model):',
    '        model = os.path.join(_abs(_prefs(bpy.context).queue_folder), model)',
    '    action = str(job.get("action", "import"))',
    '    if action == "sync" and os.path.isdir(model):',
    '        changed, imported = _import_changed(model)',
    '        _ensure_camera_light([])',
    '        _status(job, "done", "synced " + str(len(changed)) + " changed GLB(s)",',
    '                {"objects": imported, "synced": [os.path.basename(p) for p in changed]})',
    '        done = path.replace(".job.json", ".done.json")',
    '        try:',
    '            os.replace(path, done)',
    '        except Exception:',
    '            pass',
    '        return job',
    '    if not model or not os.path.isfile(model):',
    '        raise FileNotFoundError("Job model not found: " + str(model))',
    '    frame = bool(job.get("frame", _prefs(bpy.context).auto_frame))',
    '    state = _load_state()',
    '    if action == "sync" and not job.get("force"):',
    '        key = os.path.abspath(model)',
    '        if state.get(key) == _stamp(model):',
    '            _status(job, "done", "already up to date", {"objects": 0, "skipped": True})',
    '            done = path.replace(".job.json", ".done.json")',
    '            try:',
    '                os.replace(path, done)',
    '            except Exception:',
    '                pass',
    '            return job',
    '    imported = _import(model, frame)',
    '    if action == "sync":',
    '        state[os.path.abspath(model)] = _stamp(model)',
    '        _save_state(state)',
    '    if job.get("toon") and _prefs(bpy.context).auto_toon:',
    '        _apply_toon(imported, int(job.get("bands", 3)))',
    '    _ensure_camera_light(imported)',
    '    extra = {"objects": len(imported), "model": model}',
    '    if job.get("model_hash"):',
    '        extra["model_hash"] = job.get("model_hash")',
    '    render_path = ""',
    '    if job.get("action") in ("render", "toon_render") or job.get("render"):',
    '        render_path = _render(job, imported)',
    '        extra["render"] = render_path',
    '    _status(job, "done", "imported " + str(len(imported)) + " object(s)", extra)',
    '    done = path.replace(".job.json", ".done.json")',
    '    try:',
    '        os.replace(path, done)',
    '    except Exception:',
    '        pass',
    '    return job',
    '',
    'def _pending():',
    '    queue = _abs(_prefs(bpy.context).queue_folder)',
    '    if not queue or not os.path.isdir(queue):',
    '        return []',
    '    return sorted(glob.glob(os.path.join(queue, "*.job.json")))',
    '',
    'def _state_path():',
    '    return os.path.join(_abs(_prefs(bpy.context).queue_folder), "sync-state.json")',
    '',
    'def _load_state():',
    '    path = _state_path()',
    '    try:',
    '        with open(path, "r", encoding="utf-8") as fh:',
    '            value = json.load(fh)',
    '        return value if isinstance(value, dict) else {}',
    '    except Exception:',
    '        return {}',
    '',
    'def _save_state(state):',
    '    _write_json(_state_path(), state)',
    '',
    'def _stamp(path):',
    '    return str(int(os.path.getmtime(path))) + ":" + str(os.path.getsize(path))',
    '',
    'def _changed_files(folder):',
    '    state = _load_state()',
    '    changed = []',
    '    for path in _glb_files(folder):',
    '        key = os.path.abspath(path)',
    '        if state.get(key) != _stamp(path):',
    '            changed.append(path)',
    '    return changed',
    '',
    'def _import_changed(folder):',
    '    state = _load_state()',
    '    changed = _changed_files(folder)',
    '    imported = 0',
    '    for path in changed:',
    '        imported += len(_import(path, False))',
    '        state[os.path.abspath(path)] = _stamp(path)',
    '    _save_state(state)',
    '    return changed, imported',
    '',
    'def _tick():',
    '    try:',
    '        prefs = _prefs(bpy.context)',
    '    except Exception:',
    '        return 2.0',
    '    if not prefs.auto_watch:',
    '        return 2.0',
    '    jobs = _pending()',
    '    if jobs:',
    '        try:',
    '            _process_job(jobs[0])',
    '        except Exception as exc:',
    '            try:',
    '                path = jobs[0]',
    '                with open(path, "r", encoding="utf-8") as fh:',
    '                    job = json.load(fh)',
    '                _status(job, "error", str(exc))',
    '                os.replace(path, path.replace(".job.json", ".failed.json"))',
    '            except Exception:',
    '                pass',
    '    return 2.0',
    '',
    'class BF_OT_ImportLatest(Operator):',
    '    bl_idname = "bf.import_latest"',
    '    bl_label = "Import Latest GLB"',
    '    bl_options = {"REGISTER", "UNDO"}',
    '    def execute(self, context):',
    '        files = _glb_files(_prefs(context).models_folder)',
    '        if not files:',
    '            self.report({"WARNING"}, "No GLB files found. Set the models folder.")',
    '            return {"CANCELLED"}',
    '        imported = _import(files[0], _prefs(context).auto_frame)',
    '        self.report({"INFO"}, "Imported %d object(s) from %s" % (len(imported), os.path.basename(files[0])))',
    '        return {"FINISHED"}',
    '',
    'class BF_OT_ImportAll(Operator):',
    '    bl_idname = "bf.import_all"',
    '    bl_label = "Import All GLBs"',
    '    bl_options = {"REGISTER", "UNDO"}',
    '    def execute(self, context):',
    '        files = _glb_files(_prefs(context).models_folder)',
    '        if not files:',
    '            self.report({"WARNING"}, "No GLB files found.")',
    '            return {"CANCELLED"}',
    '        total = 0',
    '        for path in files:',
    '            total += len(_import(path, False))',
    '        self.report({"INFO"}, "Imported %d object(s) from %d file(s)" % (total, len(files)))',
    '        return {"FINISHED"}',
    '',
    'class BF_OT_SyncFolder(Operator):',
    '    bl_idname = "bf.sync_folder"',
    '    bl_label = "Sync Folder (Delta)"',
    '    bl_options = {"REGISTER", "UNDO"}',
    '    def execute(self, context):',
    '        changed, imported = _import_changed(_prefs(context).models_folder)',
    '        self.report({"INFO"}, "Synced %d changed GLB(s), %d object(s)" % (len(changed), imported))',
    '        return {"FINISHED"}',
    '',
    'class BF_OT_ProcessQueue(Operator):',
    '    bl_idname = "bf.process_queue"',
    '    bl_label = "Process Queue Now"',
    '    bl_options = {"REGISTER", "UNDO"}',
    '    def execute(self, context):',
    '        jobs = _pending()',
    '        if not jobs:',
    '            self.report({"INFO"}, "Bridge queue is empty.")',
    '            return {"FINISHED"}',
    '        count = 0',
    '        for path in jobs:',
    '            try:',
    '                _process_job(path)',
    '                count += 1',
    '            except Exception as exc:',
    '                self.report({"ERROR"}, "Job failed: " + str(exc))',
    '        self.report({"INFO"}, "Processed %d job(s)" % count)',
    '        return {"FINISHED"}',
    '',
    'class BF_OT_RenderPreview(Operator):',
    '    bl_idname = "bf.render_preview"',
    '    bl_label = "Render Preview"',
    '    bl_options = {"REGISTER", "UNDO"}',
    '    def execute(self, context):',
    '        job = {"id": "preview", "name": "Manual preview", "render": {}}',
    '        path = _render(job, [])',
    '        self.report({"INFO"}, "Rendered " + path)',
    '        return {"FINISHED"}',
    '',
    'class BF_OT_ApplyToon(Operator):',
    '    bl_idname = "bf.apply_toon"',
    '    bl_label = "Apply Toon Material"',
    '    bl_options = {"REGISTER", "UNDO"}',
    '    def execute(self, context):',
    '        _apply_toon([o for o in context.selected_objects if o.type == "MESH"], 3)',
    '        return {"FINISHED"}',
    '',
    'class BF_OT_ApplyForgeMaterial(Operator):',
    '    bl_idname = "bf.apply_forge_material"',
    '    bl_label = "Apply Forge Material"',
    '    bl_options = {"REGISTER", "UNDO"}',
    '    color: StringProperty(name="Colour", default="#FF9D4D")',
    '    def execute(self, context):',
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
    '    bl_label = "Blender Forge 3"',
    '    bl_space_type = "VIEW_3D"',
    '    bl_region_type = "UI"',
    '    bl_category = "Forge"',
    '    def draw(self, context):',
    '        layout = self.layout',
    '        prefs = _prefs(context)',
    '        layout.prop(prefs, "models_folder")',
    '        layout.prop(prefs, "queue_folder")',
    '        layout.prop(prefs, "auto_watch")',
    '        col = layout.column(align=True)',
    '        col.operator("bf.import_latest", icon="IMPORT")',
    '        col.operator("bf.import_all", icon="FILE_REFRESH")',
    '        col.operator("bf.sync_folder", icon="FILE_REFRESH")',
    '        col.operator("bf.process_queue", icon="PLAY")',
    '        col.operator("bf.render_preview", icon="RENDER_STILL")',
    '        layout.separator()',
    '        layout.operator("bf.apply_toon", icon="SHADER")',
    '        layout.operator("bf.apply_forge_material", icon="MATERIAL")',
    '        layout.label(text=prefs.last_status, icon="INFO")',
    '',
    'classes = (BF_AddonPreferences, BF_OT_ImportLatest, BF_OT_ImportAll, BF_OT_SyncFolder, BF_OT_ProcessQueue,',
    '           BF_OT_RenderPreview, BF_OT_ApplyToon, BF_OT_ApplyForgeMaterial, BF_PT_Panel)',
    '',
    'def register():',
    '    for cls in classes:',
    '        bpy.utils.register_class(cls)',
    '    if not bpy.app.timers.is_registered(_tick):',
    '        bpy.app.timers.register(_tick, first_interval=2.0, persistent=True)',
    '',
    'def unregister():',
    '    if bpy.app.timers.is_registered(_tick):',
    '        bpy.app.timers.unregister(_tick)',
    '    for cls in reversed(classes):',
    '        bpy.utils.unregister_class(cls)',
    '',
    'if __name__ == "__main__":',
    '    register()',
    ''
  ].join('\n');
}

function v7BridgeManifest() {
  return [
    'schema_version = "1.0.0"',
    'id = "blender_forge_bridge"',
    'version = "9.0.0"',
    'name = "Blender Forge Bridge 3"',
    'tagline = "Delta sync, watched queue, auto-import and render bridge for Blender Forge"',
    'maintainer = "Blender Forge"',
    'type = "add-on"',
    'blender_version_min = "4.2.0"',
    'license = ["SPDX:GPL-3.0-or-later"]',
    'tags = ["Import-Export", "3D View"]',
    'website = "https://github.com/amjadlund09-gif/antigem-plugins"',
    '[permissions]',
    'files = "Read job JSON and GLB files from the configured queue folder; write status and renders"',
    ''
  ].join('\n');
}

function v7BridgeJobDir(a) {
  return v7Str(a.bridge_dir, FORGE_ROOT + '/.forge-bridge').replace(/\/+$/, '');
}

async function v7BridgeLoadIndex(io, root) {
  const index = await v7ReadJsonSafe(io, root + '/index.json', null);
  if (!index || !Array.isArray(index.jobs)) return { format: 'blender-forge-bridge-queue', version: 1, jobs: [] };
  return index;
}

async function v7BridgeSaveIndex(io, root, index) {
  index.format = 'blender-forge-bridge-queue';
  index.version = 1;
  index.updated_at = timestamp();
  if (index.jobs.length > 200) index.jobs = index.jobs.slice(-200);
  await v6WriteJson(io, root + '/index.json', index);
  return index;
}

async function v7BridgeSendJob(io, a, model) {
  const root = v7BridgeJobDir(a);
  const queue = root + '/queue';
  const id = 'bf-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1679616).toString(36);
  let glbPath = '';
  if (a.file_path && /\.glb$/i.test(String(a.file_path)) && !a.color && !a.prompt) {
    glbPath = queue + '/assets/' + id + '.glb';
    try {
      const res = await io.copyFile({ from: String(a.file_path), to: glbPath });
      glbPath = (res && res.path) || glbPath;
    } catch (e) {
      glbPath = '';
    }
  }
  if (!glbPath) {
    glbPath = queue + '/assets/' + id + '.glb';
    await writeBinary(io, glbPath, exportGLB(model));
  }
  let glbHash = '';
  try { glbHash = v9HashBytes(await readBytesForZip(io, glbPath)); } catch (e) { glbHash = ''; }
  const jobAction = String(a.job_action || 'import').toLowerCase();
  const render = a.render === false ? null : {
    width: clamp(Math.round(Number(a.width) || 1080), 240, 2160),
    height: clamp(Math.round(Number(a.height) || 1080), 240, 2160),
    transparent: v7Bool(a.transparent, false),
    output: queue + '/renders/' + id + '.png'
  };
  const job = {
    id,
    created_at: timestamp(),
    name: v7Str(a.name, model.name),
    model: glbPath,
    action: jobAction,
    toon: jobAction === 'toon' || jobAction === 'toon_render' || v7Bool(a.toon, false),
    bands: clamp(Math.round(Number(a.bands) || 3), 2, 6),
    frame: v7Bool(a.frame, true),
    render: render,
    model_key: v7Str(a.model_key, model.name),
    model_hash: glbHash,
    force: v7Bool(a.force, false),
    sync: jobAction === 'sync'
  };
  const jobPath = queue + '/' + id + '.job.json';
  const written = await v6WriteJson(io, jobPath, job);
  const status = {
    job_id: id, name: job.name, state: 'queued',
    message: 'Waiting for Blender Forge Bridge 3 in Blender.', updated_at: timestamp()
  };
  await v6WriteJson(io, queue + '/status/' + id + '.json', status);
  const index = await v7BridgeLoadIndex(io, root);
  index.jobs.push({
    id, name: job.name, action: job.action, model: glbPath, job: jobPath,
    model_key: job.model_key, model_hash: job.model_hash, sync: job.sync,
    state: 'queued', created_at: job.created_at, updated_at: job.created_at
  });
  await v7BridgeSaveIndex(io, root, index);
  return { id, root, queue, jobPath: written, job, status, glbPath, glbHash };
}

async function v7BridgeReadStatus(io, root, id) {
  return await v7ReadJsonSafe(io, root + '/queue/status/' + id + '.json', null);
}

async function v9BridgeModelHash(io, a, model) {
  if (a.file_path && /\.glb$/i.test(String(a.file_path)) && !a.color && !a.accent_color && !a.prompt && !a.kind) {
    try {
      const bytes = await readBytesForZip(io, String(a.file_path));
      if (bytes.length) return v9HashBytes(bytes);
    } catch (e) { /* fall through to export */ }
  }
  return v9HashBytes(exportGLB(model));
}

async function v9BridgeSendFolderSync(io, a) {
  const root = v7BridgeJobDir(a);
  const queue = root + '/queue';
  const folder = String(a.folder || a.models_folder || '').trim();
  if (!folder) throw new Error('folder or models_folder is required for a folder sync job.');
  const id = 'bf-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1679616).toString(36);
  const job = {
    id, created_at: timestamp(), name: v7Str(a.name, 'Folder delta sync'),
    model: folder, action: 'sync', toon: false, bands: 3, frame: false, render: null,
    force: v7Bool(a.force, false), sync: true, model_key: v7Str(a.model_key, folder)
  };
  const jobPath = await v6WriteJson(io, queue + '/' + id + '.job.json', job);
  await v6WriteJson(io, queue + '/status/' + id + '.json', {
    job_id: id, name: job.name, state: 'queued',
    message: 'Waiting for Blender Forge Bridge 3 to delta-sync the folder.', updated_at: timestamp()
  });
  const index = await v7BridgeLoadIndex(io, root);
  index.jobs.push({
    id, name: job.name, action: 'sync', model: folder, job: jobPath,
    model_key: job.model_key, model_hash: null, sync: true,
    state: 'queued', created_at: job.created_at, updated_at: job.created_at
  });
  await v7BridgeSaveIndex(io, root, index);
  return { id, root, queue, jobPath, job, folder };
}

async function toolBridge(args, io) {
  const a = args || {};
  const action = String(a.action || 'addon').toLowerCase();
  const root = v7BridgeJobDir(a);

  if (action === 'status' || action === 'list' || action === 'jobs') {
    const index = await v7BridgeLoadIndex(io, root);
    let jobs = index.jobs.slice();
    const id = String(a.id || a.job_id || '').trim();
    if (id) jobs = jobs.filter((j) => j.id === id);
    const out = [];
    for (const j of jobs.slice(-50)) {
      const st = await v7BridgeReadStatus(io, root, j.id);
      out.push(Object.assign({}, j, { status: st || { job_id: j.id, state: j.state, message: 'No status file yet.' } }));
    }
    const counts = {};
    for (const j of out) counts[j.status.state] = (counts[j.status.state] || 0) + 1;
    return {
      success: true, tool: 'blender_bridge', version: V9_VERSION,
      bridge: { action: 'status', root, queue: root + '/queue', jobs: out, counts, total: out.length },
      files: { index_json: root + '/index.json' },
      next_steps: [
        'Install the Bridge 3 add-on ZIP in Blender 4.2+, set the same queue folder and enable Auto-process queue.',
        'Send jobs with action:"send", then poll action:"status" until state is done or error.'
      ]
    };
  }

  if (action === 'sync' || action === 'delta') {
    const folder = String(a.folder || a.models_folder || '').trim();
    if (folder && !a.file_path && !a.model_path && !a.prompt && !a.kind) {
      const job = await v9BridgeSendFolderSync(io, a);
      return {
        success: true, tool: 'blender_bridge', version: V9_VERSION,
        bridge: {
          action: 'sync', mode: 'folder', id: job.id, root: job.root, queue: job.queue,
          folder: job.folder, job: job.job, model_key: job.job.model_key
        },
        files: { job_json: job.jobPath, status_json: job.queue + '/status/' + job.id + '.json' },
        next_steps: [
          'Bridge 3 imports only GLBs whose mtime/size changed and writes sync-state.json.',
          'Poll action:"status" with id to read the synced file list.'
        ]
      };
    }
    if (!a.file_path && !a.model_path && !a.prompt && !a.kind) {
      throw new Error('Bridge sync needs file_path, model_path, prompt/kind, or folder/models_folder.');
    }
    const loaded = await v6Load(a, io);
    let model = loaded.model;
    if (a.color || a.accent_color) model = v7RecolorModel(model, a.color, a.accent_color);
    const modelKey = v7Str(a.model_key || a.name, model.name);
    const hash = await v9BridgeModelHash(io, a, model);
    const index = await v7BridgeLoadIndex(io, root);
    const previous = index.jobs.slice().reverse().find((j) => j.model_key === modelKey);
    const force = v7Bool(a.force, false);
    const changed = !previous || previous.model_hash !== hash || force;
    const delta = {
      model_key: modelKey, hash,
      previous_hash: previous ? previous.model_hash : null,
      previous_job: previous ? previous.id : null,
      changed, force, synced: changed
    };
    if (!changed) {
      return {
        success: true, tool: 'blender_bridge', version: V9_VERSION, up_to_date: true,
        bridge: { action: 'sync', root, queue: root + '/queue', delta },
        next_steps: ['The model hash matches the last bridge job. Pass force:true to resend anyway.']
      };
    }
    const job = await v7BridgeSendJob(io, Object.assign({}, a, {
      job_action: 'sync', model_key: modelKey, force
    }), model);
    const res = v6Result('blender_bridge', model, {
      dir: job.queue,
      files: { job_json: job.jobPath, model_glb: job.glbPath, status_json: job.queue + '/status/' + job.id + '.json' },
      downloads: null
    }, {
      bridge: {
        action: 'sync', id: job.id, root: job.root, queue: job.queue,
        job: job.job, status: job.status, delta
      }
    }, [
      'Only changed files were queued; Bridge 3 imports them and skips unchanged GLBs.',
      'Poll action:"status" with id to read the Blender result.',
      'Use folder/models_folder for a whole-folder delta sync instead of one model.'
    ]);
    res.version = V9_VERSION;
    return res;
  }

  if (action === 'send' || action === 'queue') {
    if (!a.file_path && !a.model_path && !a.prompt && !a.kind) {
      throw new Error('Bridge send needs file_path (.glb/.obj/.stl), model_path or prompt.');
    }
    const loaded = await v6Load(a, io);
    let model = loaded.model;
    if (a.color || a.accent_color) model = v7RecolorModel(model, a.color, a.accent_color);
    const job = await v7BridgeSendJob(io, a, model);
    const fin = {
      dir: job.queue,
      files: { job_json: job.jobPath, model_glb: job.glbPath, status_json: job.queue + '/status/' + job.id + '.json' },
      downloads: null
    };
    const res = v6Result('blender_bridge', model, fin, {
      bridge: {
        action: 'send', id: job.id, root: job.root, queue: job.queue,
        job: job.job, status: job.status
      }
    }, [
      'Job ' + job.id + ' is queued. Install/enable the Bridge 3 add-on in Blender with the queue folder ' + job.queue + '.',
      'The add-on auto-imports the GLB, sets up camera/lights and writes status/<id>.json.',
      'Use action:"status" with id to read the Blender result.'
    ]);
    res.version = V9_VERSION;
    return res;
  }

  if (action === 'addon' || action === 'install' || action === 'setup') {
    const loaded = await v6Load(a, io);
    const model = loaded.model;
    const addonName = v7Str(a.addon_name, 'blender_forge_bridge');
    const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
    const fin = await v6Finish(io, a, model, 'bridge', {
      addon_name: addonName, queue_folder: root + '/queue', include_model: a.include_model !== false
    });
    const entries = [
      { name: addonName + '/__init__.py', data: v7BridgeInit() },
      { name: addonName + '/blender_manifest.toml', data: v7BridgeManifest() },
      { name: addonName + '/README.txt', data: [
        'BLENDER FORGE BRIDGE 3',
        '='.repeat(48), '',
        'Blender 4.2+ add-on generated by Blender Forge v' + PLUGIN_VERSION + '.',
        '',
        'WHAT IS NEW IN 3.0',
        '  - Delta sync: only changed GLBs are imported (mtime + size state).',
        '  - Whole-folder sync jobs and a Sync Folder operator.',
        '  - Watched job queue (.job.json) with auto-import (2s timer).',
        '  - Camera, sun and ground setup for every imported asset.',
        '  - Optional toon material pass on imported meshes.',
        '  - Render previews and status files written back to the queue.',
        '  - Import Latest/All, Process Queue Now and manual Render Preview.',
        '',
        'INSTALL (Blender 4.2+ extension):',
        '  Edit > Preferences > Get Extensions > Install from Disk > select this ZIP.',
        '',
        'INSTALL (legacy add-on):',
        '  Edit > Preferences > Add-ons > Install > select this ZIP.',
        '',
        'QUEUE:',
        '  ' + root + '/queue',
        '  Set the same folder in Add-on Preferences > Bridge queue.',
        '  Jobs are created by the blender_bridge tool (action:"send").',
        '',
        'Generated for: ' + model.name,
        ''
      ].join('\n') },
      { name: addonName + '/install.txt', data: [
        '1. Blender > Edit > Preferences > Add-ons.',
        '2. Install... > ' + addonName + '.zip > Enable "Blender Forge Bridge 3".',
        '3. Sidebar (N) > Forge > set Models folder and Bridge queue.',
        '4. Keep Auto-process queue on; jobs sent by the plugin import automatically.',
        ''
      ].join('\n') },
      { name: addonName + '/jobs/example.job.json', data: JSON.stringify({
        id: 'example', name: 'Example job', model: 'assets/model.glb', action: 'import',
        toon: false, bands: 3, frame: true, render: null
      }, null, 2) }
    ];
    if (a.include_model !== false) {
      entries.push({ name: addonName + '/assets/model.glb', data: exportGLB(model) });
    }
    const zip = zipStore(entries);
    const zipPath = dir + '/' + addonName + '.zip';
    fin.files.addon_zip = await writeBinary(io, zipPath, zip);
    fin.files.bridge_json = await v6WriteJson(io, dir + '/bridge.json', {
      format: 'blender-forge-bridge', version: 3, plugin_version: PLUGIN_VERSION,
      addon_name: addonName, model: model.name, zip: zipPath,
      queue_folder: root + '/queue', auto_watch: true, timer_seconds: 2,
      entries: entries.map((e) => e.name),
      actions: ['import', 'sync', 'toon', 'render', 'toon_render'],
      install: 'Blender > Edit > Preferences > Add-ons > Install > ' + addonName + '.zip'
    });
    fin.files.bridge_readme = await writeText(io, dir + '/README-BRIDGE.txt', [
      'BLENDER FORGE BRIDGE 3.0',
      '='.repeat(48), '',
      'ZIP    : ' + addonName + '.zip',
      'Queue  : ' + root + '/queue',
      'Model  : ' + model.name + (a.include_model !== false ? ' (bundled in assets/)' : ''),
      '', 'QUICK START',
      '  1. Install ' + addonName + '.zip in Blender 4.2+.',
      '  2. N sidebar > Forge > confirm Models folder and Bridge queue.',
      '  3. In the plugin call blender_bridge with action:"send" and a prompt or file.',
      '  4. Blender imports it within ~2 seconds and writes status/<id>.json.',
      '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
    ].join('\n'));
    const res = v6Result('blender_bridge', model, fin, {
      bridge: {
        action: 'addon', version: 3, name: addonName, zip: fin.files.addon_zip,
        queue_folder: root + '/queue', bundled_model: a.include_model !== false,
        entries: entries.map((e) => e.name)
      }
    }, [
      'Install ' + addonName + '.zip in Blender 4.2+ via Get Extensions > Install from Disk.',
      'Set Bridge queue to ' + root + '/queue, then send jobs from the plugin.',
      'The add-on polls every 2 seconds and writes status + optional render PNG.'
    ]);
    res.version = V9_VERSION;
    return res;
  }

  throw new Error('Unknown bridge action: ' + action + '. Use addon, send, sync or status.');
}
