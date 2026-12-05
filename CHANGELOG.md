# Changelog

## 1.4.0 — 2026-12-05

Studio Pack: animation, materials and batch assets.

- New `blender_animation` tool: 10 keyframe presets (spin, hover, bob, pulse, tumble, sway, drive,
  walk, float, pop) plus `none`. Writes an animated GLB clip (`BF_<preset>`), `animation.json`,
  keyframes on `BlenderForge_AnimRoot` in `scene.py`, and a `preview.html` that plays the clip.
- New `blender_paint` tool (Material Lab): 17 procedural PBR presets (wood, marble, rust, chrome,
  gold, copper, carbon, glass, ceramic, rubber, neon, holographic, ice, lava, concrete, obsidian,
  original), per-part colour overrides, and procedural Blender node networks in `scene.py`.
- New `blender_batch` tool: up to 30 models per call with numbered folders, per-item `thumb.png`,
  `pack.json`, a portable `pack.html` gallery and a `contact-sheet.png`.
- GLB exporter writes glTF animation channels and samplers on the root node.
- Blender generator adds an animated root empty and procedural material nodes.
- WebGL preview plays model animation in real time with an animation badge.
- `scene.json` now stores `materials` and `animation`, so later tools preserve both.
- `blender_catalog` lists animation and material presets; `blender_selftest` checks the new systems.
- New `studio-tools` skill detail file.
- 12 MCP tools, version bumped across the manifest, plugin metadata and marketplace indexes.

## 1.3.0 — 2026-12-05

Scene Composer.

- New `blender_sceneComposer` tool: combines multiple models into one scene.
- Parse prompts like "a red car and a blue tree".
- Generates combined scene.py and scene.json.
- 9 MCP tools, version bumped across the manifest, plugin metadata and marketplace indexes.

## 1.2.0 — 2026-12-05

Render Studio.

- New `blender_render` tool: CPU-rasterised PNG stills and a looping 360° turntable GIF.
- Six render views: hero 3/4, front, side, rear, top and isometric (or `all` in one call).
- Studio, dark, light and transparent backgrounds; transparent PNG output; soft contact shadow.
- Automatic framing from the real model vertices, supersampled anti-aliasing and per-pixel
  Blinn-Phong-style shading.
- PNG encoder (lossless, no zlib dependency) and a 256-colour GIF encoder with median-cut palette,
  LZW compression and verified clean decoding.
- `blender_selftest` now also checks PNG and GIF output.
- 8 MCP tools, version bumped across the manifest, plugin metadata and marketplace indexes.

## 1.0.0 — 2026-12-05

First public release.

- 7 MCP tools: `blender_model`, `blender_camera`, `blender_script`, `blender_preview`,
  `blender_android`, `blender_catalog`, `blender_selftest`.
- 16 model families and 5 car styles, generated as real meshes with PBR material groups.
- GLB, OBJ + MTL, binary STL, `scene.py`, offline `preview.html`, `scene.json` and `README.txt`.
- 9 camera presets for the Blender scene and the preview.
- Prompt-aware colours (names and hex), scale, format selection and configurable output paths.
- 7 skill guides plus the upstream Blender for Android reference guides (GPL, attributed).
- Validated in a bare VM without `Buffer`, `module` or `require`, with all camera presets,
  GLB/STL binary checks, `scene.py` compilation and preview JavaScript parsing.
- GPL-3.0-or-later, with credit to the Blender for Android port and the Blender Foundation.
