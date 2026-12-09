/* ===== 58-gateway.js ===== */

/* Progressive tool gateway (v8). The MCP surface is 6 category hubs plus
   blender_tools (schema discovery) and blender_call (legacy compatibility).
   All 90 real handlers stay in the worker and are reached on demand, so the
   model only sees a few tool descriptions until it asks for a specific one. */

const FORGE_PUBLIC_TOOL_NAMES = [
  'blender_core', 'blender_studio', 'blender_game',
  'blender_print', 'blender_scene', 'blender_anime',
  'blender_tools', 'blender_call'
];

const FORGE_HUB_BY_NAME = Object.create(null);
for (const g of FORGE_TOOL_GROUPS) FORGE_HUB_BY_NAME[g.tool] = g;

function forgeActionName(tool) {
  return String(tool || '')
    .replace(/^blender_/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[-\s]+/g, '_')
    .toLowerCase();
}

function forgeShort(text, max) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  const n = max || 180;
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  const stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('; '));
  return (stop > n * 0.55 ? cut.slice(0, stop + 1) : cut.replace(/\s+\S*$/, '') + '…');
}

function forgeGroupList() {
  return FORGE_TOOL_GROUPS.map((g) => ({
    category: g.id,
    hub: g.tool,
    label: g.label,
    actions: g.actions.length,
    summary: g.summary,
    when: g.when
  }));
}

function forgeFindGroup(value) {
  const s = String(value == null ? '' : value).trim();
  if (!s) return null;
  return FORGE_TOOL_GROUPS.find((g) => g.id === s || g.tool === s || g.label.toLowerCase() === s.toLowerCase()) || null;
}

function forgeResolveAction(group, value) {
  const raw = String(value == null ? '' : value).trim();
  if (!raw) return null;
  const candidates = [raw, forgeActionName(raw), raw.replace(/^blender_/, '')];
  for (const c of candidates) {
    const hit = group.actions.find((a) => a.name === c || a.tool === c || a.tool === 'blender_' + c);
    if (hit) return hit;
  }
  return null;
}

function forgeFindGlobalAction(value) {
  const raw = String(value == null ? '' : value).trim();
  if (!raw) return null;
  const key = forgeActionName(raw);
  for (const g of FORGE_TOOL_GROUPS) {
    const hit = forgeResolveAction(g, raw) || g.actions.find((a) => a.name === key);
    if (hit) return { group: g, action: hit };
  }
  return null;
}

function forgeSchemaFor(tool) {
  const spec = FORGE_TOOL_SPECS[tool] || {};
  return {
    description: spec.description || '',
    parameters: spec.properties || {},
    required: spec.required || []
  };
}

function forgeSearch(query, limit) {
  const q = String(query || '').toLowerCase().trim();
  if (!q) return [];
  const words = q.split(/\s+/).filter(Boolean);
  const out = [];
  for (const g of FORGE_TOOL_GROUPS) {
    for (const a of g.actions) {
      const spec = FORGE_TOOL_SPECS[a.tool] || {};
      const hay = (a.name + ' ' + a.tool + ' ' + g.label + ' ' + g.summary + ' ' + (spec.description || '')).toLowerCase();
      let score = 0;
      for (const w of words) {
        if (hay.includes(w)) score += a.name.includes(w) || a.tool.includes(w) ? 3 : 1;
      }
      if (score) out.push({ score, category: g.id, hub: g.tool, action: a.name, tool: a.tool, summary: forgeShort(spec.description, 140) });
    }
  }
  out.sort((a, b) => b.score - a.score || a.action.localeCompare(b.action));
  return out.slice(0, limit || 12).map(({ score, ...rest }) => rest);
}

function forgeCatalog(input) {
  const args = input || {};
  const query = args.query || args.q || args.search;
  if (query) {
    const results = forgeSearch(query, 12);
    return {
      success: true,
      query: String(query),
      matches: results.length,
      results,
      hint: results.length ? 'Call the hub with { tool: "<action>", ...params }, or blender_tools({ category, tool }) for the full schema.' : 'No match. Call blender_tools with no arguments to list all categories.'
    };
  }

  if (args.pack && typeof v9PackInfo === 'function') {
    const packInfo = v9PackInfo(args.pack);
    if (!args.category && !args.tool) return v9PackCatalog(args.pack);
    if (args.tool) {
      const hit = packInfo.actions.find((x) => x.action === forgeActionName(args.tool) || x.legacy_tool === args.tool);
      if (hit) return forgeCatalog({ category: hit.category, tool: hit.action });
    }
  }

  const group = forgeFindGroup(args.category || args.group || args.pack);
  const actionValue = args.tool || args.action || args.name;

  if (group && actionValue) {
    const action = forgeResolveAction(group, actionValue);
    if (!action) {
      return {
        success: false,
        error: `Unknown ${group.label} action: ${actionValue}`,
        category: group.id,
        hub: group.tool,
        available: group.actions.map((a) => a.name)
      };
    }
    const schema = forgeSchemaFor(action.tool);
    return {
      success: true,
      category: group.id,
      hub: group.tool,
      action: action.name,
      legacy_tool: action.tool,
      description: schema.description,
      parameters: schema.parameters,
      required: schema.required,
      call: { tool: group.tool, arguments: { tool: action.name } },
      note: 'Pass the parameters at the top level next to tool, or inside args. Example: ' + group.tool + '({ "tool": "' + action.name + '", "prompt": "..." })'
    };
  }

  if (group) {
    return {
      success: true,
      category: group.id,
      hub: group.tool,
      label: group.label,
      summary: group.summary,
      when: group.when,
      actions: group.actions.map((a) => {
        const spec = FORGE_TOOL_SPECS[a.tool] || {};
        return {
          action: a.name,
          legacy_tool: a.tool,
          summary: forgeShort(spec.description, 150),
          required: spec.required || []
        };
      }),
      hint: 'Call blender_tools({ category: "' + group.id + '", tool: "<action>" }) for the full parameter schema, then call ' + group.tool + '({ tool: "<action>", ...params }).'
    };
  }

  if (actionValue) {
    const found = forgeFindGlobalAction(actionValue);
    if (found) return forgeCatalog({ category: found.group.id, tool: found.action.name });
    return { success: false, error: `Unknown action: ${actionValue}`, results: forgeSearch(actionValue, 8) };
  }

  return {
    success: true,
    plugin: 'Blender Forge',
    version: PLUGIN_VERSION,
    exposed_tools: FORGE_PUBLIC_TOOL_NAMES.length,
    actions: FORGE_TOOL_SPECS ? Object.keys(FORGE_TOOL_SPECS).length : 0,
    categories: forgeGroupList(),
    usage: [
      '1. Pick a category and call blender_tools({ category: "core" }) to see its actions.',
      '2. Call blender_tools({ category: "core", tool: "model" }) for the full parameter schema.',
      '3. Call the hub: blender_core({ tool: "model", prompt: "a red car" }).',
      'blender_call({ tool: "blender_model", args: { ... } }) also works for legacy skill examples.'
    ]
  };
}

async function forgeRunHub(name, input, io) {
  const group = FORGE_HUB_BY_NAME[name];
  if (!group) throw new Error('Unknown Blender Forge hub: ' + name);
  const args = input || {};
  const selector = args.tool || args.action_name || args.actionName;
  if (!selector) return forgeCatalog({ category: group.id });

  const action = forgeResolveAction(group, selector);
  if (!action) {
    return {
      success: false,
      error: `Unknown ${group.label} action: ${selector}`,
      category: group.id,
      hub: group.tool,
      available: group.actions.map((a) => a.name),
      hint: 'Call blender_tools({ category: "' + group.id + '" }) to list actions.'
    };
  }

  let params = {};
  if (typeof args.args === 'string') {
    try { params = JSON.parse(args.args); } catch (e) { throw new Error('args must be a JSON object: ' + e.message); }
  } else if (args.args && typeof args.args === 'object' && !Array.isArray(args.args)) {
    params = { ...args.args };
  } else if (args.args != null) {
    throw new Error('args must be an object');
  }
  for (const [k, v] of Object.entries(args)) {
    if (k === 'tool' || k === 'args') continue;
    params[k] = v;
  }
  return await runTool(action.tool, params, io);
}

async function forgeCall(input, io) {
  const args = input || {};
  let name = String(args.tool || args.name || args.tool_name || '').trim();
  if (!name) throw new Error('blender_call needs a tool name, e.g. {"tool":"blender_model","args":{...}}');
  if (name === 'blender_call') throw new Error('blender_call cannot call itself');
  let params = args.args == null ? (args.parameters == null ? {} : args.parameters) : args.args;
  if (typeof params === 'string') {
    try { params = JSON.parse(params); } catch (e) { throw new Error('args must be a JSON object: ' + e.message); }
  }
  if (!params || typeof params !== 'object' || Array.isArray(params)) throw new Error('args must be an object');
  const known = name === 'blender_tools' || !!FORGE_HUB_BY_NAME[name] || !!(FORGE_TOOL_SPECS && FORGE_TOOL_SPECS[name]);
  if (!known) {
    return {
      success: false,
      error: 'Unknown Blender Forge tool: ' + name,
      matches: forgeSearch(name, 8),
      hint: 'Call blender_tools() to list categories, or blender_tools({ query: "' + name + '" }).'
    };
  }
  if (name === 'blender_tools') return forgeCatalog(params);
  return await runTool(name, params, io);
}
