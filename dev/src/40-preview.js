/* ===== 40-preview.js ===== */

/* Self-contained WebGL preview. No CDN, no network, works from a local file. */

const PREVIEW_TEMPLATE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<title>__TITLE__ - Blender Forge</title>
<style>
  :root { color-scheme: dark; --ink:#f4f7fb; --muted:#93a4bb; --line:rgba(148,180,220,.18); --accent:#ff9d4d; --accent2:#5cc8ff; }
  * { box-sizing: border-box; }
  html { background-color:#070a0f; }
  body { margin:0; height:100%; overflow:hidden; background-color:#070a0f; background-image:
    radial-gradient(circle at 50% 30%, #1b2637 0%, #0d121b 52%, #070a0f 100%);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color:var(--ink); }
  #view { position:fixed; inset:0; width:100%; height:100%; display:block; touch-action:none; cursor:grab; }
  #view:active { cursor:grabbing; }
  .hud { position:fixed; top:18px; left:18px; pointer-events:none; max-width:72vw; }
  .eyebrow { font-size:10px; font-weight:800; letter-spacing:.18em; color:var(--accent); text-transform:uppercase; }
  h1 { margin:6px 0 4px; font-size:22px; line-height:1.1; font-weight:750; letter-spacing:-.02em; }
  .sub { color:var(--muted); font-size:12px; line-height:1.45; }
  .badges { display:flex; gap:6px; flex-wrap:wrap; margin-top:10px; }
  .badge { border:1px solid var(--line); background:rgba(10,18,29,.55); backdrop-filter:blur(8px); border-radius:999px; padding:4px 8px; font-size:10px; color:#cfe0f4; letter-spacing:.04em; }
  .stats { position:fixed; top:18px; right:18px; text-align:right; pointer-events:none; }
  .stats b { display:block; font-size:13px; font-weight:700; }
  .stats span { display:block; color:var(--muted); font-size:10px; letter-spacing:.06em; margin-top:3px; }
  .reset { pointer-events:auto; margin-top:10px; border:1px solid var(--line); background:rgba(12,20,32,.72); color:#dbe8f7; border-radius:999px; padding:7px 12px; font-size:11px; cursor:pointer; backdrop-filter:blur(8px); }
  .dock { position:fixed; left:50%; bottom:16px; transform:translateX(-50%); width:min(940px, calc(100vw - 24px)); border:1px solid var(--line);
    background:rgba(9,15,24,.72); backdrop-filter:blur(14px); border-radius:16px; padding:10px; box-shadow:0 18px 60px rgba(0,0,0,.45); }
  .presets { display:flex; gap:6px; overflow-x:auto; scrollbar-width:none; padding-bottom:2px; }
  .presets::-webkit-scrollbar { display:none; }
  .preset { flex:0 0 auto; border:1px solid transparent; background:rgba(255,255,255,.045); color:#b9cbe0; border-radius:10px; padding:8px 11px; font-size:11px; font-weight:600; cursor:pointer; white-space:nowrap; }
  .preset:hover { background:rgba(255,255,255,.08); color:#fff; }
  .preset.active { background:linear-gradient(135deg, rgba(255,157,77,.24), rgba(92,200,255,.14)); border-color:rgba(255,157,77,.55); color:#fff; }
  .foot { display:flex; justify-content:space-between; gap:10px; align-items:center; margin-top:8px; padding:0 3px; color:var(--muted); font-size:10px; }
  .auto { pointer-events:auto; border:1px solid var(--line); background:rgba(255,255,255,.04); color:#cfe0f4; border-radius:999px; padding:5px 9px; font-size:10px; cursor:pointer; }
  .auto.off { opacity:.55; }
  #fallback { position:fixed; inset:0; display:none; place-items:center; text-align:center; padding:30px; background:rgba(7,10,15,.9); }
  #fallback div { max-width:420px; }
  #fallback h2 { font-size:18px; margin:0 0 8px; }
  #fallback p { color:var(--muted); font-size:13px; line-height:1.6; }
  @media (max-width:640px) {
    h1 { font-size:18px; } .sub { font-size:11px; } .stats { display:none; }
    .hud { top:14px; left:14px; } .dock { bottom:10px; border-radius:14px; padding:8px; }
    .preset { padding:7px 9px; font-size:10px; }
  }
</style>
</head>
<body>
<canvas id="view"></canvas>
<div class="hud">
  <div class="eyebrow">Blender Forge · Low-poly studio</div>
  <h1>__TITLE__</h1>
  <div class="sub">__SUBTITLE__</div>
  <div class="badges">
    <span class="badge">GLB</span><span class="badge">OBJ</span><span class="badge">STL</span><span class="badge">BLENDER .PY</span>__ANIM_BADGE__
  </div>
</div>
<div class="stats">
  <b>__TRIS__ tris</b>
  <span>__VERTS__ vertices</span>
  <span>__MATS__ materials</span>
  <button class="reset" id="reset">Reset view</button>
</div>
<div class="dock">
  <div class="presets" id="presets"></div>
  <div class="foot">
    <span>Drag to orbit · Pinch / wheel to zoom</span>
    <button class="auto" id="auto">Auto camera: ON</button>
  </div>
</div>
<div id="fallback"><div>
  <h2>WebGL is not available</h2>
  <p>Open <b>model.glb</b> in Blender, or open <b>scene.py</b> inside Blender's Scripting workspace to build the full scene.</p>
</div></div>
<script>
const MODEL = __DATA__;

(function () {
  const canvas = document.getElementById('view');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
  if (!gl) { document.getElementById('fallback').style.display = 'grid'; return; }
  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault();
    canvas.style.display = 'none';
    var fb = document.getElementById('fallback');
    fb.style.display = 'grid';
    var h = fb.querySelector('h2'), p = fb.querySelector('p');
    if (h) h.textContent = 'The 3D preview stopped';
    if (p) p.innerHTML = "The graphics context was lost. Open <b>model.glb</b> in Blender or another glTF viewer, or open <b>scene.py</b> in Blender's Scripting workspace.";
  }, false);

  function sh(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function program(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  const modelProg = program(
    'attribute vec3 aPos; attribute vec3 aNormal; uniform mat4 uProj, uView, uModel; uniform mat3 uNormal; varying vec3 vNormal; varying vec3 vWorld;' +
    'void main(){ vec4 wp = uModel * vec4(aPos, 1.0); vWorld = wp.xyz; vNormal = normalize(uNormal * aNormal); gl_Position = uProj * uView * wp; }',
    'precision mediump float; varying vec3 vNormal; varying vec3 vWorld; uniform vec3 uColor; uniform vec3 uCam; uniform float uAlpha; uniform float uEmissive; uniform float uMetallic; uniform float uRoughness; uniform float uHolofoil;' +
    'float geomG(float ndx, float k){ return ndx / (ndx * (1.0 - k) + k); }' +
    'vec3 fresnelF(vec3 f0, float vdh){ float f5 = pow(1.0 - vdh, 5.0); return f0 + (1.0 - f0) * f5; }' +
    'vec3 envCol(vec3 r, float rough){ float t = clamp(r.y * 0.5 + 0.5, 0.0, 1.0); vec3 c = t < 0.5 ? mix(vec3(0.16,0.14,0.12), vec3(0.55,0.62,0.72), t * 2.0) : mix(vec3(0.55,0.62,0.72), vec3(0.22,0.38,0.68), (t - 0.5) * 2.0); return mix(c, vec3(0.32,0.36,0.42), rough * 0.65); }' +
    'vec3 pbrLight(vec3 N, vec3 V, vec3 L, float ndv, vec3 alb, vec3 f0, float metal, float a2, float k, float gain){ float ndl = max(dot(N, L), 0.0); if(ndl <= 0.0) return vec3(0.0); vec3 H = normalize(L + V); float ndh = max(dot(N, H), 0.0); float vdh = max(dot(V, H), 0.0); float den = ndh * ndh * (a2 - 1.0) + 1.0; float D = a2 / (3.14159 * den * den); float G = geomG(ndl, k) * geomG(ndv, k); vec3 F = fresnelF(f0, vdh); float spec = D * G / (4.0 * max(ndv, 0.001) * ndl + 0.0001); return (alb * (1.0 - metal) * (1.0 - F) + spec * F) * gain * ndl; }' +
    'void main(){ vec3 N = normalize(vNormal); vec3 V = normalize(uCam - vWorld); float ndv = dot(N, V); if(ndv < 0.0){ N = -N; ndv = -ndv; } ndv = max(ndv, 0.0);' +
    ' vec3 alb = pow(uColor, vec3(2.2)); float metal = clamp(uMetallic, 0.0, 1.0); float rough = clamp(uRoughness, 0.05, 1.0); float ar = rough * rough; float a2 = ar * ar; float k = (rough + 1.0) * (rough + 1.0) / 8.0; vec3 f0 = mix(vec3(0.04), alb, metal);' +
    ' vec3 L1 = normalize(vec3(0.55, 0.95, 0.70)); vec3 L2 = normalize(vec3(-0.80, 0.35, -0.55));' +
    ' float hemi = clamp(N.y * 0.5 + 0.5, 0.0, 1.0); vec3 amb = mix(vec3(0.14,0.15,0.14), vec3(0.40,0.43,0.44), hemi);' +
    ' vec3 col = alb * (1.0 - metal) * amb;' +
    ' col += pbrLight(N, V, L1, ndv, alb, f0, metal, a2, k, 1.0);' +
    ' col += pbrLight(N, V, L2, ndv, alb, f0, metal, a2, k, 0.38);' +
    ' vec3 R = reflect(-V, N); vec3 envC = envCol(R, rough); if (uHolofoil > 0.5) { float hue = fract(R.y * 0.35 + (1.0 - ndv) * 0.55 + (vWorld.x + vWorld.z) * 0.04); envC = mix(envC, 0.5 + 0.5 * cos(6.2831 * (hue + vec3(0.0, 0.33, 0.67))), 0.9); } col += fresnelF(f0, ndv) * envC * (1.0 - rough * 0.25) * 0.85;' +
    ' col += alb * uEmissive * 1.6;' +
    ' col = pow(col, vec3(0.4545)); gl_FragColor = vec4(col, uAlpha); }'
  );
  const gridProg = program(
    'attribute vec3 aPos; uniform mat4 uProj, uView; void main(){ gl_Position = uProj * uView * vec4(aPos, 1.0); }',
    'precision mediump float; uniform vec4 uColor; void main(){ gl_FragColor = uColor; }'
  );
  const shadowProg = program(
    'attribute vec3 aPos; attribute float aAlpha; uniform mat4 uProj, uView; varying float vA; void main(){ vA = aAlpha; gl_Position = uProj * uView * vec4(aPos, 1.0); }',
    'precision mediump float; varying float vA; void main(){ gl_FragColor = vec4(0.0, 0.0, 0.0, vA); }'
  );

  const U = {
    proj: gl.getUniformLocation(modelProg, 'uProj'), view: gl.getUniformLocation(modelProg, 'uView'),
    model: gl.getUniformLocation(modelProg, 'uModel'), normal: gl.getUniformLocation(modelProg, 'uNormal'),
    color: gl.getUniformLocation(modelProg, 'uColor'), cam: gl.getUniformLocation(modelProg, 'uCam'),
    alpha: gl.getUniformLocation(modelProg, 'uAlpha'), emissive: gl.getUniformLocation(modelProg, 'uEmissive'), metallic: gl.getUniformLocation(modelProg, 'uMetallic'), roughness: gl.getUniformLocation(modelProg, 'uRoughness'), holofoil: gl.getUniformLocation(modelProg, 'uHolofoil')
  };
  const G = { proj: gl.getUniformLocation(gridProg, 'uProj'), view: gl.getUniformLocation(gridProg, 'uView'), color: gl.getUniformLocation(gridProg, 'uColor') };
  const S = { proj: gl.getUniformLocation(shadowProg, 'uProj'), view: gl.getUniformLocation(shadowProg, 'uView') };

  const B = MODEL.bounds;
  const size = Math.max(B.size[0], B.size[1], B.size[2]) || 1;
  const center = B.center.slice();

  function buildGroup(g) {
    const pos = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pos); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.positions), gl.STATIC_DRAW);
    const nrm = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, nrm); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.normals), gl.STATIC_DRAW);
    const idx = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.indices), gl.STATIC_DRAW);
    return { pos: pos, nrm: nrm, idx: idx, count: g.indices.length, color: g.color, alpha: g.alpha == null ? 1 : g.alpha, emissive: g.emissive || 0, metallic: g.metallic == null ? 0 : g.metallic, roughness: g.roughness == null ? 0.5 : g.roughness, holofoil: g.holofoil ? 1 : 0 };
  }
  const groups = MODEL.groups.map(buildGroup).sort(function (a, b) { return a.alpha - b.alpha; });

  // Grid lines
  const gridVertices = [];
  const extent = Math.max(10, size * 3.2);
  let step = 1;
  if (size > 12) step = 5; else if (size > 5) step = 2; else if (size < 1.2) step = 0.2;
  for (let v = -extent; v <= extent + 0.001; v += step) {
    gridVertices.push(-extent, 0, v, extent, 0, v, v, 0, -extent, v, 0, extent);
  }
  const gridBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, gridBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(gridVertices), gl.STATIC_DRAW);

  // Soft contact shadow
  const shadowPos = [], shadowAlpha = [];
  const shadowR = Math.max(B.size[0], B.size[2]) * 0.55;
  const shadowY = B.min[1] + 0.003;
  for (let i = 0; i < 48; i++) {
    const a0 = (i / 48) * Math.PI * 2, a1 = ((i + 1) / 48) * Math.PI * 2;
    shadowPos.push(center[0], shadowY, center[2]);
    shadowPos.push(center[0] + Math.cos(a0) * shadowR, shadowY, center[2] + Math.sin(a0) * shadowR);
    shadowPos.push(center[0] + Math.cos(a1) * shadowR, shadowY, center[2] + Math.sin(a1) * shadowR);
    shadowAlpha.push(0.30, 0.0, 0.0);
  }
  const shadowBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, shadowBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(shadowPos), gl.STATIC_DRAW);
  const shadowAlphaBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, shadowAlphaBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(shadowAlpha), gl.STATIC_DRAW);

  // matrices
  function identity() { return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); }
  function perspective(fovy, aspect, near, far) {
    const f = 1 / Math.tan(fovy / 2);
    return new Float32Array([f / aspect,0,0,0, 0,f,0,0, 0,0,(far + near) / (near - far),-1, 0,0,(2 * far * near) / (near - far),0]);
  }
  function lookAt(eye, target, up) {
    const z = norm(sub(eye, target));
    const x = norm(cross(up, z));
    const y = cross(z, x);
    return new Float32Array([
      x[0], y[0], z[0], 0,
      x[1], y[1], z[1], 0,
      x[2], y[2], z[2], 0,
      -dot(x, eye), -dot(y, eye), -dot(z, eye), 1
    ]);
  }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]); }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]); }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]); }
  function matMul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
    return out;
  }
  function matTrans(x, y, z) { return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]); }
  function matScale(s) { return new Float32Array([s,0,0,0, 0,s,0,0, 0,0,s,0, 0,0,0,1]); }
  function normalFromModel(m) { return new Float32Array([m[0],m[1],m[2], m[4],m[5],m[6], m[8],m[9],m[10]]); }
  function sub(a,b){ return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]; }
  function cross(a,b){ return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
  function dot(a,b){ return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; }
  function norm(a){ const l=Math.sqrt(dot(a,a))||1; return [a[0]/l,a[1]/l,a[2]/l]; }

  let yaw = 0.82, pitch = 0.24, dist = size * 2.35;
  let preset = MODEL.camera || 'orbit';
  let auto = true;
  let clock = 0, animClock = 0, last = performance.now() / 1000;
  let walkMode = false, walkYaw = 0.82, walkPos = null;
  const keys = {};

  function freeEye() {
    const cp = Math.cos(pitch);
    return [center[0] + Math.cos(yaw) * dist * cp, center[1] + Math.sin(pitch) * dist, center[2] + Math.sin(yaw) * dist * cp];
  }
  function presetView(t) {
    const d = size;
    if (preset === 'turntable') return { eye: [center[0] + d * 1.05, center[1] + d * 0.48, center[2] + d * 1.45], target: [center[0], center[1], center[2]], spin: t * 0.65 };
    if (preset === 'dolly') { const k = 1.0 + 0.48 * (1 - 0.5 + 0.5 * Math.cos(t * 0.55)); return { eye: [center[0] + d * 1.12 * k, center[1] + d * 0.52, center[2] + d * 1.55 * k], target: center, spin: 0 }; }
    if (preset === 'crane') { const h = 0.28 + 0.95 * (0.5 - 0.5 * Math.cos(t * 0.55)); return { eye: [center[0] + d * 1.28, center[1] + d * h, center[2] + d * 1.62], target: center, spin: 0 }; }
    if (preset === 'flythrough') { const x = center[0] - d * 1.45 + (t * 0.18 % 1) * d * 2.9; return { eye: [x, center[1] + d * 0.14, center[2] + d * 0.95], target: [center[0], center[1], center[2]], spin: 0 }; }
    if (preset === 'tracking') { const x = center[0] + Math.sin(t * 0.55) * d * 0.95; return { eye: [x, center[1] + d * 0.48, center[2] + d * 1.62], target: [center[0], center[1], center[2]], spin: 0 }; }
    if (preset === 'top') return { eye: [center[0], center[1] + d * 2.45, center[2] + 0.001], target: [center[0], center[1], center[2]], spin: 0 };
    if (preset === 'isometric') return { eye: [center[0] + d * 1.75, center[1] + d * 1.45, center[2] + d * 1.75], target: center, spin: 0 };
    if (preset === 'static') return { eye: [center[0] + d * 1.25, center[1] + d * 0.52, center[2] + d * 1.55], target: center, spin: 0 };
    const a = t * 0.50;
    return { eye: [center[0] + Math.cos(a) * d * 1.62, center[1] + d * 0.52 + Math.sin(a * 0.7) * d * 0.12, center[2] + Math.sin(a) * d * 1.62], target: center, spin: 0 };
  }

  function animEaseOutBack(x) {
    const c1 = 1.70158, c3 = c1 + 1, t = x - 1;
    return 1 + c3 * t * t * t + c1 * t * t;
  }
  function animSample(t) {
    const a = MODEL.animation;
    const out = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 };
    if (!a || a.name === 'none') return out;
    const tau = Math.PI * 2, amp = a.amplitude || 1, unit = size, n = a.name;
    if (n === 'spin') { out.ry = t * tau; return out; }
    if (n === 'hover') { out.y = Math.sin(t * tau) * 0.10 * amp * unit; return out; }
    if (n === 'bob') { out.y = Math.sin(t * tau) * 0.07 * amp * unit; return out; }
    if (n === 'pulse') { out.s = 1 + 0.12 * amp * Math.sin(t * tau); return out; }
    if (n === 'tumble') { out.rx = t * tau; out.ry = t * tau; return out; }
    if (n === 'sway') { out.rz = Math.sin(t * tau) * 0.14 * amp; return out; }
    if (n === 'drive') {
      out.y = Math.sin(t * tau * 3) * 0.012 * amp * unit;
      out.rx = Math.sin(t * tau * 2) * 0.020 * amp;
      out.rz = Math.sin(t * tau * 1.5) * 0.018 * amp;
      return out;
    }
    if (n === 'walk') {
      out.y = Math.abs(Math.sin(t * tau * 2)) * 0.050 * amp * unit;
      out.rx = Math.sin(t * tau * 2) * 0.020 * amp;
      out.rz = Math.sin(t * tau * 2) * 0.050 * amp;
      return out;
    }
    if (n === 'float') {
      out.y = Math.sin(t * tau) * 0.10 * amp * unit;
      out.ry = t * tau;
      out.rz = Math.sin(t * tau) * 0.04 * amp;
      return out;
    }
    if (n === 'pop') {
      out.s = t < 0.65 ? Math.max(0.01, animEaseOutBack(Math.min(1, t / 0.65))) : 1;
      return out;
    }
    if (n === 'idle') {
      out.y = Math.sin(t * tau) * 0.008 * amp * unit;
      out.rz = Math.sin(t * tau) * 0.018 * amp;
      out.s = 1 + 0.022 * amp * Math.sin(t * tau);
      return out;
    }
    if (n === 'run') {
      out.y = Math.abs(Math.sin(t * tau * 2)) * 0.095 * amp * unit;
      out.rx = 0.06 * amp;
      out.rz = Math.sin(t * tau * 2) * 0.08 * amp;
      return out;
    }
    if (n === 'wave') {
      out.y = Math.max(0, Math.sin(t * tau)) * 0.035 * amp * unit;
      out.rz = Math.sin(t * tau * 2) * 0.22 * amp;
      return out;
    }
    if (n === 'jump') {
      const arc = Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
      const sq = t < 0.12 ? 1 - 0.12 * Math.sin((t / 0.12) * Math.PI) : (t > 0.82 ? 1 - 0.10 * Math.sin(((t - 0.82) / 0.18) * Math.PI) : 1);
      out.y = arc * 0.70 * amp * unit;
      out.s = sq;
      return out;
    }
    if (n === 'drop') {
      const fall = Math.min(1, Math.max(0, t / 0.62));
      out.y = (1 - fall * fall) * 1.35 * amp * unit;
      if (t > 0.62) {
        const b = (t - 0.62) / 0.38;
        out.y = Math.abs(Math.sin(b * Math.PI * 2.2)) * (1 - b) * 0.16 * amp * unit;
        out.s = 1 - 0.10 * Math.abs(Math.sin((t - 0.62) * Math.PI * 6)) * (1 - t);
      }
      return out;
    }
    return out;
  }

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.floor(window.innerWidth * dpr), h = Math.floor(window.innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  }
  window.addEventListener('resize', resize);
  resize();

  const presetsEl = document.getElementById('presets');
  MODEL.cameras.forEach(function (c) {
    const b = document.createElement('button');
    b.className = 'preset' + (c.id === preset ? ' active' : '');
    b.textContent = c.label;
    b.addEventListener('click', function () {
      preset = c.id; auto = true; clock = 0;
      Array.from(presetsEl.children).forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      document.getElementById('auto').textContent = 'Auto camera: ON';
      document.getElementById('auto').classList.remove('off');
    });
    presetsEl.appendChild(b);
  });
  if (MODEL.world) {
    const wb = document.createElement('button');
    wb.className = 'preset';
    wb.textContent = 'Walk (WASD)';
    wb.addEventListener('click', function () {
      walkMode = !walkMode;
      if (walkMode && !walkPos) walkPos = [0, 0, size * 0.32];
      auto = !walkMode;
      wb.classList.toggle('active', walkMode);
      Array.from(presetsEl.children).forEach(function (x) { if (x !== wb) x.classList.remove('active'); });
      document.getElementById('auto').textContent = 'Auto camera: ' + (auto ? 'ON' : 'OFF');
      document.getElementById('auto').classList.toggle('off', !auto);
      canvas.focus();
    });
    presetsEl.appendChild(wb);
  }
  window.addEventListener('keydown', function (e) {
    keys[String(e.key).toLowerCase()] = true;
    if (walkMode && ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(String(e.key).toLowerCase()) >= 0) e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { keys[String(e.key).toLowerCase()] = false; });
  document.getElementById('reset').addEventListener('click', function () {
    preset = 'orbit'; auto = true; clock = 0; yaw = 0.82; pitch = 0.24; dist = size * 2.35;
    Array.from(presetsEl.children).forEach(function (x, i) { x.classList.toggle('active', i === 0); });
  });
  document.getElementById('auto').addEventListener('click', function () {
    auto = !auto;
    this.textContent = 'Auto camera: ' + (auto ? 'ON' : 'OFF');
    this.classList.toggle('off', !auto);
  });

  // Touch / mouse controls
  const pointers = new Map();
  let pinchStart = 0, distStart = 0;
  canvas.addEventListener('pointerdown', function (e) {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture(e.pointerId);
    if (pointers.size === 2) { const p = Array.from(pointers.values()); pinchStart = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); distStart = dist; }
  });
  canvas.addEventListener('pointermove', function (e) {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (pointers.size >= 2) {
      const list = Array.from(pointers.values());
      const d = Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y);
      if (pinchStart > 0) dist = Math.max(size * 0.45, Math.min(size * 9, distStart * (pinchStart / Math.max(1, d))));
    } else {
      if (walkMode) {
        walkYaw -= dx * 0.008;
      } else {
        yaw -= dx * 0.008; pitch = Math.max(-1.15, Math.min(1.30, pitch + dy * 0.006));
      }
      auto = false;
      document.getElementById('auto').textContent = 'Auto camera: OFF';
      document.getElementById('auto').classList.add('off');
    }
  });
  function endPointer(e) { pointers.delete(e.pointerId); if (pointers.size < 2) pinchStart = 0; }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    dist = Math.max(size * 0.45, Math.min(size * 9, dist * Math.exp(e.deltaY * 0.0012)));
  }, { passive: false });

  function draw(now) {
    resize();
    const dt = Math.min(0.05, Math.max(0, now / 1000 - last));
    last = now / 1000;
    if (auto) clock += dt;
    let view = auto ? presetView(clock) : { eye: freeEye(), target: center, spin: 0 };
    if (walkMode) {
      const speed = Math.max(1, size * 0.32) * dt;
      const fx = Math.cos(walkYaw), fz = Math.sin(walkYaw);
      const rx = Math.sin(walkYaw), rz = -Math.cos(walkYaw);
      let mx = 0, mz = 0;
      if (keys.w || keys.arrowup) { mx += fx; mz += fz; }
      if (keys.s || keys.arrowdown) { mx -= fx; mz -= fz; }
      if (keys.d || keys.arrowright) { mx += rx; mz += rz; }
      if (keys.a || keys.arrowleft) { mx -= rx; mz -= rz; }
      if (mx || mz) {
        const ml = Math.hypot(mx, mz) || 1;
        walkPos[0] += (mx / ml) * speed;
        walkPos[2] += (mz / ml) * speed;
        const lim = size * 1.2;
        walkPos[0] = Math.max(-lim, Math.min(lim, walkPos[0]));
        walkPos[2] = Math.max(-lim, Math.min(lim, walkPos[2]));
      }
      const eyeH = Math.max(0.9, size * 0.11);
      const eye = [walkPos[0], eyeH, walkPos[2]];
      view = { eye: eye, target: [eye[0] + fx, eye[1] - 0.06, eye[2] + fz], spin: 0 };
    }
    animClock += dt;
    let animT = 0;
    if (MODEL.animation && MODEL.animation.name !== 'none') {
      const ad = MODEL.animation.duration || 4;
      animT = MODEL.animation.loop ? (animClock % ad) / ad : Math.min(1, animClock / ad);
    }
    const anim = animSample(animT);
    const spin = (view.spin || 0) + anim.ry;
    const proj = perspective(42 * Math.PI / 180, canvas.width / Math.max(1, canvas.height), Math.max(0.01, size * 0.01), Math.max(100, size * 30));
    const vmat = lookAt(view.eye, view.target, [0, 1, 0]);
    const mmat = matMul(matTrans(anim.x, anim.y, anim.z), matMul(rotZ(anim.rz), matMul(rotX(anim.rx), matMul(rotY(spin), matScale(anim.s)))));
    const nmat = normalFromModel(mmat);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    // grid
    gl.useProgram(gridProg);
    gl.uniformMatrix4fv(G.proj, false, proj);
    gl.uniformMatrix4fv(G.view, false, vmat);
    gl.uniform4f(G.color, 0.45, 0.60, 0.78, 0.16);
    gl.bindBuffer(gl.ARRAY_BUFFER, gridBuf);
    const gpos = gl.getAttribLocation(gridProg, 'aPos');
    gl.enableVertexAttribArray(gpos); gl.vertexAttribPointer(gpos, 3, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.LINES, 0, gridVertices.length / 3);

    // contact shadow
    gl.useProgram(shadowProg);
    gl.uniformMatrix4fv(S.proj, false, proj);
    gl.uniformMatrix4fv(S.view, false, vmat);
    gl.depthMask(false);
    gl.bindBuffer(gl.ARRAY_BUFFER, shadowBuf);
    const spos = gl.getAttribLocation(shadowProg, 'aPos');
    gl.enableVertexAttribArray(spos); gl.vertexAttribPointer(spos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, shadowAlphaBuf);
    const salpha = gl.getAttribLocation(shadowProg, 'aAlpha');
    gl.enableVertexAttribArray(salpha); gl.vertexAttribPointer(salpha, 1, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, shadowPos.length / 3);
    gl.depthMask(true);

    // model
    gl.useProgram(modelProg);
    gl.uniformMatrix4fv(U.proj, false, proj);
    gl.uniformMatrix4fv(U.view, false, vmat);
    gl.uniformMatrix4fv(U.model, false, mmat);
    gl.uniformMatrix3fv(U.normal, false, nmat);
    gl.uniform3fv(U.cam, new Float32Array(view.eye));
    for (const g of groups) {
      gl.bindBuffer(gl.ARRAY_BUFFER, g.pos);
      const apos = gl.getAttribLocation(modelProg, 'aPos');
      gl.enableVertexAttribArray(apos); gl.vertexAttribPointer(apos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, g.nrm);
      const anrm = gl.getAttribLocation(modelProg, 'aNormal');
      gl.enableVertexAttribArray(anrm); gl.vertexAttribPointer(anrm, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.idx);
      gl.uniform3fv(U.color, new Float32Array(hex(g.color)));
      gl.uniform1f(U.alpha, g.alpha);
      gl.uniform1f(U.emissive, g.emissive);
      gl.uniform1f(U.metallic, g.metallic == null ? 0 : g.metallic);
      gl.uniform1f(U.roughness, g.roughness == null ? 0.5 : g.roughness);
      gl.uniform1f(U.holofoil, g.holofoil ? 1 : 0);
      gl.drawElements(gl.TRIANGLES, g.count, gl.UNSIGNED_SHORT, 0);
    }
    requestAnimationFrame(draw);
  }

  function hex(h) {
    const s = String(h || '#ff8844').replace('#', '');
    return [parseInt(s.slice(0,2),16)/255, parseInt(s.slice(2,4),16)/255, parseInt(s.slice(4,6),16)/255];
  }

  requestAnimationFrame(draw);
})();
</script>
</body>
</html>`;

function buildPreviewHtml(model, opts) {
  const o = opts || {};
  const camera = normalizeCamera(o.camera || 'orbit');
  const title = model.name || 'Blender Forge model';
  const subtitle = titleCase(model.kind) + (model.style && model.style !== 'default' ? ' · ' + titleCase(model.style) : '') +
    ' · generated from "' + (model.prompt || 'a prompt') + '"';
  const data = {
    title,
    subtitle,
    kind: model.kind,
    camera,
    world: model.world || null,
    bounds: model.bounds,
    triangles: model.triangles,
    vertices: model.vertices,
    materials: model.groups.length,
    animation: o.animation ? {
      name: o.animation.name,
      label: o.animation.label,
      duration: o.animation.duration,
      loop: o.animation.loop,
      amplitude: o.animation.amplitude
    } : null,
    cameras: CAMERA_PRESETS.map((p) => ({ id: p.id, label: p.label })),
    groups: model.groups.map((g) => ({
      color: g.color,
      alpha: g.alpha == null ? 1 : g.alpha,
      emissive: g.emissive || 0,
      positions: g.positions,
      normals: g.normals,
      indices: g.indices
    }))
  };
  const animBadge = o.animation
    ? '<span class="badge">ANIM · ' + escapeHtml(o.animation.label || o.animation.name) + '</span>'
    : '';
  let html = PREVIEW_TEMPLATE;
  html = html.replace('__DATA__', function () { return JSON.stringify(data); });
  html = html.replace(/__TITLE__/g, function () { return escapeHtml(title); });
  html = html.replace('__SUBTITLE__', function () { return escapeHtml(subtitle); });
  html = html.replace('__TRIS__', function () { return String(model.triangles); });
  html = html.replace('__VERTS__', function () { return String(model.vertices); });
  html = html.replace('__MATS__', function () { return String(model.groups.length); });
  html = html.replace('__ANIM_BADGE__', function () { return animBadge; });
  return html;
}

