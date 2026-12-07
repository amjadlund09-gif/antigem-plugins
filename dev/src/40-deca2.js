/* ===== 40-deca2.js ===== */

/* Deca Pack 2 (v2.6.0): photo composite, panorama, waveform sculpture,
   snow globe, compare card, filament estimator, AR marker, diorama base. */

function seasonalRecipeId(date) {
  const d = date || new Date();
  const md = (d.getMonth() + 1) * 100 + d.getDate();
  if (md >= 1018 && md <= 1115) return 'showroom';
  if (md >= 301 && md <= 331) return 'toy';
  if (md >= 1201 && md <= 1231) return 'matte';
  if (md >= 401 && md <= 430) return 'showroom';
  if (md >= 701 && md <= 930) return 'matte';
  return 'cyberpunk';
}

function seasonalInfo(date) {
  const d = date || new Date();
  const md = (d.getMonth() + 1) * 100 + d.getDate();
  let season = 'Default';
  if (md >= 1018 && md <= 1115) season = 'Diwali window';
  else if (md >= 301 && md <= 331) season = 'Holi window';
  else if (md >= 1201) season = 'Christmas window';
  else if (md >= 401 && md <= 430) season = 'Eid window (approx)';
  else if (md >= 701 && md <= 930) season = 'Monsoon';
  return { season, recipe: seasonalRecipeId(d), date: d.toISOString().slice(0, 10) };
}

function fillRectPx(pixels, w, h, x, y, rw, rh, rgb, alpha) {
  const a = alpha == null ? 255 : clamp(Math.round(alpha), 0, 255);
  for (let yy = Math.max(0, Math.round(y)); yy < Math.min(h, Math.round(y + rh)); yy++) {
    for (let xx = Math.max(0, Math.round(x)); xx < Math.min(w, Math.round(x + rw)); xx++) {
      const i = (yy * w + xx) * 4;
      if (a >= 255) {
        pixels[i] = Math.round(rgb[0] * 255); pixels[i + 1] = Math.round(rgb[1] * 255); pixels[i + 2] = Math.round(rgb[2] * 255); pixels[i + 3] = 255;
      } else {
        const k = a / 255;
        pixels[i] = Math.round(pixels[i] * (1 - k) + rgb[0] * 255 * k);
        pixels[i + 1] = Math.round(pixels[i + 1] * (1 - k) + rgb[1] * 255 * k);
        pixels[i + 2] = Math.round(pixels[i + 2] * (1 - k) + rgb[2] * 255 * k);
        pixels[i + 3] = 255;
      }
    }
  }
}

function decodePngRgba(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < 8; i++) if (b[i] !== sig[i]) throw new Error('Not a PNG file');
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let width = 0, height = 0, bitDepth = 8, colorType = 6, interlace = 0;
  let palette = null;
  const idatParts = [];
  let at = 8;
  while (at + 8 <= b.length) {
    const len = dv.getUint32(at, false);
    const type = String.fromCharCode(b[at + 4], b[at + 5], b[at + 6], b[at + 7]);
    const start = at + 8;
    if (type === 'IHDR') {
      width = dv.getUint32(start, false);
      height = dv.getUint32(start + 4, false);
      bitDepth = b[start + 8]; colorType = b[start + 9]; interlace = b[start + 12];
    } else if (type === 'PLTE') palette = b.subarray(start, start + len);
    else if (type === 'IDAT') idatParts.push(b.subarray(start, start + len));
    else if (type === 'IEND') break;
    at = start + len + 4;
  }
  if (!width || !height || !idatParts.length) throw new Error('Bad PNG file');
  if (bitDepth !== 8) throw new Error('Only 8-bit PNGs are supported');
  if (interlace !== 0) throw new Error('Interlaced PNGs are not supported');
  const channelsMap = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
  const channels = channelsMap[colorType];
  if (!channels) throw new Error('Unsupported PNG colour type ' + colorType);
  const raw = zlibInflate(concatBytes(idatParts));
  const stride = width * channels;
  const recon = new Uint8Array(width * height * channels);
  const paeth = (a, b2, c) => {
    const p = a + b2 - c;
    const pa = Math.abs(p - a), pb = Math.abs(p - b2), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b2 : c;
  };
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)] || 0;
    const rowStart = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const filt = raw[rowStart + x] || 0;
      const a = x >= channels ? recon[y * stride + x - channels] : 0;
      const b2 = y > 0 ? recon[(y - 1) * stride + x] : 0;
      const c = y > 0 && x >= channels ? recon[(y - 1) * stride + x - channels] : 0;
      let pred = 0;
      if (filter === 1) pred = a;
      else if (filter === 2) pred = b2;
      else if (filter === 3) pred = Math.floor((a + b2) / 2);
      else if (filter === 4) pred = paeth(a, b2, c);
      recon[y * stride + x] = (filt + pred) & 255;
    }
  }
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let p = 0; p < width * height; p++) {
    const o = p * channels, t = p * 4;
    if (colorType === 0) { rgba[t] = rgba[t + 1] = rgba[t + 2] = recon[o]; rgba[t + 3] = 255; }
    else if (colorType === 3) {
      const idx = recon[o] * 3;
      rgba[t] = palette ? (palette[idx] || 0) : recon[o];
      rgba[t + 1] = palette ? (palette[idx + 1] || 0) : recon[o];
      rgba[t + 2] = palette ? (palette[idx + 2] || 0) : recon[o];
      rgba[t + 3] = 255;
    } else if (colorType === 4) { rgba[t] = rgba[t + 1] = rgba[t + 2] = recon[o]; rgba[t + 3] = recon[o + 1]; }
    else if (colorType === 2) { rgba[t] = recon[o]; rgba[t + 1] = recon[o + 1]; rgba[t + 2] = recon[o + 2]; rgba[t + 3] = 255; }
    else { rgba[t] = recon[o]; rgba[t + 1] = recon[o + 1]; rgba[t + 2] = recon[o + 2]; rgba[t + 3] = recon[o + 3]; }
  }
  return { width, height, rgba };
}

function decodeWav(bytes, barsWanted) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const tag = (o) => String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);
  if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE') throw new Error('Not a WAV file');
  let fmt = null, dataStart = -1, dataLen = 0;
  let at = 12;
  while (at + 8 <= b.length) {
    const id = tag(at);
    const size = dv.getUint32(at + 4, true);
    if (id === 'fmt ') {
      fmt = {
        audioFormat: dv.getUint16(at + 8, true),
        channels: Math.max(1, dv.getUint16(at + 10, true)),
        sampleRate: dv.getUint32(at + 12, true),
        bitsPerSample: dv.getUint16(at + 22, true)
      };
    } else if (id === 'data') { dataStart = at + 8; dataLen = size; break; }
    at += 8 + size + (size % 2);
  }
  if (!fmt || dataStart < 0) throw new Error('WAV is missing fmt/data chunks');
  const bytesPerSample = Math.max(1, Math.floor(fmt.bitsPerSample / 8));
  const frameBytes = bytesPerSample * fmt.channels;
  const frames = Math.floor(Math.min(dataLen, b.length - dataStart) / Math.max(1, frameBytes));
  if (!frames) throw new Error('WAV has no samples');
  const sampleAt = (frame, ch) => {
    const o = dataStart + frame * frameBytes + ch * bytesPerSample;
    if (fmt.audioFormat === 3 && fmt.bitsPerSample === 32) return dv.getFloat32(o, true);
    if (fmt.bitsPerSample === 8) return ((b[o] || 128) - 128) / 128;
    if (fmt.bitsPerSample === 16) return dv.getInt16(o, true) / 32768;
    if (fmt.bitsPerSample === 24) {
      let v = (b[o] || 0) | ((b[o + 1] || 0) << 8) | ((b[o + 2] || 0) << 16);
      if (v & 0x800000) v -= 0x1000000;
      return v / 8388608;
    }
    if (fmt.bitsPerSample === 32) return dv.getInt32(o, true) / 2147483648;
    throw new Error('Unsupported WAV bit depth ' + fmt.bitsPerSample);
  };
  const bars = clamp(Math.round(Number(barsWanted) || 96), 8, 512);
  const envelope = new Float32Array(bars);
  const per = Math.max(1, Math.floor(frames / bars));
  let peak = 0;
  for (let i = 0; i < bars; i++) {
    let sum = 0, n = 0;
    const start = i * per;
    const end = Math.min(frames, start + per);
    for (let f = start; f < end; f++) {
      for (let ch = 0; ch < fmt.channels; ch++) { const v = sampleAt(f, ch); sum += v * v; n++; }
    }
    envelope[i] = n ? Math.sqrt(sum / n) : 0;
    if (envelope[i] > peak) peak = envelope[i];
  }
  if (peak > 0) for (let i = 0; i < bars; i++) envelope[i] /= peak;
  return {
    bars: envelope, barsCount: bars,
    sampleRate: fmt.sampleRate, channels: fmt.channels,
    bitsPerSample: fmt.bitsPerSample,
    durationS: round(frames / Math.max(1, fmt.sampleRate), 3),
    frames
  };
}

function estimateFilament(model, opts) {
  const o = opts || {};
  let vol6 = 0, area = 0;
  for (const g of model.groups) {
    const p = g.positions;
    for (let t = 0; t + 2 < g.indices.length; t += 3) {
      const ia = g.indices[t] * 3, ib = g.indices[t + 1] * 3, ic = g.indices[t + 2] * 3;
      const a = [p[ia], p[ia + 1], p[ia + 2]], b2 = [p[ib], p[ib + 1], p[ib + 2]], c = [p[ic], p[ic + 1], p[ic + 2]];
      vol6 += vDot(a, vCross(b2, c));
      area += 0.5 * vLen(vCross(vSub(b2, a), vSub(c, a)));
    }
  }
  const volumeM3 = Math.abs(vol6) / 6;
  const matKey = String(o.material || 'pla').toLowerCase();
  const densities = { pla: 1.24, abs: 1.04, petg: 1.27, tpu: 1.21, resin: 1.1 };
  const density = o.density != null ? clamp(Number(o.density) || 1.24, 0.5, 3) : (densities[matKey] || 1.24);
  const infill = o.infill == null ? 0.2 : clamp(Number(o.infill) || 0, 0, 1);
  const volumeCm3 = volumeM3 * 1e6 * (1 - infill);
  const grams = volumeCm3 * density;
  const filamentAreaMm2 = Math.PI * Math.pow((Number(o.filament_mm) || 1.75) / 2, 2);
  const lengthM = (volumeCm3 * 1000) / filamentAreaMm2 / 1000;
  const rate = clamp(Number(o.print_rate_mm3_s) || 8, 0.5, 100);
  const timeH = (volumeCm3 * 1000) / rate / 3600;
  const priceKg = clamp(Number(o.price_per_kg) || 20, 0, 10000);
  return {
    material: matKey, density_g_cm3: density, infill,
    volume_m3: round(volumeM3, 6),
    volume_cm3_solid: round(volumeM3 * 1e6, 2),
    volume_cm3_printed: round(volumeCm3, 2),
    grams: round(grams, 2),
    filament_m: round(lengthM, 2),
    time_h: round(timeH, 2),
    cost: round(grams / 1000 * priceKg, 2),
    currency: o.currency || '$',
    surface_area_m2: round(area, 4),
    triangles: model.triangles,
    note: 'Estimate only: solid-volume × (1-infill) × density; walls/skirts/supports ignored.'
  };
}

function meshToGroup40(mesh, name, color, extra) {
  const e = extra || {};
  return {
    name, color,
    metallic: e.metallic == null ? 0 : e.metallic,
    roughness: e.roughness == null ? 0.8 : e.roughness,
    emissive: e.emissive || 0, alpha: e.alpha == null ? 1 : e.alpha,
    procedural: null, clearcoat: e.clearcoat || 0,
    positions: mesh.pos.slice(), normals: mesh.nrm.slice(), indices: mesh.idx.slice()
  };
}

/* ------------------------------------------------------------------- tools */

async function toolComposite(args, io) {
  const a = args || {};
  const photoPath = String(a.photo_path || a.file_path || a.image_path || a.photo || '').trim();
  if (!photoPath) throw new Error('Provide photo_path (PNG photo to composite onto).');
  if (!/\.png$/i.test(photoPath)) throw new Error('Photo must be a PNG file (JPEG decoding is not supported): ' + photoPath);
  const bytes = await readBytesForZip(io, photoPath);
  if (!bytes.length) throw new Error('Could not read photo file: ' + photoPath);
  const photo = decodePngRgba(bytes);
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const rw = clamp(Math.round(Number(a.render_width || a.width) || Math.round(photo.width * 0.55)), 64, 2400);
  const rh = clamp(Math.round(Number(a.render_height || a.height) || Math.round(rw * 0.75)), 48, 2400);
  const still = rRenderStills(model, {
    width: rw, height: rh, background: 'transparent', shadow: a.shadow !== false,
    views: ['hero'], ss: 1, grade: a.grade || 'normal', bloom: false
  });
  const src = still.views[0].pixels;
  const x0 = a.x != null ? Math.round(Number(a.x)) : Math.round((photo.width - rw) / 2);
  const y0 = a.y != null ? Math.round(Number(a.y)) : photo.height - rh - Math.round(photo.height * 0.05);
  const dst = photo.rgba;
  for (let y = 0; y < rh; y++) {
    for (let x = 0; x < rw; x++) {
      const dx = x0 + x, dy = y0 + y;
      if (dx < 0 || dy < 0 || dx >= photo.width || dy >= photo.height) continue;
      const si = (y * rw + x) * 4;
      const sa = (src[si + 3] || 0) / 255;
      if (sa <= 0) continue;
      const di = (dy * photo.width + dx) * 4;
      dst[di] = Math.round(src[si] * sa + dst[di] * (1 - sa));
      dst[di + 1] = Math.round(src[si + 1] * sa + dst[di + 1] * (1 - sa));
      dst[di + 2] = Math.round(src[si + 2] * sa + dst[di + 2] * (1 - sa));
      dst[di + 3] = 255;
    }
  }
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.composite_png = await writeBinary(io, dir + '/composite.png', rEncodePNG(photo.width, photo.height, new Uint8Array(dst.buffer, dst.byteOffset, dst.byteLength)));
  files.composite_json = await writeText(io, dir + '/composite.json', JSON.stringify({
    format: 'blender-forge-composite', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(),
    photo: { file: photoPath, width: photo.width, height: photo.height },
    render: { width: rw, height: rh, position: [x0, y0] }
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    composite: { photo_width: photo.width, photo_height: photo.height, render_width: rw, render_height: rh, position: [x0, y0] },
    files, folder: dir, downloads: null,
    next_steps: ['Open composite.png — the model is composited onto your photo with its ground shadow.']
  };
}

async function toolPanorama(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const framesCount = clamp(Math.round(Number(a.frames) || 12), 6, 24);
  const fw = clamp(Math.round(Number(a.frame_width || a.width) || 480), 240, 1200);
  const fh = clamp(Math.round(Number(a.height) || Math.round(fw * 0.75)), 180, 1200);
  const stripW = clamp(Math.round(Number(a.strip_width) || Math.round(fw / 12)), 8, fw);
  const bg = normalizeRenderBackground(a.background || 'studio') === 'transparent' ? 'dark' : normalizeRenderBackground(a.background || 'studio');
  const bgImg = rBackgroundImage(fw, fh, bg);
  const target = rNewTarget(fw, fh);
  const spins = [0, Math.PI / 4, Math.PI / 2, Math.PI * 3 / 4, Math.PI, Math.PI * 5 / 4, Math.PI * 3 / 2, Math.PI * 7 / 4];
  const cam = rCameraFor(model, RENDER_VIEWS[0], fw / fh, 0, rModelFitPoints(model, spins));
  const W = stripW * framesCount;
  const pixels = new Uint8Array(W * fh * 4);
  const cropX = Math.round((fw - stripW) / 2);
  for (let f = 0; f < framesCount; f++) {
    const spin = (f / framesCount) * Math.PI * 2;
    target.color.set(bgImg);
    target.depth.fill(2);
    if (a.shadow !== false) rDrawShadow(target, model, cam);
    rDrawModel(target, model, cam, spin, bg, 0, a.light_angle || 0);
    const frame = rDownsample(target.color, fw, fh, fw, fh);
    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < stripW; x++) {
        const si = (y * fw + cropX + x) * 4;
        const di = (y * W + f * stripW + x) * 4;
        pixels[di] = frame[si]; pixels[di + 1] = frame[si + 1]; pixels[di + 2] = frame[si + 2]; pixels[di + 3] = frame[si + 3];
      }
    }
  }
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.panorama_png = await writeBinary(io, dir + '/panorama.png', rEncodePNG(W, fh, pixels));
  files.panorama_json = await writeText(io, dir + '/panorama.json', JSON.stringify({
    format: 'blender-forge-panorama', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(),
    frames: framesCount, frame_width: fw, frame_height: fh, strip_width: stripW,
    width: W, height: fh
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    panorama: { frames: framesCount, width: W, height: fh, strip_width: stripW },
    files, folder: dir, downloads: null,
    next_steps: ['Open panorama.png and scroll horizontally — it wraps seamlessly.']
  };
}

function buildWaveModel(envelope, opts) {
  const o = opts || {};
  const n = envelope.length;
  const widthM = clamp(Number(o.width_m) || 2.4, 0.2, 50);
  const depthM = clamp(Number(o.depth_m) || 0.5, 0.05, 20);
  const heightM = clamp(Number(o.height_m) || 0.9, 0.05, 50);
  const cell = widthM / Math.max(1, n);
  const low = hexToRgb(o.color_low || '#3B82F6');
  const high = hexToRgb(o.color_high || (o.color ? o.color : '#22D3EE'));
  const bands = 5;
  const meshes = [];
  for (let b = 0; b < bands; b++) meshes.push(new Mesh('wave_' + b));
  const baseMesh = new Mesh('wave_base');
  addBox(baseMesh, [0, -0.04, 0], [widthM + 0.16, 0.08, depthM + 0.24]);
  for (let i = 0; i < n; i++) {
    const amp = clamp(Number(envelope[i]) || 0, 0, 1);
    const barH = Math.max(0.03, heightM * (0.10 + 0.90 * amp));
    const x = -widthM / 2 + (i + 0.5) * cell;
    const band = clamp(Math.floor(amp * bands), 0, bands - 1);
    addBox(meshes[band], [x, barH / 2, 0], [cell * 0.72, barH, depthM]);
  }
  const groups = [];
  for (let b = 0; b < bands; b++) {
    if (!meshes[b].idx.length) continue;
    const t = bands === 1 ? 0 : b / (bands - 1);
    const col = rgbToHex([low[0] + (high[0] - low[0]) * t, low[1] + (high[1] - low[1]) * t, low[2] + (high[2] - low[2]) * t]);
    groups.push(meshToGroup40(meshes[b], 'wave_' + b, col, { roughness: 0.55, metallic: 0.1 }));
  }
  groups.push(meshToGroup40(baseMesh, 'wave_base', '#15171C', { roughness: 0.7, metallic: 0.2 }));
  const proto = {
    name: o.name || 'Waveform Sculpture', kind: 'abstract', style: 'default',
    color: o.color_high || '#22D3EE', accent: o.color_low || '#3B82F6',
    prompt: o.prompt || '', scale: 1,
    bounds: { min: [0, 0, 0], max: [1, 1, 1], size: [1, 1, 1], center: [0.5, 0.5, 0.5] }
  };
  const model = modelStatsFromGroups(proto, groups);
  model.imported = true;
  model.imported_source = {
    format: 'waveform', file: o.source_file || '', skipped_primitives: 0, textured_materials: 0,
    note: 'Waveform sculpture with ' + n + ' bars.'
  };
  return model;
}

async function toolWave(args, io) {
  const a = args || {};
  const wavPath = String(a.file_path || a.audio_path || a.wav_path || a.file || '').trim();
  if (!wavPath) throw new Error('Provide file_path to a WAV audio file.');
  const bytes = await readBytesForZip(io, wavPath);
  if (!bytes.length) throw new Error('Could not read WAV file: ' + wavPath);
  let decoded;
  try { decoded = decodeWav(bytes, a.bars || 96); }
  catch (e) { throw new Error('WAV decode failed: ' + (e && e.message ? e.message : e)); }
  const model = buildWaveModel(decoded.bars, {
    width_m: a.width_m, depth_m: a.depth_m, height_m: a.height_m,
    color: a.color, color_low: a.color_low, color_high: a.color_high,
    name: a.name || 'Waveform Sculpture', source_file: wavPath
  });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  try {
    const still = rRenderStills(model, {
      width: clamp(Math.round(Number(a.width) || 960), 320, 1600),
      height: clamp(Math.round(Number(a.height) || 540), 180, 1200),
      background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: a.grade || 'normal', bloom: a.bloom !== false
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files.wave_json = await writeText(io, dir + '/wave.json', JSON.stringify({
    format: 'blender-forge-waveform', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), source_file: wavPath,
    sample_rate: decoded.sampleRate, channels: decoded.channels,
    duration_s: decoded.durationS, bars: decoded.barsCount
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    wave: { duration_s: decoded.durationS, sample_rate: decoded.sampleRate, channels: decoded.channels, bars: decoded.barsCount },
    files, folder: dir, downloads: out.downloads,
    next_steps: ['Print the STL or import the GLB as wall art / decor.']
  };
}

function buildSnowGlobeModel(model, opts) {
  const o = opts || {};
  const maxDim = Math.max(model.bounds.size[0], model.bounds.size[1], model.bounds.size[2], 0.1);
  const R = clamp(Number(o.radius) || maxDim * 0.62, 0.2, 50);
  const baseH = R * 0.35;
  const cy = baseH + R * 0.78;
  const s = (R * 1.15) / Math.max(model.bounds.size[1], 1e-6);
  const c = model.bounds.center;
  const bottomY = cy - R * 0.66;
  const groups = [];
  for (const g of model.groups) {
    const ng = cloneGroup(g);
    for (let i = 0; i < ng.positions.length; i += 3) {
      ng.positions[i] = round((ng.positions[i] - c[0]) * s, 5);
      ng.positions[i + 1] = round(ng.positions[i + 1] * s + (bottomY - model.bounds.min[1] * s), 5);
      ng.positions[i + 2] = round((ng.positions[i + 2] - c[2]) * s, 5);
    }
    groups.push(ng);
  }
  const glassMesh = new Mesh('globe_glass');
  addSphere(glassMesh, [0, cy, 0], R, 28, 18);
  groups.push(meshToGroup40(glassMesh, 'globe_glass', '#BFE3FF', { roughness: 0.08, metallic: 0, emissive: 0.05, alpha: 0.16 }));
  const snowMesh = new Mesh('globe_snow');
  const rnd = mulberry32(packHashSeed(o.seed == null ? 7 : o.seed));
  const flakes = clamp(Math.round(Number(o.flakes) || 220), 20, 1200);
  let placed = 0, guard = 0;
  while (placed < flakes && guard++ < flakes * 30) {
    const th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1), rr = R * 0.9 * Math.cbrt(rnd());
    const x = rr * Math.sin(ph) * Math.cos(th), y = cy + rr * Math.cos(ph), z = rr * Math.sin(ph) * Math.sin(th);
    if (y < bottomY + 0.02) continue;
    const fs = R * 0.035 * (0.6 + rnd() * 0.8);
    addBox(snowMesh, [x, y, z], [fs, fs, fs]);
    placed++;
  }
  groups.push(meshToGroup40(snowMesh, 'globe_snow', '#FFFFFF', { roughness: 0.9, metallic: 0 }));
  const baseMesh = new Mesh('globe_base');
  addCylinder(baseMesh, [0, baseH / 2, 0], R * 1.08, baseH, 'y', 28);
  addTorus(baseMesh, [0, baseH, 0], R * 0.98, R * 0.07, 28, 10, 'y');
  groups.push(meshToGroup40(baseMesh, 'globe_base', '#8B5A2B', { roughness: 0.7, metallic: 0.05 }));
  const proto = Object.assign({}, model, { name: o.name || model.name + ' Snow Globe' });
  const combined = modelStatsFromGroups(proto, mergeGroupList(groups));
  combined.imported = true;
  combined.imported_source = {
    format: 'snow-globe', file: '', skipped_primitives: 0, textured_materials: 0,
    note: 'Snow globe radius ' + round(R, 3) + ' m with ' + placed + ' flakes.'
  };
  return { model: combined, radius: R, flakes: placed };
}

async function toolSnowGlobe(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const built = buildSnowGlobeModel(loaded.model, { radius: a.radius, seed: a.seed, flakes: a.flakes, name: a.name });
  const model = built.model;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  try {
    const still = rRenderStills(model, {
      width: clamp(Math.round(Number(a.width) || 720), 320, 1200),
      height: clamp(Math.round(Number(a.height) || 720), 320, 1200),
      background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: a.grade || 'normal', bloom: a.bloom !== false
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files.snowglobe_json = await writeText(io, dir + '/snowglobe.json', JSON.stringify({
    format: 'blender-forge-snowglobe', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(),
    radius_m: round(built.radius, 4), flakes: built.flakes, bounds: model.bounds
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    snowglobe: { radius_m: round(built.radius, 4), flakes: built.flakes },
    files, folder: dir, downloads: out.downloads,
    next_steps: ['Open render.png — model inside its glass globe on a wooden base.']
  };
}

async function toolCompare(args, io) {
  const a = args || {};
  const leftSpec = a.left || (a.model_path ? { model_path: a.model_path, prompt: a.prompt, kind: a.kind } : null);
  const rightSpec = a.right || a.other || (a.other_model_path ? { model_path: a.other_model_path } : null);
  if (!leftSpec || !rightSpec) throw new Error('Provide left and right specs (each a prompt/model_path/file_path object).');
  const leftLoaded = await packLoadModel(leftSpec, io);
  const rightLoaded = await packLoadModel(rightSpec, io);
  const cw = clamp(Math.round(Number(a.width) || 480), 240, 1000);
  const ch = clamp(Math.round(Number(a.height) || Math.round(cw * 0.75)), 180, 1000);
  const gap = 12, header = 44;
  const renderOne = (m) => rRenderStills(m, {
    width: cw, height: ch, background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1,
    grade: a.grade || 'normal', bloom: a.bloom !== false
  }).views[0].pixels;
  const W = cw * 2 + gap * 3;
  const H = header + ch + gap * 2;
  const pixels = new Uint8Array(W * H * 4);
  for (let i = 0; i < pixels.length; i += 4) { pixels[i] = 7; pixels[i + 1] = 10; pixels[i + 2] = 15; pixels[i + 3] = 255; }
  const drawLabel = (x, text) => {
    const label = String(text || '').toUpperCase();
    const lw = pixelTextWidth(label, 2) + 16;
    fillRectPx(pixels, W, H, x + 8, 10, lw, 26, hexToRgb('#FF9D4D'));
    drawPixelText(pixels, W, H, label, x + 16, 16, 2, [0.03, 0.04, 0.06]);
  };
  blitThumb(pixels, W, H, renderOne(leftLoaded.model), cw, ch, gap, header + gap);
  blitThumb(pixels, W, H, renderOne(rightLoaded.model), cw, ch, gap * 2 + cw, header + gap);
  fillRectPx(pixels, W, H, gap + cw + Math.floor(gap / 2) - 2, header, 4, ch + gap, hexToRgb('#FF9D4D'));
  drawLabel(gap, a.left_label || leftLoaded.model.name);
  drawLabel(gap * 2 + cw, a.right_label || rightLoaded.model.name);
  const dir = resolveOutDir(a.out_dir, FORGE_ROOT + '/' + slugify(leftLoaded.model.name + '-vs-' + rightLoaded.model.name) + '-' + sceneStamp());
  const files = {};
  files.compare_png = await writeBinary(io, dir + '/compare.png', rEncodePNG(W, H, pixels));
  files.compare_json = await writeText(io, dir + '/compare.json', JSON.stringify({
    format: 'blender-forge-compare', version: 1, plugin_version: PLUGIN_VERSION,
    created_at: timestamp(),
    left: packModelSummary(leftLoaded.model), right: packModelSummary(rightLoaded.model),
    width: W, height: H
  }, null, 2));
  return {
    success: true,
    left: packModelSummary(leftLoaded.model),
    right: packModelSummary(rightLoaded.model),
    files, folder: dir, downloads: null,
    next_steps: ['Open compare.png — left vs right with labels and divider.']
  };
}

async function toolEstimate(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  let model = loaded.model;
  let scaleInfo = null;
  const targetH = a.target_height_mm != null ? Number(a.target_height_mm) : null;
  const targetW = a.target_width_mm != null ? Number(a.target_width_mm) : null;
  const targetD = a.target_depth_mm != null ? Number(a.target_depth_mm) : null;
  if (targetH || targetW || targetD) {
    const b = model.bounds.size;
    let factor = Infinity;
    if (targetH) factor = Math.min(factor, (targetH / 1000) / Math.max(b[1], 1e-9));
    if (targetW) factor = Math.min(factor, (targetW / 1000) / Math.max(b[0], 1e-9));
    if (targetD) factor = Math.min(factor, (targetD / 1000) / Math.max(b[2], 1e-9));
    if (!Number.isFinite(factor) || factor <= 0) throw new Error('Invalid target size for print fit');
    model = impScaleModel(model, factor);
    scaleInfo = {
      factor: round(factor, 6),
      target_height_mm: targetH, target_width_mm: targetW, target_depth_mm: targetD,
      size_mm: model.bounds.size.map((v) => round(v * 1000, 2))
    };
  }
  const est = estimateFilament(model, {
    material: a.material, density: a.density, infill: a.infill,
    filament_mm: a.filament_mm, print_rate_mm3_s: a.print_rate_mm3_s,
    price_per_kg: a.price_per_kg, currency: a.currency
  });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(loaded.model));
  const files = {};
  files.estimate_json = await writeText(io, dir + '/estimate.json', JSON.stringify({
    format: 'blender-forge-filament-estimate', version: 1, plugin_version: PLUGIN_VERSION,
    name: loaded.model.name, created_at: timestamp(), estimate: est,
    print_fit: scaleInfo,
    model: packModelSummary(model)
  }, null, 2));
  if (scaleInfo) {
    const mmModel = impScaleModel(model, 1000);
    files.print_stl = await writeBinary(io, dir + '/model-print.stl', exportSTL(mmModel));
  }
  files.readme = await writeText(io, dir + '/README-ESTIMATE.txt', [
    'BLENDER FORGE — FILAMENT ESTIMATE',
    '='.repeat(48), '',
    'Model   : ' + loaded.model.name + ' (' + model.triangles + ' tris)',
    'Material: ' + est.material + ' (' + est.density_g_cm3 + ' g/cm3), infill ' + Math.round(est.infill * 100) + '%',
    scaleInfo ? 'Print fit : scaled x' + scaleInfo.factor + ' to ' + scaleInfo.size_mm.join(' x ') + ' mm (model-print.stl is in millimetres)' : '',
    'Solid volume : ' + est.volume_cm3_solid + ' cm3 (surface ' + est.surface_area_m2 + ' m2)',
    'Filament used: ' + est.grams + ' g  (' + est.filament_m + ' m of filament)',
    'Print time   : ~' + est.time_h + ' h at ' + (a.print_rate_mm3_s || 8) + ' mm3/s',
    'Cost         : ' + est.currency + est.cost,
    '', est.note,
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].filter((l) => l !== '').join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    estimate: est,
    print_fit: scaleInfo,
    files, folder: dir, downloads: null,
    next_steps: ['Check estimate.json before printing — adjust infill/material for a better guess.']
  };
}

async function toolMarker(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const payload = String(a.payload || a.text || a.url || a.qr_text || model.name);
  let qr;
  try { qr = qrEncode(payload); }
  catch (e) { throw new Error('Marker payload rejected: ' + (e && e.message ? e.message : e)); }
  const W = clamp(Math.round(Number(a.width) || 1240), 600, 2400);
  const H = Math.round(W * 1.414);
  const pixels = new Uint8Array(W * H * 4);
  for (let i = 0; i < pixels.length; i += 4) { pixels[i] = 255; pixels[i + 1] = 255; pixels[i + 2] = 255; pixels[i + 3] = 255; }
  const black = [0.04, 0.05, 0.07];
  const accent = hexToRgb(detectColor(a.color) || '#FF9D4D');
  fillRectPx(pixels, W, H, 12, 12, W - 24, 10, black);
  fillRectPx(pixels, W, H, 12, H - 22, W - 24, 10, black);
  fillRectPx(pixels, W, H, 12, 12, 10, H - 24, black);
  fillRectPx(pixels, W, H, W - 22, 12, 10, H - 24, black);
  const finder = (fx, fy) => {
    fillRectPx(pixels, W, H, fx, fy, 92, 92, black);
    fillRectPx(pixels, W, H, fx + 14, fy + 14, 64, 64, [1, 1, 1]);
    fillRectPx(pixels, W, H, fx + 30, fy + 30, 32, 32, black);
  };
  finder(36, 36); finder(W - 128, 36); finder(36, H - 128);
  const title = String(a.title || a.name || model.name).toUpperCase();
  const titleScale = clamp(Math.floor((W - 280) / Math.max(1, pixelTextWidth(title, 1))), 1, 8);
  drawPixelText(pixels, W, H, title, Math.round((W - pixelTextWidth(title, titleScale)) / 2), 52, titleScale, black);
  const imgW = Math.round(W * 0.72), imgH = Math.round(imgW * 0.62);
  const imgX = Math.round((W - imgW) / 2), imgY = 150;
  try {
    const still = rRenderStills(model, {
      width: imgW, height: imgH, background: a.background || 'light', shadow: true, views: ['hero'], ss: 1,
      grade: 'normal', bloom: false
    });
    blitThumb(pixels, W, H, still.views[0].pixels, imgW, imgH, imgX, imgY);
  } catch (e) { /* render optional */ }
  fillRectPx(pixels, W, H, imgX - 6, imgY - 6, imgW + 12, 6, accent);
  fillRectPx(pixels, W, H, imgX - 6, imgY + imgH, imgW + 12, 6, accent);
  const qrScale = clamp(Math.floor(340 / Math.max(1, qr.size + 4)), 2, 14);
  const qrTotal = (qr.size + 4) * qrScale;
  const qrX = Math.round((W - qrTotal) / 2), qrY = imgY + imgH + 36;
  qrDrawOnImage(pixels, W, H, qr.modules, qrX - 2 * qrScale, qrY - 2 * qrScale, qrScale, 2);
  const instr = 'SCAN TO OPEN';
  drawPixelText(pixels, W, H, instr, Math.round((W - pixelTextWidth(instr, 3)) / 2), qrY + qrTotal + 24, 3, black);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.marker_png = await writeBinary(io, dir + '/marker.png', rEncodePNG(W, H, pixels));
  files.marker_json = await writeText(io, dir + '/marker.json', JSON.stringify({
    format: 'blender-forge-ar-marker', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), payload,
    qr: { version: qr.version, size: qr.size }, width: W, height: H
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    marker: { payload, qr_version: qr.version, qr_size: qr.size, width: W, height: H },
    files, folder: dir, downloads: null,
    next_steps: ['Print marker.png (A4) and scan the QR to open/link the model.']
  };
}

function buildDioramaModel(model, opts) {
  const o = opts || {};
  const foot = Math.hypot(model.bounds.size[0], model.bounds.size[2]);
  const R = clamp(Number(o.radius) || foot * 0.85, 0.3, 100);
  const baseH = clamp(Number(o.base_height) || 0.22, 0.05, 10);
  const grassH = 0.06;
  const groups = [];
  for (const g of model.groups) {
    const ng = cloneGroup(g);
    translateGroupPositions(ng, [0, baseH + grassH - model.bounds.min[1], 0]);
    groups.push(ng);
  }
  const soilMesh = new Mesh('dio_soil');
  addCylinder(soilMesh, [0, baseH / 2, 0], R, baseH, 'y', 36);
  groups.push(meshToGroup40(soilMesh, 'dio_soil', '#6B4A2F', { roughness: 0.95 }));
  const grassMesh = new Mesh('dio_grass');
  addCylinder(grassMesh, [0, baseH + grassH / 2, 0], R * 0.99, grassH, 'y', 36);
  groups.push(meshToGroup40(grassMesh, 'dio_grass', '#3E9B4F', { roughness: 0.95 }));
  const rnd = mulberry32(packHashSeed(o.seed == null ? 99 : o.seed));
  const rockMesh = new Mesh('dio_rocks');
  for (let i = 0; i < 7; i++) {
    const ang = rnd() * Math.PI * 2;
    const rr = R * (0.72 + rnd() * 0.2);
    const s = 0.05 + rnd() * 0.09;
    addBox(rockMesh, [Math.cos(ang) * rr, baseH + grassH + s * 0.25, Math.sin(ang) * rr], [s * 1.6, s, s * 1.2], [0, rnd() * 3, 0]);
  }
  if (rockMesh.idx.length) groups.push(meshToGroup40(rockMesh, 'dio_rocks', '#7A828E', { roughness: 0.9 }));
  const tree = buildModel({ prompt: 'a pine tree', kind: 'tree', color: '#2F9E44' });
  const treeScale = (R * 0.55) / Math.max(tree.bounds.size[1], 1e-6);
  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2 + 0.6;
    const tx = Math.cos(ang) * R * 0.78, tz = Math.sin(ang) * R * 0.78;
    for (const g of tree.groups) {
      const ng = cloneGroup(g);
      ng.name = 'dio_tree_' + g.name;
      for (let j = 0; j < ng.positions.length; j += 3) {
        ng.positions[j] = round(ng.positions[j] * treeScale + tx, 5);
        ng.positions[j + 1] = round(ng.positions[j + 1] * treeScale + baseH + grassH - tree.bounds.min[1] * treeScale, 5);
        ng.positions[j + 2] = round(ng.positions[j + 2] * treeScale + tz, 5);
      }
      groups.push(ng);
    }
  }
  const proto = Object.assign({}, model, { name: o.name || model.name + ' Diorama' });
  const combined = modelStatsFromGroups(proto, mergeGroupList(groups));
  combined.imported = true;
  combined.imported_source = {
    format: 'diorama', file: '', skipped_primitives: 0, textured_materials: 0,
    note: 'Model on a soil/grass diorama base (radius ' + round(R, 3) + ' m).'
  };
  return { model: combined, radius: R, base_height: baseH };
}

async function toolDiorama(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const built = buildDioramaModel(loaded.model, { radius: a.radius, base_height: a.base_height, seed: a.seed, name: a.name });
  const model = built.model;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  try {
    const still = rRenderStills(model, {
      width: clamp(Math.round(Number(a.width) || 960), 320, 1600),
      height: clamp(Math.round(Number(a.height) || 720), 240, 1600),
      background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: a.grade || 'normal', bloom: a.bloom !== false
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files.diorama_json = await writeText(io, dir + '/diorama.json', JSON.stringify({
    format: 'blender-forge-diorama', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(),
    base_radius_m: round(built.radius, 4), base_height_m: built.base_height, bounds: model.bounds
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    diorama: { base_radius_m: round(built.radius, 4), base_height_m: built.base_height },
    files, folder: dir, downloads: out.downloads,
    next_steps: ['Open render.png — your model on its soil/grass diorama base with mini trees.']
  };
}

