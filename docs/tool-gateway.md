# Blender Forge v8 — progressive MCP tool gateway

## Problem

v7 exposed all **90 MCP tools** in `manifest.json` at once. The serialized tool schemas were
**315,695 bytes**, roughly **79k tokens** at 4 bytes/token. Every model paid that cost before doing
any work, and smaller models could confuse similar tools (`blender_printcheck` vs `blender_printx`
vs `blender_printpro`) or call the wrong one.

## Design goals

1. A model should see a **small, stable tool surface** first.
2. It should load **one action's schema only when that action is needed**.
3. Group tools by **user job**, not by source file or version number.
4. Keep every existing capability, skill and automation working.
5. No network, no new dependency, no change to file output.

## Public surface (8 tools)

| Tool | Kind | Actions |
| --- | --- | ---: |
| `blender_core` | hub | 16 |
| `blender_studio` | hub | 23 |
| `blender_game` | hub | 10 |
| `blender_print` | hub | 15 |
| `blender_scene` | hub | 21 |
| `blender_anime_studio` | hub | 5 |
| `blender_tools` | discovery | — |
| `blender_call` | compatibility | — |

The six hubs are deliberately **job-shaped**:

- **Core** — create, import, render, inspect, help.
- **Studio** — animation, materials, presentation, batch packs.
- **Game** — LOD, bake, rig, retopo, platform export, validation.
- **Print & CAD** — print checks, supports, blueprints, booleans, subdivision, lithophane.
- **Scene & Characters** — worlds, levels, architecture, characters, vehicles, recipes.
- **Anime & Bridge** — anime 3D pack, toon, scatter, library, Blender Bridge.

`blender_anime_studio` is intentionally not called `blender_anime` because a legacy action already
uses that exact name; the gateway forbids collisions between hub names and action names.

## Progressive disclosure flow

```text
# 1. What categories exist?
blender_tools({})

# 2. What can Core do?
blender_tools({ category: "core" })

# 3. What parameters does model take?
blender_tools({ category: "core", tool: "model" })

# 4. Run it.
blender_core({ tool: "model", prompt: "a red sports car" })
```

A hub also accepts parameters inside `args`:

```text
blender_scene({ tool: "character", args: { action: "pose", prompt: "a knight" } })
```

This matters because some actions have their own `action` parameter; the hub selector is `tool`,
so the inner `action` is never overwritten.

If a hub is called without `tool`, it returns its category listing instead of failing — useful for
a model that is exploring.

## Discovery tool

`blender_tools` has three modes:

- **No arguments** — plugin version, 8 exposed tools, 98 actions, six categories, usage recipe.
- **`category`** — category summary plus each action's name, legacy tool, one-line summary and
  required parameter names.
- **`category` + `tool`** — full parameter schema for exactly one action, plus a ready call shape.
- **`query`** — free-text search over action names and descriptions, returning the owning category.

Only the requested schema is returned. Nothing is cached in the model context unless it asks.

## Compatibility

`blender_call({ tool: "blender_model", args: {...} })` dispatches any of the 98 legacy names. This
keeps existing Blender Forge skills, recipes and user habits working without teaching the model all
90 schemas up front. `blender_call` validates the name and returns search matches for typos.

The worker still contains every original handler. The only change is which names are advertised in
the manifest.

## Context budget

| Manifest | Bytes | Approx. tokens (4 B/token) |
| --- | ---: | ---: |
| v7 full tool list | 315,695 | ~78,900 |
| v8 gateway | 9,841 | ~2,460 |
| v9 gateway | 10,311 | ~2,578 |
| Reduction vs v7 | 305,384 | ~97% |

The v9 figure includes the six hubs, their 98 action names, `blender_tools`, `blender_call` and all
manifest metadata. The full 98-action schema remains in the worker, not in the advertised tool list.

## Why not one mega-tool?

A single `blender_forge({ tool, args })` would be even smaller, but:

- The model gets no clue which job areas exist.
- A single generic description makes tool selection worse, not better.
- Category hubs give the model six clear choices while still keeping the initial list tiny.

Six categories + two meta tools is the smallest surface that still communicates the product shape.

## Why not dynamic `tools/list`?

MCP clients discover tools from the manifest/session. Mutating the advertised list mid-session is
client-dependent and would make caching, permissions and reproducibility harder. The gateway keeps
the advertised surface static and makes **schema loading** dynamic instead, which works with any MCP
client and needs no protocol extension.

## Source layout

| Path | Role |
| --- | --- |
| `dev/tool-groups.json` | category → legacy tool mapping (single source of truth) |
| `dev/manifest.json` | full internal 98-action catalog for tests |
| `dev/src/57-gateway-data.js` | generated group + schema data inside the worker |
| `dev/src/58-gateway.js` | catalog, search, hub dispatch, legacy call |
| `dev/build.js` | validates coverage, builds worker, writes public 8-tool manifest |
| `dev/test/v30.js` | coverage, token budget, discovery, dispatch, compatibility |

## Invariants checked by the build and tests

- Exactly 98 legacy tools exist and every one is grouped exactly once.
- The public manifest has exactly 8 tools and no legacy tool names.
- The public manifest stays under 15 KB and under 8% of the full catalog.
- Each hub's `tool` enum contains its actions and no action name is duplicated across hubs.
- Hub names never collide with legacy tool names.
- `blender_tools`, hub dispatch and `blender_call` all execute real handlers.
- Unknown actions return the available list instead of crashing.
