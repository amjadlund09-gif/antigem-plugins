/* ===== 49f-v6-printpro.js ===== */

/* 3D Print Pro: hollowing with drain holes, tolerance and print-in-place
   hinge coupons, support pillars, per-colour part splitting and bed packing. */

function v6FlipGroup(g) {
  const out = v5CloneGroup(g);
  for (let i = 0; i < out.indices.length; i += 3) {
    const t = out.indices[i + 1];
    out.indices[i + 1] = out.indices[i + 2];
    out.indices[i + 2] = t;
  }
  for (let i = 0; i < out.normals.length; i++) out.normals[i] = -out.normals[i];
  return out;
}

function v6HollowModel(model, wallM, drainHoles) {
  const outer = [];
  const inner = [];
  const holes = clamp(Math.round(Number(drainHoles) || 2), 0, 6);
  for (const g of model.groups) {
    if (!g.indices.length) continue;
    const o = v5CloneGroup(g);
    o.name = (g.name || 'part') + '_outer';
    outer.push(o);
    const inn = v5CloneGroup(g);
    inn.name = (g.name || 'part') + '_inner';
    for (let i = 0; i < inn.positions.length; i += 3) {
      const nx = inn.normals[i], ny = inn.normals[i + 1], nz = inn.normals[i + 2];
      const nl = Math.hypot(nx, ny, nz) || 1;
      inn.positions[i] = round(inn.positions[i] - (nx / nl) * wallM, 5);
      inn.positions[i + 1] = round(inn.positions[i + 1] - (ny / nl) * wallM, 5);
      inn.positions[i + 2] = round(inn.positions[i + 2] - (nz / nl) * wallM, 5);
    }
    const flipped = v6FlipGroup(inn);
    if (holes > 0) {
      const b = model.bounds;
      const centers = [];
      for (let i = 0; i < holes; i++) {
        const t = holes === 1 ? 0.5 : i / (holes - 1);
        centers.push([b.min[0] + b.size[0] * (0.25 + 0.5 * t), b.min[1] + wallM * 0.6, b.center[2]]);
      }
      const radius = Math.max(wallM * 1.6, Math.min(b.size[0], b.size[2]) * 0.05);
      const idx = [];
      for (let t = 0; t < flipped.indices.length; t += 3) {
        const ia = flipped.indices[t] * 3, ib = flipped.indices[t + 1] * 3, ic = flipped.indices[t + 2] * 3;
        const cx = (flipped.positions[ia] + flipped.positions[ib] + flipped.positions[ic]) / 3;
        const cy = (flipped.positions[ia + 1] + flipped.positions[ib + 1] + flipped.positions[ic + 1]) / 3;
        const cz = (flipped.positions[ia + 2] + flipped.positions[ib + 2] + flipped.positions[ic + 2]) / 3;
        let keep = true;
        for (const c of centers) {
          if (Math.hypot(cx - c[0], cy - c[1], cz - c[2]) < radius) { keep = false; break; }
        }
        if (keep) idx.push(flipped.indices[t], flipped.indices[t + 1], flipped.indices[t + 2]);
      }
      flipped.indices = idx;
    }
    inner.push(flipped);
  }
  const out = v6ModelFromGroups(model.name + ' (hollow)', outer.concat(inner));
  out.hollow = { wall_mm: round(wallM * 1000, 2), drain_holes: holes, shells: 2 };
  return out;
}

function v6ToleranceCoupon(clearanceMm) {
  const gap = clamp(Number(clearanceMm) || 0.2, 0.05, 1.2) / 1000;
  const groups = [];
  groups.push(v6BoxGroup('tolerance_base', [0, 0.003, 0], [0.04, 0.006, 0.024], '#B8C2CF', { roughness: 0.85 }));
  groups.push(v6BoxGroup('tolerance_slot_a', [-0.012, 0.010, 0], [0.006, 0.008, 0.016], '#9AA7B8', { roughness: 0.8 }));
  groups.push(v6BoxGroup('tolerance_slot_b', [-0.012 + gap + 0.006, 0.010, 0], [0.006, 0.008, 0.016], '#9AA7B8', { roughness: 0.8 }));
  groups.push(v6BoxGroup('tolerance_pin', [0.012, 0.010, 0], [0.006 - gap, 0.006, 0.006 - gap], '#F28C28', { roughness: 0.6 }));
  const model = v6ModelFromGroups('Tolerance Test ' + round(clearanceMm || 0.2, 2) + 'mm', groups);
  model.coupon = { type: 'tolerance', clearance_mm: round((clearanceMm || 0.2), 2) };
  return model;
}

function v6HingeCoupon(clearanceMm) {
  const gap = clamp(Number(clearanceMm) || 0.2, 0.05, 1.2) / 1000;
  const groups = [];
  groups.push(v6BoxGroup('hinge_plate', [0, 0.004, 0], [0.06, 0.008, 0.024], '#B8C2CF', { roughness: 0.85 }));
  groups.push(v6CylinderGroup('hinge_knuckle', [-0.018, 0.022, 0], 0.010, 0.028, 'z', '#9AA7B8', { segments: 20, roughness: 0.55 }));
  groups.push(v6CylinderGroup('hinge_pin', [-0.018, 0.022, 0], 0.010 - gap, 0.034, 'z', '#F28C28', { segments: 20, roughness: 0.45 }));
  groups.push(v6BoxGroup('hinge_leaf', [0.018, 0.022, 0], [0.024, 0.006, 0.024], '#B8C2CF', { roughness: 0.85 }));
  const model = v6ModelFromGroups('Print-in-Place Hinge ' + round(clearanceMm || 0.2, 2) + 'mm', groups);
  model.coupon = { type: 'hinge', clearance_mm: round((clearanceMm || 0.2), 2) };
  return model;
}

function v6SupportModel(model, maxSupports) {
  const supports = [];
  const b = model.bounds;
  let count = 0;
  const cap = clamp(Math.round(Number(maxSupports) || 40), 1, 120);
  for (const g of model.groups) {
    for (let t = 0; t < g.indices.length; t += 3) {
      if (count >= cap) break;
      const ia = g.indices[t] * 3, ib = g.indices[t + 1] * 3, ic = g.indices[t + 2] * 3;
      const a = [g.positions[ia], g.positions[ia + 1], g.positions[ia + 2]];
      const bb = [g.positions[ib], g.positions[ib + 1], g.positions[ib + 2]];
      const c = [g.positions[ic], g.positions[ic + 1], g.positions[ic + 2]];
      const n = vNorm(vCross(vSub(bb, a), vSub(c, a)));
      if (n[1] > -0.55) continue;
      const cx = (a[0] + bb[0] + c[0]) / 3;
      const cy = (a[1] + bb[1] + c[1]) / 3;
      const cz = (a[2] + bb[2] + c[2]) / 3;
      if (cy <= b.min[1] + 0.01) continue;
      const h = cy - b.min[1];
      const mesh = new Mesh('support');
      addCylinder(mesh, [cx, b.min[1] + h / 2, cz], Math.max(0.0012, b.size[0] * 0.004), h, 'y', 8);
      supports.push({
        name: 'support', color: '#7A828E', metallic: 0, roughness: 0.9, emissive: 0, alpha: 1,
        positions: mesh.pos.slice(), normals: mesh.nrm.slice(), indices: mesh.idx.slice()
      });
      count++;
    }
    if (count >= cap) break;
  }
  if (!supports.length) return null;
  const out = v6ModelFromGroups(model.name + ' Supports', supports);
  out.support_count = supports.length;
  return out;
}

function v6SplitColorModels(model) {
  const byColor = new Map();
  for (const g of model.groups) {
    if (!g.indices.length) continue;
    const key = String(g.color || '#B8C2CF').toUpperCase();
    if (!byColor.has(key)) byColor.set(key, []);
    byColor.get(key).push(g);
  }
  const out = [];
  for (const [color, groups] of byColor) {
    const m = v6ModelFromGroups(model.name + ' ' + color, groups.map((g) => v5CloneGroup(g)));
    m.color_key = color;
    out.push(m);
  }
  return out;
}

async function toolPrintPro(args, io) {
  const a = args || {};
  const loaded = await v6Load(a, io);
  const src = loaded.model;
  const dir = resolveOutDir(a.out_dir, defaultExportDir(src));
  const fin = await v6Finish(io, a, src, 'printpro', {
    source: loaded.source, print: analyzePrintModel(src)
  });
  const wallMm = v6Num(a.wall_mm, 1.2, 0.4, 8);
  const clearanceMm = v6Num(a.clearance_mm, 0.2, 0.05, 1.2);
  const mm = impScaleModel(src, 1000);
  const files = fin.files;
  files.print_stl = await writeBinary(io, dir + '/model-print.stl', exportSTL(mm));
  const report = { format: 'blender-forge-printpro', version: 1, plugin_version: PLUGIN_VERSION, name: src.name, created_at: timestamp() };
  report.analysis = analyzePrintModel(src);
  report.wall_mm = wallMm;
  report.clearance_mm = clearanceMm;

  let hollow = null;
  if (a.hollow !== false) {
    hollow = v6HollowModel(src, wallMm / 1000, a.drain_holes == null ? 2 : a.drain_holes);
    files.hollow_stl = await writeBinary(io, dir + '/model-hollow.stl', exportSTL(impScaleModel(hollow, 1000)));
    files.hollow_glb = await writeBinary(io, dir + '/model-hollow.glb', exportGLB(hollow));
    report.hollow = hollow.hollow;
  }

  let supports = null;
  if (a.supports !== false) {
    supports = v6SupportModel(src, a.max_supports);
    if (supports) {
      files.supports_stl = await writeBinary(io, dir + '/supports.stl', exportSTL(impScaleModel(supports, 1000)));
      files.supports_glb = await writeBinary(io, dir + '/supports.glb', exportGLB(supports));
      report.supports = { count: supports.support_count };
    }
  }

  let tolerance = null;
  if (a.test_coupon !== false) {
    tolerance = v6ToleranceCoupon(clearanceMm);
    files.tolerance_stl = await writeBinary(io, dir + '/tolerance-test.stl', exportSTL(impScaleModel(tolerance, 1000)));
    report.tolerance = tolerance.coupon;
    const hinge = v6HingeCoupon(clearanceMm);
    files.hinge_stl = await writeBinary(io, dir + '/hinge-test.stl', exportSTL(impScaleModel(hinge, 1000)));
    report.hinge = hinge.coupon;
  }

  const colors = v6SplitColorModels(mm);
  if (colors.length > 1) {
    const colorFiles = {};
    for (let i = 0; i < colors.length; i++) {
      const c = colors[i];
      const f = dir + '/colors/' + String(i + 1).padStart(2, '0') + '-' + slugify(c.color_key) + '.stl';
      await writeBinary(io, f, exportSTL(c));
      colorFiles[c.color_key] = f;
    }
    files.colors_json = await v6WriteJson(io, dir + '/colors.json', { format: 'blender-forge-colors', version: 1, colors: colorFiles });
    report.colors = colorFiles;
  }

  const bed = p50BedLayout(src, { bed_x: a.bed_x, bed_z: a.bed_y || a.bed_z, gap: a.bed_gap });
  files.bed_3mf = await writeBinary(io, dir + '/bed-layout.3mf', export3MF(bed));
  files.bed_stl = await writeBinary(io, dir + '/bed-layout.stl', exportSTL(bed));
  files.bed_json = await v6WriteJson(io, dir + '/bed-layout.json', {
    format: 'blender-forge-bed', version: 1,
    bed: bed.layout ? bed.layout.bed : null,
    gap: bed.layout ? bed.layout.gap : null,
    fits: bed.layout ? bed.layout.fits : null,
    parts: bed.layout ? bed.layout.parts : []
  });
  report.bed = bed.layout;
  try {
    const still = rRenderStills(bed, { width: 800, height: 640, view: 'top', ss: 1, background: 'studio', shadow: true });
    files.bed_png = await writeBinary(io, dir + '/bed-preview.png', rEncodePNG(still.width, still.height, still.views[0].pixels));
  } catch (e) { /* optional */ }

  if (a.print_in_place && src.groups.length > 1) {
    const groups = [];
    const gap = clearanceMm / 1000;
    let offset = 0;
    for (const g of src.groups) {
      const c = v5CloneGroup(g);
      for (let i = 0; i < c.positions.length; i += 3) c.positions[i] += offset;
      groups.push(c);
      offset += g.indices.length ? src.bounds.size[0] * 0.15 + gap : 0;
    }
    const pip = v6ModelFromGroups(src.name + ' (print in place)', groups);
    files.print_in_place_3mf = await writeBinary(io, dir + '/print-in-place.3mf', export3MF(impScaleModel(pip, 1000)));
    report.print_in_place = { clearance_mm: clearanceMm, groups: groups.length };
  }

  files.printpro_python = await writeText(io, dir + '/printpro.py', [
    'import bpy, os',
    '# Blender Forge print helper: exact hollow + drain holes via modifiers.',
    'base = os.path.dirname(os.path.abspath(__file__))',
    'glb = os.path.join(base, "model.glb")',
    'bpy.ops.import_scene.gltf(filepath=glb)',
    'obj = bpy.context.selected_objects[0] if bpy.context.selected_objects else bpy.context.active_object',
    'if obj:',
    '    mod = obj.modifiers.new("ForgeHollow", "SOLIDIFY")',
    '    mod.thickness = -' + String(wallMm / 1000),
    '    mod.offset = 1',
    '    print("Hollow modifier added:", obj.name)',
    'print("For exact drain holes use a boolean cylinder at the bottom.")',
    ''
  ].join('\n'));
  files.printpro_json = await v6WriteJson(io, dir + '/printpro.json', report);
  files.readme_print = await writeText(io, dir + '/README-PRINT.txt', [
    'BLENDER FORGE — 3D PRINT PRO',
    '='.repeat(48), '',
    'Model      : ' + src.name,
    'Triangles  : ' + src.triangles,
    'Wall       : ' + wallMm + ' mm',
    'Clearance  : ' + clearanceMm + ' mm',
    'Overhang   : ' + report.analysis.overhang_pct + '%',
    '', 'FILES',
    '  model-print.stl      Solid model in millimetres.',
    '  model-hollow.stl     Double-walled hollow model with drain holes.',
    '  supports.stl         Suggested support pillars under overhangs.',
    '  tolerance-test.stl   Clearance coupon (' + clearanceMm + ' mm).',
    '  hinge-test.stl       Print-in-place hinge coupon.',
    '  bed-layout.3mf       Multi-part bed packing.',
    '  colors/              One STL per material colour.',
    '', 'Generated by Blender Forge v' + PLUGIN_VERSION + ' on ' + timestamp(), ''
  ].join('\n'));
  return v6Result('blender_printpro', src, fin, {
    printpro: {
      wall_mm: wallMm, clearance_mm: clearanceMm, analysis: report.analysis,
      hollow: report.hollow || null, supports: report.supports || null,
      tolerance: report.tolerance || null, hinge: report.hinge || null,
      bed: report.bed || null, colors: report.colors || null
    }
  }, [
    'Print model-print.stl for a solid print, or model-hollow.stl for a lightweight shell.',
    'Print tolerance-test.stl and hinge-test.stl first to calibrate your printer clearance.',
    'bed-layout.3mf opens in PrusaSlicer/Cura/Bambu Studio with parts already arranged.'
  ]);
}
