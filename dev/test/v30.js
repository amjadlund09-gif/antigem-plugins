'use strict';
/* v8 gateway tests: 8 exposed MCP tools (6 category hubs + discovery +
   legacy call) covering 98 actions, with progressive schema disclosure. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const forge = require('../worker.js');

const ROOT = path.join(__dirname, 'out-v8');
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
  const PLUGIN = path.join(__dirname, '..', '..', 'blender-forge');
  const publicManifest = JSON.parse(fs.readFileSync(path.join(PLUGIN, 'manifest.json'), 'utf8'));
  const meta = JSON.parse(fs.readFileSync(path.join(PLUGIN, 'plugin.json'), 'utf8'));
  const full = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8'));
  const groupDoc = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tool-groups.json'), 'utf8'));

  // ---- 1. public surface is 8 tools, full catalog is 98 actions
  assert.equal(publicManifest.version, '9.0.0');
  assert.equal(publicManifest.tool_count, 8);
  assert.equal(publicManifest.mcp_tools.length, 8);
  assert.equal(publicManifest.action_count, 98);
  assert.equal(meta.version, '9.0.0');
  assert.equal(meta.toolCount, 8);
  assert.equal(meta.actionCount, 98);
  assert.equal(full.version, '9.0.0');
  assert.equal(full.tool_count, 98);
  assert.equal(full.mcp_tools.length, 98);
  assert(meta.description.includes('8 MCP tools'));
  assert(meta.description.includes('98 actions'));

  const exposed = publicManifest.mcp_tools.map((t) => t.name);
  assert.deepEqual(exposed, [
    'blender_core', 'blender_studio', 'blender_game',
    'blender_print', 'blender_scene', 'blender_anime_studio',
    'blender_tools', 'blender_call'
  ]);
  for (const registry of ['marketplace.json', '.claude-plugin/marketplace.json', 'antigem-plugins.json']) {
    const entry = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', registry), 'utf8')).plugins[0];
    assert.deepEqual(entry.tools, exposed, registry + ' tools mirror the manifest');
    assert.equal(entry.toolCount, 8, registry + ' toolCount');
    assert.equal(entry.actionCount, 98, registry + ' actionCount');
  }
  const legacy = full.mcp_tools.map((t) => t.name);
  for (const name of legacy) {
    assert(!exposed.includes(name), 'legacy tool must not be exposed: ' + name);
  }

  // ---- 2. context savings: public manifest is tiny, full catalog is not
  const publicBytes = Buffer.byteLength(JSON.stringify(publicManifest));
  const fullBytes = Buffer.byteLength(JSON.stringify(full));
  assert(publicBytes < 15000, 'public manifest too large: ' + publicBytes);
  assert(publicBytes < fullBytes * 0.08, `public ${publicBytes} vs full ${fullBytes}`);
  const approxTokens = Math.round(publicBytes / 4);
  assert(approxTokens < 4000, 'approx tool tokens too high: ' + approxTokens);

  // ---- 3. every legacy action appears exactly once in a hub enum
  const allAssigned = [];
  const actionNames = [];
  for (const group of groupDoc.groups) {
    for (const tool of group.tools) {
      assert(legacy.includes(tool), tool);
      assert(!allAssigned.includes(tool), 'duplicate action ' + tool);
      allAssigned.push(tool);
    }
  }
  assert.equal(allAssigned.length, 98);
  assert.deepEqual(new Set(allAssigned), new Set(legacy));
  for (const hub of publicManifest.mcp_tools.slice(0, 6)) {
    const names = hub.inputSchema.properties.tool.enum;
    for (const n of names) {
      assert(!actionNames.includes(n), 'duplicate action name: ' + n);
      actionNames.push(n);
    }
  }
  assert.equal(actionNames.length, 98);

  // ---- 4. discovery: categories, action list, full schema, search
  let res = await forge.runTool('blender_tools', {});
  assert.equal(res.success, true);
  assert.equal(res.categories.length, 6);
  assert.equal(res.actions, 98);
  assert.equal(res.exposed_tools, 8);

  res = await forge.runTool('blender_tools', { category: 'core' });
  assert.equal(res.success, true);
  assert.equal(res.category, 'core');
  assert.equal(res.hub, 'blender_core');
  assert.equal(res.actions.length, 19);
  assert(res.actions.some((a) => a.action === 'model'));

  res = await forge.runTool('blender_tools', { category: 'core', tool: 'model' });
  assert.equal(res.success, true);
  assert.equal(res.legacy_tool, 'blender_model');
  assert(res.parameters.prompt);
  assert(res.parameters.kind);
  assert(res.call.tool === 'blender_core');
  assert(res.call.arguments.tool === 'model');

  res = await forge.runTool('blender_tools', { query: 'anime tree' });
  assert.equal(res.success, true);
  assert(res.results.length > 0);
  assert(res.results.some((r) => r.category === 'anime'));

  res = await forge.runTool('blender_tools', { category: 'core', tool: 'nope' });
  assert.equal(res.success, false);
  assert.match(res.error, /Unknown Core action/);

  // ---- 5. hub dispatch, top-level params, nested args, no-action help
  res = await forge.runTool('blender_core', {
    tool: 'model', prompt: 'a red cube', out_dir: path.join(ROOT, 'hub')
  }, io);
  assert.equal(res.success, true);
  assert.equal(res.model.name, 'Red Cube');
  assert(fs.existsSync(res.files.glb));
  const hubScene = res.files.scene_json;

  res = await forge.runTool('blender_core', { tool: 'catalog' }, io);
  assert.equal(res.success, true);
  assert(res.models && res.formats);

  res = await forge.runTool('blender_core', {}, io);
  assert.equal(res.success, true);
  assert.equal(res.category, 'core');

  res = await forge.runTool('blender_studio', {
    tool: 'paint', args: { model_path: hubScene, material: 'gold' }
  }, io);
  assert.equal(res.success, true);

  // ---- 6. compatibility escape hatch + direct legacy handler
  res = await forge.runTool('blender_call', {
    tool: 'blender_model', args: { prompt: 'a blue sphere', out_dir: path.join(ROOT, 'legacy') }
  }, io);
  assert.equal(res.success, true);
  assert.equal(res.model.name, 'Blue Sphere');

  res = await forge.runTool('blender_call', { tool: 'blender_tools', args: {} });
  assert.equal(res.success, true);
  assert.equal(res.categories.length, 6);

  res = await forge.runTool('blender_call', { tool: 'blender_nope', args: {} });
  assert.equal(res.success, false);
  assert.match(res.error, /Unknown Blender Forge tool/);

  res = await forge.runTool('blender_model', { prompt: 'a green cube', out_dir: path.join(ROOT, 'direct') }, io);
  assert.equal(res.success, true);
  assert.equal(res.model.name, 'Green Cube');

  // ---- 7. invalid hub action returns a helpful list, not a crash
  res = await forge.runTool('blender_scene', { tool: 'nope' }, io);
  assert.equal(res.success, false);
  assert(res.available.length === 22);
  assert(res.available.includes('character'));

  console.log(`ALL v9.0.0 TESTS PASSED — 8 exposed tools / 98 actions, public ${publicBytes} B (~${approxTokens} tok), full ${fullBytes} B`);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
