/* ===== 45-render.js ===== */

/* Render Studio: pure-JS software renderer for PNG stills and animated GIF turntables.
   No canvas, WebGL, zlib, Buffer or npm packages. Runs in the bare AntiGem worker VM. */

const RENDER_VIEWS = [
  { id: 'hero', label: 'Hero 3/4', yaw: 0.92, pitch: 0.26, up: [0, 1, 0] },
  { id: 'front', label: 'Front', yaw: Math.PI / 2, pitch: 0.10, up: [0, 1, 0] },
  { id: 'side', label: 'Side', yaw: 0.0, pitch: 0.08, up: [0, 1, 0] },
  { id: 'rear', label: 'Rear', yaw: -Math.PI / 2, pitch: 0.12, up: [0, 1, 0] },
  { id: 'top', label: 'Top-down', yaw: 0.0, pitch: 1.42, up: [0, 0, -1] },
  { id: 'isometric', label: 'Isometric', yaw: Math.PI / 4, pitch: 0.6155, up: [0, 1, 0] }
];

const RENDER_BACKGROUNDS = ['studio', 'dark', 'light', 'transparent'];
const RENDER_VIEW_ALIASES = {
  '3q': 'hero', '3/4': 'hero', 'three_quarter': 'hero', 'three-quarter': 'hero', 'beauty': 'hero',
  'back': 'rear', 'backside': 'rear', 'overhead': 'top', 'topdown': 'top', 'top_down': 'top',
  'iso': 'isometric', 'ortho': 'isometric', 'orthographic': 'isometric'
};

function normalizeRenderView(value) {
  const v = String(value || 'hero').trim().toLowerCase();
  if (RENDER_VIEW_ALIASES[v]) return RENDER_VIEW_ALIASES[v];
  if (RENDER_VIEWS.some((x) => x.id === v)) return v;
  return 'hero';
}
function normalizeRenderBackground(value) {
  const v = String(value || 'studio').trim().toLowerCase();
  if (v === 'white' || v === 'bright') return 'light';
  if (v === 'none' || v === 'alpha' || v === 'clear') return 'transparent';
  if (v === 'black' || v === 'night') return 'dark';
  return RENDER_BACKGROUNDS.includes(v) ? v : 'studio';
}

/* ---------------------------------------------------------------- matrices */

function rMatIdentity() {
  return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
}
function rMatMultiply(a, b) {
  const out = new Array(16);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      out[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] +
        a[r * 4 + 2] * b[8 + c] + a[r * 4 + 3] * b[12 + c];
    }
  }
  return out;
}
function rMatPerspective(fovY, aspect, near, far) {
  const f = 1 / Math.tan(fovY / 2);
  const nf = 1 / (near - far);
  return [
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, 2 * far * near * nf,
    0, 0, -1, 0
  ];
}
function rMatLookAt(eye, target, up) {
  const z = rNorm3([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]]);
  let x = rCross3(up, z);
  if (rLen3(x) < 1e-6) x = rCross3([0, 0, 1], z);
  x = rNorm3(x);
  const y = rCross3(z, x);
  return [
    x[0], x[1], x[2], -(x[0] * eye[0] + x[1] * eye[1] + x[2] * eye[2]),
    y[0], y[1], y[2], -(y[0] * eye[0] + y[1] * eye[1] + y[2] * eye[2]),
    z[0], z[1], z[2], -(z[0] * eye[0] + z[1] * eye[1] + z[2] * eye[2]),
    0, 0, 0, 1
  ];
}
function rCross3(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function rNorm3(a) {
  const l = rLen3(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}
function rLen3(a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); }

/* ------------------------------------------------------------- framebuffer */

function rBackgroundImage(width, height, kind, simple) {
  const img = new Uint8Array(width * height * 4);
  const bg = normalizeRenderBackground(kind);
  const top = bg === 'light' ? [247, 250, 254] : [24, 35, 52];
  const mid = bg === 'light' ? [228, 235, 244] : [11, 16, 25];
  const bot = bg === 'light' ? [212, 222, 235] : [6, 9, 14];
  const alpha = bg === 'transparent' ? 0 : 255;
  for (let y = 0; y < height; y++) {
    const ty = height <= 1 ? 0 : y / (height - 1);
    let br, bgc, bb;
    if (ty < 0.62) {
      const k = ty / 0.62;
      br = top[0] + (mid[0] - top[0]) * k;
      bgc = top[1] + (mid[1] - top[1]) * k;
      bb = top[2] + (mid[2] - top[2]) * k;
    } else {
      const k = (ty - 0.62) / 0.38;
      br = mid[0] + (bot[0] - mid[0]) * k;
      bgc = mid[1] + (bot[1] - mid[1]) * k;
      bb = mid[2] + (bot[2] - mid[2]) * k;
    }
    for (let x = 0; x < width; x++) {
      let r = br, g = bgc, b = bb;
      if (bg !== 'transparent') {
        if (!simple) {
          const dx = width <= 1 ? 0 : x / (width - 1) - 0.48;
          const dy = height <= 1 ? 0 : y / (height - 1) - 0.34;
          const glow = Math.max(0, 1 - (dx * dx * 2.1 + dy * dy * 1.7) * 3.1);
          if (bg === 'light') {
            r += glow * 8; g += glow * 7; b += glow * 5;
          } else {
            r += glow * 13; g += glow * 18; b += glow * 26;
          }
          const vx = width <= 1 ? 0 : (x / (width - 1) - 0.5) * 2;
          const vy = height <= 1 ? 0 : (y / (height - 1) - 0.5) * 2;
          const vig = 1 - 0.20 * Math.min(1, (vx * vx + vy * vy) * 0.72);
          r *= vig; g *= vig; b *= vig;
        }
      } else {
        r = g = b = 0;
      }
      const o = (y * width + x) * 4;
      img[o] = Math.max(0, Math.min(255, Math.round(r)));
      img[o + 1] = Math.max(0, Math.min(255, Math.round(g)));
      img[o + 2] = Math.max(0, Math.min(255, Math.round(b)));
      img[o + 3] = alpha;
    }
  }
  return img;
}

function rSolidBackground(width, height, kind) {
  const img = new Uint8Array(width * height * 4);
  const bg = normalizeRenderBackground(kind);
  const c = bg === 'light' ? [238, 242, 247] : [12, 17, 26];
  for (let o = 0; o < img.length; o += 4) {
    img[o] = c[0]; img[o + 1] = c[1]; img[o + 2] = c[2]; img[o + 3] = 255;
  }
  return img;
}

function rNewTarget(width, height) {
  const color = new Uint8Array(width * height * 4);
  const depth = new Float32Array(width * height);
  depth.fill(2);
  return { width, height, color, depth };
}

function rDownsample(src, sw, sh, dw, dh) {
  const out = new Uint8Array(dw * dh * 4);
  const sx = sw / dw, sy = sh / dh;
  for (let y = 0; y < dh; y++) {
    const y0 = Math.floor(y * sy), y1 = Math.max(y0 + 1, Math.floor((y + 1) * sy));
    for (let x = 0; x < dw; x++) {
      const x0 = Math.floor(x * sx), x1 = Math.max(x0 + 1, Math.floor((x + 1) * sx));
      let r = 0, g = 0, b = 0, a = 0, n = 0;
      for (let yy = y0; yy < y1 && yy < sh; yy++) {
        for (let xx = x0; xx < x1 && xx < sw; xx++) {
          const o = (yy * sw + xx) * 4;
          const av = src[o + 3];
          r += src[o] * av; g += src[o + 1] * av; b += src[o + 2] * av;
          a += av; n++;
        }
      }
      const o = (y * dw + x) * 4;
      if (n && a > 0) {
        out[o] = Math.round(r / a);
        out[o + 1] = Math.round(g / a);
        out[o + 2] = Math.round(b / a);
        out[o + 3] = Math.round(a / n);
      }
    }
  }
  return out;
}

/* ----------------------------------------------------------------- camera */

function rCameraFor(model, preset, aspect, spin, fitPoints) {
  const b = model.bounds;
  const radius = Math.max(0.05, 0.5 * Math.sqrt(
    b.size[0] * b.size[0] + b.size[1] * b.size[1] + b.size[2] * b.size[2]
  ));
  const fovY = 38 * Math.PI / 180;
  const fovX = 2 * Math.atan(Math.tan(fovY / 2) * Math.max(0.2, aspect));
  const fov = Math.min(fovY, fovX);
  const baseDist = radius / Math.max(0.12, Math.sin(fov / 2)) * 1.08;
  const cp = Math.cos(preset.pitch);
  const dir = [Math.cos(preset.yaw) * cp, Math.sin(preset.pitch), Math.sin(preset.yaw) * cp];
  const center = b.center;

  function make(dist) {
    const eye = [center[0] + dir[0] * dist, center[1] + dir[1] * dist, center[2] + dir[2] * dist];
    const target = [center[0], center[1], center[2]];
    const near = Math.max(0.03, dist * 0.30);
    const far = dist * 2.8 + radius * 3.0 + 10;
    const view = rMatLookAt(eye, target, preset.up);
    const proj = rMatPerspective(fovY, aspect, near, far);
    return { eye, target, near, far, radius, dist, viewProj: rMatMultiply(proj, view) };
  }

  let dist = baseDist;
  let cam = make(dist);
  const points = fitPoints && fitPoints.length ? fitPoints : (() => {
    const out = [];
    for (const x of [b.min[0], b.max[0]]) {
      for (const y of [b.min[1], b.max[1]]) {
        for (const z of [b.min[2], b.max[2]]) out.push([x, y, z]);
      }
    }
    return out;
  })();
  for (let iter = 0; iter < 5; iter++) {
    let fill = 0;
    let valid = false;
    for (const p of points) {
      const m = cam.viewProj;
      const cx = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3];
      const cy = m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7];
      const cw = m[12] * p[0] + m[13] * p[1] + m[14] * p[2] + m[15];
      if (cw <= 0.0002) continue;
      valid = true;
      fill = Math.max(fill, Math.abs(cx / cw), Math.abs(cy / cw));
    }
    if (!valid || fill < 1e-5) break;
    const k = fill / 0.88;
    if (Math.abs(k - 1) < 0.012) break;
    dist = clamp(dist * k, baseDist * 0.45, baseDist * 1.9);
    cam = make(dist);
  }
  return cam;
}

function rModelFitPoints(model, angles) {
  const c = model.bounds.center;
  const out = [];
  const list = angles && angles.length ? angles : [0];
  for (const a of list) {
    const cs = Math.cos(a), sn = Math.sin(a);
    for (const g of model.groups) {
      const p = g.positions;
      for (let i = 0; i < p.length; i += 3) {
        if (a) {
          const dx = p[i] - c[0], dz = p[i + 2] - c[2];
          out.push([c[0] + dx * cs + dz * sn, p[i + 1], c[2] - dx * sn + dz * cs]);
        } else {
          out.push([p[i], p[i + 1], p[i + 2]]);
        }
      }
    }
  }
  return out;
}

function rProject(cam, x, y, z, width, height) {
  const m = cam.viewProj;
  const cx = m[0] * x + m[1] * y + m[2] * z + m[3];
  const cy = m[4] * x + m[5] * y + m[6] * z + m[7];
  const cz = m[8] * x + m[9] * y + m[10] * z + m[11];
  const cw = m[12] * x + m[13] * y + m[14] * z + m[15];
  if (cw <= 0.0001) return null;
  const inv = 1 / cw;
  return {
    x: (cx * inv * 0.5 + 0.5) * width,
    y: (1 - (cy * inv * 0.5 + 0.5)) * height,
    z: cz * inv * 0.5 + 0.5,
    w: cw
  };
}

/* --------------------------------------------------------------- lighting */

const RENDER_L1 = rNorm3([0.55, 0.95, 0.70]);
const RENDER_L2 = rNorm3([-0.80, 0.35, -0.55]);
const RENDER_GAMMA = (() => {
  const lut = new Uint8Array(4096);
  for (let i = 0; i < 4096; i++) {
    lut[i] = Math.max(0, Math.min(255, Math.round(Math.pow(i / 2048, 1 / 2.2) * 255)));
  }
  return lut;
})();

/* --------------------------------------------------------------- rasterizer */

function rDrawShadow(target, model, cam) {
  const b = model.bounds;
  const y = b.min[1] + 0.004;
  const cx = b.center[0], cz = b.center[2];
  const rx = Math.max(b.size[0], b.size[2]) * 0.60;
  const rz = Math.max(0.06, Math.max(b.size[0], b.size[2]) * 0.40);
  const segs = 44;
  const center = rProject(cam, cx, y, cz, target.width, target.height);
  if (!center) return;
  // Soft shadow: three concentric falloff layers (dark core, wide faint halo).
  const layers = [[0.60, 0.40], [0.90, 0.20], [1.25, 0.08]];
  for (const [ls, la] of layers) {
    const ring = [];
    let ok = true;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const pp = rProject(cam, cx + Math.cos(a) * rx * ls, y, cz + Math.sin(a) * rz * ls, target.width, target.height);
      if (!pp) { ok = false; break; }
      ring.push(pp);
    }
    if (!ok) continue;
    for (let i = 0; i < segs; i++) {
      const pp = ring[i], qq = ring[(i + 1) % segs];
      rShadowTriangle(target, center, pp, qq, la, 0.0, 0.0);
    }
  }
}

function rShadowTriangle(target, a, b, c, aa, ab, ac) {
  const width = target.width, height = target.height;
  let minX = Math.floor(Math.min(a.x, b.x, c.x));
  let maxX = Math.ceil(Math.max(a.x, b.x, c.x));
  let minY = Math.floor(Math.min(a.y, b.y, c.y));
  let maxY = Math.ceil(Math.max(a.y, b.y, c.y));
  if (maxX < 0 || maxY < 0 || minX >= width || minY >= height) return;
  minX = Math.max(0, minX); maxX = Math.min(width - 1, maxX);
  minY = Math.max(0, minY); maxY = Math.min(height - 1, maxY);
  const area = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  if (Math.abs(area) < 1e-7) return;
  const inv = 1 / area;
  for (let py = minY; py <= maxY; py++) {
    const yy = py + 0.5;
    for (let px = minX; px <= maxX; px++) {
      const xx = px + 0.5;
      const l0 = ((b.x - xx) * (c.y - yy) - (b.y - yy) * (c.x - xx)) * inv;
      const l1 = ((c.x - xx) * (a.y - yy) - (c.y - yy) * (a.x - xx)) * inv;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.001 || l1 < -0.001 || l2 < -0.001) continue;
      const alpha = l0 * aa + l1 * ab + l2 * ac;
      if (alpha <= 0.001) continue;
      const o = (py * width + px) * 4;
      const invA = 1 - alpha;
      target.color[o] = target.color[o] * invA;
      target.color[o + 1] = target.color[o + 1] * invA;
      target.color[o + 2] = target.color[o + 2] * invA;
      target.color[o + 3] = target.color[o + 3] + (255 - target.color[o + 3]) * alpha;
    }
  }
}

function rDrawModel(target, model, cam, spin, background, fogDensity, lightAngle, flatPass) {
  const fogD = clamp(Number(fogDensity) || 0, 0, 0.6);
  const fogRgb = background === 'light' ? [0.82, 0.83, 0.84]
    : (background === 'dark' || background === 'transparent') ? [0.015, 0.025, 0.045]
    : [0.10, 0.13, 0.20];
  const width = target.width, height = target.height;
  const center = model.bounds.center;
  const cosS = Math.cos(spin || 0), sinS = Math.sin(spin || 0);
  const lightBoost = background === 'light' ? 0.11 : 0;
  let l1x = RENDER_L1[0], l1y = RENDER_L1[1], l1z = RENDER_L1[2];
  let l2x = RENDER_L2[0], l2y = RENDER_L2[1], l2z = RENDER_L2[2];
  if (lightAngle) {
    const ca = Math.cos(lightAngle), sa = Math.sin(lightAngle);
    const rx1 = l1x * ca + l1z * sa, rz1 = -l1x * sa + l1z * ca;
    const rx2 = l2x * ca + l2z * sa, rz2 = -l2x * sa + l2z * ca;
    l1x = rx1; l1z = rz1; l2x = rx2; l2z = rz2;
  }
  const eye = cam.eye;

  for (let pass = 0; pass < 2; pass++) {
    for (let gi = 0; gi < model.groups.length; gi++) {
      const g = model.groups[gi];
      const alpha = g.alpha == null ? 1 : g.alpha;
      const transparent = alpha < 0.999;
      if (pass === 0 ? transparent : !transparent) continue;
      const pos = g.positions, nrm = g.normals, idx = g.indices;
      const n = pos.length / 3;
      const sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n), iw = new Float32Array(n);
      const pnx = new Float32Array(n), pny = new Float32Array(n), pnz = new Float32Array(n);
      const pwx = new Float32Array(n), pwy = new Float32Array(n), pwz = new Float32Array(n);
      let valid = true;
      for (let i = 0; i < n; i++) {
        const o = i * 3;
        const x = pos[o], y = pos[o + 1], z = pos[o + 2];
        let wx, wy, wz, nx, ny, nz;
        if (spin) {
          const dx = x - center[0], dz = z - center[2];
          wx = center[0] + dx * cosS + dz * sinS;
          wy = y;
          wz = center[2] - dx * sinS + dz * cosS;
          const mx = nrm[o], mz = nrm[o + 2];
          nx = mx * cosS + mz * sinS;
          ny = nrm[o + 1];
          nz = -mx * sinS + mz * cosS;
        } else {
          wx = x; wy = y; wz = z;
          nx = nrm[o]; ny = nrm[o + 1]; nz = nrm[o + 2];
        }
        const m = cam.viewProj;
        const cw = m[12] * wx + m[13] * wy + m[14] * wz + m[15];
        if (cw <= 0.0002) { valid = false; break; }
        const cx = m[0] * wx + m[1] * wy + m[2] * wz + m[3];
        const cy = m[4] * wx + m[5] * wy + m[6] * wz + m[7];
        const cz = m[8] * wx + m[9] * wy + m[10] * wz + m[11];
        const inv = 1 / cw;
        sx[i] = (cx * inv * 0.5 + 0.5) * width;
        sy[i] = (1 - (cy * inv * 0.5 + 0.5)) * height;
        sz[i] = cz * inv * 0.5 + 0.5;
        iw[i] = inv;
        pnx[i] = nx * inv; pny[i] = ny * inv; pnz[i] = nz * inv;
        pwx[i] = wx * inv; pwy[i] = wy * inv; pwz[i] = wz * inv;
      }
      if (!valid) continue;

      let mr = 0, mg = 0, mb = 0;
      const base = hexToRgb(g.color);
      mr = Math.pow(base[0], 2.2); mg = Math.pow(base[1], 2.2); mb = Math.pow(base[2], 2.2);
      const metallic = clamp(g.metallic == null ? 0 : g.metallic, 0, 1);
      const roughness = clamp(g.roughness == null ? 0.5 : g.roughness, 0.05, 1);
      const emissive = g.emissive || 0;
      const ggxAlpha = roughness * roughness;
      const ggxAlpha2 = ggxAlpha * ggxAlpha;
      const geomK = Math.pow(roughness + 1, 2) / 8;
      const f0r = 0.04 * (1 - metallic) + mr * metallic;
      const f0g = 0.04 * (1 - metallic) + mg * metallic;
      const f0b = 0.04 * (1 - metallic) + mb * metallic;
      const directLights = [[l1x, l1y, l1z, 1.0], [l2x, l2y, l2z, 0.38]];
      const opaque = alpha >= 0.999;

      for (let t = 0; t < idx.length; t += 3) {
        const ia = idx[t], ib = idx[t + 1], ic = idx[t + 2];
        const ax = sx[ia], ay = sy[ia], bx = sx[ib], by = sy[ib], cx = sx[ic], cy = sy[ic];
        let minX = Math.floor(Math.min(ax, bx, cx));
        let maxX = Math.ceil(Math.max(ax, bx, cx));
        let minY = Math.floor(Math.min(ay, by, cy));
        let maxY = Math.ceil(Math.max(ay, by, cy));
        if (maxX < 0 || maxY < 0 || minX >= width || minY >= height) continue;
        minX = Math.max(0, minX); maxX = Math.min(width - 1, maxX);
        minY = Math.max(0, minY); maxY = Math.min(height - 1, maxY);
        const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
        if (Math.abs(area) < 1e-7) continue;
        const invArea = 1 / area;
        const z0 = sz[ia], z1 = sz[ib], z2 = sz[ic];
        const iw0 = iw[ia], iw1 = iw[ib], iw2 = iw[ic];

        for (let py = minY; py <= maxY; py++) {
          const yy = py + 0.5;
          for (let px = minX; px <= maxX; px++) {
            const xx = px + 0.5;
            const l0 = ((bx - xx) * (cy - yy) - (by - yy) * (cx - xx)) * invArea;
            const l1 = ((cx - xx) * (ay - yy) - (cy - yy) * (ax - xx)) * invArea;
            const l2 = 1 - l0 - l1;
            if (l0 < -0.0005 || l1 < -0.0005 || l2 < -0.0005) continue;
            const depth = z0 * l0 + z1 * l1 + z2 * l2;
            const di = py * width + px;
            if (depth >= target.depth[di]) continue;

            const wsum = iw0 * l0 + iw1 * l1 + iw2 * l2;
            if (wsum <= 0) continue;
            let nx = (pnx[ia] * l0 + pnx[ib] * l1 + pnx[ic] * l2) / wsum;
            let ny = (pny[ia] * l0 + pny[ib] * l1 + pny[ic] * l2) / wsum;
            let nz = (pnz[ia] * l0 + pnz[ib] * l1 + pnz[ic] * l2) / wsum;
            const wx = (pwx[ia] * l0 + pwx[ib] * l1 + pwx[ic] * l2) / wsum;
            const wy = (pwy[ia] * l0 + pwy[ib] * l1 + pwy[ic] * l2) / wsum;
            const wz = (pwz[ia] * l0 + pwz[ib] * l1 + pwz[ic] * l2) / wsum;

            const nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
            nx /= nl; ny /= nl; nz /= nl;

            let vx = eye[0] - wx, vy = eye[1] - wy, vz = eye[2] - wz;
            const vl = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
            vx /= vl; vy /= vl; vz /= vl;
            let ndv = nx * vx + ny * vy + nz * vz;
            if (ndv < 0) { nx = -nx; ny = -ny; nz = -nz; ndv = -ndv; }

            let directOut = null;
            if (flatPass === 'id') {
              const pal = RENDER_ID_PALETTE[gi % RENDER_ID_PALETTE.length];
              directOut = [Math.round(pal[0] * 255), Math.round(pal[1] * 255), Math.round(pal[2] * 255)];
            } else if (flatPass === 'normal') {
              directOut = [Math.round((nx * 0.5 + 0.5) * 255), Math.round((ny * 0.5 + 0.5) * 255), Math.round((nz * 0.5 + 0.5) * 255)];
            }
            // PBR: hemisphere ambient + GGX direct lights + Fresnel environment reflections.
            const hemiMix = clamp(ny * 0.5 + 0.5, 0, 1);
            const ambR = 0.14 + 0.26 * hemiMix + lightBoost;
            const ambG = 0.15 + 0.28 * hemiMix + lightBoost;
            const ambB = 0.14 + 0.30 * hemiMix + lightBoost;
            const diffScale = 1 - metallic;
            let cr = mr * diffScale * ambR;
            let cg = mg * diffScale * ambG;
            let cb = mb * diffScale * ambB;
            for (let li = 0; li < directLights.length; li++) {
              const lx = directLights[li][0], ly = directLights[li][1], lz = directLights[li][2], gain = directLights[li][3];
              const ndl = Math.max(0, nx * lx + ny * ly + nz * lz);
              if (ndl <= 0) continue;
              let hx = lx + vx, hy = ly + vy, hz = lz + vz;
              const hl = Math.sqrt(hx * hx + hy * hy + hz * hz) || 1;
              hx /= hl; hy /= hl; hz /= hl;
              const ndh = Math.max(0, nx * hx + ny * hy + nz * hz);
              const vdh = Math.max(0, vx * hx + vy * hy + vz * hz);
              const denom = ndh * ndh * (ggxAlpha2 - 1) + 1;
              const dist = ggxAlpha2 / (Math.PI * denom * denom);
              const g1l = ndl / (ndl * (1 - geomK) + geomK);
              const g1v = ndv / (ndv * (1 - geomK) + geomK);
              const geom = g1l * g1v;
              const omv = 1 - vdh, omv2 = omv * omv, f5 = omv2 * omv2 * omv;
              const fr = f0r + (1 - f0r) * f5, fg = f0g + (1 - f0g) * f5, fb = f0b + (1 - f0b) * f5;
              const specTerm = dist * geom / (4 * Math.max(ndv, 0.001) * ndl + 0.0001);
              const rad = gain * ndl;
              cr += (mr * diffScale * (1 - fr) + specTerm * fr) * rad;
              cg += (mg * diffScale * (1 - fg) + specTerm * fg) * rad;
              cb += (mb * diffScale * (1 - fb) + specTerm * fb) * rad;
            }
            {
              const rx = 2 * ndv * nx - vx, ry = 2 * ndv * ny - vy;
              const t = clamp(ry * 0.5 + 0.5, 0, 1);
              let er, eg, eb;
              if (g.holofoil) {
                const hue = ((ry * 0.5 + 0.5) * 0.65 + (1 - ndv) * 0.55 + (wx + wz) * 0.04) % 1;
                const hh = ((hue % 1) + 1) % 1;
                const seg = hh * 6;
                const si = Math.floor(seg) % 6, ff = seg - Math.floor(seg);
                const one = 0.92, zero = 0.12;
                if (si === 0) { er = one; eg = zero + (one - zero) * ff; eb = zero; }
                else if (si === 1) { er = one - (one - zero) * ff; eg = one; eb = zero; }
                else if (si === 2) { er = zero; eg = one; eb = zero + (one - zero) * ff; }
                else if (si === 3) { er = zero; eg = one - (one - zero) * ff; eb = one; }
                else if (si === 4) { er = zero + (one - zero) * ff; eg = zero; eb = one; }
                else { er = one; eg = zero; eb = one - (one - zero) * ff; }
              } else if (t < 0.5) { const k = t * 2; er = 0.16 + 0.39 * k; eg = 0.14 + 0.48 * k; eb = 0.12 + 0.60 * k; }
              else { const k = (t - 0.5) * 2; er = 0.55 - 0.33 * k; eg = 0.62 - 0.24 * k; eb = 0.72 - 0.04 * k; }
              const blur = roughness * 0.65;
              er += (0.32 - er) * blur; eg += (0.36 - eg) * blur; eb += (0.42 - eb) * blur;
              const omv = 1 - ndv, omv2 = omv * omv, f5 = omv2 * omv2 * omv;
              const envGain = (1 - roughness * 0.25) * 0.85;
              cr += (f0r + (1 - f0r) * f5) * er * envGain;
              cg += (f0g + (1 - f0g) * f5) * eg * envGain;
              cb += (f0b + (1 - f0b) * f5) * eb * envGain;
            }
            cr += mr * emissive * 1.6;
            cg += mg * emissive * 1.6;
            cb += mb * emissive * 1.6;
            if (fogD > 0) {
              const fd0 = vl * fogD;
              const ff = 1 - Math.exp(-fd0 * fd0);
              cr += (fogRgb[0] - cr) * ff;
              cg += (fogRgb[1] - cg) * ff;
              cb += (fogRgb[2] - cb) * ff;
            }

            let sr, sg, sb;
            if (directOut) {
              sr = directOut[0]; sg = directOut[1]; sb = directOut[2];
            } else {
              let ixr = (cr * 2048) | 0; if (ixr < 0) ixr = 0; else if (ixr > 4095) ixr = 4095;
              let ixg = (cg * 2048) | 0; if (ixg < 0) ixg = 0; else if (ixg > 4095) ixg = 4095;
              let ixb = (cb * 2048) | 0; if (ixb < 0) ixb = 0; else if (ixb > 4095) ixb = 4095;
              sr = RENDER_GAMMA[ixr]; sg = RENDER_GAMMA[ixg]; sb = RENDER_GAMMA[ixb];
            }
            const o = di * 4;
            if (opaque) {
              target.color[o] = sr; target.color[o + 1] = sg; target.color[o + 2] = sb; target.color[o + 3] = 255;
              target.depth[di] = depth;
            } else {
              const invA = 1 - alpha;
              target.color[o] = Math.round(sr * alpha + target.color[o] * invA);
              target.color[o + 1] = Math.round(sg * alpha + target.color[o + 1] * invA);
              target.color[o + 2] = Math.round(sb * alpha + target.color[o + 2] * invA);
              target.color[o + 3] = Math.round(255 * alpha + target.color[o + 3] * invA);
            }
          }
        }
      }
    }
  }
}

/* ------------------------------------------------------------------- PNG */

const RENDER_CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function rCrc32(bytes) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) {
    crc = RENDER_CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}
function rAdler32(bytes) {
  let a = 1, b = 0;
  for (let i = 0; i < bytes.length; i++) {
    a = (a + bytes[i]) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}
function rWriteU32(out, offset, value) {
  out[offset] = (value >>> 24) & 255;
  out[offset + 1] = (value >>> 16) & 255;
  out[offset + 2] = (value >>> 8) & 255;
  out[offset + 3] = value & 255;
}
function rConcat(parts) {
  let total = 0;
  for (const p of parts) total += p.length;
  const out = new Uint8Array(total);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}
function rZlibStore(data) {
  const blocks = Math.max(1, Math.ceil(data.length / 65535));
  const out = new Uint8Array(2 + data.length + blocks * 5 + 4);
  out[0] = 0x78; out[1] = 0x01;
  let at = 2;
  if (!data.length) {
    out[at++] = 1; out[at++] = 0; out[at++] = 0; out[at++] = 255; out[at++] = 255;
  } else {
    for (let i = 0; i < data.length; i += 65535) {
      const n = Math.min(65535, data.length - i);
      out[at++] = i + n >= data.length ? 1 : 0;
      out[at++] = n & 255; out[at++] = (n >>> 8) & 255;
      out[at++] = (~n) & 255; out[at++] = ((~n) >>> 8) & 255;
      out.set(data.subarray(i, i + n), at);
      at += n;
    }
  }
  const adler = rAdler32(data);
  out[at++] = (adler >>> 24) & 255;
  out[at++] = (adler >>> 16) & 255;
  out[at++] = (adler >>> 8) & 255;
  out[at++] = adler & 255;
  return out.subarray(0, at);
}
function rPngChunk(type, data) {
  const out = new Uint8Array(12 + data.length);
  rWriteU32(out, 0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  rWriteU32(out, 8 + data.length, rCrc32(out.subarray(4, 8 + data.length)));
  return out;
}
function rEncodePNG(width, height, rgba) {
  let hasAlpha = false;
  for (let i = 3; i < rgba.length; i += 4) {
    if (rgba[i] !== 255) { hasAlpha = true; break; }
  }
  const bpp = hasAlpha ? 4 : 3;
  const raw = new Uint8Array(height * (1 + width * bpp));
  for (let y = 0; y < height; y++) {
    const row = y * (width * bpp + 1);
    raw[row] = 0;
    let at = row + 1;
    const src = y * width * 4;
    for (let x = 0; x < width; x++) {
      const o = src + x * 4;
      raw[at++] = rgba[o];
      raw[at++] = rgba[o + 1];
      raw[at++] = rgba[o + 2];
      if (hasAlpha) raw[at++] = rgba[o + 3];
    }
  }
  const ihdr = new Uint8Array(13);
  rWriteU32(ihdr, 0, width);
  rWriteU32(ihdr, 4, height);
  ihdr[8] = 8;
  ihdr[9] = hasAlpha ? 6 : 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const text = 'Software\0Blender Forge v' + PLUGIN_VERSION;
  const textBytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) textBytes[i] = text.charCodeAt(i) & 255;
  return rConcat([
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    rPngChunk('IHDR', ihdr),
    rPngChunk('tEXt', textBytes),
    rPngChunk('IDAT', rZlibStore(raw)),
    rPngChunk('IEND', new Uint8Array(0))
  ]);
}

/* ------------------------------------------------------------------- GIF */

function rByteWriter() {
  return {
    buf: new Uint8Array(4096),
    len: 0,
    push(b) {
      if (this.len >= this.buf.length) {
        const next = new Uint8Array(this.buf.length * 2);
        next.set(this.buf);
        this.buf = next;
      }
      this.buf[this.len++] = b & 255;
    },
    write(bytes) {
      const need = this.len + bytes.length;
      if (need > this.buf.length) {
        let size = this.buf.length;
        while (size < need) size *= 2;
        const next = new Uint8Array(size);
        next.set(this.buf.subarray(0, this.len));
        this.buf = next;
      }
      this.buf.set(bytes, this.len);
      this.len += bytes.length;
    },
    u16(v) { this.push(v & 255); this.push((v >>> 8) & 255); },
    text(s) { for (let i = 0; i < s.length; i++) this.push(s.charCodeAt(i)); },
    bytes() { return this.buf.subarray(0, this.len); }
  };
}

function rHistogram(frames, bgImage) {
  const counts = new Uint32Array(32768);
  const sumsR = new Uint32Array(32768);
  const sumsG = new Uint32Array(32768);
  const sumsB = new Uint32Array(32768);
  for (const frame of frames) {
    const d = frame;
    const bg = bgImage && bgImage.length === d.length ? bgImage : null;
    for (let o = 0; o < d.length; o += 4) {
      if (bg && d[o] === bg[o] && d[o + 1] === bg[o + 1] && d[o + 2] === bg[o + 2] && d[o + 3] === bg[o + 3]) continue;
      const idx = ((d[o] >>> 3) << 10) | ((d[o + 1] >>> 3) << 5) | (d[o + 2] >>> 3);
      counts[idx]++;
      sumsR[idx] += d[o];
      sumsG[idx] += d[o + 1];
      sumsB[idx] += d[o + 2];
    }
  }
  return { counts, sumsR, sumsG, sumsB };
}

function rBackgroundPalette(bgImage, width, height, maxColors) {
  const colors = [];
  const seen = new Set();
  for (let i = 0; i < maxColors; i++) {
    const t = (i + 0.5) / maxColors;
    const y = Math.max(0, Math.min(height - 1, Math.round(t * (height - 1))));
    const x = Math.max(0, Math.min(width - 1, Math.round(((i % 4) / 3) * (width - 1))));
    const o = (y * width + x) * 4;
    const key = bgImage[o] + ',' + bgImage[o + 1] + ',' + bgImage[o + 2];
    if (seen.has(key)) continue;
    seen.add(key);
    colors.push([bgImage[o], bgImage[o + 1], bgImage[o + 2]]);
  }
  return colors;
}

function rMedianCut(hist, maxColors) {
  const counts = hist.counts, sr = hist.sumsR, sg = hist.sumsG, sb = hist.sumsB;
  const bins = [];
  for (let i = 0; i < 32768; i++) if (counts[i]) bins.push(i);
  if (!bins.length) return [[128, 128, 128]];
  if (bins.length <= maxColors) {
    return bins.map((i) => [sr[i] / counts[i], sg[i] / counts[i], sb[i] / counts[i]]);
  }
  function stats(list) {
    let count = 0, rmin = 255, rmax = 0, gmin = 255, gmax = 0, bmin = 255, bmax = 0;
    for (const i of list) {
      const c = counts[i];
      if (!c) continue;
      count += c;
      const r = sr[i] / c, g = sg[i] / c, b = sb[i] / c;
      if (r < rmin) rmin = r; if (r > rmax) rmax = r;
      if (g < gmin) gmin = g; if (g > gmax) gmax = g;
      if (b < bmin) bmin = b; if (b > bmax) bmax = b;
    }
    return { count, rmin, rmax, gmin, gmax, bmin, bmax };
  }
  function colorOf(list) {
    let r = 0, g = 0, b = 0, c = 0;
    for (const i of list) { r += sr[i]; g += sg[i]; b += sb[i]; c += counts[i]; }
    if (!c) return [128, 128, 128];
    return [r / c, g / c, b / c];
  }
  const boxes = [{ list: bins, stats: stats(bins) }];
  while (boxes.length < maxColors) {
    let best = -1, bestScore = -1;
    for (let i = 0; i < boxes.length; i++) {
      if (boxes[i].list.length < 2) continue;
      const s = boxes[i].stats;
      const range = (s.rmax - s.rmin) + (s.gmax - s.gmin) + (s.bmax - s.bmin);
      const score = s.count * (1 + range / 48);
      if (score > bestScore) { bestScore = score; best = i; }
    }
    if (best < 0) break;
    const box = boxes[best];
    const s = box.stats;
    const rr = s.rmax - s.rmin, gr = s.gmax - s.gmin, br = s.bmax - s.bmin;
    const ch = rr >= gr && rr >= br ? 0 : (gr >= br ? 1 : 2);
    const list = box.list.slice();
    list.sort((i, j) => {
      const ci = counts[i] || 1, cj = counts[j] || 1;
      const vi = ch === 0 ? sr[i] / ci : ch === 1 ? sg[i] / ci : sb[i] / ci;
      const vj = ch === 0 ? sr[j] / cj : ch === 1 ? sg[j] / cj : sb[j] / cj;
      return vi - vj;
    });
    const half = s.count / 2;
    let acc = 0, cut = 1;
    for (let k = 0; k < list.length; k++) {
      acc += counts[list[k]];
      if (acc >= half) { cut = Math.max(1, Math.min(list.length - 1, k + 1)); break; }
    }
    boxes.splice(best, 1,
      { list: list.slice(0, cut), stats: stats(list.slice(0, cut)) },
      { list: list.slice(cut), stats: stats(list.slice(cut)) }
    );
  }
  return boxes.map((b) => colorOf(b.list));
}

function rBuildPalette(frames, bgImage, width, height) {
  const bg = rBackgroundPalette(bgImage, width, height, 28);
  const hist = rHistogram(frames, bgImage);
  const model = rMedianCut(hist, 256 - bg.length);
  const palette = bg.concat(model);
  while (palette.length < 256) palette.push([0, 0, 0]);
  return palette.slice(0, 256);
}

function rPaletteLut(palette, hist) {
  const lut = new Uint8Array(32768);
  for (let i = 0; i < 32768; i++) {
    let r, g, b;
    if (hist && hist.counts[i]) {
      r = hist.sumsR[i] / hist.counts[i];
      g = hist.sumsG[i] / hist.counts[i];
      b = hist.sumsB[i] / hist.counts[i];
    } else {
      r = ((i >>> 10) & 31) * 8 + 4;
      g = ((i >>> 5) & 31) * 8 + 4;
      b = (i & 31) * 8 + 4;
    }
    let best = 0, bestD = Infinity;
    for (let p = 0; p < palette.length; p++) {
      const dr = r - palette[p][0], dg = g - palette[p][1], db = b - palette[p][2];
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; best = p; }
    }
    lut[i] = best;
  }
  return lut;
}

function rQuantizeFrame(frame, lut) {
  const out = new Uint8Array(frame.length / 4);
  for (let i = 0, o = 0; o < frame.length; i++, o += 4) {
    out[i] = lut[((frame[o] >>> 3) << 10) | ((frame[o + 1] >>> 3) << 5) | (frame[o + 2] >>> 3)];
  }
  return out;
}

function rLzwEncode(indexed, minCodeSize, writer) {
  const clear = 1 << minCodeSize;
  const eoi = clear + 1;
  let codeSize = minCodeSize + 1;
  let next = eoi + 1;
  let dict = new Map();
  let bitBuffer = 0, bitCount = 0;
  function emit(code) {
    bitBuffer |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      writer.push(bitBuffer & 255);
      bitBuffer >>>= 8;
      bitCount -= 8;
    }
  }
  emit(clear);
  let prefix = indexed[0];
  for (let i = 1; i < indexed.length; i++) {
    const k = indexed[i];
    const key = prefix * 256 + k;
    const code = dict.get(key);
    if (code !== undefined) {
      prefix = code;
    } else {
      emit(prefix);
      if (next < 4096) {
        dict.set(key, next++);
        if (next > (1 << codeSize) && codeSize < 12) codeSize++;
      } else {
        emit(clear);
        dict = new Map();
        codeSize = minCodeSize + 1;
        next = eoi + 1;
      }
      prefix = k;
    }
  }
  emit(prefix);
  emit(eoi);
  if (bitCount > 0) writer.push(bitBuffer & 255);
  return writer;
}

function rEncodeGIF(frames, width, height, fps, palette) {
  const w = rByteWriter();
  w.text('GIF89a');
  w.u16(width); w.u16(height);
  w.push(0xF7); w.push(0); w.push(0);
  for (let i = 0; i < 256; i++) {
    const c = palette[i] || [0, 0, 0];
    w.push(Math.round(c[0])); w.push(Math.round(c[1])); w.push(Math.round(c[2]));
  }
  w.push(0x21); w.push(0xFF); w.push(0x0B);
  w.text('NETSCAPE2.0');
  w.push(0x03); w.push(0x01); w.push(0x00); w.push(0x00); w.push(0x00);
  const delay = Math.max(2, Math.round(100 / Math.max(1, fps)));
  for (const frame of frames) {
    w.push(0x21); w.push(0xF9); w.push(0x04);
    w.push(0x04);
    w.u16(delay);
    w.push(0); w.push(0);
    w.push(0x2C);
    w.u16(0); w.u16(0); w.u16(width); w.u16(height);
    w.push(0);
    w.push(8);
    const data = rLzwEncode(frame, 8, rByteWriter());
    const bytes = data.bytes();
    for (let at = 0; at < bytes.length; at += 255) {
      const n = Math.min(255, bytes.length - at);
      w.push(n);
      w.write(bytes.subarray(at, at + n));
    }
    w.push(0);
  }
  w.push(0x3B);
  return w.bytes().slice();
}

/* ------------------------------------------------------------ post effects */

const RENDER_GRADES = ['normal', 'filmic', 'vivid', 'cinematic', 'pastel', 'noir'];
const RENDER_ID_PALETTE = [
  [1, 0, 0], [0, 1, 0], [0, 0.45, 1], [1, 0.84, 0],
  [0.67, 0, 1], [0, 0.72, 0.83], [1, 0.43, 0], [0.55, 0.43, 0.39]
];
const RENDER_WEATHERS = ['rain', 'snow', 'dust'];

function normalizeWeather(value) {
  const v = String(value == null ? '' : value).trim().toLowerCase();
  if (v === 'rain' || v === 'snow' || v === 'dust') return v;
  if (v === 'storm') return 'rain';
  return null;
}

function rWeatherRng(seed) {
  let t = (Number(seed) || 1) >>> 0 || 1;
  return function () {
    t = (t + 0x6D2B79F5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function rApplyWeather(pixels, w, h, kind, opts) {
  const o = opts || {};
  const weather = normalizeWeather(kind);
  if (!weather) return pixels;
  const amount = clamp(Number(o.amount == null ? 1 : o.amount) || 1, 0.1, 2.5);
  const rnd = rWeatherRng(o.seed == null ? 12345 : o.seed);
  const blendPx = (x, y, rgb, a) => {
    const px = Math.round(x), py = Math.round(y);
    if (px < 0 || px >= w || py < 0 || py >= h) return;
    const i = (py * w + px) * 4;
    pixels[i] = Math.round(pixels[i] * (1 - a) + rgb[0] * a);
    pixels[i + 1] = Math.round(pixels[i + 1] * (1 - a) + rgb[1] * a);
    pixels[i + 2] = Math.round(pixels[i + 2] * (1 - a) + rgb[2] * a);
  };
  if (weather === 'rain') {
    const count = Math.round(w * h * 0.010 * amount);
    for (let n = 0; n < count; n++) {
      const x = rnd() * w, y = rnd() * h, len = 6 + rnd() * 11, slant = -len * 0.35;
      const steps = Math.ceil(len);
      for (let k = 0; k <= steps; k++) blendPx(x + slant * (k / steps), y + len * (k / steps), [190, 212, 242], 0.45);
    }
  } else if (weather === 'snow') {
    const count = Math.round(w * h * 0.006 * amount);
    for (let n = 0; n < count; n++) {
      const x = rnd() * w, y = rnd() * h, rad = rnd() < 0.3 ? 2 : 1;
      for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
        if (dx * dx + dy * dy <= rad * rad + 0.5) blendPx(x + dx, y + dy, [245, 248, 255], 0.85);
      }
    }
  } else {
    const count = Math.round(w * h * 0.008 * amount);
    for (let n = 0; n < count; n++) {
      const x = rnd() * w, y = rnd() * h;
      blendPx(x, y, [214, 188, 150], 0.28);
      if (rnd() < 0.4) blendPx(x + 1, y, [214, 188, 150], 0.18);
    }
  }
  return pixels;
}

function normalizeRenderGrade(value) {
  const v = String(value == null ? 'filmic' : value).trim().toLowerCase().replace(/_/g, '-');
  const aliases = {
    '': 'filmic', filmic: 'filmic', film: 'filmic', aces: 'filmic', neutral: 'filmic',
    normal: 'normal', none: 'normal', standard: 'normal',
    vivid: 'vivid', saturated: 'vivid', photo: 'vivid',
    cinematic: 'cinematic', cinema: 'cinematic', warm: 'cinematic',
    pastel: 'pastel', soft: 'pastel',
    noir: 'noir', bw: 'noir', mono: 'noir', monochrome: 'noir'
  };
  return aliases[v] || 'filmic';
}

function rBoxBlur(pixels, w, h, radius) {
  const r = clamp(Math.round(Number(radius) || 2), 1, 20);
  const tmp = new Uint8Array(pixels);
  const out = new Uint8Array(pixels.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sr = 0, sg = 0, sb = 0, sa = 0;
      for (let k = -r; k <= r; k++) {
        const xx = clamp(x + k, 0, w - 1);
        const o = (y * w + xx) * 4;
        sr += tmp[o]; sg += tmp[o + 1]; sb += tmp[o + 2]; sa += tmp[o + 3];
      }
      const n = 2 * r + 1;
      const o = (y * w + x) * 4;
      out[o] = Math.round(sr / n); out[o + 1] = Math.round(sg / n); out[o + 2] = Math.round(sb / n); out[o + 3] = Math.round(sa / n);
    }
  }
  tmp.set(out);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sr = 0, sg = 0, sb = 0, sa = 0;
      for (let k = -r; k <= r; k++) {
        const yy = clamp(y + k, 0, h - 1);
        const o = (yy * w + x) * 4;
        sr += tmp[o]; sg += tmp[o + 1]; sb += tmp[o + 2]; sa += tmp[o + 3];
      }
      const n = 2 * r + 1;
      const o = (y * w + x) * 4;
      out[o] = Math.round(sr / n); out[o + 1] = Math.round(sg / n); out[o + 2] = Math.round(sb / n); out[o + 3] = Math.round(sa / n);
    }
  }
  return out;
}

function rApplyBloom(pixels, w, h, opts) {
  const o = opts || {};
  const threshold = clamp(Number(o.threshold == null ? 0.78 : o.threshold), 0, 1);
  const strength = clamp(Number(o.strength == null ? 0.5 : o.strength), 0, 2);
  if (strength <= 0) return pixels;
  const radius = clamp(Math.round(Number(o.radius) || Math.max(2, Math.round(Math.min(w, h) / 70))), 1, 20);
  const bright = new Uint8Array(pixels.length);
  for (let i = 0; i < pixels.length; i += 4) {
    const lum = (0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]) / 255;
    if (lum <= threshold) continue;
    const k = (lum - threshold) / Math.max(0.001, 1 - threshold);
    bright[i] = Math.round(pixels[i] * k);
    bright[i + 1] = Math.round(pixels[i + 1] * k);
    bright[i + 2] = Math.round(pixels[i + 2] * k);
    bright[i + 3] = 255;
  }
  const glow = rBoxBlur(bright, w, h, radius);
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = clamp(Math.round(pixels[i] + glow[i] * strength), 0, 255);
    pixels[i + 1] = clamp(Math.round(pixels[i + 1] + glow[i + 1] * strength), 0, 255);
    pixels[i + 2] = clamp(Math.round(pixels[i + 2] + glow[i + 2] * strength), 0, 255);
  }
  return pixels;
}

function rApplyGrade(pixels, w, h, grade) {
  const gname = normalizeRenderGrade(grade);
  if (gname === 'normal') return pixels;
  const presets = {
    vivid: { sat: 1.35, con: 1.08, lift: 0, tint: [1, 1, 1] },
    cinematic: { sat: 0.82, con: 1.18, lift: 0, tint: [1.06, 1.0, 0.9] },
    pastel: { sat: 0.72, con: 0.86, lift: 0.05, tint: [1, 1, 1] },
    noir: { sat: 0.0, con: 1.28, lift: 0, tint: [1, 1, 1] },
    filmic: { sat: 1.05, con: 1.02, lift: 0, tint: [1, 1, 1], aces: true }
  };
  const pr = presets[gname] || presets.filmic;
  for (let i = 0; i < pixels.length; i += 4) {
    let r = pixels[i] / 255, gg = pixels[i + 1] / 255, b = pixels[i + 2] / 255;
    if (pr.aces) {
      const aces = (x) => clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0, 1);
      r = r * 0.4 + aces(r * 1.08) * 0.6;
      gg = gg * 0.4 + aces(gg * 1.08) * 0.6;
      b = b * 0.4 + aces(b * 1.08) * 0.6;
    }
    r = 0.5 + (r - 0.5) * pr.con + pr.lift;
    gg = 0.5 + (gg - 0.5) * pr.con + pr.lift;
    b = 0.5 + (b - 0.5) * pr.con + pr.lift;
    const lum = 0.299 * r + 0.587 * gg + 0.114 * b;
    r = lum + (r - lum) * pr.sat;
    gg = lum + (gg - lum) * pr.sat;
    b = lum + (b - lum) * pr.sat;
    pixels[i] = clamp(Math.round(r * pr.tint[0] * 255), 0, 255);
    pixels[i + 1] = clamp(Math.round(gg * pr.tint[1] * 255), 0, 255);
    pixels[i + 2] = clamp(Math.round(b * pr.tint[2] * 255), 0, 255);
  }
  return pixels;
}

function rApplyInk(pixels, w, h, strength) {
  const k = clamp(Number(strength == null ? 1 : strength) || 0, 0, 2);
  if (k <= 0) return pixels;
  const lum = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) lum[i] = (0.299 * pixels[i * 4] + 0.587 * pixels[i * 4 + 1] + 0.114 * pixels[i * 4 + 2]) / 255;
  const src = new Uint8Array(pixels);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const xm = Math.max(0, x - 1), xp = Math.min(w - 1, x + 1);
      const ym = Math.max(0, y - 1), yp = Math.min(h - 1, y + 1);
      const gx = (lum[y * w + xp] - lum[y * w + xm]) + 0.5 * (lum[ym * w + xp] - lum[ym * w + xm] + lum[yp * w + xp] - lum[yp * w + xm]);
      const gy = (lum[yp * w + x] - lum[ym * w + x]) + 0.5 * (lum[yp * w + xp] - lum[ym * w + xp] + lum[yp * w + xm] - lum[ym * w + xm]);
      const mag = Math.sqrt(gx * gx + gy * gy);
      const edge = clamp(mag * 2.4 * k, 0, 0.88);
      if (edge <= 0.003) continue;
      const i = (y * w + x) * 4;
      pixels[i] = Math.round(src[i] * (1 - edge) + 8 * edge);
      pixels[i + 1] = Math.round(src[i + 1] * (1 - edge) + 9 * edge);
      pixels[i + 2] = Math.round(src[i + 2] * (1 - edge) + 14 * edge);
    }
  }
  return pixels;
}

function rApplyPixelate(pixels, w, h, cells) {
  const gw = clamp(Math.round(Number(cells) || 48), 8, 320);
  const gh = Math.max(1, Math.round(gw * h / Math.max(1, w)));
  const small = rDownsample(pixels, w, h, gw, gh);
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const sy = Math.min(gh - 1, Math.floor(y * gh / h));
    for (let x = 0; x < w; x++) {
      const sx = Math.min(gw - 1, Math.floor(x * gw / w));
      const si = (sy * gw + sx) * 4;
      const di = (y * w + x) * 4;
      out[di] = small[si]; out[di + 1] = small[si + 1]; out[di + 2] = small[si + 2]; out[di + 3] = small[si + 3];
    }
  }
  return out;
}

function rApplyGlitch(pixels, w, h, opts) {
  const o = opts || {};
  const amount = clamp(typeof o === 'number' ? o : (o.amount == null ? 0.6 : Number(o.amount) || 0), 0, 2);
  if (amount <= 0) return pixels;
  const rnd = rWeatherRng(o.seed == null ? 777 : o.seed);
  const src = new Uint8Array(pixels);
  const shift = Math.max(1, Math.round(2 * amount));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const ir = (y * w + clamp(x - shift, 0, w - 1)) * 4;
      const ib = (y * w + clamp(x + shift, 0, w - 1)) * 4;
      pixels[i] = src[ir];
      pixels[i + 2] = src[ib + 2];
    }
  }
  const slices = 2 + Math.round(amount * 6);
  for (let sIdx = 0; sIdx < slices; sIdx++) {
    const y0 = Math.floor(rnd() * Math.max(1, h - 4));
    const hh = 1 + Math.floor(rnd() * Math.max(2, h / 14));
    const dx = Math.round((rnd() - 0.5) * w * 0.09 * amount);
    if (!dx) continue;
    for (let y = y0; y < Math.min(h, y0 + hh); y++) {
      const row = new Uint8Array(pixels.subarray((y * w) * 4, (y * w + w) * 4));
      for (let x = 0; x < w; x++) {
        const sx = clamp(x - dx, 0, w - 1);
        const di = (y * w + x) * 4, si = sx * 4;
        pixels[di] = row[si]; pixels[di + 1] = row[si + 1]; pixels[di + 2] = row[si + 2];
      }
    }
  }
  return pixels;
}

function rApplyFilm(pixels, w, h, opts) {
  const o = opts || {};
  const grain = clamp(Number(o.grain == null ? 0.07 : o.grain) || 0, 0, 0.35);
  const vignette = clamp(Number(o.vignette == null ? 0.32 : o.vignette) || 0, 0, 0.9);
  const seed = Math.round(Number(o.seed == null ? 4242 : o.seed)) || 4242;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      let hsh = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 974634);
      hsh = Math.imul(hsh ^ (hsh >>> 13), 1274126177);
      const n = (((hsh ^ (hsh >>> 16)) >>> 0) / 4294967295 - 0.5) * 2;
      const dx = (x / Math.max(1, w) - 0.5) * 2, dy = (y / Math.max(1, h) - 0.5) * 2;
      const d2 = dx * dx + dy * dy;
      const vig = 1 - vignette * clamp((d2 - 0.45) / 1.1, 0, 1);
      for (let c = 0; c < 3; c++) {
        pixels[i + c] = clamp(Math.round((pixels[i + c] + n * grain * 255) * vig), 0, 255);
      }
    }
  }
  return pixels;
}

function rApplyShadeBands(pixels, w, h, bands) {
  const n = clamp(Math.round(Number(bands) || 3), 2, 8);
  for (let i = 0; i < w * h * 4; i += 4) {
    const lum = 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
    const q = Math.round((lum / 255) * (n - 1)) / (n - 1) * 255;
    const k = lum > 1 ? q / lum : 1;
    pixels[i] = clamp(Math.round(pixels[i] * k), 0, 255);
    pixels[i + 1] = clamp(Math.round(pixels[i + 1] * k), 0, 255);
    pixels[i + 2] = clamp(Math.round(pixels[i + 2] * k), 0, 255);
  }
  return pixels;
}

function rApplyFakeAO(pixels, depth, w, h, strength) {
  const s = clamp(Number(strength == null ? 0.55 : strength) || 0.55, 0.05, 1);
  const radius = clamp(Math.round(Math.min(w, h) / 90), 1, 4);
  const out = new Uint8Array(pixels);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const d = depth[idx];
      if (d >= 1.99) continue;
      let nearest = d;
      for (const [dx, dy] of [[radius, 0], [-radius, 0], [0, radius], [0, -radius]]) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const nd = depth[yy * w + xx];
        if (nd < nearest) nearest = nd;
      }
      const occ = clamp((d - nearest) * 9, 0, 1) * s;
      if (occ <= 0.002) continue;
      const i = idx * 4;
      out[i] = Math.round(pixels[i] * (1 - occ));
      out[i + 1] = Math.round(pixels[i + 1] * (1 - occ));
      out[i + 2] = Math.round(pixels[i + 2] * (1 - occ));
    }
  }
  return out;
}

function rScaleModel(model, factor, pivotY) {
  const s = Number(factor) || 1;
  const c = model.bounds.center;
  const base = pivotY == null ? model.bounds.min[1] : Number(pivotY);
  const groups = model.groups.map((g) => {
    const positions = new Array(g.positions.length);
    for (let i = 0; i < g.positions.length; i += 3) {
      positions[i] = round(c[0] + (g.positions[i] - c[0]) * s, 5);
      positions[i + 1] = round(base + (g.positions[i + 1] - base) * s, 5);
      positions[i + 2] = round(c[2] + (g.positions[i + 2] - c[2]) * s, 5);
    }
    return Object.assign({}, g, { positions });
  });
  return p50RecalcModel(Object.assign({}, model, { groups }));
}

function rRenderGrowGif(model, opts) {
  const o = opts || {};
  const width = clamp(Math.round(Number(o.width) || 320), 160, 640);
  const height = clamp(Math.round(Number(o.height) || 240), 120, 640);
  const count = clamp(Math.round(Number(o.frames) || 12), 6, 24);
  const fps = clamp(Math.round(Number(o.fps) || 10), 4, 24);
  const frames = [];
  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1);
    const s = t < 0.72 ? animationEaseOutBack(t / 0.72) : 1;
    const scaled = rScaleModel(model, Math.max(0.04, s));
    const still = rRenderStills(scaled, {
      width, height, background: o.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: o.grade, bloom: o.bloom, film: o.film
    });
    frames.push(still.views[0].pixels);
  }
  return { width, height, frames: count, fps, gif: encodeGifFromFrames(frames, width, height, fps) };
}

function rRenderStoryboardGif(model, opts) {
  const o = opts || {};
  const width = clamp(Math.round(Number(o.width) || 360), 160, 720);
  const height = clamp(Math.round(Number(o.height) || 270), 120, 720);
  const fps = clamp(Math.round(Number(o.fps) || 8), 4, 20);
  const views = (Array.isArray(o.views) && o.views.length ? o.views : ['front', 'side', 'hero', 'top'])
    .map((v) => normalizeRenderView(v));
  const stills = rRenderStills(model, {
    width, height, background: o.background || 'studio', shadow: true, views, ss: 1,
    grade: o.grade, bloom: o.bloom, film: o.film
  });
  const frames = [];
  const hold = 3;
  for (let i = 0; i < stills.views.length; i++) {
    const cur = stills.views[i].pixels;
    for (let h = 0; h < hold; h++) frames.push(cur);
    const next = stills.views[(i + 1) % stills.views.length].pixels;
    for (let f = 1; f <= 2; f++) {
      const mix = new Uint8Array(cur.length);
      const k = f / 3;
      for (let p = 0; p < cur.length; p += 4) {
        mix[p] = Math.round(cur[p] * (1 - k) + next[p] * k);
        mix[p + 1] = Math.round(cur[p + 1] * (1 - k) + next[p + 1] * k);
        mix[p + 2] = Math.round(cur[p + 2] * (1 - k) + next[p + 2] * k);
        mix[p + 3] = 255;
      }
      frames.push(mix);
    }
  }
  return { width, height, frames: frames.length, fps, views, gif: encodeGifFromFrames(frames, width, height, fps) };
}

function rRenderDropGif(model, opts) {
  const o = opts || {};
  const width = clamp(Math.round(Number(o.width) || 320), 160, 640);
  const height = clamp(Math.round(Number(o.height) || 240), 120, 640);
  const count = clamp(Math.round(Number(o.frames) || 18), 8, 32);
  const fps = clamp(Math.round(Number(o.fps) || 12), 4, 24);
  const unit = Math.max(0.5, model.bounds.size[1]);
  const frames = [];
  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1);
    const fall = clamp(t / 0.62, 0, 1);
    let y = (1 - fall * fall) * unit * 2.2;
    if (t > 0.62) {
      const b = (t - 0.62) / 0.38;
      y = Math.abs(Math.sin(b * Math.PI * 2.2)) * (1 - b) * unit * 0.22;
    }
    const moved = translateModel(cloneModelDeep(model), [0, y, 0]);
    const still = rRenderStills(moved, {
      width, height, background: o.background || 'studio', shadow: true, views: ['hero'], ss: 1,
      grade: o.grade, bloom: o.bloom, film: o.film
    });
    frames.push(still.views[0].pixels);
  }
  return { width, height, frames: count, fps, gif: encodeGifFromFrames(frames, width, height, fps) };
}

function rRenderShadowArt(model, opts) {
  const o = opts || {};
  const width = clamp(Math.round(Number(o.width) || 960), 160, 1600);
  const height = clamp(Math.round(Number(o.height) || 720), 120, 1600);
  const still = rRenderStills(model, {
    width, height, background: o.background || 'dark', shadow: false, views: [o.view || 'hero'],
    ss: 1, passMode: 'id', depthMap: true, bloom: false
  });
  const depth = still.views[0].depthPixels;
  const pixels = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const silhouette = depth ? depth[i * 4] > 24 : false;
    const v = silhouette ? 8 : 250;
    pixels[i * 4] = v; pixels[i * 4 + 1] = v; pixels[i * 4 + 2] = v; pixels[i * 4 + 3] = 255;
  }
  return { width, height, pixels, png: rEncodePNG(width, height, pixels) };
}

function rDownsampleDepth(src, sw, sh, dw, dh) {
  const out = new Float32Array(dw * dh);
  const sx = sw / dw, sy = sh / dh;
  for (let y = 0; y < dh; y++) {
    const y0 = Math.floor(y * sy), y1 = Math.max(y0 + 1, Math.floor((y + 1) * sy));
    for (let x = 0; x < dw; x++) {
      const x0 = Math.floor(x * sx), x1 = Math.max(x0 + 1, Math.floor((x + 1) * sx));
      let sum = 0, n = 0;
      for (let yy = y0; yy < y1 && yy < sh; yy++) {
        for (let xx = x0; xx < x1 && xx < sw; xx++) { sum += src[yy * sw + xx]; n++; }
      }
      out[y * dw + x] = n ? sum / n : 2;
    }
  }
  return out;
}

function rApplyDOF(pixels, depth, w, h, strength) {
  const s = clamp(Number(strength == null ? 1 : strength) || 1, 0.1, 3);
  const samples = [];
  for (let i = 0; i < depth.length; i += 97) samples.push(depth[i]);
  samples.sort((a, b) => a - b);
  const focus = samples.length ? samples[Math.floor(samples.length / 2)] : 0.5;
  const radius = clamp(Math.round(Math.min(w, h) / 26), 1, 16);
  const blurred = rBoxBlur(pixels, w, h, radius);
  for (let i = 0; i < w * h; i++) {
    const coc = clamp(Math.abs(depth[i] - focus) / Math.max(0.25, focus) * 1.4 * s, 0, 1);
    if (coc <= 0.001) continue;
    const o = i * 4;
    pixels[o] = Math.round(pixels[o] * (1 - coc) + blurred[o] * coc);
    pixels[o + 1] = Math.round(pixels[o + 1] * (1 - coc) + blurred[o + 1] * coc);
    pixels[o + 2] = Math.round(pixels[o + 2] * (1 - coc) + blurred[o + 2] * coc);
  }
  return pixels;
}

/* --------------------------------------------------------------- pipeline */

function rRenderStills(model, opts) {
  const o = opts || {};
  const width = clamp(Math.round(Number(o.width) || 960), 160, 1600);
  const height = clamp(Math.round(Number(o.height) || 720), 120, 1600);
  const ss = clamp(Math.round(Number(o.ss) || 2), 1, 3);
  const bg = normalizeRenderBackground(o.background);
  const views = Array.isArray(o.views) ? o.views : [normalizeRenderView(o.view)];
  const grade = normalizeRenderGrade(o.grade);
  const fogDensity = o.fog === true ? 0.05 : clamp(Number(o.fog_density || o.fog) || 0, 0, 0.6);
  const iw = width * ss, ih = height * ss;
  const bgBig = rBackgroundImage(iw, ih, bg);
  const target = rNewTarget(iw, ih);
  const fitPoints = rModelFitPoints(model, [0]);
  const out = [];
  for (const id of views) {
    const preset = RENDER_VIEWS.find((v) => v.id === id) || RENDER_VIEWS[0];
    const cam = rCameraFor(model, preset, width / height, 0, fitPoints);
    target.color.set(bgBig);
    target.depth.fill(2);
    if (o.shadow !== false) rDrawShadow(target, model, cam);
    rDrawModel(target, model, cam, 0, bg, fogDensity, o.light_angle || 0, o.passMode || null);
    let pixels = rDownsample(target.color, iw, ih, width, height);
    let depthPixels = null;
    let depthBuf = null;
    if (o.dof || o.depthMap || o.fakeAo) {
      const depth = rDownsampleDepth(target.depth, iw, ih, width, height);
      depthBuf = depth;
      if (o.depthMap) {
        let mn = Infinity, mx = -Infinity;
        for (const d of depth) { if (d < 1.99) { if (d < mn) mn = d; if (d > mx) mx = d; } }
        if (!Number.isFinite(mn)) { mn = 0; mx = 1; }
        depthPixels = new Uint8Array(width * height * 4);
        for (let pi = 0; pi < depth.length; pi++) {
          const d = depth[pi];
          const v = d >= 1.99 ? 0 : Math.round(255 * (1 - clamp((d - mn) / Math.max(1e-6, mx - mn), 0, 1)));
          depthPixels[pi * 4] = v; depthPixels[pi * 4 + 1] = v; depthPixels[pi * 4 + 2] = v; depthPixels[pi * 4 + 3] = 255;
        }
      }
      if (o.dof && !o.passMode) pixels = rApplyDOF(pixels, depth, width, height, o.dof_strength == null ? o.dof : o.dof_strength);
    }
    if (!o.passMode) {
      if (o.fakeAo && depthBuf) pixels = rApplyFakeAO(pixels, depthBuf, width, height, o.fakeAo === true ? 0.55 : o.fakeAo);
      if (grade !== 'normal') pixels = rApplyGrade(pixels, width, height, grade);
      if (o.bloom !== false) pixels = rApplyBloom(pixels, width, height, typeof o.bloom === 'object' ? o.bloom : {});
      if (o.ink) pixels = rApplyInk(pixels, width, height, o.ink === true ? 1 : o.ink);
      if (o.weather) pixels = rApplyWeather(pixels, width, height, o.weather, { seed: o.weather_seed, amount: o.weather_amount });
      if (o.glitch) pixels = rApplyGlitch(pixels, width, height, typeof o.glitch === 'object' ? o.glitch : { amount: o.glitch === true ? 0.6 : o.glitch, seed: o.glitch_seed });
      if (o.film) pixels = rApplyFilm(pixels, width, height, typeof o.film === 'object' ? o.film : {});
      if (o.pixelate) pixels = rApplyPixelate(pixels, width, height, o.pixelate);
      if (o.shadeBands) pixels = rApplyShadeBands(pixels, width, height, o.shadeBands);
    }
    out.push({ view: id, pixels, depthPixels });
  }
  return { width, height, background: bg, grade, fog: fogDensity, views: out };
}

function rRenderTurntable(model, opts) {
  const o = opts || {};
  const width = clamp(Math.round(Number(o.width) || 480), 160, 800);
  const height = clamp(Math.round(Number(o.height) || 360), 120, 800);
  const ss = clamp(Math.round(Number(o.ss) || 2), 1, 3);
  const framesCount = clamp(Math.round(Number(o.frames) || 24), 6, 48);
  const fps = clamp(Math.round(Number(o.fps) || 12), 4, 30);
  let bg = normalizeRenderBackground(o.background);
  if (bg === 'transparent') bg = 'dark';
  const iw = width * ss, ih = height * ss;
  const bgBig = rSolidBackground(iw, ih, bg);
  const bgSmall = rDownsample(bgBig, iw, ih, width, height);
  const target = rNewTarget(iw, ih);
  const preset = RENDER_VIEWS[0];
  const spins = [0, Math.PI / 4, Math.PI / 2, Math.PI * 3 / 4, Math.PI, Math.PI * 5 / 4, Math.PI * 3 / 2, Math.PI * 7 / 4];
  const fitPoints = rModelFitPoints(model, spins);
  const cam = rCameraFor(model, preset, width / height, 0, fitPoints);
  const frames = [];
  for (let f = 0; f < framesCount; f++) {
    const spin = (f / framesCount) * Math.PI * 2;
    target.color.set(bgBig);
    target.depth.fill(2);
    if (o.shadow !== false) rDrawShadow(target, model, cam);
    rDrawModel(target, model, cam, spin, bg, o.fog === true ? 0.05 : clamp(Number(o.fog_density || o.fog) || 0, 0, 0.6), o.light_angle || 0);
    let framePixels = rDownsample(target.color, iw, ih, width, height);
    if (o.fakeAo) framePixels = rApplyFakeAO(framePixels, rDownsampleDepth(target.depth, iw, ih, width, height), width, height, o.fakeAo === true ? 0.55 : o.fakeAo);
    if (o.wireframe) framePixels = drawWireframeOnPixels(framePixels, width, height, model, 'hero', spin, cam);
    if (o.ink) framePixels = rApplyInk(framePixels, width, height, o.ink === true ? 1 : o.ink);
    if (o.glitch) framePixels = rApplyGlitch(framePixels, width, height, typeof o.glitch === 'object' ? o.glitch : { amount: o.glitch === true ? 0.6 : o.glitch, seed: (Number(o.glitch_seed) || 777) + f * 13 });
    if (o.film) framePixels = rApplyFilm(framePixels, width, height, typeof o.film === 'object' ? Object.assign({}, o.film, { seed: (o.film.seed || 4242) + f }) : { seed: 4242 + f });
    if (o.weather) framePixels = rApplyWeather(framePixels, width, height, o.weather, { seed: (Number(o.weather_seed) || 12345) + f * 7, amount: o.weather_amount });
    if (o.pixelate) framePixels = rApplyPixelate(framePixels, width, height, o.pixelate);
    if (o.shadeBands) framePixels = rApplyShadeBands(framePixels, width, height, o.shadeBands);
    frames.push(normalizeRenderGrade(o.grade) === 'normal' ? framePixels : rApplyGrade(framePixels, width, height, o.grade));
  }
  const palette = rBuildPalette(frames, bgSmall, width, height);
  const hist = rHistogram(frames, bgSmall);
  const lut = rPaletteLut(palette, hist);
  const indexed = frames.map((f) => rQuantizeFrame(f, lut));
  return {
    width, height, frames: framesCount, fps, background: bg,
    palette,
    framesRaw: frames,
    gif: rEncodeGIF(indexed, width, height, fps, palette)
  };
}

async function writeRenderOutputs(io, model, opts) {
  const o = opts || {};
  const dir = o.dir;
  const actualDir = dir || defaultExportDir(model);
  const format = String(o.format || 'both').toLowerCase();
  const wantPNG = format === 'png' || format === 'both' || format === 'all';
  const wantGIF = format === 'gif' || format === 'both' || format === 'all';
  const wantAVI = format === 'avi' || o.video === true;
  const viewArg = String(o.view || 'hero').toLowerCase();
  const viewIds = viewArg === 'all' ? RENDER_VIEWS.map((v) => v.id) : [normalizeRenderView(viewArg)];
  const width = clamp(Math.round(Number(o.width) || 960), 160, 1600);
  const height = clamp(Math.round(Number(o.height) || 720), 120, 1600);
  const background = normalizeRenderBackground(o.background);
  const shadow = o.shadow !== false;
  const files = {};

  if (wantPNG) {
    const stills = rRenderStills(model, {
      width, height, background, shadow, views: viewIds, ss: o.ss,
      grade: o.grade, bloom: o.bloom, dof: o.dof, dof_strength: o.dof_strength,
      fog: o.fog, fog_density: o.fog_density, weather: o.weather, weather_seed: o.weather_seed,
      weather_amount: o.weather_amount, light_angle: o.light_angle, ink: o.ink, pixelate: o.pixelate,
      glitch: o.glitch, glitch_seed: o.glitch_seed, film: o.film, passMode: o.passMode,
      depthMap: o.depthMap, wireframe: o.wireframe, shadeBands: o.shadeBands, fakeAo: o.fakeAo
    });
    for (const still of stills.views) {
      const png = rEncodePNG(width, height, still.pixels);
      const name = stills.views.length === 1 ? 'render.png' : 'render-' + still.view + '.png';
      const key = stills.views.length === 1 ? 'render_png' : 'render_' + still.view + '_png';
      files[key] = await writeBinary(io, actualDir + '/' + name, png);
      if (o.depthMap && still.depthPixels) {
        const dname = stills.views.length === 1 ? 'depth.png' : 'depth-' + still.view + '.png';
        const dkey = stills.views.length === 1 ? 'depth_png' : 'depth_' + still.view + '_png';
        files[dkey] = await writeBinary(io, actualDir + '/' + dname, rEncodePNG(width, height, still.depthPixels));
      }
    }
  }
  let gifInfo = null;
  let aviInfo = null;
  if (wantGIF || wantAVI) {
    const gifWidth = clamp(Math.round(Number(o.gif_size) || 480), 200, 800);
    const gifHeight = clamp(Math.round(gifWidth * height / width), 140, 800);
    const frames = clamp(Math.round(Number(o.gif_frames) || 24), 6, 48);
    const fps = clamp(Math.round(Number(o.gif_fps) || 12), 4, 30);
    const gif = rRenderTurntable(model, {
      width: gifWidth, height: gifHeight, frames, fps, background, shadow, ss: o.ss,
      grade: o.grade, fog: o.fog, fog_density: o.fog_density,
      weather: o.weather, weather_seed: o.weather_seed, weather_amount: o.weather_amount,
      ink: o.ink, pixelate: o.pixelate, glitch: o.glitch, glitch_seed: o.glitch_seed, film: o.film,
      wireframe: o.wireframe, shadeBands: o.shadeBands, fakeAo: o.fakeAo
    });
    if (wantGIF) {
      files.render_gif = await writeBinary(io, actualDir + '/turntable.gif', gif.gif);
      gifInfo = { width: gif.width, height: gif.height, frames: gif.frames, fps: gif.fps, bytes: gif.gif.length };
    }
    if (wantAVI) {
      const bytes = encodeAVI(gif.framesRaw || [], gif.width, gif.height, gif.fps);
      files.render_avi = await writeBinary(io, actualDir + '/turntable.avi', bytes);
      aviInfo = { width: gif.width, height: gif.height, frames: gif.frames, fps: gif.fps, bytes: bytes.length };
    }
  }
  return {
    dir: actualDir,
    files,
    render: {
      view: viewArg,
      views: viewIds,
      format,
      width,
      height,
      background,
      shadow,
      grade: normalizeRenderGrade(o.grade),
      bloom: o.bloom !== false,
      dof: !!o.dof,
      fog: o.fog === true ? 0.05 : clamp(Number(o.fog_density || o.fog) || 0, 0, 0.6),
      gif: gifInfo,
      avi: aviInfo
    }
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    RENDER_VIEWS, normalizeRenderView, normalizeRenderBackground,
    rBackgroundImage, rRenderStills, rRenderTurntable, rEncodePNG, rEncodeGIF,
    writeRenderOutputs, RENDER_GRADES, normalizeRenderGrade, RENDER_WEATHERS, normalizeWeather, rApplyWeather, rApplyInk, rApplyPixelate, rApplyGlitch, rApplyFilm,
    rBoxBlur, rApplyBloom, rApplyGrade, rApplyDOF, rDownsampleDepth
  };
}

