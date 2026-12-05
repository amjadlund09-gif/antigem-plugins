# Changelog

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
