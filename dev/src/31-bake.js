/* ===== 31-bake.js ===== */

/* Texture Bake: UV atlas, procedural sampling and PNG texture maps for GLB. */

function bakeHash(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function bakeNoise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const w = zf * zf * (3 - 2 * zf);
  const c000 = bakeHash(xi, yi, zi), c100 = bakeHash(xi + 1, yi, zi);
  const c010 = bakeHash(xi, yi + 1, zi), c110 = bakeHash(xi + 1, yi + 1, zi);
  const c001 = bakeHash(xi, yi, zi + 1), c101 = bakeHash(xi + 1, yi, zi + 1);
  const c011 = bakeHash(xi, yi + 1, zi + 1), c111 = bakeHash(xi + 1, yi + 1, zi + 1);
  const x00 = c000 + (c100 - c000) * u, x10 = c010 + (c110 - c010) * u;
  const x01 = c001 + (c101 - c001) * u, x11 = c011 + (c111 - c011) * u;
  const y0 = x00 + (x10 - x00) * v, y1 = x01 + (x11 - x01) * v;
  return y0 + (y1 - y0) * w;
}

function bakeFbm(x, y, z, octaves) {
  let sum = 0, amp = 0.5, freq = 1, norm = 0;
  const n = clamp(Math.round(octaves || 3), 1, 6);
  for (let i = 0; i < n; i++) {
    sum += bakeNoise3(x * freq, y * freq, z * freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / (norm || 1);
}

function bakeMix(a, b, t) {
  const k = clamp(t, 0, 1);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

function bakeScale(rgb, k) {
  return [clamp(rgb[0] * k, 0, 1), clamp(rgb[1] * k, 0, 1), clamp(rgb[2] * k, 0, 1)];
}

function bakeHsv(h, s, v) {
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
  switch (((i % 6) + 6) % 6) {
    case 0: return [v, t, p];
    case 1: return [q, v, p];
    case 2: return [p, v, t];
    case 3: return [p, q, v];
    case 4: return [t, p, v];
    default: return [v, p, q];
  }
}

function bakePattern(kind, pos, baseRgb) {
  const x = pos[0], y = pos[1], z = pos[2];
  const k = String(kind || '');
  if (k === 'wood') {
    const warp = bakeFbm(x * 1.4, y * 0.55, z * 1.4, 3);
    const grain = 0.5 + 0.5 * Math.sin((x * 5.2 + warp * 4.5) * Math.PI * 2);
    const rgb = bakeMix(bakeScale(baseRgb, 0.55), bakeScale(baseRgb, 1.18), grain);
    return { rgb, height: grain * 0.7 };
  }
  if (k === 'marble') {
    const n = bakeFbm(x * 2.1, y * 2.1, z * 2.1, 4);
    const vein = Math.abs(Math.sin((x + z) * 2.6 + n * 8.5));
    const stone = bakeMix(baseRgb, [0.96, 0.95, 0.92], 0.55);
    const rgb = vein < 0.20 ? bakeMix(stone, [0.32, 0.34, 0.38], 0.55) : stone;
    return { rgb, height: 1 - vein };
  }
  if (k === 'rust') {
    const n = bakeFbm(x * 6.5, y * 6.5, z * 6.5, 4);
    const spot = bakeFbm(x * 2.2 + 9, y * 2.2, z * 2.2, 3);
    const rust = bakeMix([0.16, 0.07, 0.03], [0.72, 0.29, 0.08], n);
    const rgb = spot > 0.58 ? rust : bakeMix(baseRgb, rust, 0.55);
    return { rgb, height: n * 0.8 };
  }
  if (k === 'carbon') {
    const cx = Math.floor(x * 42), cz = Math.floor(z * 42);
    const checker = ((cx + cz) & 1) === 0;
    const weave = 0.5 + 0.5 * Math.sin((cx + cz) * Math.PI);
    const rgb = checker ? bakeScale(baseRgb, 0.55 + weave * 0.18) : bakeScale(baseRgb, 1.05 - weave * 0.18);
    return { rgb, height: 0.5 };
  }
  if (k === 'holo') {
    const hue = ((Math.atan2(z, x) / (Math.PI * 2)) + 0.5 + y * 0.18 + 0.15) % 1;
    const rgb = bakeHsv((hue + 1) % 1, 0.78, 0.95);
    return { rgb, height: 0.5 };
  }
  if (k === 'ice') {
    const n = bakeFbm(x * 4.2, y * 4.2, z * 4.2, 3);
    const rgb = bakeMix([0.30, 0.68, 0.88], [0.92, 0.98, 1.0], n);
    return { rgb, height: n * 0.55 };
  }
  if (k === 'lava') {
    const n = bakeFbm(x * 5.2, y * 5.2, z * 5.2, 5);
    if (n > 0.56) {
      const t = clamp((n - 0.56) / 0.44, 0, 1);
      const rgb = bakeMix([0.95, 0.20, 0.02], [1.0, 0.78, 0.12], t);
      return { rgb, height: 0.75 + t * 0.25 };
    }
    return { rgb: bakeMix([0.06, 0.035, 0.03], [0.18, 0.08, 0.05], n / 0.56), height: n * 0.5 };
  }
  if (k === 'concrete') {
    const n = bakeFbm(x * 9.5, y * 9.5, z * 9.5, 3);
    const rgb = bakeScale(baseRgb, 0.82 + n * 0.28);
    return { rgb, height: n * 0.22 };
  }
  return { rgb: baseRgb.slice(), height: 0.5 };
}

function bakeTangentFrame(p0, p1, p2, uv0, uv1, uv2) {
  const e1 = vSub(p1, p0), e2 = vSub(p2, p0);
  const du1 = uv1[0] - uv0[0], dv1 = uv1[1] - uv0[1];
  const du2 = uv2[0] - uv0[0], dv2 = uv2[1] - uv0[1];
  const det = du1 * dv2 - du2 * dv1;
  if (Math.abs(det) < 1e-8) return { t: [1, 0, 0], b: [0, 1, 0], n: vNorm(vCross(e1, e2)) };
  const r = 1 / det;
  const t = vNorm([
    (e1[0] * dv2 - e2[0] * dv1) * r,
    (e1[1] * dv2 - e2[1] * dv1) * r,
    (e1[2] * dv2 - e2[2] * dv1) * r
  ]);
  const b = vNorm([
    (e2[0] * du1 - e1[0] * du2) * r,
    (e2[1] * du1 - e1[1] * du2) * r,
    (e2[2] * du1 - e1[2] * du2) * r
  ]);
  return { t, b, n: vNorm(vCross(e1, e2)) };
}

function bakeAtlas(model, opts) {
  const o = opts || {};
  const size = clamp(Math.round(Number(o.size) || 512), 256, 4096);
  const padFrac = clamp(Number(o.padding == null ? 0.12 : o.padding), 0, 0.30);
  const normalStrength = clamp(Number(o.normal_strength == null ? 0.9 : o.normal_strength), 0, 3);
  const wearStrength = o.wear === true ? 1 : clamp(Number(o.wear == null ? 0.55 : o.wear) || 0, 0, 1);
  const triangles = [];
  for (let gi = 0; gi < model.groups.length; gi++) {
    const g = model.groups[gi];
    for (let t = 0; t < g.indices.length; t += 3) {
      const ia = g.indices[t] * 3, ib = g.indices[t + 1] * 3, ic = g.indices[t + 2] * 3;
      triangles.push({
        group: gi,
        p0: [g.positions[ia], g.positions[ia + 1], g.positions[ia + 2]],
        p1: [g.positions[ib], g.positions[ib + 1], g.positions[ib + 2]],
        p2: [g.positions[ic], g.positions[ic + 1], g.positions[ic + 2]]
      });
    }
  }
  if (!triangles.length) throw new Error('Model has no triangles to bake');
  const cols = Math.ceil(Math.sqrt(triangles.length));
  const rows = Math.ceil(triangles.length / cols);
  let cell = Math.floor(size / Math.max(cols, rows));
  if (cell < 4) cell = 4;
  const texSize = Math.max(size, cell * Math.max(cols, rows));
  const base = new Uint8Array(texSize * texSize * 4);
  const normal = new Uint8Array(texSize * texSize * 4);
  const orm = new Uint8Array(texSize * texSize * 4);
  const height = new Float32Array(texSize * texSize);
  const triId = new Int32Array(texSize * texSize);
  triId.fill(-1);
  height.fill(0.5);
  for (let i = 0; i < base.length; i += 4) {
    base[i] = 26; base[i + 1] = 30; base[i + 2] = 38; base[i + 3] = 255;
    normal[i] = 128; normal[i + 1] = 128; normal[i + 2] = 255; normal[i + 3] = 255;
    orm[i] = 255; orm[i + 1] = 190; orm[i + 2] = 0; orm[i + 3] = 255;
  }

  const uvsByGroup = model.groups.map(() => []);
  const groupStats = model.groups.map((g) => ({
    name: g.name,
    procedural: g.procedural || null,
    color: g.color,
    triangles: 0
  }));

  for (let ti = 0; ti < triangles.length; ti++) {
    const tri = triangles[ti];
    const g = model.groups[tri.group];
    const col = ti % cols;
    const row = Math.floor(ti / cols);
    const x0 = col * cell + cell * padFrac;
    const x1 = col * cell + cell * (1 - padFrac);
    const y0 = row * cell + cell * padFrac;
    const y1 = row * cell + cell * (1 - padFrac);
    const uv0 = [x0, y0], uv1 = [x1, y0], uv2 = [(x0 + x1) / 2, y1];
    uvsByGroup[tri.group].push(uv0[0], uv0[1], uv1[0], uv1[1], uv2[0], uv2[1]);

    const baseRgb = hexToRgb(g.color);
    const rough = clamp(g.roughness == null ? 0.5 : g.roughness, 0, 1);
    const metal = clamp(g.metallic || 0, 0, 1);
    const alpha = Math.round(clamp(g.alpha == null ? 1 : g.alpha, 0, 1) * 255);
    tri.uv = [uv0, uv1, uv2];
    const area2 = (uv1[0] - uv0[0]) * (uv2[1] - uv0[1]) - (uv2[0] - uv0[0]) * (uv1[1] - uv0[1]);
    tri.area2 = area2;

    // Fill the whole cell by sampling the pattern at clamped barycentric
    // coordinates: the padding border becomes a true pattern bleed (edge
    // stretch) instead of a flat-colour seam.
    const cx0 = col * cell, cx1 = Math.min(texSize, (col + 1) * cell);
    const cy0 = row * cell, cy1 = Math.min(texSize, (row + 1) * cell);
    for (let y = cy0; y < cy1; y++) {
      for (let x = cx0; x < cx1; x++) {
        const i = (y * texSize + x) * 4;
        let rgb = baseRgb;
        if (Math.abs(area2) > 1e-9) {
          const px = x + 0.5, py = y + 0.5;
          let bw1 = ((px - uv0[0]) * (uv2[1] - uv0[1]) - (uv2[0] - uv0[0]) * (py - uv0[1])) / area2;
          let bw2 = ((uv1[0] - uv0[0]) * (py - uv0[1]) - (px - uv0[0]) * (uv1[1] - uv0[1])) / area2;
          let bw0 = 1 - bw1 - bw2;
          bw0 = Math.max(0, bw0); bw1 = Math.max(0, bw1); bw2 = Math.max(0, bw2);
          const bsum = bw0 + bw1 + bw2 || 1;
          const bpos = [
            (tri.p0[0] * bw0 + tri.p1[0] * bw1 + tri.p2[0] * bw2) / bsum,
            (tri.p0[1] * bw0 + tri.p1[1] * bw1 + tri.p2[1] * bw2) / bsum,
            (tri.p0[2] * bw0 + tri.p1[2] * bw1 + tri.p2[2] * bw2) / bsum
          ];
          rgb = bakePattern(g.procedural, bpos, baseRgb).rgb;
        }
        base[i] = Math.round(clamp(rgb[0], 0, 1) * 255);
        base[i + 1] = Math.round(clamp(rgb[1], 0, 1) * 255);
        base[i + 2] = Math.round(clamp(rgb[2], 0, 1) * 255);
        base[i + 3] = alpha;
        orm[i] = 255;
        orm[i + 1] = Math.round(rough * 255);
        orm[i + 2] = Math.round(metal * 255);
        orm[i + 3] = 255;
      }
    }

    if (Math.abs(area2) < 1e-9) continue;
    const minX = Math.max(0, Math.floor(Math.min(uv0[0], uv1[0], uv2[0])));
    const maxX = Math.min(texSize - 1, Math.ceil(Math.max(uv0[0], uv1[0], uv2[0])));
    const minY = Math.max(0, Math.floor(Math.min(uv0[1], uv1[1], uv2[1])));
    const maxY = Math.min(texSize - 1, Math.ceil(Math.max(uv0[1], uv1[1], uv2[1])));
    const frame = bakeTangentFrame(tri.p0, tri.p1, tri.p2, uv0, uv1, uv2);
    tri.frame = frame;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5;
        const w1 = ((px - uv0[0]) * (uv2[1] - uv0[1]) - (uv2[0] - uv0[0]) * (py - uv0[1])) / area2;
        const w2 = ((uv1[0] - uv0[0]) * (py - uv0[1]) - (px - uv0[0]) * (uv1[1] - uv0[1])) / area2;
        const w0 = 1 - w1 - w2;
        if (w0 < -0.0005 || w1 < -0.0005 || w2 < -0.0005) continue;
        const pos = [
          tri.p0[0] * w0 + tri.p1[0] * w1 + tri.p2[0] * w2,
          tri.p0[1] * w0 + tri.p1[1] * w1 + tri.p2[1] * w2,
          tri.p0[2] * w0 + tri.p1[2] * w1 + tri.p2[2] * w2
        ];
        const sample = bakePattern(g.procedural, pos, baseRgb);
        const idx = (y * texSize + x) * 4;
        base[idx] = Math.round(clamp(sample.rgb[0], 0, 1) * 255);
        base[idx + 1] = Math.round(clamp(sample.rgb[1], 0, 1) * 255);
        base[idx + 2] = Math.round(clamp(sample.rgb[2], 0, 1) * 255);
        base[idx + 3] = alpha;
        height[y * texSize + x] = sample.height;
        triId[y * texSize + x] = ti;
      }
    }
    groupStats[tri.group].triangles++;
  }

  for (let y = 0; y < texSize; y++) {
    for (let x = 0; x < texSize; x++) {
      const ti = triId[y * texSize + x];
      if (ti < 0) continue;
      const tri = triangles[ti];
      const frame = tri.frame || { t: [1, 0, 0], b: [0, 1, 0], n: [0, 1, 0] };
      const xm = Math.max(0, x - 1), xp = Math.min(texSize - 1, x + 1);
      const ym = Math.max(0, y - 1), yp = Math.min(texSize - 1, y + 1);
      const dhdu = (height[y * texSize + xp] - height[y * texSize + xm]) * texSize * 0.5;
      const dhdv = (height[yp * texSize + x] - height[ym * texSize + x]) * texSize * 0.5;
      const n = frame.n;
      const perturbed = vNorm([
        n[0] - frame.t[0] * dhdu * normalStrength - frame.b[0] * dhdv * normalStrength,
        n[1] - frame.t[1] * dhdu * normalStrength - frame.b[1] * dhdv * normalStrength,
        n[2] - frame.t[2] * dhdu * normalStrength - frame.b[2] * dhdv * normalStrength
      ]);
      const tx = vDot(perturbed, frame.t);
      const ty = vDot(perturbed, frame.b);
      const tz = vDot(perturbed, n);
      const idx = (y * texSize + x) * 4;
      normal[idx] = Math.round((clamp(tx, -1, 1) * 0.5 + 0.5) * 255);
      normal[idx + 1] = Math.round((clamp(ty, -1, 1) * 0.5 + 0.5) * 255);
      normal[idx + 2] = Math.round((clamp(tz, -1, 1) * 0.5 + 0.5) * 255);
      normal[idx + 3] = 255;
    }
  }

  if (wearStrength > 0) {
    const bminY = model.bounds.min[1];
    const sizeY = Math.max(model.bounds.size[1], 1e-6);
    for (let y = 0; y < texSize; y++) {
      for (let x = 0; x < texSize; x++) {
        const ti = triId[y * texSize + x];
        if (ti < 0) continue;
        const tri = triangles[ti];
        if (!tri.uv || Math.abs(tri.area2) < 1e-9) continue;
        const uv0 = tri.uv[0], uv1 = tri.uv[1], uv2 = tri.uv[2];
        const px = x + 0.5, py = y + 0.5;
        const bw1 = ((px - uv0[0]) * (uv2[1] - uv0[1]) - (uv2[0] - uv0[0]) * (py - uv0[1])) / tri.area2;
        const bw2 = ((uv1[0] - uv0[0]) * (py - uv0[1]) - (px - uv0[0]) * (uv1[1] - uv0[1])) / tri.area2;
        const bw0 = 1 - bw1 - bw2;
        const wmin = Math.min(bw0, bw1, bw2);
        const pos = [
          tri.p0[0] * bw0 + tri.p1[0] * bw1 + tri.p2[0] * bw2,
          tri.p0[1] * bw0 + tri.p1[1] * bw1 + tri.p2[1] * bw2,
          tri.p0[2] * bw0 + tri.p1[2] * bw1 + tri.p2[2] * bw2
        ];
        const idx = (y * texSize + x) * 4;
        const edgeWear = clamp(1 - wmin * 3.0, 0, 1) * wearStrength;
        if (edgeWear > 0.01) {
          const k = edgeWear * 0.38;
          base[idx] = Math.round(base[idx] + (235 - base[idx]) * k);
          base[idx + 1] = Math.round(base[idx + 1] + (230 - base[idx + 1]) * k);
          base[idx + 2] = Math.round(base[idx + 2] + (219 - base[idx + 2]) * k);
        }
        const lowY = clamp(1 - (pos[1] - bminY) / sizeY, 0, 1);
        const dirtN = bakeNoise3(pos[0] * 2.1 + 7.3, pos[1] * 2.1, pos[2] * 2.1);
        const dirt = clamp(lowY * 1.25 - 0.3, 0, 1) * dirtN * 0.42 * wearStrength;
        if (dirt > 0.01) {
          base[idx] = Math.round(base[idx] + (41 - base[idx]) * dirt);
          base[idx + 1] = Math.round(base[idx + 1] + (28 - base[idx + 1]) * dirt);
          base[idx + 2] = Math.round(base[idx + 2] + (18 - base[idx + 2]) * dirt);
        }
        const scratchN = bakeNoise3(pos[0] * 26 + 3.1, pos[1] * 26, pos[2] * 26);
        const scratch = clamp((scratchN - 0.92) / 0.08, 0, 1) * wearStrength;
        if (scratch > 0.01) {
          const k = scratch * 0.3;
          base[idx] = Math.round(base[idx] + (240 - base[idx]) * k);
          base[idx + 1] = Math.round(base[idx + 1] + (238 - base[idx + 1]) * k);
          base[idx + 2] = Math.round(base[idx + 2] + (230 - base[idx + 2]) * k);
        }
        if (edgeWear > 0.01 || dirt > 0.01) {
          const g = model.groups[tri.group];
          const rough0 = clamp(g.roughness == null ? 0.5 : g.roughness, 0, 1);
          const nr = clamp(rough0 - edgeWear * 0.22 + dirt * 0.3, 0, 1);
          orm[idx + 1] = Math.round(nr * 255);
        }
      }
    }
  }

  return {
    size: texSize,
    requestedSize: size,
    cell,
    cols,
    rows,
    baseColor: base,
    normal,
    orm,
    uvsByGroup,
    groupStats,
    stats: {
      triangles: triangles.length,
      cells: triangles.length,
      wear: wearStrength,
      grid: cols + 'x' + rows,
      cell_px: cell,
      texture: texSize + 'x' + texSize,
      procedural_groups: groupStats.filter((g) => g.procedural).length
    }
  };
}

function bakeModelWithUVs(model, atlas) {
  const groups = [];
  for (let gi = 0; gi < model.groups.length; gi++) {
    const g = model.groups[gi];
    const uvs = atlas.uvsByGroup[gi];
    if (!g.indices.length || !uvs || !uvs.length) continue;
    const positions = [], normals = [], indices = [], outUvs = [];
    let uvAt = 0;
    for (let t = 0; t < g.indices.length; t += 3) {
      const base = positions.length / 3;
      for (let k = 0; k < 3; k++) {
        const vi = g.indices[t + k] * 3;
        positions.push(g.positions[vi], g.positions[vi + 1], g.positions[vi + 2]);
        normals.push(g.normals[vi], g.normals[vi + 1], g.normals[vi + 2]);
      }
      outUvs.push(uvs[uvAt], uvs[uvAt + 1], uvs[uvAt + 2], uvs[uvAt + 3], uvs[uvAt + 4], uvs[uvAt + 5]);
      uvAt += 6;
      indices.push(base, base + 1, base + 2);
    }
    groups.push({
      name: g.name,
      color: g.color,
      metallic: g.metallic,
      roughness: g.roughness,
      emissive: g.emissive || 0,
      alpha: g.alpha == null ? 1 : g.alpha,
      procedural: g.procedural || null,
      clearcoat: g.clearcoat || 0,
      positions,
      normals,
      indices,
      uvs: outUvs
    });
  }
  return modelStatsFromGroups(model, groups);
}

function bakeTextures(model, opts) {
  const atlas = bakeAtlas(model, opts);
  const bakedModel = bakeModelWithUVs(model, atlas);
  const baseColorPng = rEncodePNG(atlas.size, atlas.size, atlas.baseColor);
  const normalPng = rEncodePNG(atlas.size, atlas.size, atlas.normal);
  const ormPng = rEncodePNG(atlas.size, atlas.size, atlas.orm);
  return {
    atlas,
    model: bakedModel,
    baseColorPng,
    normalPng,
    ormPng,
    textures: {
      baseColor: { png: baseColorPng, mimeType: 'image/png' },
      normal: { png: normalPng, mimeType: 'image/png' },
      orm: { png: ormPng, mimeType: 'image/png' }
    },
    stats: atlas.stats
  };
}

