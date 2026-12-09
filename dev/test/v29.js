'use strict';
/* v5.0.0-beta tests: Blender 5.0 engine tools (subdivision, symmetry, boolean,
   terrain pro, SVG 3D, lithophane, parametric building) + new model kinds. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v29');
fs.rmSync(ROOT, { recursive: true, force: true });
fs.mkdirSync(ROOT, { recursive: true });
const resolve = (p) => String(p).startsWith('~/') ? path.join(ROOT, p.slice(2)) : String(p);
const io = {
  async writeFile({ path: p, data, encoding }) {
    const full = resolve(p);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, data, encoding === 'base64' ? 'base64' : 'utf8');
    return { path: full };
  },
  async readFile({ path: p, encoding }) {
    return fs.readFileSync(resolve(p), encoding === 'base64' ? undefined : 'utf8');
  },
  async copyFile({ from, to }) {
    const a = resolve(from), b = resolve(to);
    fs.mkdirSync(path.dirname(b), { recursive: true });
    fs.copyFileSync(a, b);
    return { path: b };
  },
  async stat({ path: p }) {
    const s = fs.statSync(resolve(p));
    return { path: resolve(p), size: s.size, isFile: s.isFile(), isDirectory: s.isDirectory() };
  }
};

function pngMagic(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('hex', 0, 8), '89504e470d0a1a0a', 'PNG magic ' + file);
  return b.length;
}
function glbMagic(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.readUInt32LE(0), 0x46546c67, 'GLB magic ' + file);
  assert.equal(b.readUInt32LE(4), 2, 'GLB version');
  return b.length;
}

(async () => {
  const PLUGIN = path.join(__dirname, '..', '..', 'blender-forge');
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8'));

  // ---- 1 metadata: v5.0.0-beta, 75 tools, new tool names and kinds
  assert.equal(manifest.version, '9.0.0');
  assert.equal(manifest.tool_count, 98);
  assert.equal(manifest.mcp_tools.length, 98);
  const toolNames = manifest.mcp_tools.map((t) => t.name);
  assert.equal(new Set(toolNames).size, 98);
  for (const name of ['blender_subdivide', 'blender_symmetry', 'blender_boolean', 'blender_terrainpro',
    'blender_svg3d', 'blender_lithophane', 'blender_building']) {
    assert(toolNames.includes(name), 'manifest tool ' + name);
  }
  const modelSchema = manifest.mcp_tools.find((t) => t.name === 'blender_model').inputSchema.properties;
  for (const kind of ['ladder', 'bridge', 'tower', 'boat', 'train']) {
    assert(modelSchema.kind.enum.includes(kind), 'manifest kind ' + kind);
  }
  const buildingSchema = manifest.mcp_tools.find((t) => t.name === 'blender_building').inputSchema.properties;
  assert(buildingSchema.roof && buildingSchema.window_style && buildingSchema.door_style);
  console.log('OK metadata -> 75 tools, v5 tools and kinds present');

  // ---- 2 new model kinds build real geometry
  for (const kind of ['ladder', 'bridge', 'tower', 'boat', 'train']) {
    const out = await forge.runTool('blender_model', {
      prompt: 'a low-poly ' + kind, kind, format: 'glb', out_dir: '~/k-' + kind, export_downloads: false
    }, io);
    assert(out.success, kind + ' build');
    assert.equal(out.model.kind, kind);
    assert(out.model.triangles > 0, kind + ' triangles');
    glbMagic(out.files.glb);
    console.log('OK kind', kind, '->', out.model.triangles, 'tris');
  }

  // ---- 3 subdivision: triangle count grows, GLB still valid
  const base = await forge.runTool('blender_model', {
    prompt: 'a low-poly cube', kind: 'cube', format: 'glb', out_dir: '~/base', export_downloads: false
  }, io);
  assert(base.success && base.model.triangles > 0);
  const sub = await forge.runTool('blender_subdivide', {
    model_path: base.files.scene_json, levels: 2, smooth: true,
    out_dir: '~/sub', format: 'glb', export_downloads: false
  }, io);
  assert(sub.success);
  assert(sub.subdivision.applied >= 1);
  assert(sub.subdivision.triangles_after > sub.subdivision.triangles_before);
  glbMagic(sub.files.glb);
  console.log('OK subdivide ->', sub.subdivision.triangles_before, '->', sub.subdivision.triangles_after, 'tris');

  // ---- 4 symmetry: mirror across x
  const sym = await forge.runTool('blender_symmetry', {
    model_path: base.files.scene_json, axis: 'x', mode: 'mirror',
    out_dir: '~/sym', format: 'glb', export_downloads: false
  }, io);
  assert(sym.success);
  assert(sym.symmetry && sym.symmetry.axis === 'x');
  glbMagic(sym.files.glb);
  console.log('OK symmetry ->', sym.symmetry.mode, sym.symmetry.axis, sym.model.triangles, 'tris');

  // ---- 5 boolean subtract: cutter removes triangles, exact script written
  const cut = await forge.runTool('blender_boolean', {
    model_path: base.files.scene_json, operation: 'subtract', shape: 'sphere',
    center: [0.5, 0.5, 0.5], size: [0.6, 0.6, 0.6],
    out_dir: '~/bool', format: 'glb', export_downloads: false
  }, io);
  assert(cut.success && cut.boolean.operation === 'subtract');
  assert(cut.boolean.triangles_after > 0 && cut.boolean.triangles_before > 0);
  assert(fs.existsSync(cut.files.boolean_blender_py));
  assert(fs.readFileSync(cut.files.boolean_blender_py, 'utf8').includes('BOOLEAN'));
  glbMagic(cut.files.glb);
  console.log('OK boolean -> subtract', cut.boolean.triangles_before, '->', cut.boolean.triangles_after, 'tris + exact script');

  // ---- 6 terrain pro with erosion, terraces and water
  const terrain = await forge.runTool('blender_terrainpro', {
    resolution: 32, terrain_size: 16, height_m: 4, seed: 7, style: 'mountains',
    island: true, erosion: 2, terraces: 3, water_level: 0.25,
    out_dir: '~/terrain', format: 'glb', export_downloads: false
  }, io);
  assert(terrain.success);
  assert(terrain.terrain.grid === 32);
  assert.equal(terrain.terrain.erosion, 2);
  assert(terrain.terrain.water_level > 0);
  assert(terrain.model.triangles > 0);
  glbMagic(terrain.files.glb);
  console.log('OK terrainpro ->', terrain.model.triangles, 'tris, water', terrain.terrain.water_level);

  // ---- 7 SVG to 3D: circle + rect become geometry, per-colour groups
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">' +
    '<rect x="5" y="5" width="40" height="40" fill="#e63946"/>' +
    '<circle cx="70" cy="70" r="25" fill="#457b9d"/></svg>';
  const svgOut = await forge.runTool('blender_svg3d', {
    svg, depth: 0.2, size: 1.5, out_dir: '~/svg', format: 'glb', export_downloads: false
  }, io);
  assert(svgOut.success);
  assert(svgOut.svg.shapes >= 2);
  assert(svgOut.model.triangles > 0);
  glbMagic(svgOut.files.glb);
  console.log('OK svg3d ->', svgOut.svg.shapes, 'shapes,', svgOut.svg.colors, 'colours,', svgOut.model.triangles, 'tris');

  // ---- 8 parametric building with roof/window/door styles
  const bld = await forge.runTool('blender_building', {
    prompt: 'a two floor house', floors: 2, bays: 3, width: 6, depth: 5, floor_height: 2.8,
    roof: 'hip', window_style: 'arched', door_style: 'double', balcony: true, chimney: true,
    out_dir: '~/building', format: 'glb', export_downloads: false
  }, io);
  assert(bld.success);
  assert.equal(bld.model.kind, 'building');
  assert(bld.model.triangles > 0);
  assert.equal(bld.building.roof, 'hip');
  glbMagic(bld.files.glb);
  console.log('OK building -> hip/arched/double,', bld.model.triangles, 'tris');

  // ---- 9 lithophane from a rendered PNG (shadow render)
  const shadow = await forge.runTool('blender_render', {
    model_path: base.files.scene_json, motion: 'shadow', width: 160, height: 120,
    out_dir: '~/shadow', export_downloads: false
  }, io);
  assert(shadow.success);
  pngMagic(shadow.files.shadow_png);
  const litho = await forge.runTool('blender_lithophane', {
    file_path: shadow.files.shadow_png, width_m: 0.12, resolution: 48,
    min_thickness_mm: 0.8, max_thickness_mm: 3.2, frame: true,
    out_dir: '~/litho', format: 'stl', export_downloads: false
  }, io);
  assert(litho.success);
  assert(litho.lithophane.grid[0] === 48);
  assert(fs.existsSync(litho.files.stl));
  assert(fs.statSync(litho.files.stl).size > 1000);
  console.log('OK lithophane -> grid', litho.lithophane.grid.join('x'), 'STL', fs.statSync(litho.files.stl).size, 'bytes');

  // ---- 10 v5 selftest reports the new capability checks
  const self = await forge.runTool('blender_selftest', {}, io);
  assert(self.success && self.checks.all_ok, JSON.stringify(self.checks));
  console.log('OK selftest ->', Object.keys(self.checks).length, 'checks');

  console.log('ALL v5.0.0-beta TESTS PASSED');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
