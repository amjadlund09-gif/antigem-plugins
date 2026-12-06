'use strict';
const fs = require('fs');
const path = require('path');
const forge = require('../worker.js');
const ROOT = path.join(__dirname, 'out-v27');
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

(async () => {
  const kinds = ['dog','cat','horse','bird','palm','cactus','rock','bush','flower','burger','pizza','cake','cupcake','sofa','bed','bookshelf','tvstand','axe','bow','hammer','mace','city','loft'];
  for (const kind of kinds) {
    const m = forge.buildModel({ prompt: 'a ' + kind, kind });
    if (!(m.triangles > 0)) throw new Error('no triangles for ' + kind);
    console.log('kind', kind, m.triangles, m.vertices, m.groups.length);
  }
  // options
  const bev = forge.buildModel({ prompt: 'a red cube', kind: 'cube', bevel: true });
  console.log('bevel', bev.triangles);
  const vox = forge.buildModel({ prompt: 'a red cube', kind: 'cube', voxel: 8 });
  console.log('voxel', vox.triangles, vox.voxel);
  const out = forge.buildModel({ prompt: 'a red cube', kind: 'cube', outline: true });
  console.log('outline', out.triangles, out.outline);
  const high = forge.buildModel({ prompt: 'a red cube', kind: 'cube', detail: 'high' });
  console.log('high', high.triangles);
  const low = forge.buildModel({ prompt: 'a red cube', kind: 'cube', detail: 'low' });
  console.log('low', low.triangles);
  const chibi = forge.buildModel({ prompt: 'a hero', kind: 'human', proportions: 'chibi', character: { cape: true, glasses: true } });
  console.log('chibi', chibi.triangles);
  const veh = forge.buildModel({ prompt: 'a pickup', kind: 'car', style: 'pickup', vehicle_options: { bullbar: true, roof_rack: true, wheel_style: 'offroad' } });
  console.log('vehicle', veh.triangles);
  const loft = forge.buildModel({ prompt: 'a vase', kind: 'loft' });
  console.log('loft', loft.triangles);
  const txt = forge.buildModel({ prompt: '3D text', kind: 'text3d', text: 'FORGE' });
  console.log('text', txt.triangles, txt.text);
  const mood = forge.buildModel({ prompt: 'a scary haunted house', kind: 'house', mood: 'auto' });
  console.log('mood', mood.spec.mood, mood.color, mood.spec.autoGrade);

  // exporters
  const car = forge.buildModel({ prompt: 'a red sports car', kind: 'car', style: 'sports' });
  const usda = forge.exportUSDA(car);
  console.log('usda', usda.length, usda.slice(0, 20));
  const usdz = forge.exportUSDZ(car);
  console.log('usdz', usdz.length, usdz[0], usdz[1]);
  const mc = forge.exportMinecraftModel(car);
  console.log('minecraft', mc.elements.length);
  const tmf = forge.export3MF(car);
  console.log('3mf', tmf.length, tmf[0], tmf[1]);
  const frames = [new Uint8Array(32 * 24 * 4).fill(200), new Uint8Array(32 * 24 * 4).fill(120)];
  const avi = forge.encodeAVI(frames, 32, 24, 10);
  console.log('avi', avi.length, String.fromCharCode(avi[0], avi[1], avi[2], avi[3]));

  // tools
  const t3d = await forge.runTool('blender_text3d', { text: 'HI', export_downloads: false, out_dir: '~/t3d' }, io);
  console.log('tool text3d', t3d.success, t3d.files);
  const world = await forge.runTool('blender_world', { size: 10, buildings: 3, trees: 5, rocks: 2, export_downloads: false, out_dir: '~/world' }, io);
  console.log('tool world', world.success, world.world);
  const pc = await forge.runTool('blender_papercraft', { model_path: '~/world/scene.json', out_dir: '~/pc' }, io);
  console.log('tool papercraft', pc.success, pc.papercraft);
  const print = await forge.runTool('blender_printcheck', { model_path: '~/world/scene.json', split_parts: true, bed_layout: true, multi_size: true, out_dir: '~/print' }, io);
  console.log('tool print', print.success, print.print.manifold, Object.keys(print.files));
  const doc = await forge.runTool('blender_meshdoctor', { model_path: '~/world/scene.json', out_dir: '~/doc' }, io);
  console.log('tool doctor', doc.success, doc.repair);
  const pass = await forge.runTool('blender_passport', { model_path: '~/world/scene.json', out_dir: '~/pass' }, io);
  console.log('tool passport', pass.success, pass.passport);
  const acc = await forge.runTool('blender_accessibility', { model_path: '~/world/scene.json', out_dir: '~/acc' }, io);
  console.log('tool access', acc.success, acc.accessibility.score);
  const prompts = await forge.runTool('blender_prompts', { mode: 'daily' }, io);
  console.log('tool prompts', prompts.success, prompts.daily.prompt);
  const q = await forge.runTool('blender_queue', { prompts: ['a red car', 'a blue robot'], out_dir: '~/queue' }, io);
  console.log('tool queue', q.success, q.count);
  const hist = await forge.runTool('blender_history', { action: 'list' }, io);
  console.log('tool history', hist.success, hist.count);
  console.log('ALL SMOKE OK');
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
