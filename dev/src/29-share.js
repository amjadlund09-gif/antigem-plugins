/* ===== 29-share.js ===== */

/* Share Bundle: pure-JS ZIP writer, share card, gallery and WhatsApp text. */

const ZIP_CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c >>> 0;
  }
  return table;
})();

function zipCrc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = ZIP_CRC_TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function zipStore(entries) {
  const encoder = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  const now = new Date();
  const dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() / 2) & 31);
  const dosDate = (((now.getFullYear() - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
  for (const entry of entries) {
    const name = encoder.encode(String(entry.name).replace(/^\/+/, ''));
    const data = entry.data instanceof Uint8Array ? entry.data : encoder.encode(String(entry.data || ''));
    const crc = zipCrc32(data);
    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034B50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, name.length, true);
    lv.setUint16(28, 0, true);
    local.set(name, 30);
    parts.push(local, data);

    const cd = new Uint8Array(46 + name.length);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014B50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    cd.set(name, 46);
    central.push(cd);
    offset += local.length + data.length;
  }
  const cdSize = central.reduce((n, c) => n + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054B50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);
  return concatBytes(parts.concat(central, [eocd]));
}

const B64_TABLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function base64ToBytes(text) {
  const clean = String(text || '').replace(/[^A-Za-z0-9+/=]/g, '');
  const out = [];
  for (let i = 0; i < clean.length; i += 4) {
    const a = B64_TABLE.indexOf(clean[i]);
    const b = B64_TABLE.indexOf(clean[i + 1]);
    const c = B64_TABLE.indexOf(clean[i + 2]);
    const d = B64_TABLE.indexOf(clean[i + 3]);
    if (a < 0 || b < 0) break;
    out.push(((a << 2) | (b >> 4)) & 255);
    if (c >= 0) out.push(((b << 4) | (c >> 2)) & 255);
    if (d >= 0) out.push(((c << 6) | d) & 255);
  }
  return new Uint8Array(out);
}

function padShareImage(rgba, width, height, pad, accent) {
  const outW = width + pad * 2;
  const outH = height + pad * 2;
  const out = new Uint8Array(outW * outH * 4);
  const bg = hexToRgb('#070A0F');
  for (let i = 0; i < out.length; i += 4) {
    out[i] = Math.round(bg[0] * 255);
    out[i + 1] = Math.round(bg[1] * 255);
    out[i + 2] = Math.round(bg[2] * 255);
    out[i + 3] = 255;
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const si = (y * width + x) * 4;
      const di = ((y + pad) * outW + (x + pad)) * 4;
      out[di] = rgba[si]; out[di + 1] = rgba[si + 1]; out[di + 2] = rgba[si + 2]; out[di + 3] = rgba[si + 3];
    }
  }
  const rgb = hexToRgb(accent || '#FF9D4D');
  for (let y = outH - 6; y < outH; y++) {
    for (let x = 0; x < outW; x++) {
      const i = (y * outW + x) * 4;
      out[i] = Math.round(rgb[0] * 255);
      out[i + 1] = Math.round(rgb[1] * 255);
      out[i + 2] = Math.round(rgb[2] * 255);
      out[i + 3] = 255;
    }
  }
  return { width: outW, height: outH, pixels: out };
}

function shareQrText(model, override) {
  if (override) return String(override);
  return [
    'Blender Forge',
    model.name,
    (model.kind || 'model') + ' · ' + model.triangles + ' tris'
  ].join('\n');
}

function drawQrBadge(rgba, width, height, modules, target, margin) {
  const quiet = 2;
  const moduleScale = Math.max(2, Math.floor((target || 160) / (modules.length + quiet * 2)));
  const size = (modules.length + quiet * 2) * moduleScale;
  const edge = margin == null ? 24 : margin;
  const x0 = Math.max(0, width - edge - size);
  const y0 = Math.max(0, height - edge - size);
  for (let y = y0; y < y0 + size; y++) {
    for (let x = x0; x < x0 + size; x++) {
      const i = (y * width + x) * 4;
      rgba[i] = 255; rgba[i + 1] = 255; rgba[i + 2] = 255; rgba[i + 3] = 255;
    }
  }
  qrDrawOnImage(rgba, width, height, modules, x0, y0, moduleScale, quiet);
  return { x: x0, y: y0, size, scale: moduleScale };
}

function shareText(model, files, scene, qr) {
  const names = Object.keys(files || {}).filter((k) => files[k]).map((k) => filenameOf(files[k]));
  return [
    'BLENDER FORGE — ' + model.name,
    '',
    (model.kind || 'model') + (model.style && model.style !== 'default' ? ' / ' + model.style : '') +
      ' · ' + model.triangles + ' triangles · ' + model.bounds.size.map((v) => v.toFixed(2) + 'm').join(' x '),
    model.prompt ? 'Prompt: ' + model.prompt : '',
    '',
    'Files:',
    ...names.map((n) => '  • ' + n),
    '',
    'Open preview.html in a browser to orbit the model.',
    'Import model.glb into Blender, Godot, Unity or Three.js.',
    qr ? 'Scan qr.png (also on card.png) for a quick model summary.' : '',
    scene && scene.animation ? 'Animation: ' + scene.animation.name + ' (' + scene.animation.duration + 's)' : '',
    '',
    'Made with Blender Forge v' + PLUGIN_VERSION + ' — offline, on-device.'
  ].filter((line) => line !== '').join('\n');
}

function buildShareHtml(model, files, message, thumbPng, qr) {
  const img = thumbPng ? '<img alt="' + escapeHtml(model.name) + '" src="data:image/png;base64,' + bytesToBase64(thumbPng) + '">' : '';
  const qrImg = qr && qr.png ? '<img alt="QR code" src="data:image/png;base64,' + bytesToBase64(qr.png) + '">' : '';
  const qrCaption = qr ? String(qr.text || '').split('\n').slice(1).join(' · ') : '';
  const links = Object.keys(files || {}).filter((k) => files[k]).map((k) => {
    const name = filenameOf(files[k]);
    return '<a href="./' + encodeURIComponent(name) + '" target="_blank">' + escapeHtml(name) + '</a>';
  }).join('');
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + escapeHtml(model.name) + ' · Blender Forge share</title>' +
    '<style>:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#070a0f;color:#f4f7fb;' +
    'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background-image:radial-gradient(circle at 50% 0%,#1b2637 0%,#0b1018 55%,#070a0f 100%);min-height:100vh}' +
    'main{max-width:820px;margin:0 auto;padding:32px 18px 44px}.eyebrow{font-size:10px;font-weight:800;letter-spacing:.18em;color:#ff9d4d;text-transform:uppercase}' +
    'h1{margin:8px 0 6px;font-size:27px;letter-spacing:-.02em}.sub{color:#93a4bb;font-size:13px;line-height:1.5}' +
    '.shot{margin:18px 0;border:1px solid rgba(148,180,220,.16);border-radius:18px;overflow:hidden;background:#0b1018;box-shadow:0 18px 50px rgba(0,0,0,.4)}' +
    '.shot img{width:100%;display:block}.stats{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 18px}' +
    '.pill{border:1px solid rgba(148,180,220,.18);background:rgba(10,18,29,.6);border-radius:999px;padding:5px 10px;font-size:11px;color:#cfe0f4}' +
    '.links{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0 20px}.links a{border:1px solid rgba(148,180,220,.2);background:rgba(255,255,255,.045);color:#dbe8f7;' +
    'text-decoration:none;border-radius:9px;padding:8px 11px;font-size:11px;font-weight:600}.links a:hover{border-color:rgba(255,157,77,.55);color:#fff}' +
    'pre{white-space:pre-wrap;background:rgba(9,15,24,.8);border:1px solid rgba(148,180,220,.14);border-radius:12px;padding:14px;color:#b9c9dc;font-size:11px;line-height:1.5}' +
    '.qr{display:flex;align-items:center;gap:14px;margin:16px 0;padding:12px;border:1px solid rgba(148,180,220,.16);border-radius:14px;background:rgba(255,255,255,.04)}' +
    '.qr img{width:116px;height:116px;border-radius:8px;background:#fff;padding:4px}' +
    '.qr strong{display:block;font-size:13px;margin-bottom:3px}.qr span{color:#93a4bb;font-size:11px}' +
    'footer{color:#7f92aa;font-size:11px;margin-top:18px}</style></head><body><main>' +
    '<div class="eyebrow">Blender Forge · share bundle</div><h1>' + escapeHtml(model.name) + '</h1>' +
    '<p class="sub">' + escapeHtml(model.prompt || '') + '</p>' +
    '<div class="stats"><span class="pill">' + model.triangles + ' triangles</span><span class="pill">' +
    model.groups.length + ' materials</span><span class="pill">' +
    model.bounds.size.map((v) => Number(v).toFixed(2)).join(' × ') + ' m</span>' +
    (model.material_lab && model.material_lab.preset !== 'original' ? '<span class="pill">' + escapeHtml(model.material_lab.label) + '</span>' : '') +
    '</div>' + (img ? '<div class="shot">' + img + '</div>' : '') +
    (qrImg ? '<div class="qr">' + qrImg + '<div><strong>Scan this bundle</strong><span>' + escapeHtml(qrCaption) + '</span></div></div>' : '') +
    '<div class="links">' + links + '</div>' +
    '<pre>' + escapeHtml(message) + '</pre>' +
    '<footer>Generated locally by Blender Forge v' + escapeHtml(PLUGIN_VERSION) + '. No network, no upload.</footer></main></body></html>';
}

