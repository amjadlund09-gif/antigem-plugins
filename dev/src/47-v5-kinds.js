/* ===== 47-v5-kinds.js ===== */

/* v5 model kinds: ladder, bridge, tower, boat, train + parametric building + stroke fonts. */

const V5_NEW_KINDS = ['ladder', 'bridge', 'tower', 'boat', 'train'];
const V5_KIND_RULES = [
  ['ladder', /\b(ladder|seedhi|seedhee)\b/],
  ['bridge', /\b(bridge|pul|flyover|overpass)\b/],
  ['tower', /\b(tower|minar|watchtower|lighthouse|castle tower|clock tower|turret)\b/],
  ['boat', /\b(boat|ship|yacht|sailboat|canoe|kashti|dhow|steamer|ferry)\b/],
  ['train', /\b(train|locomotive|railway|rail engine|metro|engine car|gadi)\b/]
];
const V5_KIND_COLORS = { ladder: '#B07A3E', bridge: '#9AA7B8', tower: '#B9B2A4', boat: '#2563EB', train: '#C0392B' };

function v5P(o, key, def, lo, hi) { return v5Num(o && o[key], def, lo, hi); }

/* ladder ------------------------------------------------------------------ */
function v5BuildLadder(s, spec) {
  const o = Object.assign({}, spec && spec.v5);
  const h = v5P(o, 'height', 2.6, 0.6, 12), w = v5P(o, 'width', 0.55, 0.2, 2);
  const rungs = Math.round(v5P(o, 'rungs', Math.max(4, Math.round(h / 0.3)), 3, 40));
  const metal = String(o.material || '').toLowerCase() === 'metal';
  const rail = metal ? 'metal' : 'wood', rung = metal ? 'chrome' : 'woodDark';
  for (const sx of [-1, 1]) s.box(rail, [sx * w / 2, h / 2, 0], [0.07, h, 0.1]);
  for (let i = 0; i < rungs; i++) {
    const y = 0.2 + (h - 0.35) * (i / Math.max(1, rungs - 1));
    s.cylinder(rung, [0, y, 0], 0.028, w, 'x', 8);
  }
  if (o.lean !== false) { /* feet */ for (const sx of [-1, 1]) s.box('rubber', [sx * w / 2, 0.03, 0], [0.1, 0.06, 0.14]); }
}

/* bridge ------------------------------------------------------------------ */
function v5BuildBridge(s, spec) {
  const o = Object.assign({}, spec && spec.v5);
  const len = v5P(o, 'length', 10, 3, 60), wid = v5P(o, 'width', 2.2, 1, 8), style = String(o.style || 'arch').toLowerCase();
  const deckY = 1.4;
  s.box('wall', [0, deckY, 0], [len, 0.22, wid]);
  for (const sz of [-1, 1]) {
    s.box('metal', [0, deckY + 0.42, sz * (wid / 2 - 0.05)], [len, 0.07, 0.07]);
    const posts = Math.max(4, Math.round(len / 0.9));
    for (let i = 0; i <= posts; i++) s.box('metal', [-len / 2 + (len * i) / posts, deckY + 0.24, sz * (wid / 2 - 0.05)], [0.05, 0.42, 0.05]);
  }
  if (style === 'suspension') {
    const th = 3.2;
    for (const px of [-len * 0.32, len * 0.32]) for (const sz of [-1, 1]) s.box('paint', [px, (deckY + th) / 2 + 0.1, sz * (wid / 2 + 0.1)], [0.28, deckY + th, 0.28]);
    const segs = 18;
    for (const sz of [-1, 1]) {
      let prev = null;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs, x = -len / 2 + t * len;
        const u = (x / (len * 0.32));
        const y = deckY + 0.5 + Math.min(th - 0.5, Math.max(0, (u * u) * (th - 0.6) * 0.45 + 0.0)) * (Math.abs(x) < len * 0.32 ? 1 : 1.0);
        const pt = [x, deckY + 0.5 + (th - 0.5) * Math.min(1, Math.pow(Math.abs(x) / (len * 0.32), 2) * 0.9 + 0.0) * (Math.abs(x) <= len * 0.32 ? 1 : 1) * 0 + (Math.abs(x) <= len * 0.32 ? (th - 0.6) * Math.pow(Math.abs(x) / (len * 0.32), 2) : th - 0.6 - (Math.abs(x) - len * 0.32) * 0.35), sz * (wid / 2 + 0.1)];
        pt[1] = Math.max(deckY + 0.5, pt[1] + 0.0 * y);
        s.sphere('metal', pt, 0.045, 6, 4);
        if (i % 2 === 0) s.box('metal', [pt[0], (pt[1] + deckY) / 2, pt[2]], [0.025, pt[1] - deckY, 0.025]);
        prev = pt;
      }
    }
  } else if (style === 'beam') {
    const n = Math.max(2, Math.round(len / 4));
    for (let i = 0; i <= n; i++) for (const sz of [-1, 1]) s.box('wall', [-len / 2 + (len * i) / n, deckY / 2 - 0.1, sz * (wid / 2 - 0.2)], [0.35, deckY - 0.2, 0.35]);
  } else {
    const arches = Math.max(1, Math.round(len / 4)), span = len / arches;
    for (let a = 0; a < arches; a++) {
      const cx = -len / 2 + span * (a + 0.5), r = span / 2;
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const t0 = Math.PI * (i / steps), t1 = Math.PI * ((i + 1) / steps), tm = (t0 + t1) / 2;
        const x = cx + Math.cos(tm) * (r - 0.12) * -1, y = Math.sin(tm) * Math.min(deckY - 0.3, r * 0.9);
        const segL = (Math.PI * r) / steps + 0.06;
        const dx = Math.cos(t1) - Math.cos(t0), dy = (Math.sin(t1) - Math.sin(t0)) * Math.min(deckY - 0.3, r * 0.9) / Math.max(0.01, r);
        s.box('wall', [x, y * 1.0, 0], [segL, 0.28, wid * 0.96], [0, 0, Math.atan2(dy, -dx)]);
      }
      s.box('wall', [cx - r, (deckY - 0.1) / 2, 0], [0.4, deckY - 0.1, wid * 0.96]);
      if (a === arches - 1) s.box('wall', [cx + r, (deckY - 0.1) / 2, 0], [0.4, deckY - 0.1, wid * 0.96]);
    }
  }
}

/* tower ------------------------------------------------------------------- */
function v5BuildTower(s, spec) {
  const o = Object.assign({}, spec && spec.v5);
  const h = v5P(o, 'height', 7, 2, 40), r = v5P(o, 'radius', 1.1, 0.4, 5), style = String(o.style || 'castle').toLowerCase();
  if (style === 'lighthouse') {
    const bands = 5, bh = h / bands;
    for (let i = 0; i < bands; i++) {
      const r0 = r * (1 - i * 0.08), r1 = r * (1 - (i + 1) * 0.08);
      s.cylinder(i % 2 ? 'accent' : 'ceramic', [0, bh * (i + 0.5), 0], r0, bh, 'y', 20, { radiusTop: r1, radiusBottom: r0 });
    }
    s.cylinder('dark', [0, h + 0.15, 0], r * 0.65, 0.3, 'y', 16);
    s.cylinder('glass', [0, h + 0.7, 0], r * 0.5, 0.8, 'y', 16);
    s.sphere('light', [0, h + 0.7, 0], r * 0.28, 10, 6);
    s.cylinder('roof', [0, h + 1.35, 0], r * 0.6, 0.55, 'y', 16, { radiusTop: 0.02, radiusBottom: r * 0.6 });
    return;
  }
  if (style === 'clock') {
    s.box('wall', [0, h / 2, 0], [r * 1.8, h, r * 1.8]);
    s.box('dark', [0, h + 0.6, 0], [r * 2.1, 1.2, r * 2.1]);
    for (const [dx, dz, ry] of [[0, 1, 0], [0, -1, 0], [1, 0, Math.PI / 2], [-1, 0, Math.PI / 2]]) {
      s.cylinder('ceramic', [dx * (r * 1.06), h + 0.6, dz * (r * 1.06)], 0.46, 0.06, dz ? 'z' : 'x', 20);
      s.box('dark', [dx * (r * 1.1), h + 0.7, dz * (r * 1.1)], dz ? [0.04, 0.3, 0.02] : [0.02, 0.3, 0.04]);
    }
    s.cylinder('roof', [0, h + 1.9, 0], r * 1.3, 1.4, 'y', 8, { radiusTop: 0.04, radiusBottom: r * 1.3 });
    return;
  }
  // castle
  const seg = 14;
  s.cylinder('wall', [0, h / 2, 0], r, h, 'y', seg, { radiusTop: r * 0.92, radiusBottom: r });
  s.cylinder('dark', [0, h + 0.1, 0], r * 1.18, 0.2, 'y', seg);
  const merl = 8;
  for (let i = 0; i < merl; i++) {
    const a = (i / merl) * Math.PI * 2;
    s.box('wall', [Math.cos(a) * r * 1.08, h + 0.42, Math.sin(a) * r * 1.08], [0.32, 0.42, 0.32], [0, -a, 0]);
  }
  for (let level = 1; level <= Math.max(1, Math.floor(h / 2.4)); level++) {
    const y = level * (h / (Math.floor(h / 2.4) + 1));
    for (const a of [0.4, 2.0, 3.6, 5.2]) s.box('dark', [Math.cos(a) * r * 0.97, y, Math.sin(a) * r * 0.97], [0.14, 0.42, 0.14], [0, -a, 0]);
  }
  s.box('woodDark', [0, 0.55, r * 0.97], [0.6, 1.1, 0.12]);
  if (o.roof !== false && String(o.roof) !== 'none') {
    s.cylinder('roof', [0, h + 1.35, 0], r * 1.15, 1.9, 'y', seg, { radiusTop: 0.03, radiusBottom: r * 1.15 });
    s.cylinder('metal', [0, h + 2.7, 0], 0.025, 0.7, 'y', 6);
    s.box('accent', [0.2, h + 2.9, 0], [0.4, 0.22, 0.02]);
  }
}

/* boat -------------------------------------------------------------------- */
function v5BuildBoat(s, spec) {
  const o = Object.assign({}, spec && spec.v5);
  const L = v5P(o, 'length', 4.4, 1.5, 20), W = L * 0.34, D = L * 0.2, style = String(o.style || 'sail').toLowerCase();
  const stations = 9, secs = [];
  for (let i = 0; i < stations; i++) {
    const t = i / (stations - 1), x = -L / 2 + L * t;
    const taper = Math.pow(Math.sin(Math.min(1, 0.12 + t * 0.9) * Math.PI * 0.5 + 0.0), 0.8) * (t > 0.82 ? 1 - (t - 0.82) * 4.2 : 1) * (t < 0.1 ? 0.55 + t * 4.5 : 1);
    const w = Math.max(0.05, W * 0.5 * taper), d = D * (0.55 + 0.45 * Math.sin(t * Math.PI));
    const pts = [[-w, D * 0.55], [-w * 0.9, D * 0.1 - d * 0.1], [-w * 0.5, -d * 0.55], [0, -d * 0.7], [w * 0.5, -d * 0.55], [w * 0.9, D * 0.1 - d * 0.1], [w, D * 0.55], [0, D * 0.5]];
    secs.push({ x, pts: pts.map((p) => [p[0], p[1] + D * 0.7]) });
  }
  s.loft('paint', secs);
  s.box('wood', [0, D * 1.22, 0], [L * 0.72, 0.05, W * 0.62]);
  if (style === 'sail' || style === 'yacht') {
    s.cylinder('woodDark', [0.05, D * 0.7 + L * 0.34, 0], 0.045, L * 0.68, 'y', 8);
    s.box('ceramic', [-0.1, D * 0.7 + L * 0.3, 0], [L * 0.02, L * 0.5, L * 0.3], [0, 0, 0.0]);
    s.box('accent', [0.05, D * 0.7 + L * 0.1, 0.0], [L * 0.012, L * 0.1, L * 0.31]);
    s.box('woodDark', [-L * 0.1, D * 0.95, 0], [L * 0.22, 0.04, 0.04]);
  } else {
    s.box('wall', [-L * 0.08, D * 1.5, 0], [L * 0.28, D * 0.7, W * 0.5]);
    s.box('glass', [-L * 0.08, D * 1.55, 0], [L * 0.285, D * 0.22, W * 0.52]);
    s.box('dark', [-L * 0.08, D * 1.9, 0], [L * 0.3, 0.05, W * 0.55]);
    s.cylinder('dark', [-L * 0.2, D * 2.0, 0], 0.09, 0.42, 'y', 10);
    s.cylinder('accent', [-L * 0.2, D * 2.28, 0], 0.095, 0.08, 'y', 10);
  }
}

/* train ------------------------------------------------------------------- */
function v5BuildTrain(s, spec) {
  const o = Object.assign({}, spec && spec.v5);
  const coaches = Math.round(v5P(o, 'coaches', 2, 0, 6));
  const style = String(o.style || 'steam').toLowerCase();
  const track = (x0, x1) => {
    for (const sz of [-0.34, 0.34]) s.box('metal', [(x0 + x1) / 2, 0.04, sz], [x1 - x0, 0.05, 0.05]);
    for (let x = x0; x <= x1; x += 0.28) s.box('woodDark', [x, 0.015, 0], [0.12, 0.03, 0.95]);
  };
  const wheel = (x, z, r) => { s.cylinder('dark', [x, r + 0.05, z], r, 0.06, 'z', 16); s.cylinder('rim', [x, r + 0.05, z], r * 0.45, 0.075, 'z', 10); };
  const total = 2.4 + coaches * 1.65;
  track(-1.4, total);
  if (style === 'diesel' || style === 'metro') {
    s.box('paint', [0.6, 0.62, 0], [2.3, 0.7, 0.8]);
    s.box('glass', [-0.3, 0.7, 0], [0.04, 0.3, 0.7]);
    s.box('accent', [0.6, 0.38, 0], [2.32, 0.1, 0.82]);
    s.box('dark', [0.6, 1.0, 0], [2.0, 0.06, 0.7]);
  } else {
    s.cylinder('paint', [0.55, 0.65, 0], 0.34, 1.5, 'x', 18);
    s.cylinder('dark', [1.2, 0.65, 0], 0.355, 0.1, 'x', 18);
    s.cylinder('dark', [1.0, 1.09, 0], 0.09, 0.3, 'y', 10, { radiusTop: 0.13 });
    s.sphere('metal', [0.4, 1.0, 0], 0.13, 10, 6);
    s.box('paint', [-0.45, 0.78, 0], [0.7, 0.85, 0.74]);
    s.box('dark', [-0.45, 1.24, 0], [0.82, 0.05, 0.84]);
    s.box('glass', [-0.45, 0.95, 0.38], [0.3, 0.26, 0.03]);
    s.box('accent', [1.35, 0.3, 0], [0.18, 0.2, 0.7]);
    s.cylinder('light', [1.28, 0.65, 0], 0.07, 0.04, 'x', 10);
  }
  wheel(0.25, 0.38, 0.17); wheel(0.25, -0.38, 0.17); wheel(0.85, 0.38, 0.17); wheel(0.85, -0.38, 0.17);
  wheel(-0.5, 0.38, 0.12); wheel(-0.5, -0.38, 0.12);
  for (let i = 0; i < coaches; i++) {
    const cx = -1.5 - i * 1.65 + 0.0 - 0.0;
    const x = -1.35 - i * 1.65 - 0.0;
    s.box(i % 2 ? 'accent' : 'paint', [x - 0.3, 0.7, 0], [1.5, 0.8, 0.78]);
    s.box('dark', [x - 0.3, 1.13, 0], [1.56, 0.06, 0.82]);
    for (let w = 0; w < 4; w++) for (const sz of [-1, 1]) s.box('glass', [x - 0.3 - 0.5 + w * 0.34, 0.8, sz * 0.395], [0.22, 0.26, 0.03]);
    wheel(x - 0.8, 0.38, 0.12); wheel(x - 0.8, -0.38, 0.12); wheel(x + 0.2, 0.38, 0.12); wheel(x + 0.2, -0.38, 0.12);
    s.box('metal', [x + 0.55, 0.3, 0], [0.12, 0.04, 0.04]);
  }
}

/* parametric building (v5) ------------------------------------------------- */
function v5Pyramid(m, cx, cy, cz, w, d, h, topW, topD) {
  const tw = topW == null ? 0 : topW, td = topD == null ? 0 : topD;
  const b = [[cx - w / 2, cy, cz - d / 2], [cx + w / 2, cy, cz - d / 2], [cx + w / 2, cy, cz + d / 2], [cx - w / 2, cy, cz + d / 2]];
  const t = [[cx - tw / 2, cy + h, cz - td / 2], [cx + tw / 2, cy + h, cz - td / 2], [cx + tw / 2, cy + h, cz + td / 2], [cx - tw / 2, cy + h, cz + td / 2]];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    if (tw > 0.001) quadFlat(m, b[i], b[j], t[j], t[i], null);
    else triFlat(m, b[i], b[j], t[0], null);
  }
  quadFlat(m, b[3], b[2], b[1], b[0], [0, -1, 0]);
  if (tw > 0.001) quadFlat(m, t[0], t[1], t[2], t[3], [0, 1, 0]);
}

function v5BuildBuilding(s, spec) {
  const o = Object.assign({}, spec && spec.v5, spec && spec.building);
  const floors = Math.round(v5P(o, 'floors', 2, 1, 14)), bays = Math.round(v5P(o, 'bays', 3, 1, 8));
  const W = v5P(o, 'width', 8, 2, 40), Dp = v5P(o, 'depth', 6, 2, 30);
  const fh = v5P(o, 'floor_height', o.height ? o.height / floors : 3, 1.8, 6);
  const top = fh * floors;
  const roof = String(o.roof || o.roof_style || 'gable').toLowerCase();
  const winStyle = String(o.window_style || o.windows || 'square').toLowerCase();
  const doorStyle = String(o.door_style || o.door || 'single').toLowerCase();
  s.box('wall', [0, top / 2, 0], [W, top, Dp]);
  s.box('dark', [0, 0.06, 0], [W + 0.2, 0.12, Dp + 0.2]);
  for (let f = 1; f < floors; f++) s.box('accent', [0, f * fh, 0], [W + 0.08, 0.08, Dp + 0.08]);
  const bayW = W / bays;
  const winW = Math.min(1.3, bayW * 0.5), winH = Math.min(1.6, fh * 0.5);
  const addWindow = (cx, cy, nx, nz) => {
    // nx/nz: outward normal on that wall
    const face = nz ? [winW, winH, 0.12] : [0.12, winH, winW];
    const off = nz ? [0, 0, nz * 0.03] : [nx * 0.03, 0, 0];
    const c = [cx.x + off[0], cy, cx.z + off[2]];
    if (winStyle === 'none') return;
    if (winStyle === 'slit') { s.box('glass', c, nz ? [0.18, winH * 1.3, 0.12] : [0.12, winH * 1.3, 0.18]); return; }
    if (winStyle === 'round') { s.cylinder('glass', c, winW * 0.5, 0.12, nz ? 'z' : 'x', 16); s.cylinder('woodDark', [c[0] + off[0] * 0.2, c[1], c[2] + off[2] * 0.2], winW * 0.56, 0.1, nz ? 'z' : 'x', 16); return; }
    s.box('woodDark', c, nz ? [winW + 0.16, winH + 0.16, 0.1] : [0.1, winH + 0.16, winW + 0.16]);
    s.box('glass', [c[0] + off[0] * 0.4, c[1], c[2] + off[2] * 0.4], face);
    s.box('woodDark', [c[0] + off[0] * 0.6, c[1], c[2] + off[2] * 0.6], nz ? [0.05, winH, 0.04] : [0.04, winH, 0.05]);
    if (winStyle === 'arched') s.cylinder('glass', [c[0], c[1] + winH / 2, c[2]], winW / 2, 0.12, nz ? 'z' : 'x', 14);
    if (winStyle === 'shutters') for (const sg of [-1, 1]) s.box('accent', [c[0] + (nz ? sg * (winW / 2 + 0.2) : 0), c[1], c[2] + (nz ? 0 : sg * (winW / 2 + 0.2))], nz ? [0.26, winH, 0.06] : [0.06, winH, 0.26]);
    if (winStyle === 'bay') s.box('wall', [c[0] + off[0] * 8, c[1], c[2] + off[2] * 8], nz ? [winW + 0.5, winH + 0.3, 0.45] : [0.45, winH + 0.3, winW + 0.5]);
  };
  for (let f = 0; f < floors; f++) {
    const y = f * fh + fh * 0.55;
    for (let b = 0; b < bays; b++) {
      const x = -W / 2 + bayW * (b + 0.5);
      if (!(f === 0 && b === Math.floor(bays / 2))) { addWindow({ x, z: Dp / 2 }, y, 0, 1); }
      addWindow({ x, z: -Dp / 2 }, y, 0, -1);
    }
    const sideBays = Math.max(1, Math.round(Dp / 3));
    for (let b = 0; b < sideBays; b++) {
      const z = -Dp / 2 + (Dp / sideBays) * (b + 0.5);
      addWindow({ x: W / 2, z }, y, 1, 0); addWindow({ x: -W / 2, z }, y, -1, 0);
    }
  }
  // door
  const dw = doorStyle === 'double' ? 1.6 : doorStyle === 'garage' ? 2.6 : 1.0, dh = doorStyle === 'garage' ? 2.2 : 2.1;
  const dz = Dp / 2 + 0.04;
  if (doorStyle !== 'none') {
    s.box('woodDark', [0, dh / 2, dz], [dw + 0.2, dh + 0.12, 0.1]);
    s.box(doorStyle === 'garage' ? 'metal' : 'wood', [0, dh / 2, dz + 0.04], [dw, dh, 0.08]);
    if (doorStyle === 'arched') s.cylinder('wood', [0, dh, dz + 0.04], dw / 2, 0.08, 'z', 14);
    if (doorStyle === 'double') s.box('woodDark', [0, dh / 2, dz + 0.1], [0.03, dh, 0.03]);
    if (doorStyle !== 'garage') s.sphere('gold', [dw * 0.32, dh * 0.5, dz + 0.1], 0.04, 6, 4);
    s.box('accent', [0, 0.1, dz + 0.5], [dw + 0.6, 0.2, 1.0]);
  }
  if (o.balcony) for (let b = 0; b < bays; b++) if (floors > 1) {
    const x = -W / 2 + bayW * (b + 0.5);
    s.box('metal', [x, fh + 0.02, Dp / 2 + 0.45], [winW + 0.8, 0.07, 0.9]);
    s.box('metal', [x, fh + 0.5, Dp / 2 + 0.9], [winW + 0.8, 0.06, 0.04]);
    for (let p = 0; p <= 6; p++) s.box('metal', [x - (winW + 0.8) / 2 + ((winW + 0.8) * p) / 6, fh + 0.28, Dp / 2 + 0.9], [0.03, 0.5, 0.03]);
  }
  if (o.chimney) { s.box('dark', [W * 0.28, top + 1.1, -Dp * 0.18], [0.5, 1.6, 0.5]); s.box('metal', [W * 0.28, top + 1.95, -Dp * 0.18], [0.62, 0.1, 0.62]); }
  const m = s.mesh('roof');
  const rh = Math.min(3.6, Math.max(1.2, Math.min(W, Dp) * 0.38));
  if (roof === 'flat') { s.box('roof', [0, top + 0.16, 0], [W + 0.3, 0.32, Dp + 0.3]); s.box('wall', [0, top + 0.45, Dp / 2], [W + 0.3, 0.3, 0.12]); s.box('wall', [0, top + 0.45, -Dp / 2], [W + 0.3, 0.3, 0.12]); }
  else if (roof === 'hip') v5Pyramid(m, 0, top, 0, W + 0.5, Dp + 0.5, rh, Math.max(0.2, W - Dp), 0.0);
  else if (roof === 'pyramid') v5Pyramid(m, 0, top, 0, W + 0.5, Dp + 0.5, rh * 1.2, 0, 0);
  else if (roof === 'shed') { s.box('roof', [0, top + rh * 0.3, 0], [W + 0.4, 0.2, Dp + 0.4], [0.28, 0, 0]); }
  else if (roof === 'dome') { s.sphere('roof', [0, top, 0], Math.min(W, Dp) * 0.5, 20, 10, { radiusY: Math.min(W, Dp) * 0.38 }); s.cylinder('gold', [0, top + Math.min(W, Dp) * 0.4 + 0.3, 0], 0.04, 0.6, 'y', 6); }
  else if (roof === 'tower') s.cylinder('roof', [0, top + rh * 0.7, 0], Math.min(W, Dp) * 0.5, rh * 1.4, 'y', 8, { radiusTop: 0.02, radiusBottom: Math.min(W, Dp) * 0.52 });
  else s.gable('roof', [0, top + rh / 2, 0], W + 0.5, Dp + 0.4, rh);
  return 'building';
}

/* stroke fonts ------------------------------------------------------------- */
const V5_GLYPHS = (() => {
  const raw = {
    A: '0,0 2,6 4,0|0.9,2.4 3.1,2.4', B: '0,0 0,6 3,6 4,5 4,4 3,3 0,3|3,3 4,2 4,1 3,0 0,0', C: '4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1',
    D: '0,0 0,6 2.5,6 4,4.5 4,1.5 2.5,0 0,0', E: '4,6 0,6 0,0 4,0|0,3 3,3', F: '4,6 0,6 0,0|0,3 3,3', G: '4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,3 2,3',
    H: '0,0 0,6|4,0 4,6|0,3 4,3', I: '1,6 3,6|2,6 2,0|1,0 3,0', J: '4,6 4,1 3,0 1,0 0,1', K: '0,0 0,6|4,6 0,2.5|1.3,3.6 4,0', L: '0,6 0,0 4,0',
    M: '0,0 0,6 2,3.5 4,6 4,0', N: '0,0 0,6 4,0 4,6', O: '1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0', P: '0,0 0,6 3,6 4,5 4,4 3,3 0,3',
    Q: '1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0|2.5,2 4,0', R: '0,0 0,6 3,6 4,5 4,4 3,3 0,3|2,3 4,0',
    S: '4,5 3,6 1,6 0,5 0,4 1,3 3,3 4,2 4,1 3,0 1,0 0,1', T: '0,6 4,6|2,6 2,0', U: '0,6 0,1 1,0 3,0 4,1 4,6', V: '0,6 2,0 4,6',
    W: '0,6 1,0 2,2.5 3,0 4,6', X: '0,0 4,6|0,6 4,0', Y: '0,6 2,3 4,6|2,3 2,0', Z: '0,6 4,6 0,0 4,0',
    0: '1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0', 1: '1,5 2,6 2,0|1,0 3,0', 2: '0,5 1,6 3,6 4,5 4,4 0,0 4,0',
    3: '0,5 1,6 3,6 4,5 4,4 3,3 1.5,3|3,3 4,2 4,1 3,0 1,0 0,1', 4: '3,0 3,6 0,2 4,2', 5: '4,6 0,6 0,3 3,3.5 4,2.5 4,1 3,0 1,0 0,1',
    6: '4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,2 3,3 0,3', 7: '0,6 4,6 1.5,0', 8: '1,3 0,4 0,5 1,6 3,6 4,5 4,4 3,3 1,3 0,2 0,1 1,0 3,0 4,1 4,2 3,3',
    9: '0,1 1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,4 1,3 4,3', '-': '0.5,3 3.5,3', '+': '2,1 2,5|0.5,3 3.5,3', '.': '1.8,0 2.2,0', '!': '2,6 2,2|2,0 2,0.3',
    '?': '0,5 1,6 3,6 4,5 4,4 2,3 2,2|2,0 2,0.3', ':': '2,4 2,4.3|2,1.5 2,1.8', '/': '0,0 4,6', '_': '0,0 4,0', '=': '0.5,2 3.5,2|0.5,4 3.5,4'
  };
  const out = {};
  for (const [k, v] of Object.entries(raw)) out[k] = v.split('|').map((st) => st.split(' ').map((p) => p.split(',').map(Number)));
  return out;
})();
const V5_FONTS = ['pixel', 'pixel-bevel', 'stroke', 'bold', 'round', 'italic', 'neon', 'block'];

function v5BuildStrokeText(text, opts) {
  const o = opts || {};
  const font = String(o.font || 'stroke').toLowerCase();
  const str = String(text || 'FORGE').toUpperCase().slice(0, 24);
  const unit = v5Num(o.size, 0.16, 0.04, 1) / 2;       // size of one glyph grid unit
  const depth = v5Num(o.depth, 0.18, 0.02, 2);
  const bevel = v5Num(o.bevel, font === 'round' || font === 'neon' ? 1 : 0, 0, 1);
  const th = unit * (font === 'bold' || font === 'block' ? 0.9 : font === 'round' ? 0.62 : 0.4);
  const shear = font === 'italic' ? 0.22 : 0;
  const color = normalizeColorInput(o.color) || '#F28C28';
  const accent = normalizeColorInput(o.accent_color) || shade(color, 0.32);
  const mesh = new Mesh('paint');
  const adv = 5.4 * unit;
  const totalW = str.length * adv;
  let ox = -totalW / 2 + unit * 0.4;
  const P = (gx, gy, z, x0) => [x0 + (gx + gy * shear) * unit, gy * unit, z];
  const segPrism = (a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len * th / 2, ny = dx / len * th / 2;
    const ex = font === 'block' || font === 'bold' ? (dx / len) * th / 2 : 0, ey = font === 'block' || font === 'bold' ? (dy / len) * th / 2 : 0;
    const A = [a[0] - ex, a[1] - ey], B = [b[0] + ex, b[1] + ey];
    const c = [[A[0] + nx, A[1] + ny], [B[0] + nx, B[1] + ny], [B[0] - nx, B[1] - ny], [A[0] - nx, A[1] - ny]];
    const z0 = -depth / 2, z1 = depth / 2;
    quadFlat(mesh, [c[0][0], c[0][1], z1], [c[3][0], c[3][1], z1], [c[2][0], c[2][1], z1], [c[1][0], c[1][1], z1], [0, 0, 1]);
    quadFlat(mesh, [c[0][0], c[0][1], z0], [c[1][0], c[1][1], z0], [c[2][0], c[2][1], z0], [c[3][0], c[3][1], z0], [0, 0, -1]);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quadFlat(mesh, [c[i][0], c[i][1], z0], [c[j][0], c[j][1], z0], [c[j][0], c[j][1], z1], [c[i][0], c[i][1], z1], null);
    }
  };
  for (const ch of str) {
    const strokes = V5_GLYPHS[ch];
    if (strokes) {
      for (const st of strokes) {
        const pts = st.map((p) => P(p[0], p[1], 0, ox));
        for (let i = 0; i < pts.length - 1; i++) segPrism(pts[i], pts[i + 1]);
        if (bevel > 0) for (const p of pts) { addCylinder(mesh, [p[0], p[1], 0], th / 2 * (0.9 + bevel * 0.1), depth, 'z', 12); if (font === 'round' || font === 'neon') addSphere(mesh, [p[0], p[1], depth / 2], th / 2, 8, 5, { radiusY: th / 2 }); }
      }
    }
    ox += adv;
  }
  const group = v5NewGroup('paint', color, { metallic: font === 'neon' ? 0 : 0.35, roughness: font === 'neon' ? 0.3 : 0.4, emissive: font === 'neon' ? 1.2 : 0, positions: mesh.pos, normals: mesh.nrm, indices: mesh.idx });
  const model = p50RecalcModel({
    name: String(o.name || '3D Text ' + str), kind: 'text3d', style: 'default', color, accent, prompt: String(o.prompt || '3D text ' + str), scale: 1,
    groups: [group], spec: { kind: 'text3d', color, accent, scale: 1, prompt: '3D text ' + str }
  });
  model.text = { value: str, depth, letter_size: unit * 2, font, bevel, width: round(totalW, 4) };
  return model;
}
