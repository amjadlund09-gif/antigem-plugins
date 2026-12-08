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

function v6BuildPhotoModel(grid, n, widthM, depths, textureImg, name, opts) {
  const o = opts || {};
  const cell = widthM / n;
  const atlas = !!o.atlas;
  const positions = [], normals = [], uvs = [], indices = [];
  const front = new Int32Array(n * n).fill(-1);
  const back = new Int32Array(n * n).fill(-1);
  const idx = (x, y) => y * n + x;
  const frontDepthAt = (y) => Math.max(0.01, depths[clamp(y, 0, n - 1)] * widthM * 0.5);
  const backDepthAt = (y) => Math.max(0.01, (o.backDepths ? o.backDepths[clamp(y, 0, n - 1)] : depths[clamp(y, 0, n - 1)]) * widthM * 0.5);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const wx = (x - n / 2 + 0.5) * cell;
      const wy = (n / 2 - y - 0.5) * cell;
      const d = frontDepthAt(y), db = backDepthAt(y);
      const u = round((x + 0.5) / n, 5);
      const vFront = atlas ? round(0.5 + (1 - (y + 0.5) / n) * 0.5, 5) : round(1 - (y + 0.5) / n, 5);
      const vBack = atlas ? round((1 - (y + 0.5) / n) * 0.5, 5) : round(1 - (y + 0.5) / n, 5);
      front[idx(x, y)] = positions.length / 3;
      positions.push(round(wx, 5), round(wy, 5), round(d, 5));
      normals.push(0, 0, 1);
      uvs.push(u, vFront);
      back[idx(x, y)] = positions.length / 3;
      positions.push(round(wx, 5), round(wy, 5), round(-db, 5));
      normals.push(0, 0, -1);
      uvs.push(u, vBack);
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

function v7PhotoFillHoles(mask, w, h) {
  const n = w * h;
  const outside = new Uint8Array(n);
  const stack = [];
  const push = (i) => { if (!outside[i] && !mask[i]) { outside[i] = 1; stack.push(i); } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (stack.length) {
    const i = stack.pop();
    const x = i % w, y = (i / w) | 0;
    if (x > 0) push(i - 1);
    if (x < w - 1) push(i + 1);
    if (y > 0) push(i - w);
    if (y < h - 1) push(i + w);
  }
  let filled = 0;
  for (let i = 0; i < n; i++) {
    if (!mask[i] && !outside[i]) { mask[i] = 1; filled++; }
  }
  return filled;
}

function v7PhotoCleanGrid(grid, n, minCells) {
  const seen = new Uint8Array(n * n);
  let removed = 0;
  const limit = Math.max(3, Math.round(minCells || n * n * 0.002));
  for (let start = 0; start < n * n; start++) {
    if (!grid[start] || seen[start]) continue;
    const cells = [];
    const stack = [start];
    seen[start] = 1;
    while (stack.length) {
      const i = stack.pop();
      cells.push(i);
      const x = i % n, y = (i / n) | 0;
      if (x > 0 && grid[i - 1] && !seen[i - 1]) { seen[i - 1] = 1; stack.push(i - 1); }
      if (x < n - 1 && grid[i + 1] && !seen[i + 1]) { seen[i + 1] = 1; stack.push(i + 1); }
      if (y > 0 && grid[i - n] && !seen[i - n]) { seen[i - n] = 1; stack.push(i - n); }
      if (y < n - 1 && grid[i + n] && !seen[i + n]) { seen[i + n] = 1; stack.push(i + n); }
    }
    if (cells.length < limit) {
      for (const i of cells) grid[i] = 0;
      removed += cells.length;
    }
  }
  return removed;
}

function v7PhotoSquare(img, size) {
  const out = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const sy = Math.min(img.height - 1, Math.floor(y / size * img.height));
    for (let x = 0; x < size; x++) {
      const sx = Math.min(img.width - 1, Math.floor(x / size * img.width));
      const si = (sy * img.width + sx) * 4, di = (y * size + x) * 4;
      out[di] = img.rgba[si]; out[di + 1] = img.rgba[si + 1];
      out[di + 2] = img.rgba[si + 2]; out[di + 3] = 255;
    }
  }
  return { width: size, height: size, rgba: out };
}

function v7PhotoAtlas(frontImg, backImg, size) {
  const f = v7PhotoSquare(frontImg, size);
  const b = v7PhotoSquare(backImg, size);
  const w = size, h = size * 2;
  const rgba = new Uint8Array(w * h * 4);
  rgba.set(f.rgba, 0);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const si = (y * size + (size - 1 - x)) * 4;
      const di = ((size + y) * size + x) * 4;
      rgba[di] = b.rgba[si]; rgba[di + 1] = b.rgba[si + 1];
      rgba[di + 2] = b.rgba[si + 2]; rgba[di + 3] = 255;
    }
  }
  return { width: w, height: h, rgba };
}

function v7PhotoQuality(a) {
  const q = String(a.quality || 'standard').toLowerCase();
  const preset = {
    draft: 40, fast: 48, standard: 64, high: 96, ultra: 128
  }[q];
  let n = clamp(Math.round(Number(a.resolution) || preset || 64), 24, 128);
  const decimate = v6Num(a.decimate, 0, 0, 0.75);
  if (decimate > 0) n = Math.max(24, Math.round(n * (1 - decimate)));
  return { quality: q, n, decimate };
}

async function toolPhotogram(args, io) {
  const a = args || {};
  const file = String(a.file_path || a.front || a.photo || '').trim();
  if (!file) throw new Error('Provide file_path to a front PNG photo (and optional file_path_side / file_path_back).');
  if (!/\.png$/i.test(file)) throw new Error('Photo must be a PNG file (JPEG decoding is not supported): ' + file);
  const sideFile = String(a.file_path_side || a.side || '').trim();
  const backFile = String(a.file_path_back || a.back || '').trim();
  for (const p of [sideFile, backFile]) {
    if (p && !/\.png$/i.test(p)) throw new Error('Photo must be a PNG file (JPEG decoding is not supported): ' + p);
  }
  const bytes = await readBytesForZip(io, file);
  if (!bytes.length) throw new Error('Could not read photo: ' + file);
  const img = decodePngRgba(bytes);
  let sideImg = null, backImg = null;
  if (sideFile) {
    const sideBytes = await readBytesForZip(io, sideFile);
    if (!sideBytes.length) throw new Error('Could not read side photo: ' + sideFile);
    sideImg = decodePngRgba(sideBytes);
  }
  if (backFile) {
    const backBytes = await readBytesForZip(io, backFile);
    if (!backBytes.length) throw new Error('Could not read back photo: ' + backFile);
    backImg = decodePngRgba(backBytes);
  }

  const quality = v7PhotoQuality(a);
  const n = quality.n;
  const mask = v6PhotoMask(img);
  const fillHoles = a.fill_holes !== false;
  const holesFilled = fillHoles ? v7PhotoFillHoles(mask, img.width, img.height) : 0;
  const grid = v6PhotoGrid(img, mask, n);
  const cleanup = a.cleanup !== false;
  const islandsRemoved = cleanup ? v7PhotoCleanGrid(grid.grid, n, a.min_island_cells) : 0;

  const frontProfile = v6PhotoDepthProfile(mask, img.width, img.height, n, 1);
  let backProfile = null;
  if (backImg) {
    const backMask = v6PhotoMask(backImg);
    if (fillHoles) v7PhotoFillHoles(backMask, backImg.width, backImg.height);
    backProfile = v6PhotoDepthProfile(backMask, backImg.width, backImg.height, n, 1);
  }
  const depthRatio = v6Num(a.depth_ratio, sideImg ? 1.0 : 0.62, 0.2, 3);
  const depths = new Float32Array(n);
  const backDepths = new Float32Array(n);
  let depthSource = backProfile ? 'front+back' : 'front';
  if (sideImg) {
    const sideMask = v6PhotoMask(sideImg);
    if (fillHoles) v7PhotoFillHoles(sideMask, sideImg.width, sideImg.height);
    const sideProfile = v6PhotoDepthProfile(sideMask, sideImg.width, sideImg.height, n, depthRatio);
    for (let i = 0; i < n; i++) {
      const f = Math.max(0.001, frontProfile[i]);
      const b = backProfile ? Math.max(0.001, backProfile[i]) : f;
      const total = sideProfile[i];
      depths[i] = total * (f / (f + b));
      backDepths[i] = total * (b / (f + b));
    }
    depthSource = backProfile ? 'front+side+back' : 'front+side';
  } else if (backProfile) {
    for (let i = 0; i < n; i++) {
      depths[i] = frontProfile[i] * depthRatio;
      backDepths[i] = backProfile[i] * depthRatio;
    }
  } else {
    for (let i = 0; i < n; i++) {
      depths[i] = frontProfile[i] * depthRatio;
      backDepths[i] = depths[i];
    }
  }

  const cropAspect = grid.crop.width / Math.max(1, grid.crop.height);
  let widthM, autoScaled = false;
  if (a.width_m != null || a.width != null) {
    widthM = v6Num(a.width_m || a.width, 1, 0.05, 20);
  } else {
    const targetHeight = v6Num(a.target_height_m, 1.75, 0.2, 10);
    widthM = clamp(targetHeight * cropAspect, 0.05, 20);
    autoScaled = true;
  }

  const textureSize = clamp(Math.round(Number(a.texture_size) || 768), 256, 1536);
  const atlas = !!backImg;
  const frontTexture = v6ResizeRgba(img, textureSize);
  const texture = atlas
    ? v7PhotoAtlas(img, backImg, Math.min(textureSize, 1024))
    : frontTexture;
  const model = v6BuildPhotoModel(grid.grid, n, widthM, depths, texture,
    v6Str(a.name, titleCase(file.split('/').pop().replace(/\.[^.]+$/, '')) + ' Photo 3D'),
    { backDepths, atlas });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const fin = await v6Finish(io, a, model, 'photogram', {
    source: file, side_source: sideFile || null, back_source: backFile || null, grid: n,
    width_m: widthM, auto_scaled: autoScaled, texture: [texture.width, texture.height],
    depth_source: depthSource, holes_filled: holesFilled, islands_removed: islandsRemoved,
    triangles: model.triangles
  });
  const texturePng = rEncodePNG(texture.width, texture.height, texture.rgba);
  fin.files.texture_png = await writeBinary(io, dir + '/texture.png', texturePng);
  fin.files.model_textured_glb = await writeBinary(io, dir + '/model-textured.glb', exportGLB(model, {
    textures: { baseColor: { png: texturePng, mimeType: 'image/png' } }
  }));
  let coverage = 0;
  for (let i = 0; i < grid.grid.length; i++) coverage += grid.grid[i];
  let maxDepth = 0, minDepth = Infinity;
  for (let i = 0; i < n; i++) {
    const total = depths[i] + backDepths[i];
    if (total > maxDepth) maxDepth = total;
    if (total < minDepth) minDepth = total;
  }
  if (!Number.isFinite(minDepth)) minDepth = 0;
  fin.files.photo3d_json = await v6WriteJson(io, dir + '/photo3d.json', {
    format: 'blender-forge-photo3d', version: 2, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(),
    source: file, side_source: sideFile || null, back_source: backFile || null,
    views: [file, sideFile, backFile].filter(Boolean).length,
    depth_source: depthSource,
    crop: grid.crop, grid: n, quality: quality.quality, decimate: quality.decimate,
    width_m: round(widthM, 4), auto_scaled: autoScaled,
    coverage: round(coverage / (n * n), 3),
    cleanup: { enabled: cleanup, islands_removed: islandsRemoved },
    fill_holes: { enabled: fillHoles, pixels_filled: holesFilled },
    depth: { min_m: round(minDepth * widthM * 0.5, 4), max_m: round(maxDepth * widthM * 0.5, 4) },
    texture: atlas ? 'texture.png (front/back atlas)' : 'texture.png',
    textured_glb: 'model-textured.glb'
  });
  fin.files.photo_readme = await writeText(io, dir + '/README-PHOTO3D.txt', [
    'BLENDER FORGE — MULTI-VIEW PHOTO TO 3D',
    '='.repeat(48), '',
    'Front   : ' + file,
    'Side    : ' + (sideFile || 'not supplied'),
    'Back    : ' + (backFile || 'not supplied'),
    'Depth   : ' + depthSource,
    'Grid    : ' + n + ' x ' + n + ' · ' + model.triangles + ' triangles',
    'Width   : ' + widthM.toFixed(3) + ' m' + (autoScaled ? ' (auto from height)' : ''),
    'Holes   : ' + holesFilled + ' mask pixels filled · islands removed: ' + islandsRemoved,
    'Texture : ' + (atlas ? 'front/back atlas ' : 'front ') + texture.width + 'x' + texture.height,
    '', 'FILES',
    '  model-textured.glb  Closed photo statue with projected texture.',
    '  model.glb           Untextured geometry (STL-friendly).',
    '  model.stl           Print-ready mesh.',
    '  texture.png         Front/back texture atlas.',
    '  photo3d.json        Sources, depth profile and cleanup stats.',
    '', 'USAGE',
    '  Open model-textured.glb in Blender/Godot/Unity/Three.js, or slice model.stl.',
    '  Add file_path_side for depth and file_path_back for a real back texture.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  fin.files.photo_html = await writeText(io, dir + '/photo.html', [
    '<!doctype html><html><head><meta charset="utf-8"><title>' + escapeHtml(model.name) + '</title>',
    '<style>body{background:#101318;color:#e8eef6;font:14px system-ui;margin:24px;text-align:center}',
    'img{max-width:420px;border-radius:10px;border:1px solid #2b3442}code{color:#ffb26b}</style></head><body>',
    '<h1>' + escapeHtml(model.name) + '</h1>',
    '<p>Grid ' + n + '×' + n + ' · ' + model.triangles + ' triangles · width ' + widthM.toFixed(2) + ' m</p>',
    '<p>Views: front' + (sideFile ? ' + side' : '') + (backFile ? ' + back' : '') + ' · depth: ' + depthSource + '</p>',
    '<p><img src="data:image/png;base64,' + bytesToBase64(texturePng) + '"></p>',
    '<p>Open <code>model-textured.glb</code> or <code>model.glb</code> in Blender/Godot/Unity.</p>',
    '</body></html>'
  ].join('\n'));
  const res = v6Result('blender_photogram', model, fin, {
    photo3d: {
      grid: n, width_m: round(widthM, 3), auto_scaled: autoScaled,
      triangles: model.triangles, coverage: round(coverage / (n * n), 3),
      views: [file, sideFile, backFile].filter(Boolean).length,
      depth_source: depthSource, holes_filled: holesFilled,
      islands_removed: islandsRemoved, quality: quality.quality,
      textured_glb: fin.files.model_textured_glb, texture: fin.files.texture_png
    }
  }, [
    'Open model-textured.glb for the multi-view photo statue, or model.stl for printing.',
    'Add file_path_side for depth and file_path_back for a front/back texture atlas.',
    'Use quality:"draft"|"high"|"ultra", or decimate:0.35 to reduce triangles.'
  ]);
  res.version = V7_VERSION;
  return res;
}
