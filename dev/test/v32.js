'use strict';
/* v9.1.0 skill bundle tests: 32 upstream Blender Agent Skills, their
   frontmatter/detail files, the 48-skill count and the MIT notices. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const PLUGIN = path.join(__dirname, '..', '..', 'blender-forge');
const SKILLS = path.join(PLUGIN, 'skills');

const UPSTREAM = [
  'blender-addon-development', 'blender-animation', 'blender-asset-qa',
  'blender-camera-framing', 'blender-character-rigging', 'blender-clothing',
  'blender-compositing', 'blender-core', 'blender-environment-kits',
  'blender-export-pipelines', 'blender-facial-shapekeys', 'blender-game-optimization',
  'blender-gaussian-splats', 'blender-geometry-nodes', 'blender-hair-grooming',
  'blender-hardsurface-modeling', 'blender-interchange-qa', 'blender-lighting-lookdev',
  'blender-pbr-materials', 'blender-pipeline-automation', 'blender-rendering',
  'blender-retopology-uv', 'blender-scene-setup', 'blender-sculpting',
  'blender-simulation', 'blender-stylized-npr', 'blender-texture-baking',
  'blender-texturing', 'blender-time-of-day', 'blender-video-editing',
  'blender-weather-fx', 'blender-workflow-recipes',
];

function walk(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, base, out);
    else if (entry.isFile()) out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

const publicManifest = JSON.parse(fs.readFileSync(path.join(PLUGIN, 'manifest.json'), 'utf8'));
const meta = JSON.parse(fs.readFileSync(path.join(PLUGIN, 'plugin.json'), 'utf8'));
const full = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8'));

// ---- 1. release metadata is unchanged apart from the version/skills
assert.equal(publicManifest.version, '9.1.0');
assert.equal(meta.version, '9.1.0');
assert.equal(full.version, '9.1.0');
assert.equal(publicManifest.tool_count, 8);
assert.equal(publicManifest.action_count, 98);
assert.equal(publicManifest.mcp_tools.length, 8);
assert.equal(full.tool_count, 98);
assert.equal(full.mcp_tools.length, 98);
assert.equal(meta.toolCount, 8);
assert.equal(meta.actionCount, 98);
assert(publicManifest.description.includes('32'));
assert(publicManifest.description.includes('skills'));

// ---- 2. 48 top-level skills: 16 Forge + 32 upstream
const files = fs.readdirSync(SKILLS).filter((f) => f.endsWith('.md')).sort();
assert.equal(files.length, 48, '48 top-level skills: ' + files.join(', '));
assert.equal(new Set(files).size, files.length, 'duplicate skill names');
for (const name of UPSTREAM) assert(files.includes(name + '.md'), 'missing ' + name);

// ---- 3. frontmatter, MIT licence and detail folders for every upstream skill
let detailTotal = 0;
for (const name of UPSTREAM) {
  const file = path.join(SKILLS, name + '.md');
  const text = fs.readFileSync(file, 'utf8');
  const front = /^---\n([\s\S]*?)\n---\n/.exec(text);
  assert(front, 'frontmatter ' + name);
  assert(new RegExp('^name: ' + name + '$', 'm').test(front[1]), 'name ' + name);
  assert(/^description: .{40,}/m.test(front[1]), 'description ' + name);
  assert(/^license: MIT$/m.test(front[1]), 'licence ' + name);
  assert(/^  author: blender-agent-skills$/m.test(front[1]), 'author ' + name);
  assert(/^  version: "2\.0\.0"$/m.test(front[1]), 'version ' + name);

  const dir = path.join(SKILLS, name);
  assert(fs.statSync(dir).isDirectory(), 'detail folder ' + name);
  assert(!fs.existsSync(path.join(dir, 'SKILL.md')), 'SKILL.md should live at top level: ' + name);
  const details = walk(dir);
  detailTotal += details.length;
  assert(details.length > 0, 'detail files ' + name);
  assert(details.length < 200, 'detail file budget ' + name);
  for (const rel of details) assert(rel.split('/').every((p) => p && p !== '.' && p !== '..'), 'safe path ' + rel);
}

// ---- 4. spot-check the files the guides link to
const required = [
  'blender-core/scripts/run_in_blender.py',
  'blender-core/references/api-changes-5x.md',
  'blender-core/references/bpy-patterns.md',
  'blender-core/agents/openai.yaml',
  'blender-addon-development/assets/addon_template/blender_manifest.toml',
  'blender-asset-qa/agents/openai.yaml',
  'blender-workflow-recipes/agents/openai.yaml',
];
for (const rel of required) assert(fs.existsSync(path.join(SKILLS, rel)), rel);

// ---- 5. MIT attribution is packaged next to the skills
const notice = fs.readFileSync(path.join(PLUGIN, 'THIRD_PARTY_NOTICES.md'), 'utf8');
assert(notice.includes('EL4CTEO/blender-skills'));
assert(notice.includes('Blender Agent Skills v2.0.0'));
assert(notice.includes('MIT License'));
assert(notice.includes('Copyright (c) 2026 EL4CTEO'));
for (const name of UPSTREAM) assert(notice.includes('`' + name + '`'), 'notice lists ' + name);

const licence = fs.readFileSync(path.join(SKILLS, 'LICENSE-blender-agent-skills.txt'), 'utf8');
assert(licence.includes('EL4CTEO/blender-skills'));
assert(licence.includes('MIT License'));
assert(licence.includes('Copyright (c) 2026 EL4CTEO'));

// ---- 6. the loader must see exactly the 48 top-level names, not notices
assert(!files.includes('LICENSE-blender-agent-skills.md'), 'licence must not be a skill');
assert(!files.some((f) => /^(README|LICENSE|THIRD_PARTY)/i.test(f)), 'notice files must not be skills');

console.log('ALL v9.1.0 SKILL TESTS PASSED — 32 upstream skills, ' + detailTotal + ' detail files, 48 skills total, MIT notices');
