/* ===== 49g-v6-destroy.js ===== */

/* Destruction & Physics Bake: Voronoi-style shatter, grid slicing, bullet
   holes, a rigid-body drop bake and a rendered GIF of the simulation. */

function v6CapGroup(src, tris, name) {
  const welded = v5Weld(src, 1e-4);
  const verts = welded.verts;
  const trisW = welded.tris.slice();
  const edge = new Map();
  for (const t of trisW) {
    for (let e = 0; e < 3; e++) {
      const u = t[e], v = t[(e + 1) % 3];
      edge.set(u + ':' + v, (edge.get(u + ':' + v) || 0) + 1);
    }
  }
  const next = new Map();
  for (const t of trisW) {
    for (let e = 0; e < 3; e++) {
      const u = t[e], v = t[(e + 1) % 3];
      if (!edge.has(v + ':' + u)) {
        if (!next.has(u)) next.set(u, []);
        next.get(u).push(v);
      }
    }
  }
  let cx = 0, cy = 0, cz = 0;
  for (const v of verts) { cx += v[0]; cy += v[1]; cz += v[2]; }
  const vn = Math.max(1, verts.length);
  cx /= vn; cy /= vn; cz /= vn;
  let caps = 0;
  const used = new Set();
  for (const [start, list] of next) {
    for (const first of list) {
      if (used.has(start + '>' + first)) continue;
      const loop = [start];
      let u = start, v = first;
      let guard = 0;
      while (guard++ < 2000) {
        used.add(u + '>' + v);
        loop.push(v);
        const nxt = next.get(v);
        if (!nxt || !nxt.length) break;
        const pick = nxt.find((w) => !used.has(v + '>' + w));
        if (pick == null) break;
        u = v; v = pick;
        if (v === start) break;
      }
      if (loop.length < 3) continue;
      let lx = 0, ly = 0, lz = 0;
      for (const id of loop) { lx += verts[id][0]; ly += verts[id][1]; lz += verts[id][2]; }
      const ln = loop.length;
      const cc = [lx / ln, ly / ln, lz / ln];
      const capId = verts.length;
      verts.push(cc);
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i], b = loop[(i + 1) % loop.length];
        if (a === b) continue;
        const pa = verts[a], pb = verts[b];
        const n = vCross(vSub(pb, pa), vSub(cc, pa));
        const outward = vSub(cc, [cx, cy, cz]);
        if (vDot(n, outward) < 0) trisW.push([b, a, capId]);
        else trisW.push([a, b, capId]);
        caps++;
      }
    }
  }
  return { group: v5GroupFromWelded(src, verts, trisW, false), caps };
}

function v6FragmentFromTris(src, tris, seed, name) {
  if (!tris.length) return null;
  const g = Object.assign({}, src, {
    name: name || 'fragment', positions: [], normals: [], indices: [], uvs: undefined
  });
  for (const t of tris) {
    const base = g.positions.length / 3;
    for (let k = 0; k < 3; k++) {
      g.positions.push(round(t.p[k][0], 5), round(t.p[k][1], 5), round(t.p[k][2], 5));
      g.normals.push(round(t.n[k][0], 4), round(t.n[k][1], 4), round(t.n[k][2], 4));
    }
    g.indices.push(base, base + 1, base + 2);
  }
  const capped = v6CapGroup(g, null, name);
  const out = capped.group;
  const model = v6ModelFromGroups(name || 'Fragment', [out]);
  const c = model.bounds.center;
  for (const gg of model.groups) {
    for (let i = 0; i < gg.positions.length; i += 3) {
      gg.positions[i] = round(gg.positions[i] - c[0], 5);
      gg.positions[i + 1] = round(gg.positions[i + 1] - c[1], 5);
      gg.positions[i + 2] = round(gg.positions[i + 2] - c[2], 5);
    }
  }
  v5Recalc(model);
  return { model, position: c, radius: Math.max(0.02, Math.max(model.bounds.size[0], model.bounds.size[1], model.bounds.size[2]) * 0.5), caps: capped.caps, seed };
}

function v6ShatterModel(model, count, seed) {
  const rng = v6Rng(seed == null ? 'shatter' : seed);
  const b = model.bounds;
  const seeds = [];
  for (let i = 0; i < count; i++) {
    seeds.push([b.min[0] + rng() * b.size[0], b.min[1] + rng() * b.size[1], b.min[2] + rng() * b.size[2]]);
  }
  const buckets = seeds.map(() => []);
  for (const g of model.groups) {
    for (let t = 0; t < g.indices.length; t += 3) {
      const ia = g.indices[t] * 3, ib = g.indices[t + 1] * 3, ic = g.indices[t + 2] * 3;
      const a = [g.positions[ia], g.positions[ia + 1], g.positions[ia + 2]];
      const bb = [g.positions[ib], g.positions[ib + 1], g.positions[ib + 2]];
      const c = [g.positions[ic], g.positions[ic + 1], g.positions[ic + 2]];
      const mid = [(a[0] + bb[0] + c[0]) / 3, (a[1] + bb[1] + c[1]) / 3, (a[2] + bb[2] + c[2]) / 3];
      let best = 0, bestD = Infinity;
      for (let i = 0; i < seeds.length; i++) {
        const d = (mid[0] - seeds[i][0]) ** 2 + (mid[1] - seeds[i][1]) ** 2 + (mid[2] - seeds[i][2]) ** 2;
        if (d < bestD) { bestD = d; best = i; }
      }
      buckets[best].push({
        p: [a, bb, c],
        n: [
          [g.normals[ia], g.normals[ia + 1], g.normals[ia + 2]],
          [g.normals[ib], g.normals[ib + 1], g.normals[ib + 2]],
          [g.normals[ic], g.normals[ic + 1], g.normals[ic + 2]]
        ]
      });
    }
  }
  const fragments = [];
  for (let i = 0; i < buckets.length; i++) {
    if (!buckets[i].length) continue;
    const f = v6FragmentFromTris(model.groups[0] || { color: model.color }, buckets[i], i, 'shard-' + (i + 1));
    if (f) fragments.push(f);
  }
  return fragments;
}

function v6SliceModel(model, slices) {
  const n = clamp(Math.round(Number(slices) || 2), 2, 4);
  const b = model.bounds;
  const cell = [b.size[0] / n, b.size[1] / n, b.size[2] / n];
  const fragments = [];
  const all = [];
  for (const g of model.groups) all.push(...v5GroupTris(g));
  for (let ix = 0; ix < n; ix++) {
    for (let iy = 0; iy < n; iy++) {
      for (let iz = 0; iz < n; iz++) {
        const center = [b.min[0] + cell[0] * (ix + 0.5), b.min[1] + cell[1] * (iy + 0.5), b.min[2] + cell[2] * (iz + 0.5)];
        const planes = v5CutterPlanes('box', center, cell.map((v) => v * 0.98));
        const inside = [];
        for (const t of all) {
          const sp = v5SplitByConvex([t], planes);
          if (sp.inside.length) inside.push(...sp.inside);
        }
        if (!inside.length) continue;
        const f = v6FragmentFromTris(model.groups[0] || { color: model.color }, inside, fragments.length, 'slice-' + (fragments.length + 1));
        if (f) fragments.push(f);
      }
    }
  }
  return fragments;
}

function v6BulletHoles(model, holes, seed) {
  const rng = v6Rng(seed == null ? 'bullets' : seed);
  let out = model;
  const b = model.bounds;
  const made = [];
  for (let i = 0; i < holes; i++) {
    const side = i % 3;
    const center = [
      side === 0 ? b.min[0] + b.size[0] * 0.08 : b.min[0] + rng() * b.size[0],
      side === 1 ? b.max[1] - b.size[1] * 0.08 : b.min[1] + rng() * b.size[1],
      side === 2 ? b.max[2] - b.size[2] * 0.08 : b.min[2] + rng() * b.size[2]
    ];
    const r = Math.max(0.015, Math.min(b.size[0], b.size[1], b.size[2]) * (0.04 + rng() * 0.05));
    out = v5BooleanCut(out, { shape: 'sphere', center, size: [r * 2, r * 2, r * 2] }, 'subtract', false);
    made.push({ center: center.map((v) => round(v, 3)), radius_m: round(r, 3) });
  }
  out.name = model.name + ' (bullet holes)';
  return { model: out, holes: made };
}

function v6PhysicsFrames(fragments, opts) {
  const o = opts || {};
  const fps = clamp(Math.round(Number(o.fps) || 12), 4, 30);
  const duration = clamp(Number(o.duration) || 2.2, 0.4, 8);
  const force = clamp(Number(o.force) || 1, 0.1, 4);
  const frames = clamp(Math.round(duration * fps), 6, 48);
  const dt = 1 / fps;
  const bodies = fragments.map((f, i) => ({
    name: 'shard-' + (i + 1),
    position: f.position.slice(),
    velocity: [(Math.random() - 0.5) * 1.6 * force, 1.2 + Math.random() * 2.2 * force, (Math.random() - 0.5) * 1.6 * force],
    rotation: [0, 0, 0],
    angular: [(Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5],
    radius: f.radius
  }));
  const out = [];
  for (let f = 0; f < frames; f++) {
    const t = f / fps;
    for (const b of bodies) {
      b.velocity[1] -= 9.8 * dt;
      b.position[0] += b.velocity[0] * dt;
      b.position[1] += b.velocity[1] * dt;
      b.position[2] += b.velocity[2] * dt;
      for (let k = 0; k < 3; k++) b.rotation[k] = round(b.rotation[k] + b.angular[k] * dt, 4);
      if (b.position[1] < b.radius) {
        b.position[1] = b.radius;
        b.velocity[1] = Math.abs(b.velocity[1]) * 0.32;
        b.velocity[0] *= 0.78; b.velocity[2] *= 0.78;
        b.angular = b.angular.map((v) => v * 0.72);
        if (Math.abs(b.velocity[1]) < 0.12) b.velocity[1] = 0;
      }
    }
    out.push({
      t: round(t, 3),
      bodies: bodies.map((b) => ({ name: b.name, position: b.position.map((v) => round(v, 4)), rotation: b.rotation.slice() }))
    });
  }
  return { fps, duration, frames: out };
}

function v6FrameModel(fragments, frame) {
  const groups = [];
  for (let i = 0; i < fragments.length && i < frame.bodies.length; i++) {
    const b = frame.bodies[i];
    for (const g of fragments[i].model.groups) {
      groups.push(v6TransformGroup(g, { position: b.position, rotation: b.rotation }));
    }
  }
  return v6ModelFromGroups('Destruction Bake', groups);
}

async function toolDestroy(args, io) {
  const a = args || {};
  const loaded = await v6Load(a, io);
  const src = loaded.model;
  const mode = String(a.mode || a.action || 'shatter').toLowerCase();
  let model = src;
  let fragments = [];
  let bulletInfo = null;
  if (mode === 'bullet' || mode === 'holes') {
    const r = v6BulletHoles(src, clamp(Math.round(Number(a.holes) || 6), 1, 24), a.seed);
    model = r.model;
    bulletInfo = r.holes;
  } else if (mode === 'slice') {
    fragments = v6SliceModel(src, a.slices);
  } else if (mode === 'drop') {
    fragments = src.groups.filter((g) => g.indices.length).map((g, i) => {
      const m = v6ModelFromGroups('piece-' + (i + 1), [v5CloneGroup(g)]);
      return { model: m, position: m.bounds.center, radius: Math.max(0.02, Math.max.apply(null, m.bounds.size) * 0.5) };
    });
  } else {
    fragments = v6ShatterModel(src, clamp(Math.round(Number(a.fragments) || 9), 2, 40), a.seed);
  }
  if (fragments.length) {
    const groups = [];
    for (const f of fragments) {
      for (const g of f.model.groups) groups.push(v6TransformGroup(g, { position: f.position }));
    }
    model = v6ModelFromGroups(src.name + ' (' + mode + ')', groups);
  }
  const dir = resolveOutDir(a.out_dir, defaultExportDir(model));
  const fin = await v6Finish(io, a, model, 'destroy', {
    mode, fragments: fragments.length, bullet_holes: bulletInfo
  });
  const fragmentFiles = {};
  for (let i = 0; i < fragments.length; i++) {
    const f = dir + '/fragments/shard-' + String(i + 1).padStart(2, '0') + '.glb';
    fragmentFiles['shard-' + (i + 1)] = await writeBinary(io, f, exportGLB(fragments[i].model));
  }
  let physics = null, gif = null;
  if (fragments.length && a.physics !== false) {
    physics = v6PhysicsFrames(fragments, { fps: a.fps, duration: a.duration, force: a.force });
    fin.files.physics_json = await v6WriteJson(io, dir + '/physics-bake.json', {
      format: 'blender-forge-physics', version: 1, plugin_version: PLUGIN_VERSION,
      mode, fps: physics.fps, duration: physics.duration, frames: physics.frames
    });
    try {
      const renderFrames = physics.frames.slice(0, 16);
      const pixels = [];
      for (const fr of renderFrames) {
        const fm = v6FrameModel(fragments, fr);
        const still = rRenderStills(fm, { width: 480, height: 360, view: 'hero', ss: 1, background: 'dark', shadow: true, bloom: true });
        pixels.push(still.views[0].pixels);
      }
      const gifBytes = encodeGifFromFrames(pixels, 480, 360, physics.fps);
      fin.files.bake_gif = await writeBinary(io, dir + '/physics-bake.gif', gifBytes);
      gif = fin.files.bake_gif;
    } catch (e) { /* GIF optional */ }
    fin.files.bake_python = await writeText(io, dir + '/bake.py', [
      'import bpy, os, json',
      'base = os.path.dirname(os.path.abspath(__file__))',
      'bpy.ops.import_scene.gltf(filepath=os.path.join(base, "model.glb"))',
      'for obj in bpy.context.selected_objects:',
      '    if obj.type != "MESH": continue',
      '    obj.select_set(True)',
      '    bpy.context.view_layer.objects.active = obj',
      '    bpy.ops.rigidbody.object_add(type="ACTIVE")',
      '    obj.rigid_body.mass = 1.0',
      '    obj.rigid_body.restitution = 0.25',
      'bpy.ops.mesh.primitive_plane_add(size=20, location=(0, 0, 0))',
      'plane = bpy.context.active_object',
      'bpy.ops.rigidbody.object_add(type="PASSIVE")',
      'bpy.context.scene.frame_start = 1',
      'bpy.context.scene.frame_end = ' + String(Math.round((physics.frames.length || 24))),
      'bpy.ops.ptcache.bake_all(bake=True)',
      'print("Rigid-body bake ready. Press Space to play.")',
      ''
    ].join('\n'));
  }
  fin.files.destroy_json = await v6WriteJson(io, dir + '/destroy.json', {
    format: 'blender-forge-destroy', version: 1, plugin_version: PLUGIN_VERSION,
    name: model.name, mode, created_at: timestamp(),
    source_triangles: src.triangles, result_triangles: model.triangles,
    fragments: fragments.length, fragment_files: fragmentFiles,
    bullet_holes: bulletInfo, physics: physics ? { fps: physics.fps, duration: physics.duration, frames: physics.frames.length, gif } : null
  });
  return v6Result('blender_destroy', model, fin, {
    destroy: {
      mode, fragments: fragments.length, bullet_holes: bulletInfo,
      fragment_files: fragmentFiles,
      physics: physics ? { fps: physics.fps, duration: physics.duration, frames: physics.frames.length, gif } : null
    }
  }, [
    'Use mode shatter (default), slice, bullet or drop.',
    'Open physics-bake.json for per-frame rigid-body transforms, or bake.py for a real Blender rigid-body bake.',
    'fragments/*.glb are individual shards for game destruction effects.'
  ]);
}
