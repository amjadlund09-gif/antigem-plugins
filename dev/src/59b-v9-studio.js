/* ===== 59b-v9-studio.js ===== */

/* v9 Studio OS studio modules: AI art director, timeline 2.0, modular game
   kits, printer-aware print profiles and the Bharat content pack. */

function v9Num(value, def, min, max) {
  const n = Number(value);
  return clamp(Number.isFinite(n) ? n : def, min, max);
}

function v9Pick(value, allowed, def) {
  const s = String(value == null ? '' : value).trim().toLowerCase().replace(/\s+/g, '_');
  return allowed.includes(s) ? s : def;
}

function v9Hex(value, def) {
  const c = normalizeColorInput(value);
  return c || def || '#B8C2CF';
}

function v9Pad2(n) {
  return String(n).padStart(2, '0');
}

function v9RotBox(name, center, size, color, rot, opts) {
  const g = v6BoxGroup(name, [0, 0, 0], size, color, opts);
  return v6TransformGroup(g, { rotation: rot || [0, 0, 0], position: center, scale: 1 });
}

/* ------------------------------------------------------------ pixel score */

function v9ScorePixels(pixels, w, h, opts) {
  const o = opts || {};
  const total = Math.max(1, w * h);
  const corner = (x, y) => {
    const i = (clamp(y, 0, h - 1) * w + clamp(x, 0, w - 1)) * 4;
    return [pixels[i], pixels[i + 1], pixels[i + 2], pixels[i + 3]];
  };
  const corners = [corner(2, 2), corner(w - 3, 2), corner(2, h - 3), corner(w - 3, h - 3)]
    .filter((c) => c[3] > 8);
  const bg = [0, 0, 0];
  for (const c of corners) { bg[0] += c[0]; bg[1] += c[1]; bg[2] += c[2]; }
  if (corners.length) { bg[0] /= corners.length; bg[1] /= corners.length; bg[2] /= corners.length; }
  let count = 0, sumL = 0, sumL2 = 0, sumSat = 0;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const alpha = pixels[i + 3];
      if (alpha < 16) continue;
      const d = Math.abs(pixels[i] - bg[0]) + Math.abs(pixels[i + 1] - bg[1]) + Math.abs(pixels[i + 2] - bg[2]);
      if (d <= 40) continue;
      count++;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      const l = (0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2]) / 255;
      sumL += l; sumL2 += l * l;
      const mx = Math.max(pixels[i], pixels[i + 1], pixels[i + 2]);
      const mn = Math.min(pixels[i], pixels[i + 1], pixels[i + 2]);
      sumSat += mx > 4 ? (mx - mn) / mx : 0;
    }
  }
  if (!count) {
    return {
      score: 0, coverage: 0, centering: 0, exposure: 0, contrast: 0,
      saturation: 0, sharpness: 0, subject_px: 0, background_rgb: bg.map((v) => Math.round(v)),
      bbox: null, verdict: 'empty frame'
    };
  }
  const coverage = count / total;
  const meanL = sumL / count;
  const contrast = Math.sqrt(Math.max(0, sumL2 / count - meanL * meanL));
  const saturation = sumSat / count;
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const offX = Math.abs(cx - w / 2) / (w / 2);
  const offY = Math.abs(cy - h / 2) / (h / 2);
  const frameMargin = Math.min(minX, minY, w - 1 - maxX, h - 1 - maxY) / Math.min(w, h);
  const centering = clamp(1 - Math.max(offX, offY) * 1.25, 0, 1) * (frameMargin < 0.01 ? 0.7 : 1);
  let sharpEdges = 0, sharpSamples = 0;
  for (let y = 1; y < h - 1; y += 2) {
    for (let x = 1; x < w - 1; x += 2) {
      const i = (y * w + x) * 4;
      const l = 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
      const j = (y * w + x + 1) * 4;
      const k = ((y + 1) * w + x) * 4;
      const lr = 0.2126 * pixels[j] + 0.7152 * pixels[j + 1] + 0.0722 * pixels[j + 2];
      const ld = 0.2126 * pixels[k] + 0.7152 * pixels[k + 1] + 0.0722 * pixels[k + 2];
      sharpEdges += Math.abs(l - lr) + Math.abs(l - ld);
      sharpSamples++;
    }
  }
  const sharpness = clamp((sharpEdges / Math.max(1, sharpSamples)) / 60, 0, 1);
  const coverageScore = clamp(1 - Math.abs(coverage - 0.38) / 0.40, 0, 1);
  const exposureScore = clamp(1 - Math.abs(meanL - 0.56) / 0.42, 0, 1);
  const contrastScore = clamp(contrast / 0.22, 0, 1) * clamp(1.25 - contrast / 0.55, 0, 1);
  const saturationScore = clamp(saturation / 0.32, 0, 1) * clamp(1.2 - saturation / 0.85, 0, 1);
  const score = 100 * (0.28 * coverageScore + 0.22 * centering + 0.22 * exposureScore +
    0.14 * contrastScore + 0.09 * saturationScore + 0.05 * sharpness);
  const verdict = score >= 74 ? 'strong' : score >= 52 ? 'decent' : 'weak';
  return {
    score: round(score, 2), coverage: round(coverage, 4), centering: round(centering, 4),
    exposure: round(exposureScore, 4), contrast: round(contrast, 4), saturation: round(saturation, 4),
    sharpness: round(sharpness, 4), luma: round(meanL, 4), subject_px: count,
    background_rgb: bg.map((v) => Math.round(v)),
    bbox: { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 },
    verdict
  };
}

function v9ScoreLuma(lum, w, h) {
  const total = Math.max(1, w * h);
  const isBg = (v) => v < 0.035 || v > 0.97;
  let count = 0, sum = 0, sum2 = 0;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = lum[y * w + x];
      if (isBg(v)) continue;
      count++; sum += v; sum2 += v * v;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  if (!count) return { score: 0, coverage: 0, verdict: 'empty frame', subject_px: 0 };
  const coverage = count / total;
  const mean = sum / count;
  const contrast = Math.sqrt(Math.max(0, sum2 / count - mean * mean));
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const centering = clamp(1 - Math.max(Math.abs(cx - w / 2) / (w / 2), Math.abs(cy - h / 2) / (h / 2)) * 1.25, 0, 1);
  const coverageScore = clamp(1 - Math.abs(coverage - 0.38) / 0.40, 0, 1);
  const exposureScore = clamp(1 - Math.abs(mean - 0.56) / 0.42, 0, 1);
  const contrastScore = clamp(contrast / 0.22, 0, 1) * clamp(1.25 - contrast / 0.55, 0, 1);
  const score = 100 * (0.34 * coverageScore + 0.24 * centering + 0.24 * exposureScore + 0.18 * contrastScore);
  return {
    score: round(score, 2), coverage: round(coverage, 4), centering: round(centering, 4),
    exposure: round(exposureScore, 4), contrast: round(contrast, 4), luma: round(mean, 4),
    subject_px: count, bbox: { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 },
    verdict: score >= 74 ? 'strong' : score >= 52 ? 'decent' : 'weak', saturation: null, sharpness: null
  };
}

function v9ArtFixes(score, label) {
  const fixes = [];
  if (score.coverage < 0.18) fixes.push((label || 'Frame') + ': subject is small; move the camera closer or use a tighter view.');
  if (score.coverage > 0.62) fixes.push((label || 'Frame') + ': subject fills the frame; pull back or widen the lens.');
  if (score.centering < 0.68) fixes.push((label || 'Frame') + ': subject is off-centre; re-frame before rendering.');
  if (score.exposure < 0.55) fixes.push((label || 'Frame') + ': exposure is flat; raise the key light or use a brighter background.');
  if (score.contrast < 0.5) fixes.push((label || 'Frame') + ': low contrast; add a rim/fill light or separate the subject from the background.');
  if (score.saturation != null && score.saturation < 0.18) fixes.push((label || 'Frame') + ': colours are muted; boost material saturation or use a vivid grade.');
  if (score.sharpness != null && score.sharpness < 0.2) fixes.push((label || 'Frame') + ': edges look soft; lower supersampling blur or sharpen materials.');
  if (!fixes.length) fixes.push((label || 'Frame') + ': composition is solid; keep this view and lighting setup.');
  return fixes;
}

async function toolArtDirector(args, io) {
  const a = args || {};
  const imagePath = String(a.image_path || '').trim();
  const hasModel = !!(a.prompt || a.model_path || a.file_path || a.kind);
  const width = Math.round(v9Num(a.width, 640, 320, 1280));
  const height = Math.round(v9Num(a.height, 480, 240, 960));
  const candidateCount = Math.round(v9Num(a.candidates, 6, 3, 12));

  if (!hasModel && imagePath) {
    const bytes = await readBytesForZip(io, imagePath);
    if (!bytes.length) throw new Error('Could not read image: ' + imagePath);
    const img = decodePngImage(bytes);
    const score = v9ScoreLuma(img.lum, img.width, img.height);
    const fixes = v9ArtFixes(score, 'Image');
    return {
      success: true, tool: 'blender_art_director', version: V9_VERSION, mode: 'score_image',
      image: { path: imagePath, width: img.width, height: img.height },
      score, fixes,
      next_steps: ['Pass model_path or a prompt to render and score fresh candidates.', 'Use the fixes above to improve the source image.']
    };
  }
  if (!hasModel) throw new Error('Provide a prompt, model_path or file_path, or image_path to score an existing PNG.');

  const loaded = await packLoadModel(a, io);
  let model = loaded.model;
  if (a.color || a.accent_color) model = v7RecolorModel(model, a.color, a.accent_color);
  const fin = await v6Finish(io, a, model, 'art-director', {
    source: loaded.source, candidates: candidateCount,
    scoring: 'composition + coverage + exposure + contrast + saturation + sharpness'
  });
  const dir = fin.dir;
  const background = v9Pick(a.background, ['studio', 'dark', 'light', 'transparent'], 'studio');
  const views = ['hero', 'front', 'isometric', 'side', 'rear', 'top'];
  const lights = [0, 0.65, -0.65, 1.25, -1.25];
  const plans = [];
  for (let i = 0; i < candidateCount; i++) {
    plans.push({ view: views[i % views.length], light: lights[i % lights.length] });
  }
  const rendered = [];
  for (let i = 0; i < plans.length; i++) {
    const plan = plans[i];
    const still = rRenderStills(model, {
      width, height, background, shadow: true, views: [plan.view], ss: 1,
      grade: a.grade, bloom: a.bloom !== false, light_angle: plan.light
    });
    const pixels = still.views[0].pixels;
    const score = v9ScorePixels(pixels, width, height);
    const file = await writeBinary(io, dir + '/candidates/' + v9Pad2(i + 1) + '-' + plan.view + '-light-' + String(plan.light).replace(/[.-]/g, '') + '.png',
      rEncodePNG(width, height, pixels));
    rendered.push({ index: i + 1, view: plan.view, light_angle: plan.light, file, score, pixels });
  }
  let best = rendered[0];
  for (const c of rendered) if (c.score.score > best.score.score) best = c;
  const before = rendered.find((c) => c.view === 'hero' && c.light_angle === 0) || rendered[0];
  const beforePath = await writeBinary(io, dir + '/before.png', rEncodePNG(width, height, before.pixels));
  const afterPath = await writeBinary(io, dir + '/after.png', rEncodePNG(width, height, best.pixels));
  const heroPath = await writeBinary(io, dir + '/hero.png', rEncodePNG(width, height, best.pixels));
  const ab = new Uint8Array(width * 2 * height * 4);
  for (let y = 0; y < height; y++) {
    ab.set(before.pixels.subarray(y * width * 4, (y + 1) * width * 4), y * width * 2 * 4);
    ab.set(best.pixels.subarray(y * width * 4, (y + 1) * width * 4), (y * width * 2 + width) * 4);
  }
  const abPath = await writeBinary(io, dir + '/ab-compare.png', rEncodePNG(width * 2, height, ab));

  let appliedTo = null;
  if (v9Bool(a.apply, true)) {
    const targets = [];
    if (loaded.scenePath) targets.push(loaded.scenePath);
    if (fin.files.scene_json && !targets.includes(fin.files.scene_json)) targets.push(fin.files.scene_json);
    for (const scenePath of targets) {
      const raw = await v9ReadJsonSafe(io, scenePath, null);
      if (!raw || raw.format !== 'blender-forge-scene') continue;
      raw.art_direction = {
        view: best.view, light_angle: best.light_angle, background,
        score: best.score.score, verdict: best.score.verdict, updated_at: timestamp()
      };
      raw.view = best.view;
      raw.light_angle = best.light_angle;
      raw.background = background;
      await v9WriteJson(io, scenePath, raw);
      appliedTo = appliedTo || scenePath;
    }
  }

  const scored = rendered.map((c) => ({
    rank: 0, candidate: c.index, view: c.view, light_angle: c.light_angle,
    score: c.score.score, verdict: c.score.verdict, coverage: c.score.coverage,
    centering: c.score.centering, exposure: c.score.exposure, contrast: c.score.contrast,
    saturation: c.score.saturation, sharpness: c.score.sharpness, file: c.file,
    winner: c === best
  })).sort((x, y) => y.score - x.score).map((x, i) => Object.assign(x, { rank: i + 1 }));
  const fixes = v9ArtFixes(best.score, 'Winner');
  const report = {
    format: 'blender-forge-art-direction', version: 1, plugin_version: V9_VERSION,
    name: model.name, created_at: timestamp(), winner: {
      candidate: best.index, view: best.view, light_angle: best.light_angle,
      background, score: best.score.score, verdict: best.score.verdict
    },
    scores: scored, fixes, applied_to: appliedTo,
    files: {
      before: beforePath, after: afterPath, hero: heroPath, ab_compare: abPath
    }
  };
  const reportPath = await v6WriteJson(io, dir + '/art-direction.json', report);
  const result = v6Result('blender_art_director', model, fin, {
    mode: 'render', art_direction: report,
    files: Object.assign({}, fin.files, { before_png: beforePath, after_png: afterPath, hero_png: heroPath, ab_compare_png: abPath, art_direction_json: reportPath })
  }, [
    'Review ab-compare.png; the right side is the winning camera/light.',
    appliedTo ? 'Winning view/light written into ' + appliedTo + '.' : 'Pass apply:true to store the winning view/light in scene.json.',
    'Use the fixes list to improve materials, framing or lighting before the final render.'
  ]);
  result.version = V9_VERSION;
  return result;
}

/* --------------------------------------------------------------- timeline */

function v9Ease(name, t) {
  const x = clamp(t, 0, 1);
  const id = String(name || 'linear').toLowerCase();
  if (id === 'ease-in' || id === 'easein') return x * x * x;
  if (id === 'ease-out' || id === 'easeout') return 1 - Math.pow(1 - x, 3);
  if (id === 'ease-in-out' || id === 'easeinout' || id === 'bezier' || id === 'smooth') return x * x * (3 - 2 * x);
  if (id === 'bounce') {
    if (x < 0.35) return 7.5625 * x * x / 0.1225;
    if (x < 0.7) { const y = x - 0.5; return 0.75 + 7.5625 * y * y; }
    const y = x - 0.9;
    return 0.94 + 5 * y * y;
  }
  if (id === 'step') return x < 1 ? 0 : 1;
  return x;
}

function v9Vec3(value, def) {
  if (Array.isArray(value)) {
    return [Number(value[0]) || 0, Number(value[1]) || 0, Number(value[2]) || 0];
  }
  if (value && typeof value === 'object') {
    return [Number(value.x) || 0, Number(value.y) || 0, Number(value.z) || 0];
  }
  if (typeof value === 'number') return [value, value, value];
  return def ? def.slice() : [0, 0, 0];
}

function v9Scale3(value, def) {
  if (Array.isArray(value)) {
    return [value[0] == null ? 1 : Number(value[0]), value[1] == null ? 1 : Number(value[1]), value[2] == null ? 1 : Number(value[2])];
  }
  if (value && typeof value === 'object') {
    return [value.x == null ? 1 : Number(value.x), value.y == null ? 1 : Number(value.y), value.z == null ? 1 : Number(value.z)];
  }
  if (typeof value === 'number') return [value, value, value];
  return def ? def.slice() : [1, 1, 1];
}

function v9Lerp3(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function v9NormalizeKeyframes(input, duration, loop) {
  const raw = Array.isArray(input) ? input : [];
  if (!raw.length) return [];
  const maxT = Math.max.apply(null, raw.map((k) => Number(k && (k.t != null ? k.t : k.time)) || 0));
  const useFractions = maxT <= 1.0001;
  const keys = raw.map((k, i) => {
    const src = k || {};
    let t = Number(src.t != null ? src.t : src.time);
    if (!Number.isFinite(t)) t = i / Math.max(1, raw.length - 1);
    if (useFractions) t = t * duration;
    const rotation = v9Vec3(src.rotation, [0, 0, 0]);
    return {
      t: clamp(t, 0, duration),
      translation: v9Vec3(src.translation != null ? src.translation : src.position, [0, 0, 0]),
      rotation: [rotation[0] * Math.PI / 180, rotation[1] * Math.PI / 180, rotation[2] * Math.PI / 180],
      scale: v9Scale3(src.scale, [1, 1, 1])
    };
  }).sort((a, b) => a.t - b.t);
  if (keys[0].t > 1e-6) {
    keys.unshift({ t: 0, translation: keys[0].translation.slice(), rotation: keys[0].rotation.slice(), scale: keys[0].scale.slice() });
  }
  if (keys[keys.length - 1].t < duration - 1e-6) {
    keys.push({ t: duration, translation: keys[keys.length - 1].translation.slice(), rotation: keys[keys.length - 1].rotation.slice(), scale: keys[keys.length - 1].scale.slice() });
  }
  if (loop) {
    const last = keys[keys.length - 1];
    last.translation = keys[0].translation.slice();
    last.rotation = keys[0].rotation.slice();
    last.scale = keys[0].scale.slice();
    last.t = duration;
  }
  return keys;
}

function v9SampleTimeline(keys, t, easing) {
  if (!keys.length) return { translation: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] };
  if (t <= keys[0].t) return { translation: keys[0].translation.slice(), rotation: keys[0].rotation.slice(), scale: keys[0].scale.slice() };
  const last = keys[keys.length - 1];
  if (t >= last.t) return { translation: last.translation.slice(), rotation: last.rotation.slice(), scale: last.scale.slice() };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t < a.t || t > b.t) continue;
    const span = Math.max(1e-9, b.t - a.t);
    const x = v9Ease(Array.isArray(easing) ? (easing[i] || easing[0] || 'linear') : easing, (t - a.t) / span);
    return {
      translation: v9Lerp3(a.translation, b.translation, x),
      rotation: v9Lerp3(a.rotation, b.rotation, x),
      scale: v9Lerp3(a.scale, b.scale, x)
    };
  }
  return { translation: last.translation.slice(), rotation: last.rotation.slice(), scale: last.scale.slice() };
}

function v9PoseGroup(group, pose) {
  const out = Object.assign({}, group, {
    positions: new Array(group.positions.length),
    normals: new Array(group.normals.length),
    indices: group.indices.slice(),
    uvs: group.uvs ? group.uvs.slice() : undefined
  });
  const s = pose.scale || [1, 1, 1];
  for (let i = 0; i < group.positions.length; i += 3) {
    const p = rotatePoint([group.positions[i] * s[0], group.positions[i + 1] * s[1], group.positions[i + 2] * s[2]], pose.rotation || [0, 0, 0]);
    out.positions[i] = round(p[0] + (pose.translation ? pose.translation[0] : 0), 5);
    out.positions[i + 1] = round(p[1] + (pose.translation ? pose.translation[1] : 0), 5);
    out.positions[i + 2] = round(p[2] + (pose.translation ? pose.translation[2] : 0), 5);
    const n = rotatePoint([group.normals[i], group.normals[i + 1], group.normals[i + 2]], pose.rotation || [0, 0, 0]);
    out.normals[i] = round(n[0], 4);
    out.normals[i + 1] = round(n[1], 4);
    out.normals[i + 2] = round(n[2], 4);
  }
  return out;
}

function v9PoseModel(model, pose) {
  return v6ModelFromGroups(model.name + ' pose', model.groups.map((g) => v9PoseGroup(g, pose)));
}

async function toolTimeline(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  let model = loaded.model;
  if (a.color || a.accent_color) model = v7RecolorModel(model, a.color, a.accent_color);
  const duration = v9Num(a.duration, 4, 0.5, 30);
  const fps = Math.round(v9Num(a.fps, 24, 8, 60));
  const loop = v9Bool(a.loop, true);
  const amplitude = v9Num(a.amplitude, 1, 0.1, 3);
  const easing = a.easing || 'linear';
  const custom = v9NormalizeKeyframes(a.keyframes, duration, loop);
  let keys = custom;
  let tracks = [];
  let presetName = 'custom';
  let interpolation = 'LINEAR';
  if (!keys.length) {
    presetName = normalizeAnimation(a.animation || 'spin');
    if (presetName === 'none') throw new Error('Provide keyframes or a non-none animation preset.');
    const preset = ANIMATION_PRESETS.find((p) => p.id === presetName) || ANIMATION_PRESETS[0];
    tracks = preset.tracks.slice();
    interpolation = preset.interpolation || 'LINEAR';
    const unit = Math.max(0.1, model.bounds.size[0], model.bounds.size[1], model.bounds.size[2]);
    const samples = clamp(Math.round(duration * fps), 8, 240);
    keys = [];
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const sample = animationSample(presetName, t, amplitude, unit);
      const sc = typeof sample.scale === 'number' ? [sample.scale, sample.scale, sample.scale] : sample.scale;
      keys.push({
        t: round(t * duration, 4),
        translation: sample.translation.map((v) => round(v, 6)),
        rotation: sample.rotation.map((v) => round(v, 6)),
        scale: sc.map((v) => round(v, 6))
      });
    }
  } else {
    const variation = { translation: false, rotation: false, scale: false };
    for (let i = 1; i < custom.length; i++) {
      for (const channel of ['translation', 'rotation', 'scale']) {
        const a0 = custom[0][channel], b0 = custom[i][channel];
        if (Math.abs(a0[0] - b0[0]) > 1e-6 || Math.abs(a0[1] - b0[1]) > 1e-6 || Math.abs(a0[2] - b0[2]) > 1e-6) variation[channel] = true;
      }
    }
    if (!variation.translation && !variation.rotation && !variation.scale) {
      throw new Error('Keyframes do not change translation, rotation or scale. Add motion or use an animation preset.');
    }
    if (variation.translation) tracks.push('translation');
    if (variation.rotation) tracks.push('rotation');
    if (variation.scale) tracks.push('scale');
    const samples = clamp(Math.round(duration * fps), 8, 240);
    const sampled = [];
    for (let i = 0; i <= samples; i++) {
      const t = (i / samples) * duration;
      const pose = v9SampleTimeline(custom, t, easing);
      sampled.push({
        t: round(t, 4),
        translation: pose.translation.map((v) => round(v, 6)),
        rotation: pose.rotation.map((v) => round(v, 6)),
        scale: pose.scale.map((v) => round(v, 6))
      });
    }
    keys = sampled;
  }

  const animation = {
    name: presetName,
    label: presetName === 'custom' ? 'Custom Timeline' : (ANIMATION_PRESETS.find((p) => p.id === presetName) || {}).label || titleCase(presetName),
    description: presetName === 'custom' ? 'Custom keyframe timeline with ' + tracks.join(', ') + ' tracks.' : 'Timeline clip from the ' + presetName + ' preset.',
    duration, fps, amplitude, loop, unit: round(Math.max(0.1, model.bounds.size[0], model.bounds.size[1], model.bounds.size[2]), 4),
    samples: keys.length - 1, tracks, interpolation,
    subAnimations: [], keys
  };
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  const written = await writeModelOutputs(io, model, {
    dir, format: a.format || 'all', camera: a.camera || 'orbit',
    duration, fps, resolution: a.resolution, preview: a.preview,
    blender_python: a.blender_python, export_downloads: a.export_downloads,
    animation
  });
  Object.assign(files, written.files);
  try {
    const still = rRenderStills(model, {
      width: clamp(Math.round(Number(a.width) || 960), 320, 1600),
      height: clamp(Math.round(Number(a.height) || 720), 240, 1600),
      background: a.background || 'studio', shadow: true, views: [a.view || 'hero'], ss: 1,
      grade: a.grade, bloom: a.bloom !== false
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }

  let gifPath = null;
  if (v9Bool(a.gif, false)) {
    const gw = Math.round(v9Num(a.gif_width, 360, 240, 640));
    const gh = Math.round(v9Num(a.gif_height, 270, 180, 480));
    const framesCount = Math.round(v9Num(a.frames, 12, 6, 24));
    const frames = [];
    for (let i = 0; i < framesCount; i++) {
      const t = (i / framesCount) * duration;
      const pose = v9SampleTimeline(keys, t, 'linear');
      const posed = v9PoseModel(model, pose);
      const still = rRenderStills(posed, {
        width: gw, height: gh, background: a.background === 'transparent' ? 'dark' : (a.background || 'studio'),
        shadow: true, views: ['hero'], ss: 1, grade: a.grade, bloom: a.bloom !== false
      });
      frames.push(still.views[0].pixels);
    }
    const gif = encodeGifFromFrames(frames, gw, gh, Math.min(24, Math.max(6, fps)));
    gifPath = await writeBinary(io, dir + '/timeline.gif', gif);
    files.timeline_gif = gifPath;
  }

  const timeline = {
    format: 'blender-forge-timeline', version: 2, plugin_version: V9_VERSION,
    name: model.name, created_at: timestamp(), clip: presetName, duration, fps, loop,
    easing, tracks, interpolation, keyframes: custom.length ? custom : undefined,
    sampled_keys: keys.length, files: { gif: gifPath }
  };
  files.timeline_json = await v6WriteJson(io, dir + '/timeline.json', timeline);
  files.readme = await writeText(io, dir + '/README-TIMELINE.txt', [
    'BLENDER FORGE — TIMELINE 2.0',
    '='.repeat(48), '',
    'Model    : ' + model.name,
    'Clip     : ' + animation.label + ' (' + presetName + ')',
    'Duration : ' + duration + ' s at ' + fps + ' fps',
    'Tracks   : ' + (tracks.join(', ') || 'none'),
    'Loop     : ' + (loop ? 'yes (last key matches first)' : 'no'),
    'Easing   : ' + (Array.isArray(easing) ? easing.join(', ') : easing),
    '', 'FILES',
    '  model.glb          Animation baked into the GLB.',
    '  animation.json     Full sampled keyframe list.',
    '  timeline.json      Source clip, easing and track metadata.',
    gifPath ? '  timeline.gif       Animated preview of the keyframes.' : '',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].filter(Boolean).join('\n'));

  const result = v6Result('blender_timeline', model, { dir, files, downloads: written.downloads }, {
    animation: animationSummary(animation), timeline: {
      clip: presetName, duration, fps, loop, easing, tracks,
      custom_keyframes: custom.length, sampled_keys: keys.length, gif: gifPath
    }
  }, [
    'Open model.glb in Three.js/Godot/Unity; the clip is baked into the file.',
    'Edit keyframes or easing and re-run to iterate; timeline.json keeps the source.',
    gifPath ? 'Share timeline.gif as a quick preview.' : 'Pass gif:true to also write timeline.gif.'
  ]);
  result.version = V9_VERSION;
  return result;
}

/* ------------------------------------------------------------- game kit */

const V9_KIT_STYLES = {
  dungeon: { stone: '#7A828E', trim: '#5B6470', wood: '#7A5230', accent: '#F4C430', metal: '#AAB4C0' },
  'sci-fi': { stone: '#3D4B5C', trim: '#22B8CF', wood: '#24313F', accent: '#22D3EE', metal: '#C7CDD6' },
  village: { stone: '#B8A98A', trim: '#8B6B43', wood: '#8B5A2B', accent: '#D9A441', metal: '#9AA7B8' },
  industrial: { stone: '#5B6470', trim: '#2B3038', wood: '#6E4B2A', accent: '#F28C28', metal: '#B8C2CF' },
  arena: { stone: '#9C8B72', trim: '#6E5A43', wood: '#8B5A2B', accent: '#D62828', metal: '#C7CDD6' }
};

function v9KitModules(grid, palette) {
  const g = grid;
  const wallH = g * 2.2;
  const t = Math.max(0.06, g * 0.12);
  const half = g / 2;
  const mods = {};
  const build = (name, groups) => { mods[name] = v6ModelFromGroups(name, groups); };

  build('wall', [
    v6BoxGroup('wall_body', [0, wallH / 2, 0], [g, wallH, t], palette.stone, { roughness: 0.9 }),
    v6BoxGroup('wall_trim', [0, wallH - t, 0], [g + t * 0.4, t, t * 1.4], palette.trim, { roughness: 0.8 }),
    v6BoxGroup('wall_base', [0, t / 2, 0], [g + t * 0.4, t, t * 1.4], palette.trim, { roughness: 0.9 })
  ]);
  build('wall_door', [
    v6BoxGroup('door_left', [-g * 0.32, wallH / 2, 0], [g * 0.36, wallH, t], palette.stone),
    v6BoxGroup('door_right', [g * 0.32, wallH / 2, 0], [g * 0.36, wallH, t], palette.stone),
    v6BoxGroup('door_top', [0, wallH - g * 0.3, 0], [g * 0.28, g * 0.6, t], palette.stone),
    v6BoxGroup('door_arch', [0, wallH - g * 0.62, 0], [g * 0.34, g * 0.12, t * 1.3], palette.accent, { metallic: 0.2 })
  ]);
  build('wall_window', [
    v6BoxGroup('window_left', [-g * 0.34, wallH / 2, 0], [g * 0.32, wallH, t], palette.stone),
    v6BoxGroup('window_right', [g * 0.34, wallH / 2, 0], [g * 0.32, wallH, t], palette.stone),
    v6BoxGroup('window_bottom', [0, wallH * 0.28, 0], [g * 0.36, wallH * 0.56, t], palette.stone),
    v6BoxGroup('window_top', [0, wallH * 0.83, 0], [g * 0.36, wallH * 0.34, t], palette.stone),
    v6BoxGroup('window_bar', [0, wallH * 0.55, 0], [g * 0.05, wallH * 0.5, t * 1.1], palette.wood)
  ]);
  build('floor', [
    v6BoxGroup('floor_slab', [0, -t / 2, 0], [g, t, g], palette.trim, { roughness: 0.95 }),
    v6BoxGroup('floor_tile', [0, 0.002, 0], [g * 0.72, 0.006, g * 0.72], palette.stone, { roughness: 0.9 })
  ]);
  build('ceiling', [
    v6BoxGroup('ceiling_slab', [0, wallH + t / 2, 0], [g, t, g], palette.trim, { roughness: 0.95 })
  ]);
  const ramp = [];
  const steps = 6;
  for (let i = 0; i < steps; i++) {
    const h = wallH * ((i + 1) / steps);
    ramp.push(v6BoxGroup('ramp_' + i, [0, h / 2, -half + g * (i + 0.5) / steps], [g * 0.9, h, g / steps], palette.stone, { roughness: 0.9 }));
  }
  build('ramp', ramp);
  const stairs = [];
  for (let i = 0; i < 6; i++) {
    stairs.push(v6BoxGroup('stair_' + i, [0, wallH * (i + 1) / 12, half - g * (i + 0.5) / 6], [g * 0.86, wallH * (i + 1) / 6, g / 6], palette.stone));
  }
  build('stairs', stairs);
  build('pillar', [
    v6CylinderGroup('pillar_shaft', [0, wallH / 2, 0], g * 0.14, wallH, 'y', palette.stone, { segments: 12, roughness: 0.85 }),
    v6BoxGroup('pillar_base', [0, t / 2, 0], [g * 0.42, t, g * 0.42], palette.trim),
    v6BoxGroup('pillar_cap', [0, wallH - t / 2, 0], [g * 0.42, t, g * 0.42], palette.trim)
  ]);
  build('crate', [
    v6BoxGroup('crate_body', [0, g * 0.35, 0], [g * 0.62, g * 0.7, g * 0.62], palette.wood, { roughness: 0.85 }),
    v6BoxGroup('crate_band_x', [0, g * 0.35, 0], [g * 0.66, g * 0.1, g * 0.66], palette.trim),
    v6BoxGroup('crate_lid', [0, g * 0.72, 0], [g * 0.58, g * 0.06, g * 0.58], palette.trim)
  ]);
  const barrel = [
    v6CylinderGroup('barrel_body', [0, g * 0.38, 0], g * 0.28, g * 0.76, 'y', palette.wood, { segments: 14, roughness: 0.7 })
  ];
  for (let i = 0; i < 3; i++) {
    barrel.push(v6CylinderGroup('barrel_ring_' + i, [0, g * (0.16 + i * 0.22), 0], g * 0.29, g * 0.045, 'y', palette.metal, { segments: 14, metallic: 0.6, roughness: 0.35 }));
  }
  build('barrel', barrel);
  build('arch', [
    v6BoxGroup('arch_left', [-g * 0.34, wallH / 2, 0], [g * 0.16, wallH, g * 0.25], palette.stone),
    v6BoxGroup('arch_right', [g * 0.34, wallH / 2, 0], [g * 0.16, wallH, g * 0.25], palette.stone),
    v6BoxGroup('arch_top', [0, wallH - g * 0.16, 0], [g * 0.84, g * 0.3, g * 0.25], palette.stone),
    v6BoxGroup('arch_key', [0, wallH - g * 0.02, 0], [g * 0.14, g * 0.14, g * 0.32], palette.accent)
  ]);
  const roof = [];
  roof.push(v9RotBox('roof_left', [-g * 0.26, wallH + g * 0.3, 0], [g * 0.62, g * 0.1, g], palette.trim, [0, 0, 0.5]));
  roof.push(v9RotBox('roof_right', [g * 0.26, wallH + g * 0.3, 0], [g * 0.62, g * 0.1, g], palette.trim, [0, 0, -0.5]));
  roof.push(v6BoxGroup('roof_ridge', [0, wallH + g * 0.44, 0], [g * 0.12, g * 0.1, g], palette.wood));
  build('roof', roof);
  return mods;
}

function v9KitCollision(model) {
  const groups = [];
  for (const g of model.groups) {
    if (!g.indices.length) continue;
    let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (let i = 0; i < g.positions.length; i += 3) {
      const x = g.positions[i], y = g.positions[i + 1], z = g.positions[i + 2];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, cz = (minZ + maxZ) / 2;
    const sx = Math.max(0.02, maxX - minX), sy = Math.max(0.02, maxY - minY), sz = Math.max(0.02, maxZ - minZ);
    groups.push(v6BoxGroup(g.name + '_collision', [cx, cy, cz], [sx, sy, sz], '#7A828E', { roughness: 0.9 }));
  }
  const out = v6ModelFromGroups(model.name + ' Collision', groups);
  out.collision = true;
  return out;
}

function v9KitLayout(layout, cols, rows, seed) {
  const rand = mulberry32(seed == null ? 1337 : seed);
  const id = String(layout || 'dungeon').toLowerCase();
  const placements = [];
  const add = (module, x, z, rot) => placements.push({ module, x: round(x, 4), z: round(z, 4), rot: rot || 0 });
  if (id === 'empty') {
    add('floor', 0, 0);
    add('wall', 0, -1, 0);
    return { placements, kind: id };
  }
  if (id === 'corridor') {
    const length = Math.max(3, cols);
    for (let i = 0; i < length; i++) {
      const x = (i - (length - 1) / 2);
      add('floor', x, 0);
      add(i % 3 === 0 ? 'wall_window' : 'wall', x, -1, 0);
      add('wall', x, 1, Math.PI);
      if (i === 0) add('arch', x, 0, 0);
      if (i === length - 1) add('arch', x, 0, 0);
    }
    return { placements, kind: id };
  }
  if (id === 'arena') {
    const radius = Math.max(2, Math.min(cols, rows) / 2 - 0.5);
    for (let z = 0; z < rows; z++) {
      for (let x = 0; x < cols; x++) {
        const dx = x - (cols - 1) / 2, dz = z - (rows - 1) / 2;
        const d = Math.hypot(dx, dz);
        if (d <= radius) add((x + z) % 4 === 0 ? 'floor' : 'floor', dx, dz);
        if (d > radius - 0.8 && d < radius + 0.4) add((x + z) % 3 === 0 ? 'pillar' : 'wall', dx, dz, Math.atan2(dx, dz));
      }
    }
    add('arch', 0, -radius, 0);
    return { placements, kind: id };
  }
  const room = id === 'room';
  for (let z = 0; z < rows; z++) {
    for (let x = 0; x < cols; x++) {
      const px = x - (cols - 1) / 2, pz = z - (rows - 1) / 2;
      add('floor', px, pz);
      const edgeX = x === 0 || x === cols - 1;
      const edgeZ = z === 0 || z === rows - 1;
      if (edgeX || edgeZ) {
        if (room) {
          if (z === rows - 1 && x === Math.floor(cols / 2)) add('wall_door', px, pz, 0);
          else if ((x + z) % 4 === 0) add('wall_window', px, pz, edgeX ? Math.PI / 2 : 0);
          else add('wall', px, pz, edgeX ? Math.PI / 2 : 0);
        } else {
          const roll = rand();
          if (roll < 0.62) add(roll < 0.2 ? 'wall_door' : (roll < 0.32 ? 'wall_window' : 'wall'), px, pz, edgeX ? Math.PI / 2 : 0);
          else if (roll < 0.78) add('pillar', px, pz);
          else placeDungeonProp(add, px, pz, rand);
        }
      } else if (!room) {
        const roll = rand();
        if (roll < 0.10) add('pillar', px, pz);
        else if (roll < 0.18) placeDungeonProp(add, px, pz, rand);
        else if (roll < 0.22) add('wall', px, pz, rand() < 0.5 ? 0 : Math.PI / 2);
      }
    }
  }
  if (!room) {
    const cx = Math.floor(cols / 2), cz = Math.floor(rows / 2);
    add('arch', cx - (cols - 1) / 2, cz - (rows - 1) / 2, 0);
  }
  return { placements, kind: room ? 'room' : 'dungeon' };
}

function placeDungeonProp(add, x, z, rand) {
  const r = rand();
  add(r < 0.55 ? 'crate' : 'barrel', x, z);
}

async function toolKit(args, io) {
  const a = args || {};
  const style = v9Pick(a.style, Object.keys(V9_KIT_STYLES), 'dungeon');
  const palette = V9_KIT_STYLES[style];
  const grid = v9Num(a.grid, 1, 0.5, 4);
  const cols = Math.round(v9Num(a.cols, 6, 3, 12));
  const rows = Math.round(v9Num(a.rows, 6, 3, 12));
  const layout = v9Pick(a.layout, ['dungeon', 'room', 'corridor', 'arena', 'empty'], 'dungeon');
  const allModules = ['wall', 'wall_door', 'wall_window', 'floor', 'ceiling', 'ramp', 'stairs', 'pillar', 'crate', 'barrel', 'arch', 'roof'];
  let modules = v9List(a.modules);
  if (!modules.length || modules.includes('all')) modules = allModules.slice();
  modules = modules.filter((m) => allModules.includes(m));
  if (!modules.length) throw new Error('No valid modules. Use: ' + allModules.join(', ') + ' or all.');
  const mods = v9KitModules(grid, palette);
  const dir = resolveOutDir(a.out_dir, defaultExportDir({ name: (a.name || 'Modular Kit ' + titleCase(style)) }));
  const files = {};
  const moduleRecords = [];
  for (const name of modules) {
    const mod = mods[name];
    const modDir = dir + '/modules/' + name;
    const glb = await writeBinary(io, modDir + '/model.glb', exportGLB(mod));
    const rec = { name, triangles: mod.triangles, size_m: mod.bounds.size.map((v) => round(v, 3)), glb };
    if (v9Bool(a.lods, true)) {
      const lod = decimateModel(mod, 0.45);
      rec.lod1 = await writeBinary(io, modDir + '/model-lod1.glb', exportGLB(lod));
      rec.lod1_triangles = lod.triangles;
    }
    if (v9Bool(a.collision, true)) {
      const collision = v9KitCollision(mod);
      rec.collision = await writeBinary(io, modDir + '/model-collision.glb', exportGLB(collision));
    }
    moduleRecords.push(rec);
  }

  const layoutResult = v9KitLayout(layout, cols, rows, a.seed == null ? 1337 : a.seed);
  const entries = [];
  for (const p of layoutResult.placements) {
    const mod = mods[p.module];
    if (!mod) continue;
    entries.push({
      model: mod, name: p.module,
      transform: { position: [p.x * grid, 0, p.z * grid], rotation: [0, p.rot, 0], scale: 1 }
    });
  }
  let kit = entries.length ? v6CombineModels(titleCase(style) + ' Modular Kit', entries) : v6ModelFromGroups('Empty Kit', []);
  kit.kit = { style, layout: layoutResult.kind, grid, cols, rows, modules: modules.length, pieces: entries.length };
  files.kit_glb = await writeBinary(io, dir + '/kit.glb', exportGLB(kit));
  if (v9Bool(a.collision, true)) {
    files.kit_collision_glb = await writeBinary(io, dir + '/kit-collision.glb', exportGLB(v9KitCollision(kit)));
  }
  files.layout_json = await v6WriteJson(io, dir + '/layout.json', {
    format: 'blender-forge-kit-layout', version: 1, plugin_version: V9_VERSION,
    style, grid, cols, rows, layout: layoutResult.kind,
    modules: moduleRecords, placements: layoutResult.placements,
    pieces: entries.length, triangles: kit.triangles,
    created_at: timestamp()
  });

  const swatchW = 64, swatchH = 48;
  const swatch = new Uint8Array(swatchW * swatchH * modules.length * 4);
  const colors = [palette.stone, palette.trim, palette.wood, palette.accent, palette.metal];
  for (let m = 0; m < modules.length; m++) {
    const rgb = hexToRgb(colors[m % colors.length]);
    for (let y = 0; y < swatchH; y++) {
      for (let x = 0; x < swatchW; x++) {
        const i = ((m * swatchH + y) * swatchW + x) * 4;
        swatch[i] = rgb[0]; swatch[i + 1] = rgb[1]; swatch[i + 2] = rgb[2]; swatch[i + 3] = 255;
      }
    }
  }
  files.palette_png = await writeBinary(io, dir + '/palette.png', rEncodePNG(swatchW, swatchH * modules.length, swatch));
  files.palette_json = await v6WriteJson(io, dir + '/palette.json', { style, colors, modules: modules.map((m, i) => ({ module: m, swatch: colors[i % colors.length] })) });

  const engines = v9List(a.engines);
  const engineList = (!engines.length || engines.includes('all')) ? ['unity', 'godot', 'unreal', 'threejs'] : engines.filter((e) => ['unity', 'godot', 'unreal', 'threejs'].includes(e));
  const engineDirs = {};
  for (const engine of engineList) {
    const eDir = dir + '/engines/' + engine;
    try { await io.copyFile({ from: files.kit_glb, to: eDir + '/kit.glb' }); } catch (e) { /* copy optional */ }
    if (files.kit_collision_glb) {
      try { await io.copyFile({ from: files.kit_collision_glb, to: eDir + '/kit-collision.glb' }); } catch (e) { /* optional */ }
    }
    engineDirs[engine] = eDir;
    files[engine + '_readme'] = await writeText(io, eDir + '/README-' + engine.toUpperCase() + '.txt', [
      'BLENDER FORGE — MODULAR KIT (' + engine + ')',
      '='.repeat(48), '',
      'Style   : ' + style,
      'Layout  : ' + layoutResult.kind + ' (' + cols + ' x ' + rows + ', ' + grid + ' m grid)',
      'Pieces  : ' + entries.length,
      '', 'FILES',
      '  kit.glb            Combined layout with ' + entries.length + ' grid-snapped pieces.',
      files.kit_collision_glb ? '  kit-collision.glb  Low-poly collision proxy.' : '',
      '', engine === 'unity' ? 'Drop kit.glb into Assets/; set Scale Factor 1 and import materials.' :
        engine === 'godot' ? 'Import kit.glb into res://; use MeshInstance3D + StaticBody3D collision.' :
        engine === 'unreal' ? 'Import kit.glb into Content/; enable Combine Meshes and generate lightmap UVs.' :
        'Load kit.glb with GLTFLoader; use kit-collision.glb for physics.',
      '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
    ].filter(Boolean).join('\n'));
  }
  files.engine_manifest = await v6WriteJson(io, dir + '/engines/manifest.json', {
    format: 'blender-forge-kit-engines', version: 1, style, layout: layoutResult.kind,
    grid, cols, rows, pieces: entries.length, engines: engineDirs
  });

  try {
    const still = rRenderStills(kit, {
      width: clamp(Math.round(Number(a.width) || 960), 320, 1600),
      height: clamp(Math.round(Number(a.height) || 720), 240, 1600),
      background: a.background || 'studio', shadow: true, views: ['isometric'], ss: 1,
      grade: a.grade, bloom: a.bloom !== false
    });
    files.render_png = await writeBinary(io, dir + '/kit-render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* optional */ }

  files.readme = await writeText(io, dir + '/README-KIT.txt', [
    'BLENDER FORGE — MODULAR GAME KIT',
    '='.repeat(48), '',
    'Style    : ' + style,
    'Layout   : ' + layoutResult.kind + ' (' + cols + ' x ' + rows + ' cells, ' + grid + ' m grid)',
    'Modules  : ' + modules.length + ' (' + modules.join(', ') + ')',
    'Pieces   : ' + entries.length + ' placed in kit.glb',
    'Triangles: ' + kit.triangles,
    '', 'FILES',
    '  kit.glb            Combined, grid-snapped layout.',
    '  layout.json        Placements, module stats and palette.',
    '  modules/<name>/    model.glb + LOD1 + collision per module.',
    '  engines/           Unity, Godot, Unreal and Three.js drop-in folders.',
    '  kit-render.png     Isometric preview.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));

  return {
    success: true, tool: 'blender_kit', version: V9_VERSION,
    kit: {
      style, layout: layoutResult.kind, grid, cols, rows,
      modules: moduleRecords, pieces: entries.length,
      triangles: kit.triangles, engines: engineList, palette
    },
    files, folder: dir,
    next_steps: [
      'Drop engines/<engine>/kit.glb into your project and add the collision mesh.',
      'Re-run with layout:"room" or "arena" for a different grid layout.',
      'Use modules/all in the engine to build extra rooms from the same kit.'
    ]
  };
}

/* ----------------------------------------------------------- print profile */

const V9_PRINTERS = {
  bambu_x1c: { label: 'Bambu Lab X1 Carbon', bed: [256, 256, 256], nozzle: 0.4, layer: 0.2, speed: 150, machine_rate: 0.8 },
  prusa_mk4: { label: 'Prusa MK4', bed: [250, 210, 220], nozzle: 0.4, layer: 0.2, speed: 110, machine_rate: 0.6 },
  ender3: { label: 'Creality Ender 3', bed: [220, 220, 250], nozzle: 0.4, layer: 0.2, speed: 60, machine_rate: 0.3 },
  resin_mars4: { label: 'Elegoo Mars 4 (resin)', bed: [143, 89, 175], nozzle: 0, layer: 0.05, speed: 45, machine_rate: 0.9, resin: true },
  voron24: { label: 'Voron 2.4 (300)', bed: [300, 300, 300], nozzle: 0.4, layer: 0.2, speed: 180, machine_rate: 1.0 }
};

const V9_MATERIALS = {
  pla: { label: 'PLA', density: 1.24, price_kg: 20, nozzle_temp: 210, bed_temp: 60, flow: 1.0 },
  petg: { label: 'PETG', density: 1.27, price_kg: 25, nozzle_temp: 240, bed_temp: 80, flow: 0.92 },
  abs: { label: 'ABS', density: 1.04, price_kg: 22, nozzle_temp: 250, bed_temp: 100, flow: 0.95 },
  tpu: { label: 'TPU', density: 1.21, price_kg: 35, nozzle_temp: 230, bed_temp: 45, flow: 0.55 },
  resin: { label: 'Resin', density: 1.10, price_kg: 45, nozzle_temp: 0, bed_temp: 0, flow: 0.8 },
  nylon: { label: 'Nylon', density: 1.14, price_kg: 40, nozzle_temp: 260, bed_temp: 90, flow: 0.9 }
};

function v9MeshVolume(model) {
  let vol = 0;
  for (const g of model.groups) {
    for (let i = 0; i < g.indices.length; i += 3) {
      const ia = g.indices[i] * 3, ib = g.indices[i + 1] * 3, ic = g.indices[i + 2] * 3;
      const ax = g.positions[ia], ay = g.positions[ia + 1], az = g.positions[ia + 2];
      const bx = g.positions[ib], by = g.positions[ib + 1], bz = g.positions[ib + 2];
      const cx = g.positions[ic], cy = g.positions[ic + 1], cz = g.positions[ic + 2];
      vol += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
    }
  }
  return Math.abs(vol);
}

function v9ScaleModel(model, factor) {
  if (Math.abs(factor - 1) < 1e-9) return model;
  const groups = model.groups.map((g) => {
    const out = v5CloneGroup(g);
    for (let i = 0; i < out.positions.length; i++) out.positions[i] = round(out.positions[i] * factor, 6);
    return out;
  });
  return v6ModelFromGroups(model.name, groups, { scale: (model.scale || 1) * factor });
}

function v9RotateModel(model, rot) {
  const groups = model.groups.map((g) => v6TransformGroup(g, { rotation: rot, position: [0, 0, 0], scale: 1 }));
  return v6ModelFromGroups(model.name, groups);
}

function v9SitOnBed(model) {
  const b = model.bounds;
  const delta = [-b.center[0], -b.min[1], -b.center[2]];
  return v6TranslateModel(model, delta);
}

function v9OrientForPrint(model, bed) {
  const candidates = [
    { id: 'as-is', rot: [0, 0, 0] },
    { id: 'x90', rot: [Math.PI / 2, 0, 0] },
    { id: 'y90', rot: [0, Math.PI / 2, 0] },
    { id: 'z90', rot: [0, 0, Math.PI / 2] },
    { id: 'x-90', rot: [-Math.PI / 2, 0, 0] },
    { id: 'x90z90', rot: [Math.PI / 2, 0, Math.PI / 2] }
  ];
  let best = null;
  for (const c of candidates) {
    const rotated = v9SitOnBed(v9RotateModel(model, c.rot));
    const size = rotated.bounds.size.map((v) => v * 1000);
    const fits = size[0] <= bed[0] + 1e-6 && size[2] <= bed[1] + 1e-6 && size[1] <= bed[2] + 1e-6;
    const score = (fits ? 1000 : 0) - size[1] * 2 - Math.max(0, size[0] - bed[0]) - Math.max(0, size[2] - bed[1]);
    if (!best || score > best.score) best = { id: c.id, rot: c.rot, model: rotated, size, fits, score };
  }
  return best;
}

async function toolPrintProfile(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  let model = loaded.model;
  if (a.color || a.accent_color) model = v7RecolorModel(model, a.color, a.accent_color);
  const profileKey = v9Pick(a.profile, Object.keys(V9_PRINTERS).concat(['custom']), 'bambu_x1c');
  const profile = V9_PRINTERS[profileKey] || {
    label: 'Custom printer', bed: [220, 220, 250], nozzle: 0.4, layer: 0.2, speed: 80, machine_rate: 0.5
  };
  const bed = [
    v9Num(a.bed_x, profile.bed[0], 80, 1000),
    v9Num(a.bed_y, profile.bed[1], 80, 1000),
    v9Num(a.bed_z, profile.bed[2], 80, 1000)
  ];
  const materialKey = v9Pick(a.material, Object.keys(V9_MATERIALS), profile.resin ? 'resin' : 'pla');
  const material = V9_MATERIALS[materialKey];
  const nozzle = v9Num(a.nozzle_mm, profile.nozzle, 0.2, 1.2);
  const layer = v9Num(a.layer_mm, profile.layer, 0.05, 0.6);
  const wallMm = v9Num(a.wall_mm, 1.2, 0.4, 8);
  const infill = Math.round(v9Num(a.infill_pct, 15, 0, 100));
  const copies = Math.round(v9Num(a.copies, 1, 1, 20));
  const scalePct = v9Num(a.scale_pct, 100, 10, 400);
  const priceKg = v9Num(a.price_per_kg, material.price_kg, 1, 1000);

  let printModel = v9ScaleModel(model, scalePct / 100);
  const oriented = v9OrientForPrint(printModel, bed);
  printModel = oriented.model;
  const mmModel = v9ScaleModel(printModel, 1000);
  const analysis = analyzePrintModel(printModel);
  const volumeM3 = v9MeshVolume(printModel);
  const volumeMm3 = volumeM3 * 1e9;
  const areaMm2 = (analysis.surface_area_m2 || 0) * 1e6;
  const shellMm3 = areaMm2 * wallMm * 1.04;
  const solidInfillMm3 = Math.max(0, volumeMm3 - shellMm3) * (infill / 100);
  const printVolumeMm3 = shellMm3 * (v9Bool(a.hollow, false) ? 1 : 0) + (v9Bool(a.hollow, false) ? shellMm3 : (shellMm3 + solidInfillMm3));
  const supportModel = v9Bool(a.supports, true) ? v6SupportModel(printModel, 40) : null;
  const supportMm3 = supportModel ? Math.max(1, supportModel.groups.length) * Math.PI * Math.pow(nozzle * 1.4, 2) * (printModel.bounds.size[1] * 1000) * 0.35 : 0;
  const totalMm3 = Math.max(1, printVolumeMm3 + supportMm3);
  const grams = (totalMm3 / 1000) * material.density;
  const layers = Math.max(1, Math.ceil((printModel.bounds.size[1] * 1000) / layer));
  const flow = Math.max(1, profile.speed * Math.max(0.25, nozzle) * layer * material.flow * 0.82);
  const printSeconds = Math.round((totalMm3 / flow) * 1.12 + layers * 4 + 300);
  const printHours = printSeconds / 3600;
  const materialCost = (grams / 1000) * priceKg;
  const machineCost = printHours * (profile.machine_rate || 0.5) * 1.5;
  const cost = materialCost * copies + machineCost * copies;
  const layerTime = printSeconds / layers;

  const dir = resolveOutDir(a.out_dir, defaultExportDir({ name: model.name + ' print' }));
  const files = {};
  files.print_stl = await writeBinary(io, dir + '/model-print.stl', exportSTL(mmModel));
  files.print_3mf = await writeBinary(io, dir + '/model-print.3mf', export3MF(mmModel));
  files.print_glb = await writeBinary(io, dir + '/model-print.glb', exportGLB(printModel));

  let hollow = null;
  if (v9Bool(a.hollow, false)) {
    hollow = v6HollowModel(printModel, wallMm / 1000, a.drain_holes == null ? 2 : a.drain_holes);
    files.hollow_stl = await writeBinary(io, dir + '/model-hollow.stl', exportSTL(v9ScaleModel(hollow, 1000)));
    files.hollow_glb = await writeBinary(io, dir + '/model-hollow.glb', exportGLB(hollow));
  }
  if (supportModel) {
    files.supports_stl = await writeBinary(io, dir + '/supports.stl', exportSTL(v9ScaleModel(supportModel, 1000)));
    files.supports_glb = await writeBinary(io, dir + '/supports.glb', exportGLB(supportModel));
  }

  const fit = {
    model_mm: printModel.bounds.size.map((v) => round(v * 1000, 2)),
    bed_mm: bed,
    fits: oriented.fits,
    orientation: oriented.id,
    scale_pct: scalePct
  };
  let plates = null;
  if (v9Bool(a.split_plates, true)) {
    const bedModel = p50BedLayout(printModel, { bed_x: bed[0], bed_z: bed[1], gap: 4 });
    files.bed_3mf = await writeBinary(io, dir + '/bed-layout.3mf', export3MF(bedModel));
    files.bed_stl = await writeBinary(io, dir + '/bed-layout.stl', exportSTL(bedModel));
    try {
      const still = rRenderStills(bedModel, { width: 800, height: 640, view: 'top', ss: 1, background: 'studio', shadow: true });
      files.bed_png = await writeBinary(io, dir + '/bed-preview.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
    } catch (e) { /* optional */ }
    const footprint = Math.max(1, (printModel.bounds.size[0] * 1000) * (printModel.bounds.size[2] * 1000));
    const perPlate = Math.max(1, Math.floor((bed[0] * bed[1] * 0.82) / footprint));
    plates = {
      parts: bedModel.layout ? bedModel.layout.parts : [],
      fits_single_plate: bedModel.layout ? bedModel.layout.fits : oriented.fits,
      copies, copies_per_plate: perPlate,
      plates_needed: Math.ceil(copies / perPlate),
      gap_mm: 4
    };
    files.bed_json = await v6WriteJson(io, dir + '/bed-layout.json', {
      format: 'blender-forge-bed', version: 2, bed, gap: 4,
      fits: bedModel.layout ? bedModel.layout.fits : false,
      parts: bedModel.layout ? bedModel.layout.parts : [], copies, plates
    });
  }

  const plan = {
    format: 'blender-forge-print-profile', version: 2, plugin_version: V9_VERSION,
    name: model.name, created_at: timestamp(),
    printer: { id: profileKey, label: profile.label, bed_mm: bed, nozzle_mm: nozzle, layer_mm: layer },
    material: { id: materialKey, label: material.label, density: material.density, price_per_kg: priceKg, nozzle_temp: material.nozzle_temp, bed_temp: material.bed_temp },
    model: {
      scale_pct: scalePct, size_mm: printModel.bounds.size.map((v) => round(v * 1000, 2)),
      triangles: printModel.triangles, volume_cm3: round(volumeMm3 / 1000, 2),
      surface_cm2: round(areaMm2 / 100, 2)
    },
    settings: { wall_mm: wallMm, infill_pct: infill, hollow: v9Bool(a.hollow, false), drain_holes: a.drain_holes == null ? 2 : a.drain_holes, supports: !!supportModel, auto_orient: v9Bool(a.auto_orient, true) },
    estimate: {
      material_cm3: round(totalMm3 / 1000, 2),
      mass_g: round(grams, 2),
      material_cost: round(materialCost, 2),
      machine_cost: round(machineCost, 2),
      total_cost: round(cost, 2),
      print_seconds: printSeconds,
      print_time: Math.floor(printSeconds / 3600) + 'h ' + String(Math.round((printSeconds % 3600) / 60)).padStart(2, '0') + 'm',
      print_time_range: [Math.floor(printSeconds * 0.8 / 3600) + 'h ' + String(Math.round((printSeconds * 0.8 % 3600) / 60)).padStart(2, '0') + 'm', Math.floor(printSeconds * 1.2 / 3600) + 'h ' + String(Math.round((printSeconds * 1.2 % 3600) / 60)).padStart(2, '0') + 'm'],
      layers, layer_time_s: round(layerTime, 1), copies, cost_per_copy: round(cost / copies, 2)
    },
    fit, plates, analysis, files: Object.keys(files)
  };
  files.print_plan = await v6WriteJson(io, dir + '/print-plan.json', plan);
  files.readme = await writeText(io, dir + '/README-PRINT.txt', [
    'BLENDER FORGE — PRINT PROFILE 2.0',
    '='.repeat(48), '',
    'Printer   : ' + profile.label + ' (' + bed.join(' x ') + ' mm)',
    'Material  : ' + material.label + ' @ ' + priceKg + '/kg',
    'Model     : ' + model.name + ' (' + printModel.bounds.size.map((v) => round(v * 1000, 1)).join(' x ') + ' mm)',
    'Orientation: ' + oriented.id + (fit.fits ? ' — fits the bed' : ' — WARNING: does not fit the bed'),
    'Wall      : ' + wallMm + ' mm, infill ' + infill + '%',
    'Mass      : ' + round(grams, 1) + ' g per copy',
    'Time      : ' + plan.estimate.print_time + ' per copy',
    'Cost      : ' + plan.estimate.total_cost + ' for ' + copies + ' copy/copies',
    '', 'FILES',
    '  model-print.stl   Millimetre-scale solid model.',
    '  model-print.3mf   Slicer-ready 3MF.',
    hollow ? '  model-hollow.stl  Hollow shell with ' + (a.drain_holes == null ? 2 : a.drain_holes) + ' drain holes.' : '',
    supportModel ? '  supports.stl      Support pillars for overhangs.' : '',
    plates ? '  bed-layout.stl    3MF/STL plate packing.' : '',
    '  print-plan.json   Machine, material, time, mass and cost estimate.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].filter(Boolean).join('\n'));

  return {
    success: true, tool: 'blender_print_profile', version: V9_VERSION,
    printer: plan.printer, material: plan.material, settings: plan.settings,
    estimate: plan.estimate, fit, plates, analysis,
    files, folder: dir,
    next_steps: [
      fit.fits ? 'Open model-print.stl or model-print.3mf in your slicer.' : 'Scale down or rotate the model; it does not fit the selected bed.',
      'Use print-plan.json for material, time and cost estimates.',
      'Enable hollow:true and supports:true for display pieces with overhangs.'
    ]
  };
}

/* --------------------------------------------------------- Bharat pack */

const V9_BHARAT_PROMPTS = [
  'a colourful Mumbai auto-rickshaw with a green canopy and yellow body',
  'a Punjab truck-art truck with painted panels, flags and chrome horns',
  'a South Indian temple gopuram with tiers, pillars and a gold finial',
  'a row of clay diyas glowing on a Diwali night',
  'a festive rangoli with marigold garlands and hanging lanterns',
  'a busy Indian street with a chai stall, rickshaw and temple silhouette'
];

function v9BharatColors(variant) {
  const v = v9Pick(variant, ['classic', 'deluxe', 'festive', 'weathered', 'neon'], 'classic');
  const palettes = {
    classic: { body: '#F4C430', panel: '#2E9E5B', roof: '#15171C', accent: '#D62828', metal: '#C7CDD6', glow: '#FFB347', stone: '#C8A97E', cloth: '#F2F4F8' },
    deluxe: { body: '#D4A017', panel: '#6E1423', roof: '#2B3038', accent: '#F4EEDF', metal: '#D4A017', glow: '#FFD27A', stone: '#B8A98A', cloth: '#F4EEDF' },
    festive: { body: '#F26B5E', panel: '#E84A8A', roof: '#7C3AED', accent: '#F4C430', metal: '#F4C430', glow: '#FFD27A', stone: '#C8A97E', cloth: '#F2F4F8' },
    weathered: { body: '#B87333', panel: '#2E9E5B', roof: '#2B3038', accent: '#D9C7A7', metal: '#9AA7B8', glow: '#F28C28', stone: '#9C8B72', cloth: '#D9C7A7' },
    neon: { body: '#22B8CF', panel: '#C026D3', roof: '#15171C', accent: '#84CC16', metal: '#C7CDD6', glow: '#22D3EE', stone: '#3D4B5C', cloth: '#F2F4F8' }
  };
  const p = palettes[v];
  return Object.assign({ variant: v }, p);
}

function v9BharatWheel(groups, name, center, radius, width, color) {
  groups.push(v6CylinderGroup(name + '_tyre', center, radius, width, 'x', '#15171C', { segments: 14, roughness: 0.9 }));
  groups.push(v6CylinderGroup(name + '_hub', center, radius * 0.45, width * 1.08, 'x', color || '#C7CDD6', { segments: 12, metallic: 0.6, roughness: 0.35 }));
}

function v9BharatAutoRickshaw(a, pal) {
  const groups = [];
  const body = v9Hex(a.color, pal.body);
  const panel = v9Hex(a.accent_color, pal.panel);
  groups.push(v6BoxGroup('chassis', [0, 0.38, 0], [1.45, 0.18, 2.25], '#2B3038', { roughness: 0.8 }));
  groups.push(v6BoxGroup('body_lower', [0, 0.62, 0.1], [1.42, 0.42, 2.0], body, { roughness: 0.55 }));
  groups.push(v6BoxGroup('cabin', [0, 1.02, -0.42], [1.34, 0.66, 1.12], panel, { roughness: 0.5 }));
  groups.push(v6BoxGroup('roof', [0, 1.42, 0.05], [1.5, 0.12, 2.05], pal.roof, { roughness: 0.5 }));
  groups.push(v6BoxGroup('windshield', [0, 1.12, -0.99], [1.16, 0.44, 0.05], '#9AD7F2', { metallic: 0.1, roughness: 0.15, alpha: 0.72 }));
  groups.push(v6BoxGroup('seat', [0, 0.88, 0.18], [1.06, 0.16, 0.74], '#2B3038', { roughness: 0.8 }));
  groups.push(v6BoxGroup('seat_back', [0, 1.06, 0.54], [1.06, 0.44, 0.14], '#2B3038', { roughness: 0.8 }));
  groups.push(v6BoxGroup('canopy_side_l', [-0.71, 0.98, 0.25], [0.05, 0.62, 1.5], panel, { roughness: 0.6 }));
  groups.push(v6BoxGroup('canopy_side_r', [0.71, 0.98, 0.25], [0.05, 0.62, 1.5], panel, { roughness: 0.6 }));
  groups.push(v6BoxGroup('bumper', [0, 0.44, -1.2], [1.5, 0.16, 0.14], pal.metal, { metallic: 0.7, roughness: 0.3 }));
  groups.push(v6CylinderGroup('headlight', [0, 0.78, -1.14], 0.115, 0.06, 'z', pal.glow, { segments: 12, emissive: 0.6, roughness: 0.2 }));
  groups.push(v6BoxGroup('number_plate', [0, 0.52, -1.26], [0.44, 0.14, 0.03], '#F2F4F8', { roughness: 0.5 }));
  v9BharatWheel(groups, 'wheel_front', [0, 0.34, -1.02], 0.31, 0.16, pal.metal);
  v9BharatWheel(groups, 'wheel_rear_l', [-0.62, 0.34, 0.74], 0.31, 0.16, pal.metal);
  v9BharatWheel(groups, 'wheel_rear_r', [0.62, 0.34, 0.74], 0.31, 0.16, pal.metal);
  groups.push(v6CylinderGroup('flag_pole', [-0.55, 1.66, 0.8], 0.015, 0.55, 'y', pal.metal, { segments: 6 }));
  groups.push(v6BoxGroup('flag', [-0.55, 1.9, 0.8], [0.24, 0.16, 0.02], pal.accent, { roughness: 0.6 }));
  groups.push(v6BoxGroup('stripe_l', [-0.72, 0.72, 0.1], [0.02, 0.12, 1.8], pal.accent, { roughness: 0.5 }));
  groups.push(v6BoxGroup('stripe_r', [0.72, 0.72, 0.1], [0.02, 0.12, 1.8], pal.accent, { roughness: 0.5 }));
  const model = v6ModelFromGroups('Auto Rickshaw', groups);
  model.bharat = { subject: 'auto_rickshaw', variant: pal.variant, style: 'classic' };
  return model;
}

function v9BharatTruckArt(a, pal) {
  const groups = [];
  const body = v9Hex(a.color, pal.body);
  const panel = v9Hex(a.accent_color, pal.panel);
  groups.push(v6BoxGroup('chassis', [0, 0.42, 0], [2.2, 0.2, 5.2], '#2B3038', { roughness: 0.85 }));
  groups.push(v6BoxGroup('cab', [0, 1.05, -1.7], [2.1, 1.25, 1.45], body, { roughness: 0.5 }));
  groups.push(v6BoxGroup('cab_roof', [0, 1.74, -1.7], [2.2, 0.12, 1.5], pal.accent, { roughness: 0.5 }));
  groups.push(v6BoxGroup('windshield', [0, 1.35, -2.4], [1.8, 0.55, 0.06], '#9AD7F2', { metallic: 0.1, roughness: 0.15, alpha: 0.7 }));
  groups.push(v6BoxGroup('cargo', [0, 1.25, 1.05], [2.3, 1.55, 3.0], panel, { roughness: 0.55 }));
  groups.push(v6BoxGroup('cargo_roof', [0, 2.08, 1.05], [2.4, 0.1, 3.1], pal.accent, { roughness: 0.5 }));
  groups.push(v6BoxGroup('cargo_back', [0, 1.2, 2.56], [2.2, 1.45, 0.08], '#F2F4F8', { roughness: 0.7 }));
  for (let i = 0; i < 5; i++) {
    groups.push(v6BoxGroup('panel_stripe_' + i, [0, 0.9 + i * 0.3, 2.61], [2.05, 0.08, 0.02], i % 2 ? pal.accent : pal.body, { roughness: 0.5 }));
    groups.push(v6BoxGroup('side_stripe_l_' + i, [-1.16, 0.75 + i * 0.28, 1.05], [0.02, 0.09, 2.85], i % 2 ? pal.accent : pal.body, { roughness: 0.5 }));
    groups.push(v6BoxGroup('side_stripe_r_' + i, [1.16, 0.75 + i * 0.28, 1.05], [0.02, 0.09, 2.85], i % 2 ? pal.accent : pal.body, { roughness: 0.5 }));
  }
  groups.push(v6BoxGroup('bumper', [0, 0.46, -2.58], [2.3, 0.18, 0.16], pal.metal, { metallic: 0.7, roughness: 0.3 }));
  groups.push(v6BoxGroup('grille', [0, 0.82, -2.5], [1.5, 0.36, 0.08], pal.metal, { metallic: 0.8, roughness: 0.25 }));
  groups.push(v6CylinderGroup('horn_l', [-0.6, 1.55, -2.55], 0.09, 0.4, 'y', pal.accent, { segments: 10, metallic: 0.7, roughness: 0.25 }));
  groups.push(v6CylinderGroup('horn_r', [0.0, 1.55, -2.55], 0.09, 0.4, 'y', pal.metal, { segments: 10, metallic: 0.7, roughness: 0.25 }));
  v9BharatWheel(groups, 'wheel_f_l', [-0.95, 0.4, -1.7], 0.4, 0.2, pal.metal);
  v9BharatWheel(groups, 'wheel_f_r', [0.95, 0.4, -1.7], 0.4, 0.2, pal.metal);
  v9BharatWheel(groups, 'wheel_r_l', [-0.95, 0.4, 1.15], 0.4, 0.2, pal.metal);
  v9BharatWheel(groups, 'wheel_r_r', [0.95, 0.4, 1.15], 0.4, 0.2, pal.metal);
  v9BharatWheel(groups, 'wheel_rr_l', [-0.95, 0.4, 1.95], 0.4, 0.2, pal.metal);
  v9BharatWheel(groups, 'wheel_rr_r', [0.95, 0.4, 1.95], 0.4, 0.2, pal.metal);
  groups.push(v6CylinderGroup('flag_pole_l', [-1.1, 2.35, -1.7], 0.02, 0.7, 'y', pal.metal, { segments: 6 }));
  groups.push(v6BoxGroup('flag_l', [-1.1, 2.62, -1.7], [0.32, 0.2, 0.02], pal.accent, { roughness: 0.6 }));
  groups.push(v6CylinderGroup('flag_pole_r', [1.1, 2.35, -1.7], 0.02, 0.7, 'y', pal.metal, { segments: 6 }));
  groups.push(v6BoxGroup('flag_r', [1.1, 2.62, -1.7], [0.32, 0.2, 0.02], pal.body, { roughness: 0.6 }));
  const model = v6ModelFromGroups('Truck Art Truck', groups);
  model.bharat = { subject: 'truck_art', variant: pal.variant, style: 'truck_art' };
  return model;
}

function v9BharatTemple(a, pal) {
  const groups = [];
  const stone = v9Hex(a.color, pal.stone);
  const accent = v9Hex(a.accent_color, pal.accent);
  groups.push(v6BoxGroup('plinth_1', [0, 0.12, 0], [3.4, 0.24, 3.4], stone, { roughness: 0.9 }));
  groups.push(v6BoxGroup('plinth_2', [0, 0.32, 0], [2.9, 0.18, 2.9], '#B8A98A', { roughness: 0.9 }));
  for (let i = 0; i < 4; i++) {
    groups.push(v6BoxGroup('step_' + i, [0, 0.06 + i * 0.07, -1.9 - i * 0.18], [1.4, 0.12, 0.28], stone));
  }
  groups.push(v6BoxGroup('sanctum', [0, 1.1, 0.1], [1.9, 1.5, 1.9], stone, { roughness: 0.85 }));
  groups.push(v6BoxGroup('door', [0, 1.0, -0.87], [0.72, 0.95, 0.06], '#3B2A1A', { roughness: 0.8 }));
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      groups.push(v6CylinderGroup('pillar_' + sx + '_' + sz, [sx * 1.28, 1.05, sz * 1.28], 0.12, 1.55, 'y', stone, { segments: 10, roughness: 0.85 }));
      groups.push(v6BoxGroup('pillar_base_' + sx + '_' + sz, [sx * 1.28, 0.34, sz * 1.28], [0.4, 0.12, 0.4], accent));
    }
  }
  groups.push(v6BoxGroup('mandapa_roof', [0, 1.9, 0.1], [3.0, 0.16, 3.0], accent, { roughness: 0.6 }));
  for (let i = 0; i < 5; i++) {
    const w = 1.7 - i * 0.26;
    groups.push(v6BoxGroup('shikhara_' + i, [0, 2.15 + i * 0.3, 0.1], [w, 0.3, w], i % 2 ? accent : stone, { roughness: 0.7 }));
  }
  groups.push(v6CylinderGroup('dome', [0, 3.75, 0.1], 0.38, 0.4, 'y', pal.metal, { segments: 16, metallic: 0.5, roughness: 0.35 }));
  groups.push(v6CylinderGroup('finial', [0, 4.15, 0.1], 0.06, 0.45, 'y', '#D4A017', { segments: 8, metallic: 0.8, roughness: 0.25 }));
  groups.push(v6CylinderGroup('flag_pole', [0, 4.55, 0.1], 0.015, 0.5, 'y', '#8B5A2B', { segments: 6 }));
  groups.push(v6BoxGroup('flag', [0.16, 4.72, 0.1], [0.3, 0.2, 0.02], accent, { roughness: 0.6 }));
  groups.push(v6CylinderGroup('lamp_l', [-1.55, 0.65, -1.1], 0.08, 0.28, 'y', '#D4A017', { segments: 8, emissive: 0.5 }));
  groups.push(v6CylinderGroup('lamp_r', [1.55, 0.65, -1.1], 0.08, 0.28, 'y', '#D4A017', { segments: 8, emissive: 0.5 }));
  const model = v6ModelFromGroups('Bharat Temple', groups);
  model.bharat = { subject: 'temple', variant: pal.variant, style: 'nagara' };
  return model;
}

function v9BharatDiya(a, pal) {
  const groups = [];
  const clay = v9Hex(a.color, '#B87333');
  const accent = v9Hex(a.accent_color, pal.accent);
  groups.push(v6CylinderGroup('diya_bowl', [0, 0.06, 0], 0.36, 0.12, 'y', clay, { segments: 18, roughness: 0.75 }));
  groups.push(v6CylinderGroup('diya_oil', [0, 0.125, 0], 0.30, 0.03, 'y', '#F4C430', { segments: 16, metallic: 0.1, roughness: 0.4 }));
  groups.push(v6CylinderGroup('diya_rim', [0, 0.13, 0], 0.37, 0.035, 'y', accent, { segments: 18, metallic: 0.4, roughness: 0.35 }));
  groups.push(v6CylinderGroup('wick', [0.12, 0.17, 0], 0.025, 0.09, 'y', '#2B3038', { segments: 6, roughness: 0.9 }));
  groups.push(v6TransformGroup(v6UvSphereGroup(0.075, pal.glow, { segments: 12, rings: 8 }), { position: [0.12, 0.28, 0], scale: 1 }));
  groups.push(v6BoxGroup('diya_base', [0, 0.01, 0], [0.55, 0.02, 0.55], '#8B5A2B', { roughness: 0.9 }));
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2;
    groups.push(v6CylinderGroup('petal_' + i, [Math.cos(angle) * 0.48, 0.02, Math.sin(angle) * 0.48], 0.1, 0.02, 'y', i % 2 ? accent : '#F4C430', { segments: 10, roughness: 0.6 }));
  }
  const model = v6ModelFromGroups('Diya Lamp', groups);
  model.bharat = { subject: 'diya', variant: pal.variant, style: 'festival' };
  return model;
}

function v9BharatFestival(a, pal) {
  const groups = [];
  const accent = v9Hex(a.accent_color, pal.accent);
  groups.push(v6CylinderGroup('rangoli_base', [0, 0.02, 0], 1.35, 0.04, 'y', '#F2F4F8', { segments: 28, roughness: 0.9 }));
  const petals = 12;
  for (let i = 0; i < petals; i++) {
    const angle = (i / petals) * Math.PI * 2;
    const r = 0.95;
    groups.push(v9RotBox('rangoli_petal_' + i, [Math.cos(angle) * r, 0.045, Math.sin(angle) * r], [0.42, 0.02, 0.2], i % 3 === 0 ? accent : (i % 3 === 1 ? '#F26B5E' : '#F4C430'), [0, -angle, 0], { roughness: 0.7 }));
  }
  groups.push(v6CylinderGroup('rangoli_center', [0, 0.05, 0], 0.32, 0.03, 'y', '#F26B5E', { segments: 20, roughness: 0.7 }));
  const lanternPositions = [[-1.6, 1.9, -1.1], [1.6, 1.9, -1.1], [0, 1.9, 1.7]];
  for (let i = 0; i < lanternPositions.length; i++) {
    const p = lanternPositions[i];
    groups.push(v6CylinderGroup('lantern_string_' + i, [p[0], p[1] + 0.55, p[2]], 0.012, 1.1, 'y', '#8B5A2B', { segments: 6 }));
    groups.push(v6CylinderGroup('lantern_body_' + i, [p[0], p[1], p[2]], 0.25, 0.42, 'y', '#F26B5E', { segments: 12, emissive: 0.35, roughness: 0.5 }));
    groups.push(v6CylinderGroup('lantern_cap_' + i, [p[0], p[1] + 0.24, p[2]], 0.28, 0.06, 'y', '#D4A017', { segments: 12, metallic: 0.5, roughness: 0.35 }));
    groups.push(v6CylinderGroup('lantern_tassel_' + i, [p[0], p[1] - 0.28, p[2]], 0.02, 0.2, 'y', accent, { segments: 6 }));
  }
  groups.push(v6CylinderGroup('diya_a', [-0.8, 0.1, 0.7], 0.18, 0.08, 'y', '#B87333', { segments: 14, roughness: 0.8 }));
  groups.push(v6TransformGroup(v6UvSphereGroup(0.05, pal.glow, { segments: 10, rings: 6 }), { position: [-0.8, 0.22, 0.7], scale: 1 }));
  groups.push(v6CylinderGroup('diya_b', [0.8, 0.1, 0.7], 0.18, 0.08, 'y', '#B87333', { segments: 14, roughness: 0.8 }));
  groups.push(v6TransformGroup(v6UvSphereGroup(0.05, pal.glow, { segments: 10, rings: 6 }), { position: [0.8, 0.22, 0.7], scale: 1 }));
  const model = v6ModelFromGroups('Festival Rangoli', groups);
  model.bharat = { subject: 'festival', variant: pal.variant, style: 'diwali' };
  return model;
}

function v9BharatStreet(a, pal) {
  const pieces = [];
  pieces.push({ model: v9BharatAutoRickshaw(a, pal), name: 'street_auto', transform: { position: [-0.9, 0, 0.9], rotation: [0, 0.35, 0], scale: 1 } });
  pieces.push({ model: v9BharatTemple(a, pal), name: 'street_temple', transform: { position: [2.6, 0, -1.6], rotation: [0, -0.2, 0], scale: 0.62 } });
  const stall = [];
  stall.push(v6BoxGroup('stall_counter', [0, 0.55, 0], [1.8, 0.7, 0.9], '#8B5A2B', { roughness: 0.8 }));
  stall.push(v6BoxGroup('stall_top', [0, 1.02, 0], [2.0, 0.08, 1.1], '#D9A441', { roughness: 0.7 }));
  stall.push(v6BoxGroup('stall_roof', [0, 1.55, 0], [2.2, 0.12, 1.3], pal.accent, { roughness: 0.6 }));
  stall.push(v6CylinderGroup('stall_pole_l', [-0.9, 1.25, 0.4], 0.04, 0.7, 'y', '#5B6470', { segments: 8 }));
  stall.push(v6CylinderGroup('stall_pole_r', [0.9, 1.25, 0.4], 0.04, 0.7, 'y', '#5B6470', { segments: 8 }));
  stall.push(v6CylinderGroup('stall_kettle', [0.35, 1.12, 0.05], 0.14, 0.2, 'y', '#C7CDD6', { segments: 12, metallic: 0.7, roughness: 0.3 }));
  stall.push(v6CylinderGroup('stall_cup_a', [-0.25, 1.08, -0.1], 0.05, 0.1, 'y', '#F2F4F8', { segments: 8 }));
  stall.push(v6CylinderGroup('stall_cup_b', [-0.08, 1.08, -0.1], 0.05, 0.1, 'y', '#F2F4F8', { segments: 8 }));
  pieces.push({ model: v6ModelFromGroups('Chai Stall', stall), name: 'street_chai', transform: { position: [-2.0, 0, -0.6], rotation: [0, 0.5, 0], scale: 1 } });
  const tree = [];
  tree.push(v6CylinderGroup('tree_trunk', [0, 0.9, 0], 0.11, 1.8, 'y', '#7A5230', { segments: 10 }));
  tree.push(v6TransformGroup(v6UvSphereGroup(0.8, '#2E9E5B', { segments: 14, rings: 10 }), { position: [0, 2.0, 0], scale: 1 }));
  tree.push(v6TransformGroup(v6UvSphereGroup(0.55, '#10B981', { segments: 12, rings: 8 }), { position: [0.45, 2.25, 0.25], scale: 1 }));
  pieces.push({ model: v6ModelFromGroups('Street Tree', tree), name: 'street_tree', transform: { position: [2.2, 0, 1.8], rotation: [0, 0, 0], scale: 1 } });
  const groups = [];
  groups.push(v6BoxGroup('street_ground', [0, -0.04, 0], [10, 0.08, 10], '#D9C7A7', { roughness: 0.95 }));
  groups.push(v6BoxGroup('street_road', [0, -0.005, 0], [9.2, 0.03, 3.2], '#5B6470', { roughness: 0.95 }));
  for (let i = 0; i < 8; i++) {
    groups.push(v6BoxGroup('road_dash_' + i, [-3.6 + i * 1.0, 0.015, 0], [0.45, 0.02, 0.12], '#F2F4F8', { roughness: 0.7 }));
  }
  const combined = v6CombineModels('Bharat Street', pieces.concat([{ model: v6ModelFromGroups('Street Base', groups), name: 'street_base', transform: { position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 } }]));
  combined.bharat = { subject: 'street', variant: pal.variant, style: 'bazaar' };
  return combined;
}

function v9BharatModel(subject, a, pal) {
  const id = String(subject || 'auto_rickshaw').toLowerCase();
  if (id === 'truck_art' || id === 'truck') return v9BharatTruckArt(a, pal);
  if (id === 'temple' || id === 'mandir') return v9BharatTemple(a, pal);
  if (id === 'diya' || id === 'deepak') return v9BharatDiya(a, pal);
  if (id === 'festival' || id === 'rangoli' || id === 'diwali') return v9BharatFestival(a, pal);
  if (id === 'street' || id === 'bazaar') return v9BharatStreet(a, pal);
  return v9BharatAutoRickshaw(a, pal);
}

async function toolBharat(args, io) {
  const a = args || {};
  const pal = v9BharatColors(a.variant);
  const subject = v9Pick(a.subject, ['auto_rickshaw', 'truck_art', 'temple', 'diya', 'festival', 'street', 'all'], 'auto_rickshaw');
  const dir = resolveOutDir(a.out_dir, defaultExportDir({ name: a.name || 'Bharat ' + titleCase(subject) }));
  const files = {};
  const presets = v9Bool(a.preset, true) ? V9_BHARAT_PROMPTS : [];
  let model;
  let collection = null;

  if (subject === 'all') {
    const subjects = ['auto_rickshaw', 'truck_art', 'temple', 'diya', 'festival', 'street'];
    const pieces = [];
    const perSubject = [];
    for (let i = 0; i < subjects.length; i++) {
      const m = v9BharatModel(subjects[i], a, pal);
      const subDir = dir + '/models/' + subjects[i];
      const glb = await writeBinary(io, subDir + '/model.glb', exportGLB(m));
      const stl = await writeBinary(io, subDir + '/model.stl', exportSTL(m));
      perSubject.push({ subject: subjects[i], name: m.name, triangles: m.triangles, glb, stl });
      const pos = subjects[i] === 'street' ? [0, 0, -6.5] : [(i - 2) * 2.3, 0, 0];
      pieces.push({ model: m, name: subjects[i], transform: { position: pos, rotation: [0, 0, 0], scale: 1 } });
    }
    model = v6CombineModels('Bharat Collection', pieces);
    model.bharat = { subject: 'all', variant: pal.variant, style: 'collection' };
    files.collection_glb = await writeBinary(io, dir + '/bharat-collection.glb', exportGLB(model));
    files.collection_json = await v6WriteJson(io, dir + '/collection.json', {
      format: 'blender-forge-bharat-collection', version: 1, plugin_version: V9_VERSION,
      variant: pal.variant, subjects: perSubject, created_at: timestamp()
    });
    collection = perSubject;
  } else {
    model = v9BharatModel(subject, a, pal);
  }

  if (v9Bool(a.globe, false)) {
    const b = model.bounds;
    const radius = Math.max(b.size[0], b.size[2]) * 0.65;
    const globe = [];
    globe.push(v6CylinderGroup('display_base', [0, 0.04, 0], radius * 1.2, 0.08, 'y', '#2B3038', { segments: 28, roughness: 0.5 }));
    globe.push(v6CylinderGroup('display_ring', [0, 0.12, 0], radius * 1.04, 0.05, 'y', '#D4A017', { segments: 28, metallic: 0.7, roughness: 0.3 }));
    globe.push(v6BoxGroup('display_plinth', [0, 0.16, 0], [radius * 0.5, 0.16, radius * 0.5], '#F4EEDF', { roughness: 0.7 }));
    model = v6CombineModels(model.name + ' Globe', [
      { model: v6ModelFromGroups('Globe Base', globe), name: 'globe_base', transform: { position: [0, b.min[1], 0], rotation: [0, 0, 0], scale: 1 } },
      { model, name: model.name, transform: { position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 } }
    ]);
    model.bharat = { subject: model.bharat ? model.bharat.subject : subject, variant: pal.variant, style: 'globe' };
  }

  const finalScale = v9Num(a.scale, 1, 0.2, 4);
  if (Math.abs(finalScale - 1) > 1e-9) model = v9ScaleModel(model, finalScale);

  const fin = await v6Finish(io, a, model, 'bharat', {
    subject, variant: pal.variant, palette: { body: pal.body, panel: pal.panel, accent: pal.accent, stone: pal.stone },
    prompts: presets, collection: collection ? collection.map((c) => ({ subject: c.subject, triangles: c.triangles, glb: c.glb })) : null
  });
  Object.assign(files, fin.files);
  files.prompt_presets = await v6WriteJson(io, dir + '/prompts.json', {
    format: 'blender-forge-bharat-prompts', version: 1, hinglish: presets
  });
  files.readme = await writeText(io, dir + '/README-BHARAT.txt', [
    'BLENDER FORGE — BHARAT CONTENT PACK',
    '='.repeat(48), '',
    'Subject : ' + subject,
    'Variant : ' + pal.variant,
    'Model   : ' + model.name + ' (' + model.triangles + ' triangles)',
    '', 'TRY THESE PROMPTS',
    ...presets.map((p) => '  • ' + p),
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));

  return {
    success: true, tool: 'blender_bharat', version: V9_VERSION,
    subject, variant: pal.variant, palette: { body: pal.body, panel: pal.panel, accent: pal.accent, stone: pal.stone, glow: pal.glow },
    model: packModelSummary(model), collection, prompt_presets: presets,
    files, folder: dir,
    next_steps: [
      'Open render.png for the hero shot, or model.glb in your engine.',
      'Try variant:"festive" or "neon" for a different palette.',
      subject === 'all' ? 'Use models/<subject>/model.glb for individual assets.' : 'Generate the full pack with subject:"all".'
    ]
  };
}
