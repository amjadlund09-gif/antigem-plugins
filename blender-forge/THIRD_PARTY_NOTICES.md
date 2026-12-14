# Third-party notices

Blender Forge itself is licensed under **GPL-3.0-or-later** (see `LICENSE`).

## Blender Agent Skills

The 32 skills prefixed `blender-` that are not part of the original Forge skill set
are bundled from **Blender Agent Skills v2.0.0**:

- Upstream: <https://github.com/EL4CTEO/blender-skills>
- Copyright: © 2026 EL4CTEO and contributors
- Licence: MIT
- Bundled at upstream commit `ab56338` (2026-12-14)

The upstream `skills/<name>/SKILL.md` files were copied to `skills/<name>.md` so
AntiGem's skill loader can discover them; each skill's scripts, references,
assets and agent metadata stay in `skills/<name>/`. Apart from that rename and
the removal of `__pycache__`/`.pyc` files, the bundled text is unchanged. The
upstream scripts run with a local Blender 5.2/5.3 install and are not executed by
the Blender Forge MCP worker.

Bundled skills:

| Skill | Covers |
| --- | --- |
| `blender-core` | bpy discovery, scene inspection, headless CLI and task routing |
| `blender-scene-setup` | units, naming, collections, libraries and overrides |
| `blender-hardsurface-modeling` | bevels, booleans, subdivision and weighted normals |
| `blender-sculpting` | multires, voxel remesh, dyntopo, masks and face sets |
| `blender-retopology-uv` | retopology, UV packing and texel density |
| `blender-pbr-materials` | Principled BSDF, ORM packing and colour spaces |
| `blender-texturing` | wear, grime, decals, trim sheets and tileables |
| `blender-texture-baking` | normal/AO/curvature/ID and PBR bakes |
| `blender-geometry-nodes` | node tools, fields, attributes and simulation zones |
| `blender-gaussian-splats` | PLY/SPZ scans, point budgets and filtered copies |
| `blender-character-rigging` | armatures, Rigify, skinning and deform tests |
| `blender-facial-shapekeys` | ARKit blendshapes, visemes and corrective keys |
| `blender-animation` | keyframes, NLA, retargeting, root motion and loop checks |
| `blender-clothing` | fitted outfits, weight transfer and penetration checks |
| `blender-hair-grooming` | guide curves, children, clumping and game hair cards |
| `blender-game-optimization` | triangle/texture budgets, LODs and collision |
| `blender-export-pipelines` | FBX, glTF and USD presets for engines, web and AR |
| `blender-interchange-qa` | clean re-import, dimensions, morphs and animation QA |
| `blender-camera-framing` | multi-frame framing, safe areas and lens shift |
| `blender-lighting-lookdev` | HDRI, three-point rigs, backdrops and turntables |
| `blender-rendering` | EEVEE, Cycles and Workbench stills and sequences |
| `blender-compositing` | effect stacks, background plates and removable grades |
| `blender-stylized-npr` | cel bands, ink outlines, Line Art and Grease Pencil |
| `blender-environment-kits` | terrain, scatter, biome masks and modular kits |
| `blender-time-of-day` | sun, sky, moonlight, fog and exposure moods |
| `blender-weather-fx` | rain, snow, ash, wet surfaces and lightning |
| `blender-simulation` | rigid bodies, cloth, fluids, smoke and caches |
| `blender-video-editing` | VSE editing, titles and camera motion solving |
| `blender-addon-development` | operators, panels, properties and extension manifests |
| `blender-pipeline-automation` | batch conversion, inventory and CI automation |
| `blender-asset-qa` | topology, UV, weight, texture and multi-angle checks |
| `blender-workflow-recipes` | multi-stage plans with verification handoffs |

### MIT licence

MIT License

Copyright (c) 2026 EL4CTEO

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Other bundled material

- **Blender for Android** guides by Wanderson M. Pimenta, continuing Simfeo's
  alpha port — bundled with attribution under
  `skills/blender-forge/reference/`.
- **Code Frames** `anime-scenes` and `anime-rain` skills and engines, MIT
  licensed — see `skills/anime-scenes/LICENSE` and `skills/anime-rain/LICENSE`.
- **Blender** © Blender Foundation, GPL-3.0-or-later — <https://www.blender.org>.
