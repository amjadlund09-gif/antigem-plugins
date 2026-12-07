/* ===== 39-deca.js ===== */

/* Deca Pack v2.5.0: style recipes, 3D QR plaque, storyboard, stickers,
   heightmap terrain, bas-relief, assembly/timelapse/LOD-demo GIFs.
   Includes a small DEFLATE + PNG decoder for terrain/relief heightmaps. */

function normalizeRecipe(value) {
  const v = String(value == null ? '' : value).trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (v === 'auto' || v === 'seasonal' || v === 'season') return seasonalRecipeId();
  const aliases = {
    showroom: 'showroom', glossy: 'showroom',
    rusty: 'rusty', junkyard: 'rusty', rust: 'rusty',
    toy: 'toy', plastic: 'toy',
    cyberpunk: 'cyberpunk', neon: 'cyberpunk', cyber: 'cyberpunk',
    matte: 'matte', minimal: 'matte'
  };
  return aliases[v] || null;
}

const STYLE_RECIPES = {
  showroom: { label: 'Showroom', material: 'chrome', clearcoat: 1, wear: 0.05, grade: 'filmic' },
  rusty: { label: 'Rusty Junkyard', material: 'rust', wear: 0.95, grade: 'cinematic' },
  toy: { label: 'Toy Plastic', material: 'original', clearcoat: 0.6, wear: 0.1, grade: 'vivid' },
  cyberpunk: { label: 'Cyberpunk Neon', material: 'neon', wear: 0.2, grade: 'vivid', bloom_strength: 0.9, fog_density: 0.03 },
  matte: { label: 'Matte Minimal', material: 'matte', wear: 0.1, grade: 'pastel' }
};

function styleRecipe(value) {
  const id = normalizeRecipe(value);
  return id ? Object.assign({ id }, STYLE_RECIPES[id]) : null;
}

function recipeCatalog() {
  return Object.keys(STYLE_RECIPES).map((id) => ({
    id, label: STYLE_RECIPES[id].label,
    material: STYLE_RECIPES[id].material,
    clearcoat: STYLE_RECIPES[id].clearcoat || 0,
    wear: STYLE_RECIPES[id].wear == null ? null : STYLE_RECIPES[id].wear,
    grade: STYLE_RECIPES[id].grade || null
  }));
}

function applyStyleRecipe(args) {
  const a = Object.assign({}, args || {});
  const recipe = styleRecipe(a.recipe || a.style_recipe);
  if (!recipe) return { args: a, recipe: null };
  if (!a.material && !a.preset && !a.finish) a.material = recipe.material;
  if (a.clearcoat == null && recipe.clearcoat != null) a.clearcoat = recipe.clearcoat;
  if (a.wear == null && recipe.wear != null) a.wear = recipe.wear;
  if (a.grade == null && recipe.grade) a.grade = recipe.grade;
  if (a.bloom == null && recipe.bloom_strength != null) a.bloom = { strength: recipe.bloom_strength };
  if (a.fog_density == null && recipe.fog_density != null) a.fog_density = recipe.fog_density;
  return { args: a, recipe };
}

/* ------------------------------------------------------------ GIF helper */

function encodeGifFromFrames(frames, w, h, fps) {
  const bg = frames[0];
  const palette = rBuildPalette(frames, bg, w, h);
  const hist = rHistogram(frames, bg);
  const lut = rPaletteLut(palette, hist);
  const indexed = frames.map((f) => rQuantizeFrame(f, lut));
  return rEncodeGIF(indexed, w, h, clamp(Math.round(Number(fps) || 10), 1, 30), palette);
}

/* ------------------------------------------------- PNG / PGM image decode */

function inflateRaw(data) {
  let bytePos = 0, bitPos = 0;
  const out = [];
  function readBit() {
    const byte = data[bytePos];
    if (byte == null) throw new Error('Unexpected end of deflate stream');
    const bit = (byte >> bitPos) & 1;
    bitPos++;
    if (bitPos === 8) { bitPos = 0; bytePos++; }
    return bit;
  }
  function readBits(n) {
    let v = 0;
    for (let i = 0; i < n; i++) v |= readBit() << i;
    return v;
  }
  function buildHuffman(lengths) {
    const counts = new Array(16).fill(0);
    for (const len of lengths) if (len) counts[len]++;
    const symbols = [];
    for (let len = 1; len <= 15; len++) {
      for (let sym = 0; sym < lengths.length; sym++) if (lengths[sym] === len) symbols.push(sym);
    }
    return { counts, symbols };
  }
  function decodeSym(h) {
    let code = 0, first = 0, index = 0;
    for (let len = 1; len <= 15; len++) {
      code = (code << 1) | readBit();
      const count = h.counts[len];
      if (code - first < count) return h.symbols[index + (code - first)];
      index += count;
      first = (first + count) << 1;
    }
    throw new Error('Invalid Huffman code in deflate stream');
  }
  const LEN_BASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
  const LEN_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DIST_BASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  const DIST_EXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  let last = false;
  while (!last) {
    last = readBit() === 1;
    const type = readBits(2);
    if (type === 0) {
      if (bitPos !== 0) { bitPos = 0; bytePos++; }
      const len = data[bytePos] | (data[bytePos + 1] << 8);
      bytePos += 4;
      for (let i = 0; i < len; i++) out.push(data[bytePos++]);
    } else {
      let litLengths, distLengths;
      if (type === 1) {
        litLengths = new Array(288);
        for (let i = 0; i < 288; i++) litLengths[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8;
        distLengths = new Array(32).fill(5);
      } else if (type === 2) {
        const hlit = readBits(5) + 257;
        const hdist = readBits(5) + 1;
        const hclen = readBits(4) + 4;
        const order = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
        const clen = new Array(19).fill(0);
        for (let i = 0; i < hclen; i++) clen[order[i]] = readBits(3);
        const ch = buildHuffman(clen);
        const lengths = [];
        while (lengths.length < hlit + hdist) {
          const sym = decodeSym(ch);
          if (sym < 16) lengths.push(sym);
          else if (sym === 16) {
            const prev = lengths[lengths.length - 1];
            const rep = 3 + readBits(2);
            for (let i = 0; i < rep; i++) lengths.push(prev);
          } else if (sym === 17) {
            const rep = 3 + readBits(3);
            for (let i = 0; i < rep; i++) lengths.push(0);
          } else {
            const rep = 11 + readBits(7);
            for (let i = 0; i < rep; i++) lengths.push(0);
          }
        }
        litLengths = lengths.slice(0, hlit);
        distLengths = lengths.slice(hlit, hlit + hdist);
      } else {
        throw new Error('Invalid deflate block type');
      }
      const litH = buildHuffman(litLengths);
      const distH = buildHuffman(distLengths);
      for (;;) {
        const sym = decodeSym(litH);
        if (sym === 256) break;
        if (sym < 256) { out.push(sym); continue; }
        const li = sym - 257;
        if (li < 0 || li >= LEN_BASE.length) throw new Error('Invalid length symbol');
        const length = LEN_BASE[li] + readBits(LEN_EXTRA[li]);
        const dsym = decodeSym(distH);
        if (dsym >= DIST_BASE.length) throw new Error('Invalid distance symbol');
        const dist = DIST_BASE[dsym] + readBits(DIST_EXTRA[dsym]);
        if (dist > out.length) throw new Error('Deflate distance too far back');
        for (let i = 0; i < length; i++) out.push(out[out.length - dist]);
      }
    }
  }
  return new Uint8Array(out);
}

function zlibInflate(data) {
  const b = data instanceof Uint8Array ? data : new Uint8Array(data || []);
  if (b.length > 2 && (b[0] & 0x0f) === 8 && (((b[0] << 8) + b[1]) % 31) === 0) return inflateRaw(b.subarray(2));
  return inflateRaw(b);
}

function decodePgm(bytes) {
  const text = impText(bytes);
  const tokens = [];
  let i = 0;
  while (tokens.length < 4 && i < text.length) {
    const ch = text[i];
    if (ch === '#') { while (i < text.length && text[i] !== '\n') i++; continue; }
    if (/\s/.test(ch)) { i++; continue; }
    let tok = '';
    while (i < text.length && !/\s/.test(text[i])) tok += text[i++];
    tokens.push(tok);
  }
  if (tokens[0] !== 'P5' && tokens[0] !== 'P2') throw new Error('Only binary/ascii PGM (P5/P2) is supported');
  const w = parseInt(tokens[1], 10), h = parseInt(tokens[2], 10), maxv = parseInt(tokens[3], 10) || 255;
  if (!(w > 0 && h > 0)) throw new Error('Bad PGM dimensions');
  const lum = new Float32Array(w * h);
  if (tokens[0] === 'P5') {
    while (i < text.length && /\s/.test(text[i])) i++;
    const start = i;
    for (let p = 0; p < w * h; p++) lum[p] = (bytes[start + p] || 0) / maxv;
  } else {
    const nums = text.slice(i).trim().split(/\s+/).map(Number);
    for (let p = 0; p < w * h; p++) lum[p] = (nums[p] || 0) / maxv;
  }
  return { width: w, height: h, lum };
}

function decodePngImage(bytes) {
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
      bitDepth = b[start + 8];
      colorType = b[start + 9];
      interlace = b[start + 12];
    } else if (type === 'PLTE') {
      palette = b.subarray(start, start + len);
    } else if (type === 'IDAT') {
      idatParts.push(b.subarray(start, start + len));
    } else if (type === 'IEND') break;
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
  const lum = new Float32Array(width * height);
  for (let p = 0; p < width * height; p++) {
    const o = p * channels;
    if (colorType === 0) lum[p] = recon[o] / 255;
    else if (colorType === 3) {
      const idx = recon[o] * 3;
      const r = palette ? (palette[idx] || 0) : recon[o];
      const g = palette ? (palette[idx + 1] || 0) : recon[o];
      const bl = palette ? (palette[idx + 2] || 0) : recon[o];
      lum[p] = (0.299 * r + 0.587 * g + 0.114 * bl) / 255;
    } else if (colorType === 4) lum[p] = recon[o] / 255;
    else lum[p] = (0.299 * recon[o] + 0.587 * recon[o + 1] + 0.114 * recon[o + 2]) / 255;
  }
  return { width, height, lum };
}

function decodeHeightImage(bytes, filename) {
  const name = String(filename || '').toLowerCase();
  if (/\.png$/.test(name)) return decodePngImage(bytes);
  if (/\.pgm$/.test(name)) return decodePgm(bytes);
  throw new Error('Height image must be .png or .pgm: ' + filename);
}

function sampleLuminanceGrid(lum, w, h, n) {
  const out = new Float32Array(n * n);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x0 = Math.floor(i * w / n), x1 = Math.max(x0 + 1, Math.floor((i + 1) * w / n));
      const y0 = Math.floor(j * h / n), y1 = Math.max(y0 + 1, Math.floor((j + 1) * h / n));
      let sum = 0, cnt = 0;
      for (let y = y0; y < y1 && y < h; y++) for (let x = x0; x < x1 && x < w; x++) { sum += lum[y * w + x]; cnt++; }
      out[j * n + i] = cnt ? sum / cnt : 0;
    }
  }
  return out;
}

function proceduralHeights(n, seed) {
  const rnd = mulberry32(packHashSeed(seed == null ? 1234 : seed));
  const ox = rnd() * 40, oz = rnd() * 40;
  const out = new Float32Array(n * n);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x = i / Math.max(1, n - 1), z = j / Math.max(1, n - 1);
      const v = bakeFbm(x * 3 + ox, 3.7, z * 3 + oz, 4);
      out[j * n + i] = clamp((v - 0.15) / 0.7, 0, 1);
    }
  }
  return out;
}

function buildHeightfieldModel(heights, n, opts) {
  const o = opts || {};
  const worldW = clamp(Number(o.width_m) || 20, 0.5, 500);
  const worldD = clamp(Number(o.depth_m) || worldW, 0.5, 500);
  const heightM = clamp(Number(o.height_m) || 4, 0.05, 200);
  const single = o.color_mode === 'single';
  const bands = {
    sand: { color: '#D9C7A7', roughness: 0.95 },
    grass: { color: '#3E9B4F', roughness: 0.92 },
    rock: { color: '#7A828E', roughness: 0.85 },
    snow: { color: '#F2F4F8', roughness: 0.65 },
    main: { color: o.color || '#B8C2CF', roughness: o.roughness == null ? 0.8 : o.roughness }
  };
  const bandGroups = new Map();
  const bandOrder = [];
  function bandFor(avg, slope) {
    if (single) return 'main';
    if (slope > 0.22) return 'rock';
    if (avg < 0.18) return 'sand';
    if (avg < 0.52) return 'grass';
    if (avg < 0.82) return 'rock';
    return 'snow';
  }
  function pushVertex(band, gi) {
    let bg = bandGroups.get(band);
    if (!bg) {
      bg = { positions: [], indices: [], vmap: new Map() };
      bandGroups.set(band, bg);
      bandOrder.push(band);
    }
    let local = bg.vmap.get(gi);
    if (local == null) {
      local = bg.positions.length / 3;
      bg.vmap.set(gi, local);
      const i = gi % n, j = Math.floor(gi / n);
      bg.positions.push(
        round((i / Math.max(1, n - 1) - 0.5) * worldW, 5),
        round(heights[gi] * heightM, 5),
        round((j / Math.max(1, n - 1) - 0.5) * worldD, 5)
      );
    }
    return local;
  }
  for (let j = 0; j < n - 1; j++) {
    for (let i = 0; i < n - 1; i++) {
      const v00 = j * n + i, v10 = v00 + 1, v01 = v00 + n, v11 = v01 + 1;
      const hs = [heights[v00], heights[v10], heights[v01], heights[v11]];
      const avg = (hs[0] + hs[1] + hs[2] + hs[3]) / 4;
      const slope = Math.max(...hs) - Math.min(...hs);
      const band = bandFor(avg, slope);
      const bg = bandGroups.get(band) || (() => { const b2 = { positions: [], indices: [], vmap: new Map() }; bandGroups.set(band, b2); bandOrder.push(band); return b2; })();
      const a = pushVertex(band, v00), b2 = pushVertex(band, v01), c = pushVertex(band, v11), d = pushVertex(band, v10);
      bg.indices.push(a, b2, c, a, c, d);
    }
  }
  const groups = bandOrder.map((band) => {
    const bg = bandGroups.get(band);
    const meta = bands[band];
    return {
      name: band, color: meta.color, metallic: 0, roughness: meta.roughness,
      emissive: 0, alpha: 1, procedural: null,
      positions: bg.positions,
      normals: impComputeSmoothNormals(bg.positions, bg.indices),
      indices: bg.indices
    };
  });
  const proto = {
    name: o.name || 'Terrain', kind: 'abstract', style: 'default',
    color: single ? (o.color || '#B8C2CF') : '#3E9B4F', accent: '#D9C7A7',
    prompt: o.prompt || '', scale: 1,
    bounds: { min: [0, 0, 0], max: [1, 1, 1], size: [1, 1, 1], center: [0.5, 0.5, 0.5] }
  };
  const model = modelStatsFromGroups(proto, groups);
  model.imported = true;
  model.imported_source = {
    format: o.format || 'heightfield', file: o.source_file || '',
    skipped_primitives: 0, textured_materials: 0,
    note: o.note || 'Heightfield grid ' + n + 'x' + n + '.'
  };
  return model;
}

/* ------------------------------------------------------------- 3D QR plaque */

function buildQr3dModel(text, opts) {
  const o = opts || {};
  const qr = qrEncode(String(text));
  const cell = clamp(Number(o.cell) || 0.16, 0.02, 1);
  const quiet = 2;
  const totalCells = qr.size + quiet * 2;
  const total = totalCells * cell;
  const thick = clamp(Number(o.thickness) || 0.1, 0.02, 1);
  const darkMesh = new Mesh('qr_dark');
  const baseMesh = new Mesh('qr_base');
  addBox(baseMesh, [0, -0.03, 0], [total + cell * 0.9, 0.06, total + cell * 0.9]);
  let darkCount = 0;
  for (let r = 0; r < qr.size; r++) {
    for (let c = 0; c < qr.size; c++) {
      if (!qr.modules[r][c]) continue;
      darkCount++;
      const x = ((c + quiet) - totalCells / 2 + 0.5) * cell;
      const z = ((r + quiet) - totalCells / 2 + 0.5) * cell;
      addBox(darkMesh, [x, thick / 2, z], [cell * 0.92, thick, cell * 0.92]);
    }
  }
  const proto = {
    name: o.name || 'QR Plaque', kind: 'abstract', style: 'default',
    color: '#111318', accent: '#F2F4F8', prompt: 'QR plaque: ' + String(text),
    scale: 1, bounds: { min: [0, 0, 0], max: [1, 1, 1], size: [1, 1, 1], center: [0.5, 0.5, 0.5] }
  };
  const groups = [
    {
      name: 'qr_dark', color: '#111318', metallic: 0.1, roughness: 0.6, emissive: 0, alpha: 1,
      positions: darkMesh.pos.slice(), normals: darkMesh.nrm.slice(), indices: darkMesh.idx.slice()
    },
    {
      name: 'qr_base', color: o.color ? (detectColor(o.color) || '#F2F4F8') : '#F2F4F8',
      metallic: 0, roughness: 0.85, emissive: 0, alpha: 1,
      positions: baseMesh.pos.slice(), normals: baseMesh.nrm.slice(), indices: baseMesh.idx.slice()
    }
  ];
  const model = modelStatsFromGroups(proto, groups);
  model.imported = true;
  model.imported_source = {
    format: 'qr3d', file: '', skipped_primitives: 0, textured_materials: 0,
    note: 'Extruded QR modules (version ' + qr.version + ').'
  };
  return { model, qr, darkCount, cell, total };
}

async function toolQr3d(args, io) {
  const a = args || {};
  const text = String(a.text || a.qr_text || a.url || a.payload || 'Blender Forge');
  let built;
  try { built = buildQr3dModel(text, { cell: a.cell, thickness: a.thickness, color: a.color, name: a.name }); }
  catch (e) { throw new Error('QR text rejected: ' + (e && e.message ? e.message : e)); }
  const model = built.model;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const out = await writeModelOutputs(io, model, {
    dir, format: a.format || 'glb', camera: a.camera || 'top',
    duration: a.duration, fps: a.fps, resolution: a.resolution,
    preview: a.preview, blender_python: a.blender_python,
    export_downloads: a.export_downloads
  });
  const files = Object.assign({}, out.files);
  try {
    const enc = qrEncodePng(text, { scale: 8 });
    files.qr_png = await writeBinary(io, dir + '/qr.png', enc.png);
  } catch (e) { /* 2D reference optional */ }
  try {
    const still = rRenderStills(model, {
      width: clamp(Math.round(Number(a.width) || 720), 320, 1200),
      height: clamp(Math.round(Number(a.height) || 720), 320, 1200),
      background: a.background || 'light', shadow: true, views: ['top'], ss: 1, bloom: false, grade: 'normal'
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files.qr3d_json = await writeText(io, dir + '/qr3d.json', JSON.stringify({
    format: 'blender-forge-qr3d', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), text,
    qr: { version: built.qr.version, size: built.qr.size, dark_modules: built.darkCount },
    cell_m: built.cell, plaque_m: round(built.total, 4)
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    qr3d: { text, version: built.qr.version, size: built.qr.size, dark_modules: built.darkCount, plaque_m: round(built.total, 4) },
    files, folder: dir, downloads: out.downloads,
    next_steps: [
      'Print or cut the STL/GLB plaque — QR modules are real geometry.',
      'Check render.png (top view) — the code should scan from that angle.'
    ]
  };
}

/* -------------------------------------------------------------- storyboard */

async function toolStoryboard(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const views = (Array.isArray(a.views) && a.views.length ? a.views : RENDER_VIEWS.map((v) => v.id))
    .map((v) => normalizeRenderView(v));
  const cellW = clamp(Math.round(Number(a.width) || 480), 240, 1200);
  const cellH = clamp(Math.round(Number(a.height) || 360), 180, 1200);
  const cols = clamp(Math.round(Number(a.cols) || Math.min(3, views.length)), 1, 6);
  const rows = Math.ceil(views.length / cols);
  const gap = 12, header = 56;
  const stills = rRenderStills(model, {
    width: cellW, height: cellH, background: a.background || 'studio', shadow: a.shadow !== false,
    views, ss: 1, grade: a.grade, bloom: a.bloom, dof: a.dof, fog: a.fog, fog_density: a.fog_density
  });
  const W = (cols + 1) * gap + cols * cellW;
  const H = header + (rows + 1) * gap + rows * cellH;
  const pixels = new Uint8Array(W * H * 4);
  for (let i = 0; i < pixels.length; i += 4) { pixels[i] = 7; pixels[i + 1] = 10; pixels[i + 2] = 15; pixels[i + 3] = 255; }
  const title = String(a.title || a.name || model.name).toUpperCase();
  drawPixelText(pixels, W, H, title, gap + 4, 16, 4, hexToRgb('#FF9D4D'));
  stills.views.forEach((still, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const x = gap + col * (cellW + gap), y = header + gap + row * (cellH + gap);
    blitThumb(pixels, W, H, still.pixels, cellW, cellH, x, y);
    // label backing + text
    const label = still.view.toUpperCase();
    const lw = pixelTextWidth(label, 2) + 16;
    for (let yy = y + 8; yy < y + 8 + 26 && yy < H; yy++) {
      for (let xx = x + 8; xx < x + 8 + lw && xx < W; xx++) {
        const o = (yy * W + xx) * 4;
        pixels[o] = 7; pixels[o + 1] = 10; pixels[o + 2] = 15; pixels[o + 3] = 220;
      }
    }
    drawPixelText(pixels, W, H, label, x + 16, y + 14, 2, [1, 1, 1]);
  });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.storyboard_png = await writeBinary(io, dir + '/storyboard.png', rEncodePNG(W, H, pixels));
  files.storyboard_json = await writeText(io, dir + '/storyboard.json', JSON.stringify({
    format: 'blender-forge-storyboard', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), views,
    cols, rows, cell_width: cellW, cell_height: cellH, sheet_width: W, sheet_height: H
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    storyboard: { views, cols, rows, width: W, height: H },
    files, folder: dir, downloads: null,
    next_steps: [
      'Open storyboard.png — every camera angle on one labelled sheet.',
      'Pass views:["hero","front","top"] or cols to change the layout.'
    ]
  };
}

/* ----------------------------------------------------------------- stickers */

function applyStickerOutline(pixels, w, h, opts) {
  const o = opts || {};
  const radius = clamp(Math.round(Number(o.radius) || 4), 1, 14);
  const rgb = hexToRgb(o.color && /^#[0-9a-f]{6}$/i.test(o.color) ? o.color : '#FFFFFF');
  const mask = new Uint8Array(w * h);
  for (let p = 0; p < w * h; p++) if ((pixels[p * 4 + 3] || 0) > 8) mask[p] = 1;
  const tmp = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let v = 0;
      for (let k = -radius; k <= radius && !v; k++) {
        const xx = x + k;
        if (xx >= 0 && xx < w && mask[y * w + xx]) v = 1;
      }
      tmp[y * w + x] = v;
    }
  }
  const dilated = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let v = 0;
      for (let k = -radius; k <= radius && !v; k++) {
        const yy = y + k;
        if (yy >= 0 && yy < h && tmp[yy * w + x]) v = 1;
      }
      dilated[y * w + x] = v;
    }
  }
  let outlined = 0;
  for (let p = 0; p < w * h; p++) {
    if (!dilated[p] || mask[p]) continue;
    const i = p * 4;
    pixels[i] = Math.round(rgb[0] * 255);
    pixels[i + 1] = Math.round(rgb[1] * 255);
    pixels[i + 2] = Math.round(rgb[2] * 255);
    pixels[i + 3] = 255;
    outlined++;
  }
  return { radius, outline_pixels: outlined };
}

async function toolSticker(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const views = (Array.isArray(a.views) && a.views.length ? a.views : ['hero']).map((v) => normalizeRenderView(v));
  const width = clamp(Math.round(Number(a.width) || 512), 160, 1200);
  const height = clamp(Math.round(Number(a.height) || Math.round(width * 0.75)), 120, 1200);
  const stills = rRenderStills(model, {
    width, height, background: 'transparent', shadow: false, views, ss: 1, bloom: false, grade: 'normal'
  });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  const made = [];
  for (const still of stills.views) {
    const pixels = new Uint8Array(still.pixels);
    const info = applyStickerOutline(pixels, width, height, {
      radius: a.outline_radius, color: a.outline_color || '#FFFFFF'
    });
    const name = stills.views.length === 1 ? 'sticker.png' : 'sticker-' + still.view + '.png';
    const key = stills.views.length === 1 ? 'sticker_png' : 'sticker_' + still.view + '_png';
    files[key] = await writeBinary(io, dir + '/' + name, rEncodePNG(width, height, pixels));
    made.push({ view: still.view, file: files[key], outline_pixels: info.outline_pixels });
  }
  files.sticker_json = await writeText(io, dir + '/sticker.json', JSON.stringify({
    format: 'blender-forge-sticker', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), stickers: made, width, height
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    stickers: made,
    files, folder: dir, downloads: null,
    next_steps: [
      'Import the sticker PNGs into WhatsApp/Telegram sticker makers or any editor.',
      'Change outline_color/outline_radius or pass views for a multi-angle pack.'
    ]
  };
}

/* ------------------------------------------------------- terrain + relief */

function heightfieldStats(model) {
  return {
    triangles: model.triangles,
    groups: model.groups.map((g) => ({ name: g.name, triangles: Math.round(g.indices.length / 3) })),
    bounds: model.bounds
  };
}

async function writeHeightfieldOutputs(io, model, a, dir, kindLabel, jsonName, specific) {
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
      grade: a.grade, bloom: a.bloom !== false
    });
    files.render_png = await writeBinary(io, dir + '/render.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* render optional */ }
  files[jsonName] = await writeText(io, dir + '/' + jsonName.replace(/_/g, '-') + '.json', JSON.stringify(Object.assign({
    format: 'blender-forge-' + kindLabel, version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp()
  }, specific || {}), null, 2));
  return { files, downloads: out.downloads };
}

async function toolTerrain(args, io) {
  const a = args || {};
  const imagePath = String(a.file_path || a.image_path || a.heightmap || a.image || '').trim();
  const n = clamp(Math.round(Number(a.resolution) || 64), 8, 160);
  const worldW = clamp(Number(a.terrain_size || a.width_m) || 20, 0.5, 500);
  const heightM = clamp(Number(a.height_m || a.height) || 4, 0.05, 200);
  let heights, source;
  if (imagePath) {
    const bytes = await readBytesForZip(io, imagePath);
    if (!bytes.length) throw new Error('Could not read height image: ' + imagePath);
    const img = decodeHeightImage(bytes, imagePath);
    heights = sampleLuminanceGrid(img.lum, img.width, img.height, n);
    source = { type: 'image', file: imagePath, image_width: img.width, image_height: img.height };
  } else {
    heights = proceduralHeights(n, a.seed == null ? 1234 : a.seed);
    source = { type: 'procedural', seed: a.seed == null ? 1234 : a.seed };
  }
  let hMin = Infinity, hMax = -Infinity;
  for (const v of heights) { if (v < hMin) hMin = v; if (v > hMax) hMax = v; }
  const model = buildHeightfieldModel(heights, n, {
    width_m: worldW, depth_m: a.depth_m || worldW, height_m: heightM,
    color_mode: 'biome', name: a.name || 'Terrain',
    format: 'terrain', source_file: imagePath || '',
    note: 'Heightfield terrain (' + source.type + ', ' + n + 'x' + n + ').'
  });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const written = await writeHeightfieldOutputs(io, model, a, dir, 'terrain', 'terrain_json', {
    source: Object.assign({}, source, { grid: n, world_size_m: [worldW, a.depth_m || worldW], height_m: heightM }),
    height_range: [round(hMin, 4), round(hMax, 4)],
    terrain: heightfieldStats(model)
  });
  written.files.readme = await writeText(io, dir + '/README-TERRAIN.txt', [
    'BLENDER FORGE — HEIGHTMAP TERRAIN',
    '='.repeat(48), '',
    'Source  : ' + (source.type === 'image' ? 'image ' + source.file : 'procedural (seed ' + source.seed + ')'),
    'Grid    : ' + n + ' x ' + n + ' (' + worldW + ' m wide, ' + heightM + ' m tall)',
    'Biomes  : sand / grass / rock / snow by height, rock on steep slopes',
    '', 'Import model.glb into Godot/Unity/Blender as a landscape mesh.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    terrain: { source, grid: n, height_range: [round(hMin, 4), round(hMax, 4)], groups: heightfieldStats(model).groups },
    files: written.files, folder: dir, downloads: written.downloads,
    next_steps: [
      'Import model.glb as terrain in Godot/Unity/Blender.',
      'Pass a PNG heightmap via file_path, or change seed for a new procedural landscape.'
    ]
  };
}

async function toolRelief(args, io) {
  const a = args || {};
  const imagePath = String(a.file_path || a.image_path || a.image || '').trim();
  if (!imagePath) throw new Error('Provide file_path to a PNG photo/heightmap to turn into a bas-relief.');
  const bytes = await readBytesForZip(io, imagePath);
  if (!bytes.length) throw new Error('Could not read image file: ' + imagePath);
  const img = decodeHeightImage(bytes, imagePath);
  const n = clamp(Math.round(Number(a.resolution) || 96), 16, 200);
  const worldW = clamp(Number(a.width_m || a.width) || 2, 0.1, 100);
  const heightM = clamp(Number(a.height_m || a.thickness) || worldW * 0.18, 0.01, 50);
  const heights = sampleLuminanceGrid(img.lum, img.width, img.height, n);
  const color = detectColor(a.color) || '#B8C2CF';
  const model = buildHeightfieldModel(heights, n, {
    width_m: worldW, depth_m: a.depth_m || worldW, height_m: heightM,
    color_mode: 'single', color, roughness: a.roughness,
    name: a.name || 'Bas Relief',
    format: 'bas-relief', source_file: imagePath,
    note: 'Bas-relief from ' + imagePath + ' (height = luminance).'
  });
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const written = await writeHeightfieldOutputs(io, model, a, dir, 'bas-relief', 'relief_json', {
    source: { type: 'image', file: imagePath, image_width: img.width, image_height: img.height },
    grid: n, width_m: worldW, height_m: heightM, color
  });
  written.files.readme = await writeText(io, dir + '/README-RELIEF.txt', [
    'BLENDER FORGE — BAS-RELIEF',
    '='.repeat(48), '',
    'Source  : ' + imagePath + ' (' + img.width + 'x' + img.height + ')',
    'Grid    : ' + n + ' x ' + n + ' sampled, plaque ' + worldW + ' m wide, relief up to ' + heightM + ' m',
    '', 'Import model.glb in Blender/Godot/Unity as a relief panel, or print the STL.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return {
    success: true,
    model: packModelSummary(model),
    relief: { source: imagePath, image_width: img.width, image_height: img.height, grid: n, width_m: worldW, height_m: heightM },
    files: written.files, folder: dir, downloads: written.downloads,
    next_steps: [
      'Open render.png to check the relief shading.',
      'Export STL/print it, or raise resolution for finer detail.'
    ]
  };
}

/* ------------------------------------------------- assembly / timelapse / LOD */

async function toolAssembly(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const framesCount = clamp(Math.round(Number(a.frames) || 9), 4, 16);
  const factors = [];
  for (let i = 0; i < framesCount; i++) {
    const t = framesCount === 1 ? 0 : i / (framesCount - 1);
    factors.push(t < 0.5 ? 1 - t * 2 : (t - 0.5) * 2);
  }
  const w = clamp(Math.round(Number(a.width) || 480), 240, 800);
  const h = clamp(Math.round(Number(a.height) || Math.round(w * 0.75)), 180, 800);
  const frames = factors.map((f) => {
    const exploded = buildExplodedModel(model, { factor: f }).model;
    const st = rRenderStills(exploded, {
      width: w, height: h, background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: a.grade || 'normal'
    });
    return st.views[0].pixels;
  });
  const gif = encodeGifFromFrames(frames, w, h, a.fps || 8);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.assembly_gif = await writeBinary(io, dir + '/assembly.gif', gif);
  files.assembly_json = await writeText(io, dir + '/assembly.json', JSON.stringify({
    format: 'blender-forge-assembly', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), frames: framesCount, factors: factors.map((f) => round(f, 3)),
    fps: clamp(Math.round(Number(a.fps) || 8), 1, 30), width: w, height: h
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    assembly: { frames: framesCount, factors: factors.map((f) => round(f, 3)), gif_bytes: gif.length },
    files, folder: dir, downloads: null,
    next_steps: ['Share assembly.gif — the model explodes apart and reassembles in a loop.']
  };
}

async function toolTimelapse(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const framesCount = clamp(Math.round(Number(a.frames) || 12), 4, 24);
  const w = clamp(Math.round(Number(a.width) || 480), 240, 800);
  const h = clamp(Math.round(Number(a.height) || Math.round(w * 0.75)), 180, 800);
  const frames = [];
  for (let i = 0; i < framesCount; i++) {
    const angle = (i / framesCount) * Math.PI * 2;
    const st = rRenderStills(model, {
      width: w, height: h, background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: a.grade || 'normal', bloom: a.bloom !== false, light_angle: angle
    });
    frames.push(st.views[0].pixels);
  }
  const gif = encodeGifFromFrames(frames, w, h, a.fps || 8);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.timelapse_gif = await writeBinary(io, dir + '/timelapse.gif', gif);
  files.timelapse_json = await writeText(io, dir + '/timelapse.json', JSON.stringify({
    format: 'blender-forge-timelapse', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), frames: framesCount,
    fps: clamp(Math.round(Number(a.fps) || 8), 1, 30), width: w, height: h
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    timelapse: { frames: framesCount, gif_bytes: gif.length },
    files, folder: dir, downloads: null,
    next_steps: ['Share timelapse.gif — light orbits the model through a full day cycle.']
  };
}

async function toolLodDemo(args, io) {
  const a = args || {};
  const loaded = await packLoadModel(a, io);
  const model = loaded.model;
  const set = buildLODSet(model, {
    levels: a.levels, target_tris: a.target_tris, ratios: a.ratios,
    collision: false, pivot: a.pivot || 'feet'
  });
  const seq = [];
  for (let i = 0; i < set.levels.length; i++) seq.push(i);
  for (let i = set.levels.length - 2; i >= 1; i--) seq.push(i);
  const w = clamp(Math.round(Number(a.width) || 480), 240, 800);
  const h = clamp(Math.round(Number(a.height) || Math.round(w * 0.75)), 180, 800);
  const frames = seq.map((li) => {
    const lm = set.levels[li].model;
    const st = rRenderStills(lm, {
      width: w, height: h, background: a.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: a.grade || 'normal', bloom: false
    });
    const pixels = st.views[0].pixels;
    const barH = 36;
    for (let y = h - barH; y < h; y++) for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      pixels[o] = 7; pixels[o + 1] = 10; pixels[o + 2] = 15; pixels[o + 3] = 255;
    }
    drawPixelText(pixels, w, h, 'LOD' + li + ' ' + lm.triangles + ' TRIS', 12, h - barH + 8, 2, [1, 1, 1]);
    return pixels;
  });
  const gif = encodeGifFromFrames(frames, w, h, a.fps || 6);
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const files = {};
  files.lod_demo_gif = await writeBinary(io, dir + '/lod-demo.gif', gif);
  files.lod_demo_json = await writeText(io, dir + '/lod-demo.json', JSON.stringify({
    format: 'blender-forge-lod-demo', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, created_at: timestamp(), frames: seq.length,
    levels: set.levels.map((l) => ({ id: l.id, triangles: l.triangles, vertices: l.vertices, ratio: l.ratio })),
    fps: clamp(Math.round(Number(a.fps) || 6), 1, 30), width: w, height: h
  }, null, 2));
  return {
    success: true,
    model: packModelSummary(model),
    lod_demo: {
      frames: seq.length,
      levels: set.levels.map((l) => ({ id: l.id, triangles: l.triangles })),
      gif_bytes: gif.length
    },
    files, folder: dir, downloads: null,
    next_steps: ['Share lod-demo.gif — watch detail drop level by level as triangles fall.']
  };
}

