# Blender Forge — development source

This folder is the readable source for the GPL-licensed `worker.js` shipped in
[`../blender-forge/`](../blender-forge). The release ZIP is built from that folder.

## Layout

```
src/00-util.js       constants, colours, Hinglish prompt parsing
src/10-geometry.js   mesh helpers and Scene
src/20-models.js     model family builders
src/25-materials.js  Material Lab presets and per-part colours
src/26-lod.js        LOD decimation, collision hulls, pivot fixes
src/27-animation.js  animation presets and keyframe sampler
src/28-batch.js      contact sheet and pack gallery
src/29-share.js      ZIP writer, share card, gallery and text
src/30-export.js     GLB / OBJ / STL, UVs and embedded textures
src/31-bake.js       procedural atlas, normal/ORM maps, PNG bake
src/32-prompt.js     Hinglish/Hindi prompt engine
src/33-qr.js         dependency-free QR encoder
src/34-import.js     GLB/OBJ/STL import, weld, optimize and decimate
src/35-blender.js    Blender Python generation
src/36-platform.js   Unity/Godot/Unreal/Three.js presets
src/37-pack10.js     Ten-Pack helpers and tools
src/38-pack5.js      cutaway, mirror/array, brand kit, scale reference
src/39-deca.js       Deca Pack tools + PNG/DEFLATE decoder
src/40-deca2.js      Deca Pack 2 tools
src/40-preview.js    offline WebGL viewer (walk mode included)
src/41-pack50.js     v3 model families, geometry passes, mood, text/world/sub-animation builders
src/42-pack50b.js    v3 exporters (USD/USDZ/3MF/Minecraft/AVI), print/mesh/passport/accessibility/prompts/history/queue tools
src/46-v5-core.js    v5 helpers (subdivision, mirror, CSG, terrain, SVG, lithophane, building)
src/47-v5-kinds.js   v5 model kinds (ladder, bridge, tower, boat, train)
src/48-v5-geom.js    v5 geometry tools and parametric building
src/49-v6-core.js    v6 shared helpers (transforms, primitives, UV unwrap, quaternions, rigged GLB)
src/49a-v6-rig.js    auto-rig, skin weights and skeletal clips
src/49b-v6-materialscan.js  photo-to-PBR material scanner
src/49c-v6-director.js      Scene Director 2.0
src/49d-v6-gameexport.js    Game Export 2.0 (Unity/Godot/Unreal)
src/49e-v6-photogram.js     photo-to-3D silhouette statue
src/49f-v6-printpro.js      3D Print Pro (hollow, supports, coupons, bed)
src/49g-v6-destroy.js       destruction and physics bake
src/49h-v6-sequencer.js     shot sequencer
src/49i-v6-addon.js         Blender bridge add-on generator
src/49j-v6-retopo.js        Model Doctor 2.0 retopo/texture bake
src/4z-v5-dispatch.js v5/v6 tool dispatch table
tools-v5.js          v5 MCP schemas merged into ../blender-forge/manifest.json
tools-v6.js          v6 MCP schemas merged into ../blender-forge/manifest.json
src/50-tools.js      tool handlers, file output, Android knowledge base
src/90-entry.js      MCP listener
build.js             concatenates src/*.js -> worker.js (node build.js)
package.py           validates ../blender-forge and writes dist/*.zip
test/test.js         engine and exporter tests
test/listener.js     MCP envelope and all camera presets
test/vm.js           bare-VM test without Buffer/module/require
test/v14.js          animation, material and batch tests
test/v15.js          LOD, bake, QR, share and Hinglish tests
test/v16.js          import, weld, optimize and preserve-mesh tests
test/v17.js          one-click game-ready pack tests
test/v18.js          platform preset tests
test/v19.js          Ten-Pack (v2.0) tests for all ten updates
test/v20.js          Pack 2.1 tests
test/v21.js          smooth shading tests
test/v22.js          PBR renderer tests
test/v23.js          Graphics Pack tests
test/v24.js          Deca Pack tests
test/v25.js          Deca Pack 2 tests
test/v26.js          smart smooth tests
test/v27.js          v3.0.0 pack tests (kinds, passes, exporters, 10 new tools)
test/v28.js          v4.0.0 pack tests (architecture, procedural, character, vehicle, motion, material FX, mesh check, print, level, panel, recipe)
test/v29.js          v5.0.0-beta tests (subdivide, symmetry, boolean, terrain pro, SVG3D, lithophane, building, new kinds)
test/v30.js          v8.0.0 gateway tests (categories, discovery, hub dispatch, search, legacy)
test/v31.js          v9.0.0 Studio OS tests (packs, plans, projects, art, timeline, kit, print, Bharat, queue, bridge)
test/v32.js          v9.1.0 skill bundle tests (32 upstream skills, frontmatter, detail files, MIT notices)
test/v6.js           v6.0.0 tests (rig, material scan, director, game export, photo 3D, print pro, destroy, sequencer, add-on, retopo)
test/smoke50.js      quick v3 smoke run (all new kinds and tools)
test/render.js       CPU rasterizer for visual checks
```

## Build and test

```bash
cd dev
node build.js                 # writes dev/worker.js
node --check worker.js
node test/test.js
node test/listener.js
node test/vm.js
node test/v14.js
node test/v15.js
node test/v16.js
node test/v17.js
node test/v18.js
node test/v19.js
node test/v20.js
node test/v21.js
node test/v22.js
node test/v23.js
node test/v24.js
node test/v25.js
node test/v26.js
node test/v27.js
node test/v28.js
node test/v29.js
node test/v30.js
node test/v31.js
node test/v32.js
node test/v6.js
python3 package.py               # validates ../blender-forge and writes dist/
```

After changing `src/`, copy the rebuilt `dev/worker.js` to
`../blender-forge/worker.js` (and raise the version in both manifests) before packaging.
`package.py` validates the plugin folder, not this source folder.

## Notes

- The worker is a classic script. It must not use `require`, `process`, `Buffer`, `module` or
  Node-only APIs. `test/vm.js` enforces that.
- The engine is Y-up in metres; `scene.py` converts to Blender's Z-up.
- Exports are deterministic: the same `scene.json` rebuilds the same mesh.
- No network access. Materials are flat PBR colours by default; `blender_bake` can rasterise
  procedural patterns into embedded PNG texture atlases.

## Skills

`../blender-forge/skills/` holds 48 top-level `.md` skills plus detail folders:

- The original 16 Forge skills and the `anime-scenes` / `anime-rain` engines.
- 32 **Blender Agent Skills v2.0.0** guides from
  [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills), MIT licensed. Each upstream
  `skills/<name>/SKILL.md` is exposed as `skills/<name>.md`; its scripts, references and assets stay
  in `skills/<name>/` and load through `get_skill_file`. `__pycache__`/`.pyc` files are excluded.
- Attribution lives in `../blender-forge/THIRD_PARTY_NOTICES.md` and
  `../blender-forge/skills/LICENSE-blender-agent-skills.txt`; never add a top-level `.md` notice to
  `skills/`, because every top-level `.md` is treated as a skill.

Licensed GPL-3.0-or-later. See [`../LICENSE`](../LICENSE).
