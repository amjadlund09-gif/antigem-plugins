/* ===== 49h-v6-sequencer.js ===== */

/* Shot Sequencer: multi-camera shots, Ken Burns moves, crossfades, pixel
   titles/subtitles, PNG frames, GIF/AVI and a storyboard contact sheet. */

function v6KenBurns(src, w, h, zoom, panX, panY) {
  const out = new Uint8Array(w * h * 4);
  const z = clamp(zoom || 1, 1, 1.6);
  const cx = (w / 2) * (1 + (panX || 0) * 0.5);
  const cy = (h / 2) * (1 + (panY || 0) * 0.5);
  const sw = w / z, sh = h / z;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = clamp(Math.round(cx + (x / w - 0.5) * sw), 0, w - 1);
      const sy = clamp(Math.round(cy + (y / h - 0.5) * sh), 0, h - 1);
      const si = (sy * w + sx) * 4, di = (y * w + x) * 4;
      out[di] = src[si]; out[di + 1] = src[si + 1]; out[di + 2] = src[si + 2]; out[di + 3] = 255;
    }
  }
  return out;
}

function v6BlendPixels(a, b, t) {
  const out = new Uint8Array(a.length);
  const k = clamp(t, 0, 1);
  for (let i = 0; i < a.length; i += 4) {
    out[i] = Math.round(a[i] * (1 - k) + b[i] * k);
    out[i + 1] = Math.round(a[i + 1] * (1 - k) + b[i + 1] * k);
    out[i + 2] = Math.round(a[i + 2] * (1 - k) + b[i + 2] * k);
    out[i + 3] = 255;
  }
  return out;
}

function v6TitleOverlay(pixels, w, h, title, subtitle) {
  const scale = clamp(Math.round(w / 260), 2, 6);
  const x = 16, y = 16;
  if (title) {
    const tw = pixelTextWidth(title, scale);
    for (let dy = 0; dy < 5 * scale; dy++) {
      for (let dx = -2; dx < tw + 2; dx++) {
        const px = x + dx, py = y + dy + 2;
        if (px < 0 || px >= w || py < 0 || py >= h) continue;
        const i = (py * w + px) * 4;
        pixels[i] = 0; pixels[i + 1] = 0; pixels[i + 2] = 0;
      }
    }
    drawPixelText(pixels, w, h, title, x, y, scale, [1, 0.95, 0.85]);
  }
  if (subtitle) {
    const s2 = Math.max(1, scale - 1);
    const y2 = y + 6 * scale + 4;
    drawPixelText(pixels, w, h, subtitle, x, y2, s2, [0.75, 0.85, 0.95]);
  }
}

async function toolSequencer(args, io) {
  const a = args || {};
  const loaded = await v6Load(a, io);
  const model = loaded.model;
  const width = clamp(Math.round(Number(a.width) || 640), 240, 1280);
  const height = clamp(Math.round(Number(a.height) || 480), 180, 1280);
  const fps = clamp(Math.round(Number(a.fps) || 12), 4, 30);
  const perShot = clamp(Math.round(Number(a.frames_per_shot) || 8), 2, 20);
  let shots;
  if (Array.isArray(a.shots) && a.shots.length) {
    shots = a.shots.map((s) => typeof s === 'string' ? { view: s } : (s || {}));
  } else {
    shots = [
      { view: 'hero', title: a.title || model.name, subtitle: 'Blender Forge shot sequence' },
      { view: 'front', title: 'Front', subtitle: 'clean orthographic-style view' },
      { view: 'side', title: 'Side', subtitle: 'silhouette and proportions' },
      { view: 'top', title: 'Top', subtitle: 'layout and footprint' }
    ];
  }
  const maxShots = Math.max(1, Math.floor(96 / perShot));
  if (shots.length > maxShots) shots = shots.slice(0, maxShots);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const fin = await v6Finish(io, a, model, 'sequencer', {
    shots: shots.map((s) => ({ view: normalizeRenderView(s.view), title: s.title || '' })),
    fps, frames_per_shot: perShot
  });
  const stills = {};
  for (const shot of shots) {
    const view = normalizeRenderView(shot.view || 'hero');
    if (stills[view]) continue;
    const still = rRenderStills(model, {
      width, height, view, ss: 1, background: shot.background || 'studio',
      shadow: true, bloom: true, grade: shot.grade || a.grade
    });
    stills[view] = still.views[0].pixels;
  }
  const frames = [];
  const frameFiles = [];
  let prevLast = null;
  for (let si = 0; si < shots.length; si++) {
    const shot = shots[si];
    const view = normalizeRenderView(shot.view || 'hero');
    const base = stills[view];
    for (let f = 0; f < perShot; f++) {
      const t = perShot === 1 ? 0 : f / (perShot - 1);
      const zoom = 1 + 0.14 * t;
      const pan = (si % 2 === 0 ? 1 : -1) * 0.05 * (t - 0.5);
      let px = v6KenBurns(base, width, height, zoom, pan, 0);
      if (prevLast && a.transition === 'fade' && f < 2) {
        px = v6BlendPixels(prevLast, px, (f + 1) / 3);
      }
      v6TitleOverlay(px, width, height, shot.title || (f === 0 ? model.name : ''), f === 0 ? shot.subtitle : '');
      frames.push(px);
      frameFiles.push({ shot: si + 1, view, frame: frames.length, t: round(t, 3) });
    }
    prevLast = frames[frames.length - 1];
  }
  const framePaths = [];
  for (let i = 0; i < frames.length; i++) {
    const p = dir + '/frames/frame-' + String(i + 1).padStart(4, '0') + '.png';
    await writeBinary(io, p, rEncodePNG(width, height, frames[i]));
    framePaths.push(p);
  }
  fin.files.frames_index = await v6WriteJson(io, dir + '/frames/index.json', {
    format: 'blender-forge-frames', version: 1, width, height, fps, count: frames.length, frames: frameFiles
  });
  fin.files.sequence_gif = await writeBinary(io, dir + '/sequence.gif', encodeGifFromFrames(frames, width, height, fps));
  try {
    fin.files.sequence_avi = await writeBinary(io, dir + '/sequence.avi', encodeAVI(frames, width, height, fps));
  } catch (e) { /* AVI optional */ }
  const thumbs = shots.map((s, i) => {
    const view = normalizeRenderView(s.view || 'hero');
    return { pixels: stills[view], width, height, color: ['#FF9D4D', '#38BDF8', '#2F9E44', '#E84A8A'][i % 4] };
  });
  const sheet = composeContactSheet(thumbs, { thumbWidth: Math.min(320, width), thumbHeight: Math.min(240, height), cols: Math.min(4, shots.length), gap: 10, pad: 14 });
  fin.files.storyboard_png = await writeBinary(io, dir + '/storyboard.png', rEncodePNG(sheet.width, sheet.height, sheet.pixels));
  fin.files.shotlist_json = await v6WriteJson(io, dir + '/shotlist.json', {
    format: 'blender-forge-shotlist', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), width, height, fps, frames_per_shot: perShot,
    transition: a.transition || 'cut',
    shots: shots.map((s, i) => ({
      index: i + 1, view: normalizeRenderView(s.view || 'hero'), title: s.title || '',
      subtitle: s.subtitle || '', duration_s: round(perShot / fps, 3)
    })),
    total_frames: frames.length, duration_s: round(frames.length / fps, 3)
  });
  fin.files.sequence_html = await writeText(io, dir + '/sequence.html', [
    '<!doctype html><html><head><meta charset="utf-8"><title>' + escapeHtml(model.name) + ' sequence</title>',
    '<style>body{background:#0b0f15;color:#e8eef6;font:14px system-ui;margin:0;padding:24px;text-align:center}',
    'img{max-width:100%;border-radius:10px;border:1px solid #26303d}code{color:#ffb26b}</style></head><body>',
    '<h1>' + escapeHtml(model.name) + '</h1>',
    '<p>' + frames.length + ' frames · ' + width + '×' + height + ' · ' + fps + ' fps</p>',
    '<img src="sequence.gif" alt="sequence">',
    '<p>Also available: <code>sequence.avi</code>, <code>frames/</code>, <code>storyboard.png</code>.</p>',
    '</body></html>'
  ].join('\n'));
  return v6Result('blender_sequencer', model, fin, {
    sequencer: {
      width, height, fps, shots: shots.length, frames: frames.length,
      duration_s: round(frames.length / fps, 3),
      gif: fin.files.sequence_gif, avi: fin.files.sequence_avi || null,
      storyboard: fin.files.storyboard_png, shotlist: fin.files.shotlist_json
    }
  }, [
    'Open sequence.html or sequence.gif to watch the shot sequence.',
    'Pass shots:[{view:"hero",title:"Intro"},{view:"top",title:"Layout"}] for a custom edit.',
    'PNG frames are in frames/ for editing in Blender, Kdenlive or DaVinci Resolve.'
  ]);
}
