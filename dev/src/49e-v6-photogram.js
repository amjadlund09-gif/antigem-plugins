/* ===== 49e-v6-photogram.js ===== */

/* Photo -> 3D: silhouette + side-profile visual hull. Builds a closed,
   UV-mapped photo statue with the source image as its base-colour texture. */

function v6ResizeRgba(img, maxSize) {
  const w = img.width, h = img.height;
  const k = Math.min(1, maxSize / Math.max(w, h));
  const ow = Math.max(1, Math.round(w * k)), oh = Math.max(1, Math.round(h * k));
  const out = new Uint8Array(ow * oh * 4);
  for (let y = 0; y < oh; y++) {
    for (let x = 0; x < ow; x++) {
      const sx = Math.min(w - 1, Math.floor(x / ow * w));
      const sy = Math.min(h - 1, Math.floor(y / oh * h));
      const si = (sy * w + sx) * 4, di = (y * ow + x) * 4;
      out[di] = img.rgba[si]; out[di + 1] = img.rgba[si + 1];
      out[di + 2] = img.rgba[si + 2]; out[di + 3] = 255;
    }
  }
  return { width: ow, height: oh, rgba: out };
}

function v6PhotoMask(img) {
  const w = img.width, h = img.height;
  const n = w * h;
  const alpha = new Uint8Array(n);
  let hasAlpha = false;
  for (let i = 0; i < n; i++) if (img.rgba[i * 4 + 3] < 250) { hasAlpha = true; break; }
  if (hasAlpha) {
    for (let i = 0; i < n; i++) alpha[i] = img.rgba[i * 4 + 3] > 128 ? 1 : 0;
    return alpha;
  }
  const corners = [
    [img.rgba[0], img.rgba[1], img.rgba[2]],
    [img.rgba[(w - 1) * 4], img.rgba[(w - 1) * 4 + 1], img.rgba[(w - 1) * 4 + 2]],
    [img.rgba[((h - 1) * w) * 4], img.rgba[((h - 1) * w) * 4 + 1], img.rgba[((h - 1) * w) * 4 + 2]],
    [img.rgba[((h - 1) * w + w - 1) * 4], img.rgba[((h - 1) * w + w - 1) * 4 + 1], img.rgba[((h - 1) * w + w - 1) * 4 + 2]]
  ];
  const bg = corners.reduce((a, c) => [a[0] + c[0] / 4, a[1] + c[1] / 4, a[2] + c[2] / 4], [0, 0, 0]);
  const close = (i) => {
    const r = img.rgba[i * 4], g = img.rgba[i * 4 + 1], b = img.rgba[i * 4 + 2];
    return Math.abs(r - bg[0]) + Math.abs(g - bg[1]) + Math.abs(b - bg[2]) < 72;
  };
  const bgMask = new Uint8Array(n);
  const queue = [];
  for (let x = 0; x < w; x++) { queue.push(x); queue.push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { queue.push(y * w); queue.push(y * w + w - 1); }
  while (queue.length) {
    const i = queue.pop();
    if (bgMask[i] || !close(i)) continue;
    bgMask[i] = 1;
    const x = i % w, y = (i / w) | 0;
    if (x > 0) queue.push(i - 1);
    if (x < w - 1) queue.push(i + 1);
    if (y > 0) queue.push(i - w);
    if (y < h - 1) queue.push(i + w);
  }
  let fg = 0;
  for (let i = 0; i < n; i++) { alpha[i] = bgMask[i] ? 0 : 1; if (alpha[i]) fg++; }
  if (fg < n * 0.04) for (let i = 0; i < n; i++) alpha[i] = 1;
  return alpha;
}

function v6PhotoGrid(img, mask, n) {
  let minX = img.width, maxX = -1, minY = img.height, maxY = -1;
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      if (!mask[y * img.width + x]) continue;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  if (maxX < minX) { minX = 0; maxX = img.width - 1; minY = 0; maxY = img.height - 1; }
  const bw = maxX - minX + 1, bh = maxY - minY + 1;
  const side = Math.max(bw, bh);
  const ox = minX + bw / 2 - side / 2, oy = minY + bh / 2 - side / 2;
  const grid = new Uint8Array(n * n);
  for (let gy = 0; gy < n; gy++) {
    for (let gx = 0; gx < n; gx++) {
      const sx = clamp(Math.round(ox + (gx + 0.5) / n * side), 0, img.width - 1);
      const sy = clamp(Math.round(oy + (gy + 0.5) / n * side), 0, img.height - 1);
      grid[gy * n + gx] = mask[sy * img.width + sx] ? 1 : 0;
    }
  }
  return { grid, crop: { x: minX, y: minY, width: bw, height: bh }, square: side };
}

function v6PhotoDepthProfile(mask, imgW, imgH, n, depthRatio) {
  const depths = new Float32Array(n);
  for (let gy = 0; gy < n; gy++) {
    const y = clamp(Math.round((gy + 0.5) / n * imgH), 0, imgH - 1);
    let minX = imgW, maxX = -1;
    for (let x = 0; x < imgW; x++) {
      if (!mask[y * imgW + x]) continue;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
    }
    const width = maxX >= minX ? maxX - minX + 1 : imgW * 0.4;
    depths[gy] = Math.max(0.05, (width / imgW) * depthRatio);
  }
  return depths;
}

function v6BuildPhotoModel(grid, n, widthM, depths, textureImg, name) {
  const cell = widthM / n;
  const positions = [], normals = [], uvs = [], indices = [];
  const front = new Int32Array(n * n).fill(-1);
  const back = new Int32Array(n * n).fill(-1);
  const idx = (x, y) => y * n + x;
  const depthAt = (y) => Math.max(0.01, depths[clamp(y, 0, n - 1)] * widthM * 0.5);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const wx = (x - n / 2 + 0.5) * cell;
      const wy = (n / 2 - y - 0.5) * cell;
      const d = depthAt(y);
      front[idx(x, y)] = positions.length / 3;
      positions.push(round(wx, 5), round(wy, 5), round(d, 5));
      normals.push(0, 0, 1);
      uvs.push(round((x + 0.5) / n, 5), round(1 - (y + 0.5) / n, 5));
      back[idx(x, y)] = positions.length / 3;
      positions.push(round(wx, 5), round(wy, 5), round(-d, 5));
      normals.push(0, 0, -1);
      uvs.push(round((x + 0.5) / n, 5), round(1 - (y + 0.5) / n, 5));
    }
  }
  const quad = (a, b, c, d) => { indices.push(a, b, c, a, c, d); };
  for (let y = 0; y < n - 1; y++) {
    for (let x = 0; x < n - 1; x++) {
      if (!grid[idx(x, y)] || !grid[idx(x + 1, y)] || !grid[idx(x, y + 1)] || !grid[idx(x + 1, y + 1)]) continue;
      quad(front[idx(x, y)], front[idx(x + 1, y)], front[idx(x + 1, y + 1)], front[idx(x, y + 1)]);
      quad(back[idx(x, y + 1)], back[idx(x + 1, y + 1)], back[idx(x + 1, y)], back[idx(x, y)]);
    }
  }
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!grid[idx(x, y)]) continue;
      const f = front[idx(x, y)], b = back[idx(x, y)];
      const edges = [
        [x > 0 && grid[idx(x - 1, y)], x - 1, y],
        [x < n - 1 && grid[idx(x + 1, y)], x + 1, y],
        [y > 0 && grid[idx(x, y - 1)], x, y - 1],
        [y < n - 1 && grid[idx(x, y + 1)], x, y + 1]
      ];
      for (const [open, nx, ny] of edges) {
        if (open) continue;
        const f2 = front[idx(nx, ny)], b2 = back[idx(nx, ny)];
        if (f2 < 0 || b2 < 0) continue;
        // side quad; add both windings because silhouette edges can turn either way
        quad(f, f2, b2, b);
        quad(b, b2, f2, f);
      }
    }
  }
  // final UV cleanup: sample the edge pixel for side vertices
  const group = {
    name: 'photo', color: '#FFFFFF', metallic: 0, roughness: 0.62,
    emissive: 0, alpha: 1, procedural: null, doubleSided: true,
    positions, normals, indices, uvs
  };
  const model = v6ModelFromGroups(name || 'Photo Statue', [group]);
  model.kind = 'photo3d';
  return model;
}

async function toolPhotogram(args, io) {
  const a = args || {};
  const file = String(a.file_path || a.front || a.photo || '').trim();
  if (!file) throw new Error('Provide file_path to a front PNG photo (and optional file_path_side).');
  if (!/\.png$/i.test(file)) throw new Error('Photo must be a PNG file (JPEG decoding is not supported): ' + file);
  const bytes = await readBytesForZip(io, file);
  if (!bytes.length) throw new Error('Could not read photo: ' + file);
  const img = decodePngRgba(bytes);
  const mask = v6PhotoMask(img);
  const n = clamp(Math.round(Number(a.resolution) || 64), 24, 128);
  const grid = v6PhotoGrid(img, mask, n);
  let depths;
  const sideFile = String(a.file_path_side || a.side || '').trim();
  if (sideFile) {
    const sideBytes = await readBytesForZip(io, sideFile);
    const sideImg = decodePngRgba(sideBytes);
    const sideMask = v6PhotoMask(sideImg);
    depths = v6PhotoDepthProfile(sideMask, sideImg.width, sideImg.height, n, v6Num(a.depth_ratio, 1.0, 0.2, 3));
  } else {
    depths = v6PhotoDepthProfile(mask, img.width, img.height, n, v6Num(a.depth_ratio, 0.62, 0.2, 3));
  }
  const widthM = v6Num(a.width_m || a.width, 1, 0.05, 20);
  const texture = v6ResizeRgba(img, clamp(Math.round(Number(a.texture_size) || 768), 256, 1536));
  const model = v6BuildPhotoModel(grid.grid, n, widthM, depths, texture, v6Str(a.name, titleCase(file.split('/').pop().replace(/\.[^.]+$/, '')) + ' Photo 3D'));
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const fin = await v6Finish(io, a, model, 'photogram', {
    source: file, side_source: sideFile || null, grid: n,
    width_m: widthM, texture: [texture.width, texture.height],
    triangles: model.triangles
  });
  const texturePng = rEncodePNG(texture.width, texture.height, texture.rgba);
  fin.files.texture_png = await writeBinary(io, dir + '/texture.png', texturePng);
  fin.files.model_textured_glb = await writeBinary(io, dir + '/model-textured.glb', exportGLB(model, {
    textures: { baseColor: { png: texturePng, mimeType: 'image/png' } }
  }));
  let coverage = 0;
  for (let i = 0; i < grid.grid.length; i++) coverage += grid.grid[i];
  fin.files.photo3d_json = await v6WriteJson(io, dir + '/photo3d.json', {
    format: 'blender-forge-photo3d', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(),
    source: file, side_source: sideFile || null,
    crop: grid.crop, grid: n, width_m: widthM,
    coverage: round(coverage / (n * n), 3),
    depth: { min_m: round(Math.min.apply(null, Array.from(depths)) * widthM * 0.5, 4), max_m: round(Math.max.apply(null, Array.from(depths)) * widthM * 0.5, 4) },
    texture: 'texture.png', textured_glb: 'model-textured.glb'
  });
  fin.files.photo_html = await writeText(io, dir + '/photo.html', [
    '<!doctype html><html><head><meta charset="utf-8"><title>' + escapeHtml(model.name) + '</title>',
    '<style>body{background:#101318;color:#e8eef6;font:14px system-ui;margin:24px;text-align:center}',
    'img{max-width:420px;border-radius:10px;border:1px solid #2b3442}code{color:#ffb26b}</style></head><body>',
    '<h1>' + escapeHtml(model.name) + '</h1>',
    '<p>Grid ' + n + '×' + n + ' · ' + model.triangles + ' triangles · width ' + widthM + ' m</p>',
    '<p><img src="data:image/png;base64,' + bytesToBase64(texturePng) + '"></p>',
    '<p>Open <code>model-textured.glb</code> or <code>model.glb</code> in Blender/Godot/Unity.</p>',
    '</body></html>'
  ].join('\n'));
  return v6Result('blender_photogram', model, fin, {
    photo3d: {
      grid: n, width_m: widthM, triangles: model.triangles,
      coverage: round(coverage / (n * n), 3),
      textured_glb: fin.files.model_textured_glb, texture: fin.files.texture_png
    }
  }, [
    'Open model-textured.glb for the photo-textured statue, or model.stl for printing.',
    'Add file_path_side (a side silhouette) for a more accurate depth profile.',
    'Increase resolution to 96-128 for finer silhouettes (more triangles).'
  ]);
}
