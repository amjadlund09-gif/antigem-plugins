# Blender Forge — development source

This folder is the readable source for the GPL-licensed `worker.js` shipped in
[`../blender-forge/`](../blender-forge). The release ZIP is built from that folder.

## Layout

```
src/00-util.js       constants, colours, prompt parsing
src/10-geometry.js   mesh helpers and Scene
src/20-models.js     model family builders
src/30-export.js     GLB / OBJ / STL
src/35-blender.js    Blender Python generation
src/40-preview.js    offline WebGL viewer
src/50-tools.js      tool handlers, file output, Android knowledge base
src/90-entry.js      MCP listener
build.py             concatenates src/*.js -> worker.js
package.py           validates ../blender-forge and writes dist/*.zip
test/test.js         engine and exporter tests
test/listener.js     MCP envelope and all camera presets
test/vm.js           bare-VM test without Buffer/module/require
test/render.js       CPU rasterizer for visual checks
```

## Build and test

```bash
cd dev
python3 build.py                 # writes dev/worker.js
node --check worker.js
node test/test.js
node test/listener.js
node test/vm.js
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
- No network access and no textures; all materials are flat PBR colours.

Licensed GPL-3.0-or-later. See [`../LICENSE`](../LICENSE).
