/* ===== 49b-v6-materialscan.js ===== */

/* Material Scanner: turns a photo into a seamless PBR material (albedo,
   normal, roughness, AO, height, ORM), a Blender material and a textured
   preview sphere. Optionally applies the material to an existing model. */

function v6SampleMirror(img, u, v) {
  const w = img.width, h = img.height;
  let x = Math.floor(((u % 1) + 1) % 1 * w * 2);
  let y = Math.floor(((v % 1) + 1) % 1 * h * 2);
  if (x >= w) x = 2 * w - 1 - x;
  if (y >= h) y = 2 * h - 1 - y;
  x = clamp(x, 0, w - 1); y = clamp(y, 0, h - 1);
  const i = (y * w + x) * 4;
  return [img.rgba[i], img.rgba[i + 1], img.rgba[i + 2], img.rgba[i + 3]];
}

function v6ScanTile(img, size, strength) {
  const rgba = new Uint8Array(size * size * 4);
  const lum = new Float32Array(size * size);
  const k = clamp(Number(strength) || 1, 0.1, 3);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const c = v6SampleMirror(img, x / size, y / size);
      const l = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
      const i = (y * size + x) * 4;
      rgba[i] = clamp(Math.round((c[0] / 255 - 0.5) * k * 255 + 127.5), 0, 255);
      rgba[i + 1] = clamp(Math.round((c[1] / 255 - 0.5) * k * 255 + 127.5), 0, 255);
      rgba[i + 2] = clamp(Math.round((c[2] / 255 - 0.5) * k * 255 + 127.5), 0, 255);
      rgba[i + 3] = 255;
      lum[y * size + x] = l;
    }
  }
  return { rgba, lum };
}

function v6BoxBlurGray(src, w, h, radius) {
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  const r = clamp(Math.round(radius || 1), 1, 8);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0, n = 0;
      for (let dx = -r; dx <= r; dx++) {
        const xx = clamp(x + dx, 0, w - 1);
        sum += src[y * w + xx]; n++;
      }
      tmp[y * w + x] = sum / n;
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0, n = 0;
      for (let dy = -r; dy <= r; dy++) {
        const yy = clamp(y + dy, 0, h - 1);
        sum += tmp[yy * w + x]; n++;
      }
      out[y * w + x] = sum / n;
    }
  }
  return out;
}

function v6NormalFromHeight(lum, size, strength) {
  const blur = v6BoxBlurGray(lum, size, size, 1);
  const rgba = new Uint8Array(size * size * 4);
  const s = clamp(Number(strength) || 2.4, 0.2, 8);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const l = blur[y * size + clamp(x - 1, 0, size - 1)];
      const r = blur[y * size + clamp(x + 1, 0, size - 1)];
      const u = blur[clamp(y - 1, 0, size - 1) * size + x];
      const d = blur[clamp(y + 1, 0, size - 1) * size + x];
      const nx = (l - r) * s;
      const ny = (u - d) * s;
      const nz = 1;
      const len = Math.hypot(nx, ny, nz) || 1;
      const i = (y * size + x) * 4;
      rgba[i] = Math.round((nx / len * 0.5 + 0.5) * 255);
      rgba[i + 1] = Math.round((ny / len * 0.5 + 0.5) * 255);
      rgba[i + 2] = Math.round((nz / len * 0.5 + 0.5) * 255);
      rgba[i + 3] = 255;
    }
  }
  return rgba;
}

function v6GrayPng(values, size, scale) {
  const rgba = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const v = clamp(Math.round(values[i] * 255 * (scale == null ? 1 : scale)), 0, 255);
    rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = v;
    rgba[i * 4 + 3] = 255;
  }
  return rgba;
}

function v6OrmPng(ao, rough, size, metallic) {
  const rgba = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    rgba[i * 4] = clamp(Math.round(ao[i] * 255), 0, 255);
    rgba[i * 4 + 1] = clamp(Math.round(rough[i] * 255), 0, 255);
    rgba[i * 4 + 2] = clamp(Math.round((metallic || 0) * 255), 0, 255);
    rgba[i * 4 + 3] = 255;
  }
  return rgba;
}

function v6DominantColors(rgba, size, count) {
  const bins = new Map();
  for (let i = 0; i < size * size; i++) {
    const r = rgba[i * 4] >> 5, g = rgba[i * 4 + 1] >> 5, b = rgba[i * 4 + 2] >> 5;
    const k = r + ',' + g + ',' + b;
    const e = bins.get(k) || { n: 0, r: 0, g: 0, b: 0 };
    e.n++; e.r += rgba[i * 4]; e.g += rgba[i * 4 + 1]; e.b += rgba[i * 4 + 2];
    bins.set(k, e);
  }
  return Array.from(bins.values()).sort((a, b) => b.n - a.n).slice(0, count || 5).map((e) => ({
    color: rgbToHex([e.r / e.n / 255, e.g / e.n / 255, e.b / e.n / 255]),
    share: round(e.n / (size * size), 3)
  }));
}

function v6SeamScore(rgba, size) {
  let edge = 0, total = 0;
  for (let y = 0; y < size; y++) {
    for (let c = 0; c < 3; c++) {
      edge += Math.abs(rgba[(y * size) * 4 + c] - rgba[(y * size + size - 1) * 4 + c]);
      total += 255;
    }
  }
  for (let x = 0; x < size; x++) {
    for (let c = 0; c < 3; c++) {
      edge += Math.abs(rgba[x * 4 + c] - rgba[((size - 1) * size + x) * 4 + c]);
      total += 255;
    }
  }
  return round(1 - clamp(edge / Math.max(1, total), 0, 1), 3);
}

function v6MaterialPython(name, maps) {
  const lines = [
    'import bpy, os',
    '# Blender Forge material scanner output.',
    'base = os.path.dirname(os.path.abspath(__file__))',
    'mat = bpy.data.materials.new("BF_' + String(name).replace(/"/g, '') + '")',
    'mat.use_nodes = True',
    'nt = mat.node_tree',
    'nt.nodes.clear()',
    'out = nt.nodes.new("ShaderNodeOutputMaterial")',
    'out.location = (520, 0)',
    'bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")',
    'bsdf.location = (220, 0)',
    'nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])',
    'def img(path, colorspace):',
    '    n = nt.nodes.new("ShaderNodeTexImage")',
    '    n.image = bpy.data.images.load(os.path.join(base, path))',
    '    n.image.colorspace_settings.name = colorspace',
    '    return n',
    'albedo = img("albedo.png", "sRGB")',
    'normal = img("normal.png", "Non-Color")',
    'rough = img("roughness.png", "Non-Color")',
    'ao = img("ao.png", "Non-Color")',
    'normal_map = nt.nodes.new("ShaderNodeNormalMap")',
    'normal_map.location = (0, -260)',
    'nt.links.new(normal.outputs["Color"], normal_map.inputs["Color"])',
    'nt.links.new(albedo.outputs["Color"], bsdf.inputs["Base Color"])',
    'nt.links.new(normal_map.outputs["Normal"], bsdf.inputs["Normal"])',
    'nt.links.new(rough.outputs["Color"], bsdf.inputs["Roughness"])',
    'if "Metallic" in bsdf.inputs: bsdf.inputs["Metallic"].default_value = ' + String(maps.metallic || 0),
    'try:',
    '    nt.links.new(ao.outputs["Color"], bsdf.inputs["Base Color"])',
    'except Exception:',
    '    pass',
    '# Add a preview sphere if the scene has no mesh.',
    'if not any(o.type == "MESH" for o in bpy.data.objects):',
    '    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=1)',
    '    obj = bpy.context.active_object',
    '    obj.data.materials.append(mat)',
    'print("Blender Forge material ready:", mat.name)',
    ''
  ];
  return lines.join('\n');
}

async function toolMaterialScan(args, io) {
  const a = args || {};
  const file = String(a.file_path || a.image || a.photo || '').trim();
  if (!file) throw new Error('Provide file_path to a PNG photo to scan into a PBR material.');
  if (!/\.png$/i.test(file)) throw new Error('Photo must be a PNG file (JPEG decoding is not supported): ' + file);
  const bytes = await readBytesForZip(io, file);
  if (!bytes.length) throw new Error('Could not read photo: ' + file);
  const img = decodePngRgba(bytes);
  const size = clamp(Math.round(Number(a.tile_size || a.size) || 512), 128, 1024);
  const strength = v6Num(a.contrast || a.strength, 1.05, 0.2, 2.5);
  const metallic = v6Num(a.metallic, 0, 0, 1);
  const roughBias = v6Num(a.roughness, 0.55, 0.05, 0.98);
  const tile = v6ScanTile(img, size, strength);
  const blur = v6BoxBlurGray(tile.lum, size, size, 3);
  const rough = new Float32Array(size * size);
  const ao = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) {
    const l = tile.lum[i];
    const local = Math.abs(l - blur[i]);
    rough[i] = clamp(roughBias + local * 1.8, 0.05, 0.98);
    ao[i] = clamp(0.55 + 0.45 * (l / Math.max(0.001, blur[i])), 0.25, 1);
  }
  const albedoPng = rEncodePNG(size, size, tile.rgba);
  const normalPng = rEncodePNG(size, size, v6NormalFromHeight(tile.lum, size, a.normal_strength || 2.6));
  const roughPng = rEncodePNG(size, size, v6GrayPng(rough, size));
  const aoPng = rEncodePNG(size, size, v6GrayPng(ao, size));
  const heightPng = rEncodePNG(size, size, v6GrayPng(tile.lum, size));
  const ormPng = rEncodePNG(size, size, v6OrmPng(ao, rough, size, metallic));
  const name = v6Str(a.name, titleCase(file.split('/').pop().replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')) + ' Material');
  const model = v6ModelFromGroups(name, [v6UvSphereGroup(1, '#FFFFFF', { segments: 40, rings: 24 })]);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const fin = await v6Finish(io, a, model, 'materialscan', {
    source: file, image: [img.width, img.height], tile: [size, size],
    maps: ['albedo', 'normal', 'roughness', 'ao', 'height', 'orm'], metallic
  });
  fin.files.albedo_png = await writeBinary(io, dir + '/albedo.png', albedoPng);
  fin.files.normal_png = await writeBinary(io, dir + '/normal.png', normalPng);
  fin.files.roughness_png = await writeBinary(io, dir + '/roughness.png', roughPng);
  fin.files.ao_png = await writeBinary(io, dir + '/ao.png', aoPng);
  fin.files.height_png = await writeBinary(io, dir + '/height.png', heightPng);
  fin.files.orm_png = await writeBinary(io, dir + '/orm.png', ormPng);
  const preview = v6ModelFromGroups(name + ' Preview', [v6UvSphereGroup(1, '#FFFFFF', { segments: 48, rings: 28 })]);
  const previewGlb = exportGLB(preview, {
    textures: {
      baseColor: { png: albedoPng, mimeType: 'image/png' },
      normal: { png: normalPng, mimeType: 'image/png' },
      orm: { png: ormPng, mimeType: 'image/png' }
    }
  });
  fin.files.preview_glb = await writeBinary(io, dir + '/material-preview.glb', previewGlb);
  fin.files.material_python = await writeText(io, dir + '/material.py', v6MaterialPython(name, { metallic }));
  fin.files.material_mtl = await writeText(io, dir + '/material.mtl', [
    'newmtl ' + slugify(name),
    'Ka 1.000 1.000 1.000',
    'Kd 1.000 1.000 1.000',
    'Ks 0.100 0.100 0.100',
    'Ns ' + Math.round((1 - roughBias) * 900 + 10),
    'd 1.0',
    'illum 2',
    'map_Kd albedo.png',
    'map_Bump normal.png',
    ''
  ].join('\n'));
  const b64 = (png) => bytesToBase64(png);
  fin.files.swatch_html = await writeText(io, dir + '/material.html', [
    '<!doctype html><html><head><meta charset="utf-8"><title>' + escapeHtml(name) + '</title>',
    '<style>body{background:#101318;color:#e8eef6;font:14px system-ui;margin:24px}h1{font-size:20px}',
    '.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px}',
    'figure{margin:0;background:#181d25;border:1px solid #2b3442;border-radius:10px;padding:8px}',
    'img{width:100%;border-radius:6px;display:block}figcaption{margin-top:6px;color:#9fb0c4}</style></head><body>',
    '<h1>' + escapeHtml(name) + '</h1><p>Seamless PBR scan from ' + escapeHtml(file) + ' &middot; ' + size + 'px &middot; seam score ' + v6SeamScore(tile.rgba, size) + '</p><div class="grid">',
    ['albedo', 'normal', 'roughness', 'ao', 'height', 'orm'].map((m) => '<figure><img src="data:image/png;base64,' + b64(m === 'albedo' ? albedoPng : m === 'normal' ? normalPng : m === 'roughness' ? roughPng : m === 'ao' ? aoPng : m === 'height' ? heightPng : ormPng) + '"><figcaption>' + m.toUpperCase() + '.PNG</figcaption></figure>').join(''),
    '</div></body></html>'
  ].join('\n'));
  const analysis = {
    average_color: rgbToHex([
      tile.rgba.reduce((s, v, i) => s + (i % 4 === 0 ? v : 0), 0) / (size * size) / 255,
      tile.rgba.reduce((s, v, i) => s + (i % 4 === 1 ? v : 0), 0) / (size * size) / 255,
      tile.rgba.reduce((s, v, i) => s + (i % 4 === 2 ? v : 0), 0) / (size * size) / 255
    ]),
    seam_score: v6SeamScore(tile.rgba, size),
    dominant_colors: v6DominantColors(tile.rgba, size, 5),
    roughness_bias: round(roughBias, 3), metallic: round(metallic, 3)
  };
  fin.files.material_json = await v6WriteJson(io, dir + '/material.json', {
    format: 'blender-forge-material', version: 1, plugin_version: PLUGIN_VERSION,
    name, source: file, created_at: timestamp(), tile_size: size,
    maps: { albedo: 'albedo.png', normal: 'normal.png', roughness: 'roughness.png', ao: 'ao.png', height: 'height.png', orm: 'orm.png' },
    analysis, blender_python: 'material.py', mtl: 'material.mtl'
  });

  let applied = null;
  const applyPath = String(a.apply_model_path || a.model_path || '').trim();
  if (applyPath || a.apply_prompt) {
    const target = await v6Load({ model_path: applyPath || undefined, prompt: a.apply_prompt, kind: a.apply_kind }, io);
    const unwrapped = v6UnwrapModel(target.model);
    const textured = exportGLB(unwrapped, {
      textures: {
        baseColor: { png: albedoPng, mimeType: 'image/png' },
        normal: { png: normalPng, mimeType: 'image/png' },
        orm: { png: ormPng, mimeType: 'image/png' }
      }
    });
    fin.files.applied_glb = await writeBinary(io, dir + '/model-textured.glb', textured);
    applied = { name: unwrapped.name, triangles: unwrapped.triangles, file: fin.files.applied_glb };
  }
  return v6Result('blender_materialscan', model, fin, {
    material: { name, tile_size: size, maps: fin.files, analysis, applied }
  }, [
    'Open material.html to inspect all six maps, or material-preview.glb to see the PBR sphere.',
    'Run material.py in Blender for a ready node setup.',
    'Pass apply_model_path or apply_prompt to wrap an existing model in the scanned material.'
  ]);
}
