/* ===== 33-qr.js ===== */

/* QR Code generator (byte mode, ECC L, versions 1-5) for share bundles. */

const QR_TABLE = {
  1: { size: 21, data: 19, ecc: 7, align: [] },
  2: { size: 25, data: 34, ecc: 10, align: [6, 18] },
  3: { size: 29, data: 55, ecc: 15, align: [6, 22] },
  4: { size: 33, data: 80, ecc: 20, align: [6, 26] },
  5: { size: 37, data: 108, ecc: 26, align: [6, 30] }
};

const QR_EXP = new Uint8Array(512);
const QR_LOG = new Uint8Array(256);
(function qrInitTables() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    QR_EXP[i] = x;
    QR_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11D;
  }
  for (let i = 255; i < 512; i++) QR_EXP[i] = QR_EXP[i - 255];
  QR_LOG[0] = 0;
})();

function qrMul(a, b) {
  if (!a || !b) return 0;
  return QR_EXP[QR_LOG[a] + QR_LOG[b]];
}

function qrDivisor(degree) {
  const result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = qrMul(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = qrMul(root, 0x02);
  }
  return result;
}

function qrRemainder(data, divisor) {
  const result = divisor.map(() => 0);
  for (const b of data) {
    const factor = b ^ result.shift();
    result.push(0);
    for (let i = 0; i < divisor.length; i++) result[i] ^= qrMul(divisor[i], factor);
  }
  return result;
}

function qrUtf8Bytes(text) {
  if (typeof TextEncoder === 'function') return new TextEncoder().encode(String(text));
  const out = [];
  for (const ch of String(text)) {
    const code = ch.codePointAt(0);
    if (code < 0x80) out.push(code);
    else if (code < 0x800) out.push(0xC0 | (code >> 6), 0x80 | (code & 63));
    else if (code < 0x10000) out.push(0xE0 | (code >> 12), 0x80 | ((code >> 6) & 63), 0x80 | (code & 63));
    else out.push(0xF0 | (code >> 18), 0x80 | ((code >> 12) & 63), 0x80 | ((code >> 6) & 63), 0x80 | (code & 63));
  }
  return new Uint8Array(out);
}

function qrChooseVersion(bytes) {
  for (let v = 1; v <= 5; v++) {
    if (bytes.length <= QR_TABLE[v].data - 2) return v;
  }
  return 0;
}

function qrFormatBits(mask) {
  // ECC level L has format bits 01.
  const data = (1 << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  return ((data << 10) | rem) ^ 0x5412;
}

function qrMaskBit(mask, r, c) {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function qrBuildMatrix(version, codewords, mask) {
  const table = QR_TABLE[version];
  const size = table.size;
  const modules = Array.from({ length: size }, () => new Array(size).fill(false));
  const reserved = Array.from({ length: size }, () => new Array(size).fill(false));
  const set = (r, c, value) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    modules[r][c] = !!value;
    reserved[r][c] = true;
  };

  // Timing patterns (drawn first so finders can overwrite them).
  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }

  const drawFinder = (r0, c0) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const dark = inside && ((r === 0 || r === 6 || c === 0 || c === 6) ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        set(r0 + r, c0 + c, dark);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  const centers = table.align;
  for (const r0 of centers) {
    for (const c0 of centers) {
      if ((r0 === 6 && c0 === 6) || (r0 === 6 && c0 === size - 7) || (r0 === size - 7 && c0 === 6)) continue;
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          set(r0 + r, c0 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
        }
      }
    }
  }

  const drawFormat = (m) => {
    const bits = qrFormatBits(m);
    const bit = (i) => ((bits >>> i) & 1) !== 0;
    for (let i = 0; i <= 5; i++) set(i, 8, bit(i));
    set(7, 8, bit(6));
    set(8, 8, bit(7));
    set(8, 7, bit(8));
    for (let i = 9; i < 15; i++) set(8, 14 - i, bit(i));
    for (let i = 0; i < 8; i++) set(8, size - 1 - i, bit(i));
    for (let i = 8; i < 15; i++) set(size - 15 + i, 8, bit(i));
    set(size - 8, 8, true);
  };
  drawFormat(mask);

  let bitIndex = 0;
  let right = size - 1;
  let upward = true;
  while (right >= 1) {
    if (right === 6) right--;
    for (let vert = 0; vert < size; vert++) {
      const row = upward ? size - 1 - vert : vert;
      for (let j = 0; j < 2; j++) {
        const col = right - j;
        if (reserved[row][col]) continue;
        let dark = false;
        if (bitIndex < codewords.length * 8) {
          dark = ((codewords[bitIndex >> 3] >>> (7 - (bitIndex & 7))) & 1) !== 0;
        }
        modules[row][col] = dark;
        bitIndex++;
      }
    }
    upward = !upward;
    right -= 2;
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!reserved[r][c] && qrMaskBit(mask, r, c)) modules[r][c] = !modules[r][c];
    }
  }
  drawFormat(mask);
  return modules;
}

function qrPenalty(modules) {
  const size = modules.length;
  let penalty = 0;
  for (let r = 0; r < size; r++) {
    let run = 1;
    for (let c = 1; c <= size; c++) {
      if (c < size && modules[r][c] === modules[r][c - 1]) run++;
      else { if (run >= 5) penalty += 3 + (run - 5); run = 1; }
    }
  }
  for (let c = 0; c < size; c++) {
    let run = 1;
    for (let r = 1; r <= size; r++) {
      if (r < size && modules[r][c] === modules[r - 1][c]) run++;
      else { if (run >= 5) penalty += 3 + (run - 5); run = 1; }
    }
  }
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = modules[r][c];
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) penalty += 3;
    }
  }
  const p1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
  const p2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
  const matches = (get) => {
    for (let i = 0; i <= size - 11; i++) {
      let a = true, b = true;
      for (let k = 0; k < 11; k++) {
        const v = get(i + k) ? 1 : 0;
        if (v !== p1[k]) a = false;
        if (v !== p2[k]) b = false;
      }
      if (a) penalty += 40;
      if (b) penalty += 40;
    }
  };
  for (let r = 0; r < size; r++) matches((i) => modules[r][i]);
  for (let c = 0; c < size; c++) matches((i) => modules[i][c]);
  let dark = 0;
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (modules[r][c]) dark++;
  const total = size * size;
  const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
  penalty += Math.max(0, k) * 10;
  return penalty;
}

function qrEncode(text, opts) {
  const o = opts || {};
  const source = String(text == null ? '' : text);
  const bytes = qrUtf8Bytes(source);
  const version = o.version ? clamp(Math.round(o.version), 1, 5) : qrChooseVersion(bytes);
  if (!version) throw new Error('QR payload is too large (max ' + (QR_TABLE[5].data - 2) + ' bytes)');
  const table = QR_TABLE[version];
  if (bytes.length > table.data - 2) throw new Error('QR payload does not fit version ' + version);

  const bits = [];
  const push = (value, count) => {
    for (let i = count - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  push(4, 4);
  push(bytes.length, 8);
  for (const b of bytes) push(b, 8);
  const capacityBits = table.data * 8;
  const terminator = Math.min(4, capacityBits - bits.length);
  for (let i = 0; i < terminator; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  let pad = 0xEC;
  while (bits.length < capacityBits) {
    push(pad, 8);
    pad = pad === 0xEC ? 0x11 : 0xEC;
  }
  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    data.push(b);
  }
  const ecc = qrRemainder(data, qrDivisor(table.ecc));
  const codewords = data.concat(ecc);

  let best = null;
  const masks = o.mask == null ? [0, 1, 2, 3, 4, 5, 6, 7] : [clamp(Math.round(o.mask), 0, 7)];
  for (const mask of masks) {
    const modules = qrBuildMatrix(version, codewords, mask);
    const penalty = qrPenalty(modules);
    if (!best || penalty < best.penalty) best = { modules, mask, penalty };
  }
  return {
    version,
    size: table.size,
    mask: best.mask,
    modules: best.modules,
    text: source,
    bytes: bytes.length
  };
}

function qrDrawOnImage(rgba, width, height, modules, originX, originY, scale, quiet) {
  const q = quiet == null ? 0 : quiet;
  const moduleScale = Math.max(1, Math.round(scale));
  const startX = Math.round(originX) + q * moduleScale;
  const startY = Math.round(originY) + q * moduleScale;
  for (let r = 0; r < modules.length; r++) {
    for (let c = 0; c < modules.length; c++) {
      if (!modules[r][c]) continue;
      const px0 = startX + c * moduleScale;
      const py0 = startY + r * moduleScale;
      for (let y = 0; y < moduleScale; y++) {
        const py = py0 + y;
        if (py < 0 || py >= height) continue;
        for (let x = 0; x < moduleScale; x++) {
          const px = px0 + x;
          if (px < 0 || px >= width) continue;
          const i = (py * width + px) * 4;
          rgba[i] = 7; rgba[i + 1] = 10; rgba[i + 2] = 15; rgba[i + 3] = 255;
        }
      }
    }
  }
}

function qrEncodePng(text, opts) {
  const o = opts || {};
  const qr = qrEncode(text, o);
  const quiet = o.quiet == null ? 4 : Math.max(0, Math.round(o.quiet));
  const scale = clamp(Math.round(o.scale || 6), 1, 24);
  const width = (qr.size + quiet * 2) * scale;
  const rgba = new Uint8Array(width * width * 4);
  for (let i = 0; i < rgba.length; i += 4) {
    rgba[i] = 255; rgba[i + 1] = 255; rgba[i + 2] = 255; rgba[i + 3] = 255;
  }
  qrDrawOnImage(rgba, width, width, qr.modules, 0, 0, scale, quiet);
  return {
    png: rEncodePNG(width, width, rgba),
    width,
    text: qr.text,
    version: qr.version,
    mask: qr.mask,
    size: qr.size,
    modules: qr.modules
  };
}

