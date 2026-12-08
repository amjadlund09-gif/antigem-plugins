/* ===== 53-v7-toon.js ===== */

/* Toon & Outline Studio: cel bands, inverted-hull outlines, anime skies,
   speed lines, bloom and a ready-to-run Blender toon scene. */

const V7_TOON_PRESETS = {
  anime: {
    label: 'Anime', bands: 3, outline: 0.018, sky: 'anime', grade: 'vivid', ink: 0,
    speed_lines: false, bloom: true, ground: '#4E9B57', rim: '#FFD9A8'
  },
  ghibli: {
    label: 'Ghibli', bands: 4, outline: 0.014, sky: 'day', grade: 'pastel', ink: 0,
    speed_lines: false, bloom: true, ground: '#6FAF5A', rim: '#FFF1C1'
  },
  shonen: {
    label: 'Shonen', bands: 2, outline: 0.024, sky: 'sunset', grade: 'vivid', ink: 0.55,
    speed_lines: true, bloom: true, ground: '#8A7A3A', rim: '#FFB26B'
  },
  cyberpunk: {
    label: 'Cyberpunk', bands: 4, outline: 0.020, sky: 'night', grade: 'cinematic', ink: 0.35,
    speed_lines: false, bloom: true, ground: '#232A3A', rim: '#38BDF8'
  },
  pastel: {
    label: 'Pastel', bands: 5, outline: 0.012, sky: 'pastel', grade: 'pastel', ink: 0,
    speed_lines: false, bloom: true, ground: '#A8D672', rim: '#FFD9E8'
  },
  manga: {
    label: 'Manga', bands: 2, outline: 0.022, sky: 'paper', grade: 'noir', ink: 0.85,
    speed_lines: true, bloom: false, ground: '#E8E2D0', rim: '#FFFFFF'
  }
};

function v7ToonInfo(value, prompt) {
  let id = String(value || '').toLowerCase().replace(/[_\s]+/g, '-');
  if (!V7_TOON_PRESETS[id]) {
    const text = String(prompt || '').toLowerCase();
    if (/ghibli|soft|pastel/.test(text)) id = 'ghibli';
    else if (/shonen|manga|comic|speed/.test(text)) id = 'shonen';
    else if (/cyber|neon|night/.test(text)) id = 'cyberpunk';
    else if (/manga|mono|black/.test(text)) id = 'manga';
    else id = 'anime';
  }
  return Object.assign({ id }, V7_TOON_PRESETS[id]);
}

/* --------------------------------------------------------------- sky render */

function v7ToonSky(width, height, kind, seed) {
  const w = Math.max(1, width), h = Math.max(1, height);
  const img = new Uint8Array(w * h * 4);
  const id = String(kind || 'anime').toLowerCase();
  const rand = v7Rng(seed == null ? 7 : seed);
  const top = id === 'night' ? [9, 14, 34] : id === 'sunset' ? [43, 52, 103] : id === 'storm' ? [54, 68, 78] : id === 'paper' ? [235, 231, 218] : id === 'pastel' ? [199, 206, 234] : [91, 143, 249];
  const mid = id === 'night' ? [27, 42, 74] : id === 'sunset' ? [242, 140, 140] : id === 'storm' ? [120, 144, 156] : id === 'paper' ? [245, 242, 232] : id === 'pastel' ? [255, 218, 193] : [191, 231, 255];
  const bot = id === 'night' ? [58, 77, 122] : id === 'sunset' ? [255, 195, 113] : id === 'storm' ? [207, 216, 220] : id === 'paper' ? [255, 253, 246] : id === 'pastel' ? [255, 245, 225] : [255, 217, 168];
  const sunX = id === 'sunset' ? w * 0.66 : w * 0.72;
  const sunY = id === 'night' ? h * 0.22 : h * 0.30;
  const sunR = Math.max(12, Math.min(w, h) * 0.065);
  const sunCol = id === 'night' ? [235, 241, 255] : id === 'storm' ? [230, 236, 240] : [255, 242, 184];
  for (let y = 0; y < h; y++) {
    const ty = y / Math.max(1, h - 1);
    for (let x = 0; x < w; x++) {
      let r, g, b;
      if (ty < 0.62) {
        const k = Math.pow(ty / 0.62, 0.9);
        r = top[0] + (mid[0] - top[0]) * k;
        g = top[1] + (mid[1] - top[1]) * k;
        b = top[2] + (mid[2] - top[2]) * k;
      } else {
        const k = (ty - 0.62) / 0.38;
        r = mid[0] + (bot[0] - mid[0]) * k;
        g = mid[1] + (bot[1] - mid[1]) * k;
        b = mid[2] + (bot[2] - mid[2]) * k;
      }
      const dx = x - sunX, dy = y - sunY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (id !== 'paper') {
        const glow = Math.max(0, 1 - dist / (sunR * 5.5));
        r += sunCol[0] * glow * 0.22;
        g += sunCol[1] * glow * 0.20;
        b += sunCol[2] * glow * 0.16;
        if (dist < sunR) {
          const edge = 1 - Math.pow(dist / sunR, 4);
          r = r * (1 - edge) + sunCol[0] * edge;
          g = g * (1 - edge) + sunCol[1] * edge;
          b = b * (1 - edge) + sunCol[2] * edge;
        }
      }
      // Clouds: soft horizontal bands with a little noise.
      if (id !== 'paper' && ty > 0.28 && ty < 0.72) {
        const band = Math.sin(ty * 19 + Math.sin(x * 0.012) * 1.4) * 0.5 + 0.5;
        const band2 = Math.sin(ty * 37 + x * 0.006 + 2.1) * 0.5 + 0.5;
        const cloud = Math.max(0, band * 0.55 + band2 * 0.45 - 0.68) * 1.6;
        const c = id === 'night' ? [58, 70, 104] : id === 'sunset' ? [255, 221, 197] : id === 'storm' ? [190, 200, 207] : [255, 255, 255];
        r = r * (1 - cloud) + c[0] * cloud;
        g = g * (1 - cloud) + c[1] * cloud;
        b = b * (1 - cloud) + c[2] * cloud;
      }
      // Stars at night.
      if (id === 'night' && ty < 0.55 && rand() < 0.00045) {
        r = 240; g = 245; b = 255;
      }
      const o = (y * w + x) * 4;
      img[o] = clamp(Math.round(r), 0, 255);
      img[o + 1] = clamp(Math.round(g), 0, 255);
      img[o + 2] = clamp(Math.round(b), 0, 255);
      img[o + 3] = 255;
    }
  }
  // Distant hills silhouette.
  if (id !== 'paper') {
    const hillCol = id === 'night' ? [24, 38, 48] : id === 'sunset' ? [104, 67, 76] : id === 'storm' ? [88, 104, 106] : id === 'pastel' ? [146, 179, 154] : [74, 143, 101];
    for (let x = 0; x < w; x++) {
      const hx = x / Math.max(1, w - 1) * Math.PI * 2;
      const yHill = Math.round(h * (0.76 + Math.sin(hx * 1.7) * 0.035 + Math.sin(hx * 3.3 + 1.2) * 0.02));
      for (let y = yHill; y < h; y++) {
        const o = (y * w + x) * 4;
        const shadeK = 0.75 + (y - yHill) / Math.max(1, h - yHill) * 0.25;
        img[o] = Math.round(hillCol[0] * shadeK);
        img[o + 1] = Math.round(hillCol[1] * shadeK);
        img[o + 2] = Math.round(hillCol[2] * shadeK);
      }
    }
  }
  return img;
}

function v7CompositeOverSky(modelPixels, sky, w, h) {
  const out = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    const a = modelPixels[o + 3] / 255;
    if (a <= 0.002) {
      out[o] = sky[o]; out[o + 1] = sky[o + 1]; out[o + 2] = sky[o + 2]; out[o + 3] = 255;
      continue;
    }
    out[o] = Math.round(modelPixels[o] * a + sky[o] * (1 - a));
    out[o + 1] = Math.round(modelPixels[o + 1] * a + sky[o + 1] * (1 - a));
    out[o + 2] = Math.round(modelPixels[o + 2] * a + sky[o + 2] * (1 - a));
    out[o + 3] = 255;
  }
  return out;
}

function v7ApplySpeedLines(pixels, w, h, strength, seed) {
  const s = clamp(Number(strength == null ? 0.7 : strength) || 0, 0, 1);
  if (s <= 0) return pixels;
  const rnd = v7Rng(seed == null ? 99 : seed);
  const bins = 72;
  const active = new Array(bins).fill(0).map(() => rnd() < 0.62);
  const white = new Array(bins).fill(0).map(() => rnd() < 0.28);
  const cx = w * 0.5, cy = h * 0.44;
  const maxR = Math.sqrt(cx * cx + cy * cy);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const t = dist / maxR;
      if (t < 0.34 || t > 0.98) continue;
      let ang = Math.atan2(dy, dx);
      if (ang < 0) ang += Math.PI * 2;
      const bin = Math.floor((ang / (Math.PI * 2)) * bins) % bins;
      if (!active[bin]) continue;
      const fade = Math.pow((t - 0.34) / 0.64, 1.4) * s;
      const o = (y * w + x) * 4;
      const src = white[bin] ? 255 : 0;
      const a = fade * (white[bin] ? 0.50 : 0.72);
      pixels[o] = Math.round(pixels[o] * (1 - a) + src * a);
      pixels[o + 1] = Math.round(pixels[o + 1] * (1 - a) + src * a);
      pixels[o + 2] = Math.round(pixels[o + 2] * (1 - a) + src * a);
    }
  }
  return pixels;
}

function v7RenderToonStill(model, opts) {
  const o = opts || {};
  const info = v7ToonInfo(o.preset || 'anime');
  const width = clamp(Math.round(Number(o.width) || 960), 160, 1600);
  const height = clamp(Math.round(Number(o.height) || 720), 120, 1600);
  const skyKind = o.sky || info.sky;
  const grade = o.grade || info.grade;
  const bands = clamp(Math.round(Number(o.shade_bands || o.bands) || info.bands), 2, 8);
  const view = normalizeRenderView(o.view || 'hero');
  const render = rRenderStills(model, {
    width, height, ss: 1, background: 'transparent', shadow: o.shadow === true,
    views: [view], grade, bloom: false, shadeBands: bands,
    ink: o.ink == null ? info.ink : o.ink,
    fakeAo: o.fake_ao === false ? false : 0.5,
    light_angle: o.light_angle
  });
  const modelPixels = render.views[0].pixels;
  const sky = v7ToonSky(width, height, skyKind, o.seed);
  let pixels = v7CompositeOverSky(modelPixels, sky, width, height);
  if (o.speed_lines === true || (o.speed_lines !== false && info.speed_lines)) {
    pixels = v7ApplySpeedLines(pixels, width, height, o.speed_strength == null ? 0.7 : o.speed_strength, o.seed);
  }
  if (o.bloom !== false && info.bloom) {
    try { pixels = rApplyBloom(pixels, width, height, { strength: 0.42, radius: 8, threshold: 0.72 }); } catch (e) { /* optional */ }
  }
  return {
    png: rEncodePNG(width, height, pixels), width, height, pixels, view,
    sky: skyKind, preset: info.id, bands, speed_lines: o.speed_lines === true || (o.speed_lines !== false && info.speed_lines)
  };
}

/* --------------------------------------------------------------- python */

function v7ToonPython(model, opts) {
  const o = opts || {};
  const info = v7ToonInfo(o.preset || 'anime');
  const bands = clamp(Math.round(Number(o.bands) || info.bands), 2, 8);
  const outline = o.outline !== false;
  const thickness = round(o.outline_thickness == null ? info.outline : o.outline_thickness, 4);
  const speed = o.speed_lines === true || (o.speed_lines !== false && info.speed_lines);
  const sky = o.sky || info.sky;
  const ground = o.ground || info.ground;
  const rim = o.rim || info.rim;
  const wind = !!o.wind;
  const lines = [
    '"""Blender Forge - Toon & Outline Studio.',
    'Imports model.glb from this folder, builds cel-band materials, an inverted-hull',
    'outline, an anime sky, bloom and optional speed lines. Blender 4.2+ / 5.x.',
    '"""',
    'import bpy, os, math',
    '',
    'SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))',
    'GLB = os.path.join(SCRIPT_DIR, "model.glb")',
    'BANDS = ' + String(bands),
    'OUTLINE = ' + (outline ? 'True' : 'False'),
    'SPEED_LINES = ' + (speed ? 'True' : 'False'),
    'WIND = ' + (wind ? 'True' : 'False'),
    'FPS = 24',
    'FRAMES = 120',
    '',
    'def clear_scene():',
    '    bpy.ops.object.select_all(action="SELECT")',
    '    bpy.ops.object.delete(use_global=False)',
    '',
    'def import_model():',
    '    if not os.path.isfile(GLB):',
    '        raise FileNotFoundError("Put model.glb next to this script: " + GLB)',
    '    bpy.ops.import_scene.gltf(filepath=GLB)',
    '    return [o for o in bpy.context.scene.objects if o.type == "MESH"]',
    '',
    'def toon_material(name, color):',
    '    mat = bpy.data.materials.new(name)',
    '    mat.use_nodes = True',
    '    nt = mat.node_tree',
    '    nt.nodes.clear()',
    '    out = nt.nodes.new("ShaderNodeOutputMaterial")',
    '    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")',
    '    s2rgb = nt.nodes.new("ShaderNodeShaderToRGB")',
    '    ramp = nt.nodes.new("ShaderNodeValToRGB")',
    '    ramp.color_ramp.interpolation = "CONSTANT"',
    '    shadows = max(2, BANDS)',
    '    for i in range(shadows):',
    '        t = i / max(1, shadows - 1)',
    '        col = (color[0] * (0.36 + 0.64 * t), color[1] * (0.36 + 0.64 * t), color[2] * (0.36 + 0.64 * t), 1)',
    '        if i == 0:',
    '            ramp.color_ramp.elements[0].position = 0.0',
    '            ramp.color_ramp.elements[0].color = col',
    '        elif i == shadows - 1:',
    '            ramp.color_ramp.elements[1].position = 0.98',
    '            ramp.color_ramp.elements[1].color = col',
    '        else:',
    '            el = ramp.color_ramp.elements.new(i / max(1, shadows - 1) * 0.96)',
    '            el.color = col',
    '    emit = nt.nodes.new("ShaderNodeEmission")',
    '    emit.inputs["Strength"].default_value = 1.0',
    '    nt.links.new(diff.outputs[0], s2rgb.inputs[0])',
    '    nt.links.new(s2rgb.outputs[0], ramp.inputs[0])',
    '    nt.links.new(ramp.outputs[0], emit.inputs["Color"])',
    '    nt.links.new(emit.outputs[0], out.inputs["Surface"])',
    '    mat.diffuse_color = (color[0], color[1], color[2], 1)',
    '    return mat',
    '',
    'def outline_material():',
    '    mat = bpy.data.materials.new("BF_Outline")',
    '    mat.use_nodes = True',
    '    nt = mat.node_tree',
    '    nt.nodes.clear()',
    '    out = nt.nodes.new("ShaderNodeOutputMaterial")',
    '    emit = nt.nodes.new("ShaderNodeEmission")',
    '    emit.inputs["Color"].default_value = (0.012, 0.014, 0.02, 1)',
    '    emit.inputs["Strength"].default_value = 1.0',
    '    nt.links.new(emit.outputs[0], out.inputs["Surface"])',
    '    return mat',
    '',
    'def style_meshes(meshes):',
    '    omat = outline_material()',
    '    for obj in meshes:',
    '        for slot in list(obj.material_slots):',
    '            old = slot.material',
    '            if old is None:',
    '                continue',
    '            base = tuple(old.diffuse_color)[:3] if old.diffuse_color else (0.5, 0.6, 0.4)',
    '            if old.use_nodes:',
    '                bsdf = old.node_tree.nodes.get("Principled BSDF")',
    '                if bsdf and "Base Color" in bsdf.inputs:',
    '                    base = tuple(bsdf.inputs["Base Color"].default_value)[:3]',
    '            slot.material = toon_material("BF_Toon_" + old.name, base)',
    '        if OUTLINE:',
    '            obj.data.materials.append(omat)',
    '            mod = obj.modifiers.new("BF_Outline", "SOLIDIFY")',
    '            mod.thickness = ' + String(thickness),
    '            mod.offset = 1.0',
    '            mod.use_flip_normals = True',
    '            mod.material_offset = len(obj.material_slots) - 1',
    '',
    'def make_world():',
    '    world = bpy.context.scene.world or bpy.data.worlds.new("BF_World")',
    '    bpy.context.scene.world = world',
    '    world.use_nodes = True',
    '    nt = world.node_tree',
    '    nt.nodes.clear()',
    '    out = nt.nodes.new("ShaderNodeOutputWorld")',
    '    bg = nt.nodes.new("ShaderNodeBackground")',
    '    tex = nt.nodes.new("ShaderNodeTexCoord")',
    '    sep = nt.nodes.new("ShaderNodeSeparateXYZ")',
    '    ramp = nt.nodes.new("ShaderNodeValToRGB")',
    '    ramp.color_ramp.elements[0].position = 0.36',
    '    ramp.color_ramp.elements[0].color = (1.0, 0.76, 0.60, 1)',
    '    ramp.color_ramp.elements[1].position = 0.8',
    '    ramp.color_ramp.elements[1].color = (0.28, 0.52, 0.90, 1)',
    '    nt.links.new(tex.outputs["Generated"], sep.inputs[0])',
    '    nt.links.new(sep.outputs["Z"], ramp.inputs[0])',
    '    nt.links.new(ramp.outputs[0], bg.inputs["Color"])',
    '    nt.links.new(bg.outputs[0], out.inputs["Surface"])',
    '',
    'def ground_lights():',
    '    bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, 0))',
    '    ground = bpy.context.object',
    '    ground.name = "BF_Ground"',
    '    mat = bpy.data.materials.new("BF_Ground")',
    '    mat.use_nodes = True',
    '    bsdf = mat.node_tree.nodes.get("Principled BSDF")',
    '    if bsdf:',
    '        bsdf.inputs["Base Color"].default_value = (' + String(round(hexToRgb(ground)[0], 4)) + ', ' + String(round(hexToRgb(ground)[1], 4)) + ', ' + String(round(hexToRgb(ground)[2], 4)) + ', 1)',
    '        bsdf.inputs["Roughness"].default_value = 0.95',
    '    ground.data.materials.append(mat)',
    '    sun = bpy.data.lights.new("BF_Sun", "SUN")',
    '    sun.energy = 3.2',
    '    sun.angle = math.radians(7)',
    '    sobj = bpy.data.objects.new("BF_Sun", sun)',
    '    bpy.context.collection.objects.link(sobj)',
    '    sobj.rotation_euler = (math.radians(52), 0, math.radians(-38))',
    '    rim = bpy.data.lights.new("BF_Rim", "AREA")',
    '    rim.energy = 380',
    '    rim.size = 6',
    '    robj = bpy.data.objects.new("BF_Rim", rim)',
    '    bpy.context.collection.objects.link(robj)',
    '    robj.location = (-5, 5, -4)',
    '    robj.rotation_euler = (math.radians(60), 0, math.radians(-35))',
    '',
    'def make_camera():',
    '    target = bpy.data.objects.new("BF_CameraTarget", None)',
    '    bpy.context.collection.objects.link(target)',
    '    target.location = (0, 1.0, 0)',
    '    cam = bpy.data.cameras.new("BF_Camera")',
    '    cam.lens = 50',
    '    obj = bpy.data.objects.new("BF_Camera", cam)',
    '    bpy.context.collection.objects.link(obj)',
    '    bpy.context.scene.camera = obj',
    '    obj.location = (6.2, 3.2, 8.5)',
    '    con = obj.constraints.new("TRACK_TO")',
    '    con.target = target',
    '    con.track_axis = "TRACK_NEGATIVE_Z"',
    '    con.up_axis = "UP_Y"',
    '    return obj',
    '',
    'def speed_lines(camera):',
    '    if not SPEED_LINES:',
    '        return',
    '    verts, faces = [], []',
    '    cx, cy = 0.0, 0.0',
    '    for i in range(48):',
    '        a0 = (i / 48.0) * math.tau',
    '        a1 = a0 + 0.012 + (i % 3) * 0.004',
    '        r0, r1 = 1.15, 2.0',
    '        base = len(verts)',
    '        verts.extend([(math.cos(a0) * r0 + cx, math.sin(a0) * r0 + cy, -2.0)])',
    '        verts.extend([(math.cos(a1) * r0 + cx, math.sin(a1) * r0 + cy, -2.0)])',
    '        verts.extend([(math.cos(a1) * r1 + cx, math.sin(a1) * r1 + cy, -2.0)])',
    '        verts.extend([(math.cos(a0) * r1 + cx, math.sin(a0) * r1 + cy, -2.0)])',
    '        faces.append((base, base + 1, base + 2, base + 3))',
    '    mesh = bpy.data.meshes.new("BF_SpeedLines")',
    '    mesh.from_pydata(verts, [], faces)',
    '    mesh.update()',
    '    obj = bpy.data.objects.new("BF_SpeedLines", mesh)',
    '    bpy.context.collection.objects.link(obj)',
    '    obj.parent = camera',
    '    mat = bpy.data.materials.new("BF_SpeedLineMat")',
    '    mat.use_nodes = True',
    '    nt = mat.node_tree',
    '    nt.nodes.clear()',
    '    out = nt.nodes.new("ShaderNodeOutputMaterial")',
    '    emit = nt.nodes.new("ShaderNodeEmission")',
    '    emit.inputs["Color"].default_value = (1, 1, 1, 1)',
    '    emit.inputs["Strength"].default_value = 1.2',
    '    trans = nt.nodes.new("ShaderNodeBsdfTransparent")',
    '    mix = nt.nodes.new("ShaderNodeMixShader")',
    '    mix.inputs[0].default_value = 0.18',
    '    nt.links.new(trans.outputs[0], mix.inputs[1])',
    '    nt.links.new(emit.outputs[0], mix.inputs[2])',
    '    nt.links.new(mix.outputs[0], out.inputs["Surface"])',
    '    mesh.materials.append(mat)',
    '',
    'def bloom():',
    '    scene = bpy.context.scene',
    '    scene.use_nodes = True',
    '    nt = scene.node_tree',
    '    nt.nodes.clear()',
    '    rl = nt.nodes.new("CompositorNodeRLayers")',
    '    glare = nt.nodes.new("CompositorNodeGlare")',
    '    glare.glare_type = "FOG_GLOW"',
    '    glare.quality = "HIGH"',
    '    glare.threshold = 0.9',
    '    glare.size = 7',
    '    comp = nt.nodes.new("CompositorNodeComposite")',
    '    nt.links.new(rl.outputs["Image"], glare.inputs["Image"])',
    '    nt.links.new(glare.outputs["Image"], comp.inputs["Image"])',
    '',
    'def wind(meshes):',
    '    if not WIND:',
    '        return',
    '    keys = ["canopy", "frond", "leaf", "strand", "grass", "bush", "culm"]',
    '    for obj in meshes:',
    '        low = obj.name.lower()',
    '        if not any(k in low for k in keys):',
    '            continue',
    '        if not obj.data.vertices:',
    '            continue',
    '        center = sum((obj.matrix_world @ v.co for v in obj.data.vertices), obj.matrix_world.translation.copy()) / len(obj.data.vertices)',
    '        pivot = bpy.data.objects.new("BF_Wind_" + obj.name, None)',
    '        bpy.context.collection.objects.link(pivot)',
    '        pivot.location = center',
    '        obj.parent = pivot',
    '        obj.matrix_parent_inverse = pivot.matrix_world.inverted()',
    '        phase = (abs(hash(obj.name)) % 100) / 100.0 * math.tau',
    '        for f in range(1, FRAMES + 1):',
    '            t = (f - 1) / max(1, FRAMES - 1)',
    '            pivot.rotation_euler[0] = math.sin(t * math.tau * 1.5 + phase) * math.radians(4.5)',
    '            pivot.rotation_euler[2] = math.cos(t * math.tau * 1.1 + phase) * math.radians(2.5)',
    '            pivot.keyframe_insert(data_path="rotation_euler", frame=f)',
    '',
    'def setup_render():',
    '    scene = bpy.context.scene',
    '    engines = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]',
    '    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"',
    '    scene.render.fps = FPS',
    '    scene.frame_start = 1',
    '    scene.frame_end = FRAMES',
    '    scene.render.resolution_x = 1080',
    '    scene.render.resolution_y = 1080',
    '    scene.render.image_settings.file_format = "PNG"',
    '    scene.render.filepath = os.path.join(SCRIPT_DIR, "toon-render-")',
    '    scene.view_settings.view_transform = "Standard"',
    '    scene.view_settings.look = "None"',
    '',
    'def main():',
    '    clear_scene()',
    '    meshes = import_model()',
    '    style_meshes(meshes)',
    '    make_world()',
    '    ground_lights()',
    '    cam = make_camera()',
    '    speed_lines(cam)',
    '    bloom()',
    '    wind(meshes)',
    '    setup_render()',
    '    bpy.context.scene.frame_set(1)',
    '    print("Blender Forge toon scene ready: " + str(len(meshes)) + " meshes, " + str(BANDS) + " bands")',
    '',
    'if __name__ == "__main__":',
    '    main()',
    ''
  ];
  return lines.join('\n');
}

async function toolToon(args, io) {
  const a = args || {};
  const loaded = await v6Load(a, io);
  let model = loaded.model;
  const info = v7ToonInfo(a.preset || a.style || 'anime', a.prompt);
  if (a.color || a.accent_color) v7RecolorModel(model, a.color, a.accent_color);
  const outline = a.outline !== false && info.outline > 0;
  const thickness = v7Num(a.outline_thickness, info.outline, 0.002, 0.09);
  if (outline) model = p50AddOutline(model, thickness);
  model.spec = Object.assign({}, model.spec || {}, {
    shadeBands: clamp(Math.round(Number(a.shade_bands) || info.bands), 2, 8),
    outline,
    detail: (model.spec && model.spec.detail) || 'medium'
  });
  const bands = model.spec.shadeBands;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const written = await writeModelOutputs(io, model, {
    dir,
    format: a.format || 'all',
    camera: a.camera || 'orbit',
    duration: a.duration,
    fps: a.fps,
    resolution: a.resolution,
    preview: a.preview,
    blender_python: false,
    export_downloads: a.export_downloads,
    sub_animations: a.wind === true ? v7AnimeSubAnimations(model, {}) : null
  });
  const files = written.files;
  let renderInfo = null;
  try {
    const render = v7RenderToonStill(model, {
      width: clamp(Math.round(Number(a.width) || 960), 320, 1600),
      height: clamp(Math.round(Number(a.height) || 720), 240, 1600),
      preset: info.id, sky: a.sky || info.sky, seed: a.seed == null ? 7 : a.seed,
      shade_bands: bands, outline, speed_lines: a.speed_lines,
      speed_strength: a.speed_strength, bloom: a.bloom, ink: a.ink,
      shadow: a.shadow, view: a.view
    });
    files.render_png = await writeBinary(io, dir + '/render.png', render.png);
    files.toon_png = await writeBinary(io, dir + '/render-toon.png', render.png);
    renderInfo = { width: render.width, height: render.height, preset: render.preset, sky: render.sky, bands: render.bands, speed_lines: render.speed_lines };
  } catch (e) { /* render optional */ }
  files.model_toon_glb = await writeBinary(io, dir + '/model-toon.glb', exportGLB(model));
  files.toon_py = await writeText(io, dir + '/toon.py', v7ToonPython(model, {
    preset: info.id, bands, outline, outline_thickness: thickness,
    speed_lines: a.speed_lines, sky: a.sky || info.sky, ground: info.ground, rim: info.rim,
    wind: a.wind === true
  }));
  files.toon_json = await v6WriteJson(io, dir + '/toon.json', {
    format: 'blender-forge-toon', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), preset: info.id, label: info.label,
    bands, outline, outline_thickness: thickness, sky: a.sky || info.sky,
    ground: info.ground, rim: info.rim, speed_lines: renderInfo ? renderInfo.speed_lines : false,
    bloom: a.bloom !== false && info.bloom, grade: info.grade,
    triangles: model.triangles, groups: model.groups.map((g) => g.name), render: renderInfo
  });
  files.toon_readme = await writeText(io, dir + '/README-TOON.txt', [
    'BLENDER FORGE — TOON & OUTLINE STUDIO',
    '='.repeat(48), '',
    'Preset  : ' + info.label + ' (' + info.id + ')',
    'Bands   : ' + bands,
    'Outline : ' + (outline ? thickness + ' m inverted hull' : 'off'),
    'Sky     : ' + (a.sky || info.sky),
    'Speeds  : ' + (renderInfo && renderInfo.speed_lines ? 'on' : 'off'),
    'Mesh    : ' + model.triangles + ' triangles',
    '', 'FILES',
    '  model-toon.glb  Toon model with outline geometry.',
    '  toon.py         Blender scene: cel shader, outline, sky, bloom, speed lines.',
    '  render-toon.png Cel-shaded preview.',
    '  toon.json       Shader settings and preset data.',
    '', 'USAGE',
    '  1. Put model.glb and toon.py in the same folder.',
    '  2. Open toon.py in Blender 4.2+ and Run Script.',
    '  3. Render > Render Image or play the 120-frame wind preview.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  if (a.export_downloads !== false) {
    try { written.downloads = await exportDownloads(io, files, model); } catch (e) { /* optional */ }
  }
  const res = v5Result('blender_toon', model, { dir, files, downloads: written.downloads }, {
    toon: {
      preset: info.id, label: info.label, bands, outline, outline_thickness: thickness,
      sky: a.sky || info.sky, speed_lines: renderInfo ? renderInfo.speed_lines : false,
      render: renderInfo, model_glb: files.model_toon_glb
    }
  }, [
    'Open render-toon.png to preview the cel bands and outline.',
    'Run toon.py in Blender 4.2+ to get the same look in EEVEE with bloom and speed lines.',
    'Try preset shonen/ghibli/cyberpunk/pastel/manga, or set speed_lines:true.'
  ]);
  res.version = V7_VERSION;
  return res;
}
