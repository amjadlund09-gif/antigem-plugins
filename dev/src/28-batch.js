/* ===== 28-batch.js ===== */

/* Batch Asset Pack: item parsing, contact-sheet composition and a portable gallery. */

function parseBatchItems(input) {
  const src = input || {};
  let raw = src.prompts || src.items || src.models || [];
  if (typeof raw === 'string') {
    raw = raw.split(/\r?\n|;/).map((s) => s.trim()).filter(Boolean);
  }
  if (!Array.isArray(raw)) throw new Error('prompts must be an array of strings or objects, or a newline-separated string');
  if (!raw.length) throw new Error('prompts is empty; pass at least one prompt');
  if (raw.length > 30) throw new Error('prompts supports at most 30 items per pack');
  return raw.map((item, i) => {
    if (typeof item === 'string') return { prompt: item, index: i };
    if (item && typeof item === 'object') return Object.assign({ index: i }, item);
    throw new Error('prompt item ' + (i + 1) + ' is not a string or object');
  });
}

function blitThumb(dst, dstW, dstH, src, srcW, srcH, dx, dy) {
  const sx = srcW / dstW, sy = srcH / dstH;
  for (let y = 0; y < dstH; y++) {
    const sy0 = Math.min(srcH - 1, Math.max(0, Math.floor(y * sy)));
    for (let x = 0; x < dstW; x++) {
      const sx0 = Math.min(srcW - 1, Math.max(0, Math.floor(x * sx)));
      const si = (sy0 * srcW + sx0) * 4;
      const di = ((dy + y) * dstW + (dx + x)) * 4;
      dst[di] = src[si];
      dst[di + 1] = src[si + 1];
      dst[di + 2] = src[si + 2];
      dst[di + 3] = src[si + 3];
    }
  }
}

function composeContactSheet(thumbs, opts) {
  const o = opts || {};
  const tw = clamp(Math.round(Number(o.thumbWidth) || 320), 120, 800);
  const th = clamp(Math.round(Number(o.thumbHeight) || 240), 90, 800);
  const count = Math.max(1, thumbs.length);
  const cols = clamp(Math.round(Number(o.cols) || Math.min(4, count)), 1, 6);
  const rows = Math.ceil(count / cols);
  const gap = clamp(Math.round(Number(o.gap) || 12), 0, 48);
  const pad = clamp(Math.round(Number(o.pad) || 18), 0, 80);
  const width = pad * 2 + cols * tw + (cols - 1) * gap;
  const height = pad * 2 + rows * th + (rows - 1) * gap;
  const out = new Uint8Array(width * height * 4);
  for (let i = 0; i < out.length; i += 4) {
    out[i] = 10; out[i + 1] = 15; out[i + 2] = 22; out[i + 3] = 255;
  }
  thumbs.forEach((thumb, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const x = pad + col * (tw + gap);
    const y = pad + row * (th + gap);
    if (!thumb || !thumb.pixels) return;
    blitThumb(out, tw, th, thumb.pixels, thumb.width || tw, thumb.height || th, x, y);
    const rgb = hexToRgb(thumb.color || '#FF9D4D');
    for (let bar = 0; bar < 4; bar++) {
      for (let bx = 0; bx < tw; bx++) {
        const di = ((y + bar) * width + (x + bx)) * 4;
        out[di] = rgb[0] * 255; out[di + 1] = rgb[1] * 255; out[di + 2] = rgb[2] * 255; out[di + 3] = 255;
      }
    }
  });
  return { width, height, pixels: out, cols, rows };
}

function buildPackHtml(pack) {
  const p = pack || {};
  const items = Array.isArray(p.items) ? p.items : [];
  const cards = items.map((item, i) => {
    const img = item.thumbPng ? bytesToBase64(item.thumbPng) : '';
    const href = encodeURIComponent(item.dirName || ('item-' + (i + 1)));
    const links = [
      item.files && item.files.preview_html ? '<a href="./' + href + '/preview.html" target="_blank">Preview</a>' : '',
      item.files && item.files.glb ? '<a href="./' + href + '/model.glb" target="_blank">GLB</a>' : '',
      item.files && item.files.blender_python ? '<a href="./' + href + '/scene.py" target="_blank">scene.py</a>' : '',
      item.files && item.files.render_gif ? '<a href="./' + href + '/turntable.gif" target="_blank">GIF</a>' : ''
    ].filter(Boolean).join('');
    return '<article class="card">' +
      '<div class="shot">' + (img ? '<img alt="' + escapeHtml(item.name || 'model') + '" src="data:image/png;base64,' + img + '">' : '') +
      '<span class="num">' + String(i + 1).padStart(2, '0') + '</span></div>' +
      '<div class="body"><h2>' + escapeHtml(item.name || 'Model') + '</h2>' +
      '<p class="prompt">' + escapeHtml(item.prompt || '') + '</p>' +
      '<div class="meta"><span>' + Number(item.triangles || 0) + ' tris</span><span>' +
      Number(item.materials || 0) + ' mats</span><span>' +
      (item.size_m ? item.size_m.map((v) => Number(v).toFixed(2)).join(' × ') + ' m' : '') + '</span></div>' +
      '<div class="links">' + links + '</div></div></article>';
  }).join('\n');
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + escapeHtml(p.name || 'Blender Forge pack') + ' · Blender Forge</title>' +
    '<style>:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#070a0f;color:#f4f7fb;' +
    'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background-image:radial-gradient(circle at 50% 0%,#1b2637 0%,#0b1018 55%,#070a0f 100%);min-height:100vh}' +
    'header{padding:34px 22px 18px;max-width:1180px;margin:0 auto}.eyebrow{font-size:10px;font-weight:800;letter-spacing:.18em;color:#ff9d4d;text-transform:uppercase}' +
    'h1{margin:8px 0 6px;font-size:28px;letter-spacing:-.02em}.sub{color:#93a4bb;font-size:13px;line-height:1.5;max-width:760px}' +
    '.stats{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.pill{border:1px solid rgba(148,180,220,.18);background:rgba(10,18,29,.6);border-radius:999px;padding:5px 10px;font-size:11px;color:#cfe0f4}' +
    'main{max-width:1180px;margin:0 auto;padding:10px 22px 42px;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px}' +
    '.card{border:1px solid rgba(148,180,220,.16);background:rgba(9,15,24,.72);border-radius:16px;overflow:hidden;box-shadow:0 16px 44px rgba(0,0,0,.35)}' +
    '.shot{position:relative;aspect-ratio:4/3;background:#0b1018}.shot img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.num{position:absolute;top:10px;left:10px;border-radius:999px;background:rgba(7,10,15,.72);border:1px solid rgba(255,157,77,.45);color:#ffb47a;font-size:10px;font-weight:800;padding:4px 8px;letter-spacing:.08em}' +
    '.body{padding:13px 14px 15px}.body h2{margin:0 0 4px;font-size:15px;letter-spacing:-.01em}.prompt{margin:0 0 9px;color:#93a4bb;font-size:11px;line-height:1.45;min-height:32px}' +
    '.meta{display:flex;gap:8px;flex-wrap:wrap;color:#7f92aa;font-size:10px;letter-spacing:.03em;margin-bottom:10px}' +
    '.links{display:flex;gap:6px;flex-wrap:wrap}.links a{border:1px solid rgba(148,180,220,.2);background:rgba(255,255,255,.045);color:#dbe8f7;text-decoration:none;border-radius:8px;padding:6px 9px;font-size:10px;font-weight:600}' +
    '.links a:hover{border-color:rgba(255,157,77,.55);color:#fff}' +
    'footer{max-width:1180px;margin:0 auto;padding:0 22px 34px;color:#7f92aa;font-size:11px}' +
    '@media(max-width:560px){header{padding:24px 14px 14px}main{padding:8px 14px 30px;grid-template-columns:1fr}h1{font-size:22px}}</style></head><body>' +
    '<header><div class="eyebrow">Blender Forge · Batch asset pack</div><h1>' + escapeHtml(p.name || 'Asset Pack') + '</h1>' +
    '<p class="sub">' + escapeHtml(p.subtitle || '') + '</p><div class="stats">' +
    '<span class="pill">' + items.length + ' models</span>' +
    '<span class="pill">' + Number(p.total_triangles || 0) + ' triangles</span>' +
    '<span class="pill">' + escapeHtml(p.created_at || '') + '</span>' +
    '<span class="pill">Blender Forge v' + escapeHtml(p.plugin_version || PLUGIN_VERSION) + '</span>' +
    '</div></header><main>' + cards + '</main>' +
    '<footer>Generated locally by Blender Forge. Open any card to preview, or load the GLB in Blender, Godot, Unity or Three.js.</footer></body></html>';
}

