/* Blender Python scene generator. Converts Y-up model data to Blender Z-up. */

function toBlenderPoint(p) { return [p[0], -p[2], p[1]]; }
function toBlenderPositions(flat) {
  const out = new Array(flat.length);
  for (let i = 0; i < flat.length; i += 3) {
    out[i] = round(flat[i], 4);
    out[i + 1] = round(-flat[i + 2], 4);
    out[i + 2] = round(flat[i + 1], 4);
  }
  return out;
}

function exportBlenderPython(model, opts) {
  const o = opts || {};
  const camera = normalizeCamera(o.camera || 'orbit');
  const duration = clamp(Number(o.duration) || 6, 1, 60);
  const fps = clamp(Math.round(Number(o.fps) || 24), 12, 60);
  const resolution = clamp(Math.round(Number(o.resolution) || 1080), 360, 4096);
  const bmin = toBlenderPoint(model.bounds.min);
  const bmax = toBlenderPoint(model.bounds.max);
  const bsize = [bmax[0] - bmin[0], bmax[1] - bmin[1], bmax[2] - bmin[2]];
  const bcenter = [(bmin[0] + bmax[0]) / 2, (bmin[1] + bmax[1]) / 2, (bmin[2] + bmax[2]) / 2];
  const payload = {
    name: model.name,
    kind: model.kind,
    style: model.style,
    camera,
    duration,
    fps,
    resolution,
    triangles: model.triangles,
    color: model.color,
    accent: model.accent,
    bounds: {
      min: bmin.map((v) => round(v, 4)),
      max: bmax.map((v) => round(v, 4)),
      size: bsize.map((v) => round(v, 4)),
      center: bcenter.map((v) => round(v, 4))
    },
    groups: model.groups.map((g) => ({
      name: g.name,
      color: hexToRgb(g.color).map((v) => round(v, 4)),
      metallic: round(g.metallic || 0, 3),
      roughness: round(g.roughness == null ? 0.5 : g.roughness, 3),
      emissive: round(g.emissive || 0, 3),
      alpha: round(g.alpha == null ? 1 : g.alpha, 3),
      positions: toBlenderPositions(g.positions),
      indices: g.indices
    }))
  };
  const payloadJson = JSON.stringify(payload);
  const py = `# Blender Forge ${PLUGIN_VERSION} - generated Blender scene
# ${model.name} | ${model.triangles} triangles | camera: ${camera}
#
# HOW TO RUN
#   Desktop / Android Blender: Scripting workspace -> Open -> select this file -> Run Script (Alt+P).
#   The script clears the current scene, builds the model, materials, lights and an animated camera.
#   Nothing is saved automatically. Save the .blend yourself when you are happy with it.
#
# Generated from the prompt: ${JSON.stringify(model.prompt || '').replace(/\\/g, '\\\\').replace(/"/g, "'").slice(0, 180)}

import bpy
import math
import json

DATA = json.loads(r"""${payloadJson}""")

# ---------------------------------------------------------------- cleanup
for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj, do_unlink=True)
for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights, bpy.data.curves, bpy.data.images):
    for block in list(coll):
        try:
            if block.users == 0:
                coll.remove(block)
        except Exception:
            pass

scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 1.0
scene.frame_start = 1
scene.frame_end = max(2, int(round(DATA["duration"] * DATA["fps"])))
scene.render.fps = DATA["fps"]
scene.render.resolution_x = DATA["resolution"]
scene.render.resolution_y = DATA["resolution"]
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = '//blender-forge-render/frame_'
scene.render.film_transparent = False
try:
    scene.render.engine = 'BLENDER_EEVEE_NEXT'
except Exception:
    try:
        scene.render.engine = 'BLENDER_EEVEE'
    except Exception:
        pass
try:
    scene.eevee.taa_render_samples = 64
except Exception:
    pass

# ---------------------------------------------------------------- materials
def set_input(bsdf, name, value):
    if bsdf is None:
        return
    if name in bsdf.inputs:
        try:
            bsdf.inputs[name].default_value = value
        except Exception:
            pass

def make_material(key, m):
    mat = bpy.data.materials.new(name="BF_" + key)
    mat.use_nodes = True
    mat.use_backface_culling = False
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF") if nt else None
    if bsdf is None and nt:
        for n in nt.nodes:
            if n.type == 'BSDF_PRINCIPLED':
                bsdf = n
                break
    if bsdf is not None:
        r, g, b = m["color"]
        set_input(bsdf, "Base Color", (r, g, b, 1.0))
        set_input(bsdf, "Metallic", m["metallic"])
        set_input(bsdf, "Roughness", m["roughness"])
        if m["alpha"] < 1.0:
            set_input(bsdf, "Alpha", m["alpha"])
            try:
                mat.blend_method = 'BLEND'
            except Exception:
                pass
            try:
                mat.surface_render_method = 'DITHERED'
            except Exception:
                pass
        if m["emissive"]:
            if "Emission Color" in bsdf.inputs:
                set_input(bsdf, "Emission Color", (r, g, b, 1.0))
            elif "Emission" in bsdf.inputs:
                set_input(bsdf, "Emission", (r, g, b, 1.0))
            set_input(bsdf, "Emission Strength", m["emissive"])
    return mat

# ---------------------------------------------------------------- model
root = bpy.data.objects.new("BlenderForge_Root", None)
bpy.context.collection.objects.link(root)
for g in DATA["groups"]:
    verts = [(g["positions"][i], g["positions"][i + 1], g["positions"][i + 2]) for i in range(0, len(g["positions"]), 3)]
    faces = [(g["indices"][i], g["indices"][i + 1], g["indices"][i + 2]) for i in range(0, len(g["indices"]), 3)]
    mesh = bpy.data.meshes.new("BF_" + g["name"])
    mesh.from_pydata(verts, [], faces)
    mesh.validate(verbose=False)
    mesh.update()
    obj = bpy.data.objects.new("BF_" + g["name"], mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = root
    obj.data.materials.append(make_material(g["name"], g))

b = DATA["bounds"]
minz = b["min"][2] - 0.002
ground_mesh = bpy.data.meshes.new("BF_Ground")
ground_mesh.from_pydata([(-14, -14, minz), (14, -14, minz), (14, 14, minz), (-14, 14, minz)], [], [(0, 1, 2, 3)])
ground_mesh.validate(verbose=False)
ground_mesh.update()
ground = bpy.data.objects.new("BF_Ground", ground_mesh)
bpy.context.collection.objects.link(ground)
ground.data.materials.append(make_material("ground", {"color": [0.035, 0.045, 0.065], "metallic": 0.0, "roughness": 0.92, "emissive": 0.0, "alpha": 1.0}))

# ---------------------------------------------------------------- world + lights
world = bpy.data.worlds.get("World") or bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background") if world.node_tree else None
if bg:
    bg.inputs[0].default_value = (0.012, 0.018, 0.032, 1.0)
    bg.inputs[1].default_value = 0.45

center = b["center"]
S = max(b["size"]) if max(b["size"]) > 0.01 else 1.0
light_target = bpy.data.objects.new("BF_LightTarget", None)
bpy.context.collection.objects.link(light_target)
light_target.location = center

def add_area(name, loc, energy, size, color):
    data = bpy.data.lights.new(name, type='AREA')
    data.energy = energy
    data.shape = 'DISK'
    data.size = size
    data.color = color
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    con = obj.constraints.new(type='TRACK_TO')
    con.target = light_target
    con.track_axis = 'TRACK_NEGATIVE_Z'
    con.up_axis = 'UP_Y'
    return obj

add_area("BF_Key", (center[0] + S * 1.8, center[1] - S * 2.0, center[2] + S * 1.9), 900.0, S * 4.0, (1.0, 0.92, 0.82))
add_area("BF_Fill", (center[0] - S * 2.3, center[1] - S * 1.4, center[2] + S * 1.2), 420.0, S * 5.0, (0.65, 0.78, 1.0))
add_area("BF_Rim", (center[0] + S * 0.4, center[1] + S * 2.6, center[2] + S * 2.2), 650.0, S * 4.0, (1.0, 0.72, 0.45))

sun_data = bpy.data.lights.new("BF_Sun", type='SUN')
sun_data.energy = 2.4
sun_data.angle = math.radians(8)
sun = bpy.data.objects.new("BF_Sun", sun_data)
bpy.context.collection.objects.link(sun)
sun.rotation_euler = (math.radians(52), 0, math.radians(38))

# ---------------------------------------------------------------- camera + animation
cam_data = bpy.data.cameras.new("BF_Camera")
cam = bpy.data.objects.new("BF_Camera", cam_data)
bpy.context.collection.objects.link(cam)
scene.camera = cam
cam.data.lens = 50
cam.data.sensor_width = 36
if DATA["camera"] == 'isometric':
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = S * 2.3

cam_target = bpy.data.objects.new("BF_CameraTarget", None)
bpy.context.collection.objects.link(cam_target)
con = cam.constraints.new(type='TRACK_TO')
con.target = cam_target
con.track_axis = 'TRACK_NEGATIVE_Z'
con.up_axis = 'UP_Y'

cx, cy, cz = center[0], center[1], center[2]
preset = DATA["camera"]

def camera_path(t):
    t = max(0.0, min(1.0, t))
    if preset == 'turntable':
        return (cx + S * 1.15, cy - S * 1.45, cz + S * 0.70), (cx, cy, cz + S * 0.08)
    if preset == 'dolly':
        k = 1.0 + 0.72 * (1.0 - math.sin(t * math.pi * 0.5))
        return (cx + S * 1.10 * k, cy - S * 1.55 * k, cz + S * 0.55 * k), (cx, cy, cz)
    if preset == 'crane':
        h = 0.25 + 1.15 * (0.5 - 0.5 * math.cos(t * math.pi))
        return (cx + S * 1.35, cy - S * 1.70, cz + S * h), (cx, cy, cz)
    if preset == 'flythrough':
        x = cx - S * 1.55 + t * S * 3.10
        return (x, cy - S * 1.25, cz + S * 0.16), (cx, cy, cz + S * 0.08)
    if preset == 'tracking':
        x = cx - S * 1.25 + t * S * 2.50
        return (x, cy - S * 1.75, cz + S * 0.48), (cx, cy, cz)
    if preset == 'top':
        return (cx, cy - 0.001, cz + S * 2.45), (cx, cy, cz)
    if preset == 'isometric':
        return (cx + S * 1.85, cy - S * 1.85, cz + S * 1.85), (cx, cy, cz)
    if preset == 'static':
        return (cx + S * 1.30, cy - S * 1.65, cz + S * 0.72), (cx, cy, cz)
    # orbit
    a = t * math.tau
    return (cx + math.cos(a) * S * 1.70, cy + math.sin(a) * S * 1.70, cz + S * 0.36), (cx, cy, cz)

n = scene.frame_end
frames = list(range(1, n + 1, max(1, n // 24)))
if frames[-1] != n:
    frames.append(n)

if preset == 'turntable':
    for f in frames:
        t = (f - 1) / max(1, n - 1)
        root.rotation_euler[2] = t * math.tau
        root.keyframe_insert(data_path="rotation_euler", index=2, frame=f)
else:
    first_p, first_look = camera_path(0.0)
    cam.location = first_p
    cam_target.location = first_look
    if preset not in ('static', 'top', 'isometric'):
        for f in frames:
            t = (f - 1) / max(1, n - 1)
            p, look = camera_path(t)
            cam.location = p
            cam_target.location = look
            cam.keyframe_insert(data_path="location", frame=f)
            cam_target.keyframe_insert(data_path="location", frame=f)

try:
    for obj in (cam, cam_target, root):
        ad = obj.animation_data
        if not ad or not ad.action:
            continue
        for fc in ad.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = 'LINEAR' if preset in ('flythrough', 'tracking') else 'BEZIER'
except Exception:
    pass

# ---------------------------------------------------------------- notes
notes = bpy.data.texts.new("README_BlenderForge")
notes.write("Blender Forge ${PLUGIN_VERSION}\\n")
notes.write("Model: " + DATA["name"] + "\\n")
notes.write("Triangles: " + str(DATA.get("triangles", 0)) + "\\n")
notes.write("Camera: " + preset + " (" + str(DATA["duration"]) + "s @ " + str(DATA["fps"]) + " fps)\\n\\n")
notes.write("Play the timeline to see the camera move.\\n")
notes.write("Render > Render Animation writes PNG frames to //blender-forge-render/.\\n")
notes.write("Switch the camera preset by regenerating from the Blender Forge plugin.\\n")

scene.frame_set(1)
bpy.context.view_layer.update()
print("Blender Forge: built " + DATA["name"] + " with " + str(DATA.get("triangles", 0)) + " triangles")
`;
  return py;
}
