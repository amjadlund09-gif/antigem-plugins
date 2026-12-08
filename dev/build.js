#!/usr/bin/env node
/* Blender Forge build: src/*.js (sorted) -> worker.js.  Usage: node build.js */
'use strict';
const fs = require('fs');
const path = require('path');
const root = __dirname;
const srcDir = path.join(root, 'src');
const files = fs.readdirSync(srcDir).filter((f) => f.endsWith('.js')).sort();
const out = files.map((f) => fs.readFileSync(path.join(srcDir, f), 'utf8')).join('');
fs.writeFileSync(path.join(root, 'worker.js'), out);
console.log('worker.js built from ' + files.length + ' modules, ' + out.length + ' bytes');

/* ---- manifest: merge v5 tool specs, minify ---- */
const specs = require('./tools-v5.js').concat(require('./tools-v6.js')).concat(require('./tools-v7.js'));
const mf = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
const have = new Set(mf.mcp_tools.map((t) => t.name));
for (const t of specs) {
  const entry = { name: t.name, description: t.description, inputSchema: { type: 'object', additionalProperties: true, properties: t.properties || {} } };
  if (t.required) entry.inputSchema.required = t.required;
  const i = mf.mcp_tools.findIndex((x) => x.name === t.name);
  if (i >= 0) mf.mcp_tools[i] = entry; else mf.mcp_tools.push(entry);
}
const pj = JSON.parse(fs.readFileSync(path.join(root, 'plugin.json'), 'utf8'));
mf.version = '7.1.2';
mf.description = pj.description;
mf.tool_count = mf.mcp_tools.length;
fs.writeFileSync(path.join(root, 'manifest.json'), JSON.stringify(mf));
pj.version = '7.1.2';
fs.writeFileSync(path.join(root, 'plugin.json'), JSON.stringify(pj, null, 2));
console.log('manifest.json: ' + mf.mcp_tools.length + ' tools, ' + fs.statSync(path.join(root, 'manifest.json')).size + ' bytes');

/* ---- schema patches for existing tools (new kinds / options) ---- */
{
  const mf2 = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  const newKinds = ['ladder', 'bridge', 'tower', 'boat', 'train'];
  for (const t of mf2.mcp_tools) {
    const props = t.inputSchema && t.inputSchema.properties;
    if (!props) continue;
    if (props.kind && Array.isArray(props.kind.enum)) for (const k of newKinds) if (!props.kind.enum.includes(k)) props.kind.enum.push(k);
    if (t.name === 'blender_model' || t.name === 'blender_text3d') {
      props.options = { type: 'object', description: 'Kind options, e.g. bridge {style:"suspension"|"beam"|"arch", length}, tower {style:"castle"|"lighthouse"|"clock", height}, boat {style:"sail"|"motor", length}, train {style:"steam"|"diesel", coaches}, ladder {height, material}.' };
      props.font = { type: 'string', description: 'Text font: pixel, pixel-bevel, stroke, bold, round, italic, neon, block.' };
      if (!props.bevel) props.bevel = { type: 'number', description: 'Bevel amount.' };
    }
  }
  fs.writeFileSync(path.join(root, 'manifest.json'), JSON.stringify(mf2));
}
