# Blender Forge · AI 3D Model & Camera Studio

An AntiGem plugin that turns a sentence into **real 3D assets** — not a description. It writes a
low-poly mesh, a Blender scene and an offline preview to disk, with a camera move already set up.

- **Plugin id:** `blender-forge`
- **Version:** 5.0.0-beta
- **Tools:** 75
- **Skills:** 12 guides (1 main + 11 detail files) + upstream reference material
- **Licence:** GPL-3.0-or-later

## Install

**From the repository (recommended)**

1. AntiGem → **Custom AntiGem Plugins** → **Repositories**.
2. Add `https://github.com/amjadlund09-gif/antigem-plugins`.
3. Open the repository and install **Blender Forge · AI 3D Model & Camera Studio**.
4. Refresh/restart AntiGem if the tools do not appear immediately.

**From a ZIP**

1. Download `blender-forge-5.0.0-beta.zip` from the repository's **Releases** page.
2. AntiGem → **Custom AntiGem Plugins** → **Installed** → install from ZIP.
3. Enable the plugin and start a new chat.

## What it can make

| Family | Examples | Car styles |
| --- | --- | --- |
| Vehicles | car, plane, rocket | `sports`, `sedan`, `suv`, `pickup`, `race` |
| Animals | dog, cat, horse, bird | — |
| Nature | palm, cactus, rock, bush, flower | — |
| Food | burger, pizza, cake, cupcake | — |
| Furniture | sofa, bed, bookshelf, tvstand | — |
| Weapons | axe, bow, hammer, mace | — |
| Props | chair, table, mug, sword, lamp, tree, house, robot | — |
| Scenes | city, loft, text3d, ladder, bridge, tower, boat, train | — |
| Buildings | parametric house via `blender_building` (roof/window/door styles) | — |
| Characters | stylised human (realistic/cartoon/chibi) | — |
| Primitives | cube, sphere, torus, abstract sculpture | — |

Prompt colour parsing understands names (`red`, `navy`, `gold`, `teal`…) and hex (`#7C3AED`).
`scale` sets the size in metres. Each model is deterministic, so the same scene can be rebuilt at
any time.

## What's new in 5.0.0-beta

Blender Forge 5.0.0-beta is the Blender 5.0 engine update on top of v4.0.0. Everything below is a
real tool or option — not a mock-up.

- **Smooth subdivision** (`blender_subdivide`): 1–4 levels of Loop subdivision with smooth normals,
  turning low-poly meshes into smooth/organic shapes.
- **Symmetry / mirror** (`blender_symmetry`): mirror across x/y/z, or keep half a model and mirror it
  into a perfectly symmetric result.
- **Boolean CSG** (`blender_boolean`): subtract, intersect or union box/sphere/cylinder cutters and
  second models, plus a `boolean-exact.py` script for topology-exact Blender CSG.
- **Terrain Pro** (`blender_terrainpro`): procedural or PNG-heightmap terrain with erosion, terraces,
  island mask, ridged mountains and a water plane.
- **SVG to 3D** (`blender_svg3d`): extrude SVG paths, rects, circles, ellipses and polygons into real
  geometry — holes and per-fill colours are kept.
- **Lithophane** (`blender_lithophane`): turn a PNG photo into a printable back-lit relief plate.
- **Parametric building** (`blender_building`): flat/gable/hip/pyramid/shed/dome/tower roofs,
  square/arched/round/shutters/slit/bay windows and single/double/arched/garage doors.
- **Five new model families:** ladder, bridge, tower, boat and train.
- **Text3D fonts:** pixel-bevel, stroke, bold, round, italic, neon and block.
- **75 MCP tools** and **51 model families** (was 68 / 46).

## What's new in 4.0.0

Blender Forge 4.0.0 is the next-gen studio expansion on top of the v3.0.0 50-item pack. Everything
below is a real tool or option — not a mock-up.

- **Parametric architecture studio** (`blender_architecture`): `building`, `interior`, `stairs` and
  `fence` actions with real geometry — walls, windows, doors, roofs and furniture.
- **Procedural kit library** (`blender_procedural`): boolean cutter boxes, ropes/chains, gears,
  kitbash snaps and cave/tunnel generators.
- **Character lab** (`blender_character`): poses, expressions, wardrobe variants and creature parts.
- **Vehicle lab** (`blender_vehicle`): conversion and damage states.
- **Motion clip studio** (`blender_motion`): procedural walk/run/idle/wave/jump/drop clips.
- **Material FX lab** (`blender_materialfx`): material blends, decals, vertex AO, procedural skies,
  volumetric light and lens FX.
- **Mesh check** (`blender_meshcheck`): UV and glTF structural validation.
- **Print & craft kit** (`blender_printx`): resin supports, orientation, snap-fits, functional
  prints, lithophane, stamps and molds.
- **Level kit** (`blender_level`): navmesh plus collision, dungeon/race track generator.
- **Interactive panel** (`blender_panel`) and **recipe runner** (`blender_recipe`).
- **Six new model families:** building, interior, stairs, fence, cave and furniture.
- **68 MCP tools** (was 57).

## What's new in 3.0.0

- 24 new model families + `text3d`; Hinglish detection for the new animals, food, furniture and weapons.
- `blender_world` themed worlds with a **walkable WASD preview** and collision STL.
- `blender_papercraft`, `blender_printcheck`, `blender_meshdoctor`, `blender_passport`,
  `blender_accessibility`, `blender_prompts`, `blender_history`, `blender_text3d`, `blender_queue`.
- Bevel, voxel, outline, clean topology, detail levels, chibi/cartoon proportions, character extras,
  vehicle kits and detail passes.
- Mood grading, toon shade bands, fake AO, camera waypoints and per-part sub-animations.
- USD/USDZ/Minecraft/3MF export, AVI video, `spin.html` and `ar.html`.
- Grow/drop/storyboard/shadow motion renders; themed batch packs.

## Tools

| Tool | Purpose |
| --- | --- |
| `blender_model` | Generate the model and all files. **Start here.** `smooth:true` = smooth shading, `smart_smooth:true` = angle-based smart smooth. |
| `blender_camera` | Change the camera move on an existing scene, or build a new model with a move. |
| `blender_script` | Write only the Blender Python scene. |
| `blender_preview` | Write only the offline WebGL viewer. |
| `blender_render` | Render PNG stills (6 views) and a 360° turntable GIF on the CPU. |
| `blender_animation` | Add a keyframe clip (spin, hover, walk, drive…) — animated GLB, `animation.json`, keyed `scene.py`, playing preview. |
| `blender_paint` | Apply 17 procedural PBR presets and per-part colours; preserves existing animation. |
| `blender_batch` | Build up to 30 models with numbered folders, `pack.json`, `pack.html` and `contact-sheet.png`. |
| `blender_lod` | Build game-ready LODs (`model-lod0..3.glb`), `collision.glb` and a fixed pivot. |
| `blender_bake` | Bake Material Lab patterns into PBR PNG maps and a textured GLB with `TEXCOORD_0`. |
| `blender_share` | Render a hero card with a scannable QR, optional GIF, `share.html` and a WhatsApp-friendly ZIP. |
| `blender_prompt` | Parse Hinglish/Hindi prompts and return a ready-to-use `blender_model` call. |
| `blender_import` | Load a GLB/OBJ/STL file, weld/rescale/decimate it and fix the pivot. |
| `blender_game_ready` | One call: generate/import → paint → bake → LOD + collision → share ZIP. |
| `blender_platform` | Apply a Unity/Godot/Unreal/Three.js profile and run the game-ready pipeline. |
| `blender_blueprint` | Orthographic SVG technical drawing with dimensions. |
| `blender_exploded` | Exploded view with a hero render. |
| `blender_random` | Seeded random model dice roll. |
| `blender_transfer` | Copy materials between scenes. |
| `blender_variants` | Auto colour/preset variations with contact sheet. |
| `blender_sprite` | Sprite-sheet PNG atlas. |
| `blender_texture` | Standalone procedural PBR texture maps. |
| `blender_hero` | Smart best-angle hero shot. |
| `blender_cutaway` | Plane-clipped cutaway section view. |
| `blender_array` | Mirror/flip or grid of copies. |
| `blender_brand` | Branded render with name/tagline bar. |
| `blender_measure` | Human + ruler scale reference render. |
| `blender_qr3d` | Extruded 3D QR plaque. |
| `blender_storyboard` | Labelled camera-view sheet. |
| `blender_sticker` | Transparent sticker pack. |
| `blender_terrain` | Heightmap/biome terrain mesh. |
| `blender_relief` | Photo bas-relief plaque. |
| `blender_assembly` | Assembly animation GIF. |
| `blender_timelapse` | Day-cycle timelapse GIF. |
| `blender_lod_demo` | LOD demo GIF with labels. |
| `blender_composite` | Photo composite render. |
| `blender_panorama` | 360° panorama PNG. |
| `blender_wave` | Waveform sculpture. |
| `blender_snowglobe` | Snow globe scene. |
| `blender_compare` | Before/after card. |
| `blender_estimate` | Filament estimator. |
| `blender_marker` | AR marker card. |
| `blender_diorama` | Diorama base model. |
| `blender_world` | Themed world with roads, buildings, trees, rocks, walkable preview + collision. |
| `blender_papercraft` | Printable A4 cut-and-fold net with numbered tabs. |
| `blender_printcheck` | Printability report, 3MF, split parts and bed layout. |
| `blender_meshdoctor` | Repairs welds, holes, duplicate/degenerate faces and normals. |
| `blender_passport` | A4 spec sheet with hero render, palette, stats and QR. |
| `blender_prompts` | Prompt gallery + deterministic daily challenge. |
| `blender_history` | List/search past models and remix them. |
| `blender_accessibility` | WCAG contrast + colour-blindness simulation. |
| `blender_text3d` | Extruded 3D lettering. |
| `blender_queue` | Render up to 9 prompts with a contact sheet. |
| `blender_architecture` | Parametric buildings/interiors/stairs/fences. Actions: building, interior, stairs, fence. |
| `blender_procedural` | Boolean cutters, ropes/chains, gears, kitbash snaps, caves. Actions: boolean, rope, gear, kitbash, cave. |
| `blender_character` | Poses, expressions, wardrobe and creature parts. |
| `blender_vehicle` | Vehicle conversion and damage states. |
| `blender_motion` | Procedural walk/run/idle/wave/jump/drop clips. |
| `blender_materialfx` | Material blends, decals, vertex AO, procedural skies, volumetric light, lens FX. |
| `blender_meshcheck` | UV and glTF structural checks. |
| `blender_printx` | Resin, orientation, snap-fit, functional, lithophane, stamp and mold kits. |
| `blender_level` | Navmesh plus collision, dungeon/race track generator. |
| `blender_panel` | Interactive parameter panel (panel.html). |
| `blender_recipe` | Pipeline recipe runner. |
| `blender_sceneComposer` | Combine multiple models into one scene. |
| `blender_android` | Build/package/install/debug commands for the Blender for Android port. |
| `blender_catalog` | List model families, car styles, camera presets, render views, animation and material presets. |
| `blender_selftest` | Check the exporters, renderer, animation, materials and batch helpers with a built-in test car. |

### Example calls

```json
{"tool":"blender_model","args":{"prompt":"a red sports car","camera":"turntable"}}
{"tool":"blender_model","args":{"prompt":"a red sports car","smooth":true}}
{"tool":"blender_model","args":{"prompt":"a red sports car","smart_smooth":true,"smooth_angle":40}}
{"tool":"blender_model","args":{"prompt":"a low-poly pine tree","camera":"crane","resolution":1440}}
{"tool":"blender_model","args":{"prompt":"a friendly blue robot","camera":"orbit","duration":8}}
{"tool":"blender_render","args":{"prompt":"a red sports car","view":"all","format":"both"}}
{"tool":"blender_animation","args":{"prompt":"a red sports car","animation":"spin","duration":4}}
{"tool":"blender_paint","args":{"model_path":"~/blender-forge/red-car-20261205-112924","material":"gold","parts":{"wheels":"black"}}}
{"tool":"blender_batch","args":{"prompts":["a red sports car","a friendly blue robot","a pine tree"],"name":"pack"}}
{"tool":"blender_lod","args":{"prompt":"a red sports car","levels":4,"target_tris":600}}
{"tool":"blender_bake","args":{"prompt":"a wooden chair","material":"wood","size":1024}}
{"tool":"blender_share","args":{"prompt":"a low-poly cottage","render":true,"gif":true,"qr":true}}
{"tool":"blender_game_ready","args":{"prompt":"a red sports car","material":"carbon","size":1024,"levels":4,"target_tris":600}}
{"tool":"blender_platform","args":{"platform":"unreal","prompt":"a low-poly cottage","material":"wood"}}
{"tool":"blender_blueprint","args":{"prompt":"a red sports car"}}
{"tool":"blender_random","args":{"seed":42}}
{"tool":"blender_measure","args":{"prompt":"a low-poly cottage"}}
{"tool":"blender_terrain","args":{"seed":7,"resolution":64}}
{"tool":"blender_qr3d","args":{"text":"https://example.com/car"}}
{"tool":"blender_diorama","args":{"prompt":"a low-poly cottage"}}
{"tool":"blender_estimate","args":{"model_path":".../scene.json","material":"pla"}}
{"tool":"blender_cutaway","args":{"model_path":".../scene.json","axis":"x","at":0.5}}
{"tool":"blender_import","args":{"file_path":"~/Download/my-car.glb","target_tris":2000,"pivot":"feet"}}
{"tool":"blender_prompt","args":{"prompt":"ek laal gaadi banao"}}
{"tool":"blender_camera","args":{"model_path":"~/blender-forge/red-car-20261205-112924","camera":"dolly"}}
{"tool":"blender_android","args":{"task":"repackage","config":"full"}}
{"tool":"blender_world","args":{"theme":"fantasy","size":12,"buildings":2,"trees":4}}
{"tool":"blender_papercraft","args":{"model_path":"~/blender-forge/cottage-.../scene.json","parts":3}}
{"tool":"blender_printcheck","args":{"model_path":"~/blender-forge/car-.../scene.json","target_height_mm":100,"three_mf":true}}
{"tool":"blender_meshdoctor","args":{"model_path":"~/blender-forge/broken-.../scene.json"}}
{"tool":"blender_passport","args":{"model_path":"~/blender-forge/car-.../scene.json","width":900}}
{"tool":"blender_prompts","args":{"mode":"daily"}}
{"tool":"blender_history","args":{"action":"search","query":"car"}}
{"tool":"blender_accessibility","args":{"model_path":"~/blender-forge/car-.../scene.json"}}
{"tool":"blender_text3d","args":{"text":"FORGE","size":0.2,"depth":0.2}}
{"tool":"blender_queue","args":{"prompts":["a red car","a blue robot","a pine tree"]}}
{"tool":"blender_model","args":{"prompt":"a scary haunted cottage","mood":"scary","shade_bands":4,"fake_ao":true}}
{"tool":"blender_model","args":{"prompt":"a low-poly dog","format":"usdz"}}
```

`blender_share` also writes `qr.png` and prints a scannable QR badge on `card.png`. Pass `qr_text`
to encode a URL, or `qr: false` to skip it.

## Files

Default folder: `~/blender-forge/<slug>-<timestamp>/`, with a phone copy in
`/sdcard/Download/BlenderForge/<slug>/`.

| File | Use |
| --- | --- |
| `model.glb` | glTF 2.0 binary — Blender, Godot, Unity, Three.js, any viewer |
| `model.obj` + `model.mtl` | Universal mesh and materials |
| `model.stl` | Binary STL for 3D printing |
| `model.usda` / `model.usdz` | USD text and 64-byte-aligned USDZ package |
| `model.3mf` | Slicer-ready 3MF package |
| `model-minecraft.json` + `MINECRAFT.txt` | Minecraft Java block model and notes |
| `turntable.avi` | Uncompressed BI_RGB video |
| `spin.html` / `ar.html` | 360° spin page and AR model-viewer page |
| `scene.py` | Blender 4.x/5.x: mesh, materials, lights, ground, animated camera |
| `preview.html` | Offline WebGL viewer with 9 camera presets and model animation, no CDN or network |
| `animation.json` | Keyframe times, translations, rotations and scale for the animated model |
| `model-lod0..3.glb` | Game-ready LOD ladder; `collision.glb` is the matching collision hull |
| `model-baked.glb` + `textures/` | Baked basecolor, normal and ORM maps with `TEXCOORD_0` |
| `share.html`, `card.png`, `qr.png`, `*-share.zip` | Share bundle with a scannable QR for chat apps |
| `scene.json` | Prompt, colours, scale, camera, materials, animation and paths for regeneration |
| `README.txt` | Human-readable summary and open instructions |

## Camera presets

`orbit` · `turntable` · `dolly` · `crane` · `flythrough` · `tracking` · `static` (hero 3/4) ·
`top` · `isometric`

`duration` (1–60 s), `fps` (12–60) and `resolution` (360–4096) control the Blender animation and
render setup. The preview plays the same moves in real time.

## Skills included

- `blender-forge` — main workflow and tool map
- `modeling` — prompt patterns, car styles, scale, materials, extending the library
- `cameras` — choosing and tuning camera moves
- `studio-tools` — animation presets, Material Lab presets and per-part colours, batch packs
- `v3-studio` — v3 pack: 24 new kinds, geometry passes, mood, worlds, papercraft, print check, mesh doctor, passport, accessibility, prompts, history/remix, 3D text, queue, USD/USDZ/3MF/Minecraft/AVI, waypoints, sub-animations
- `game-tools` — LODs, collision meshes, texture baking, share bundles and Hinglish prompts
- `import-tools` — GLB/OBJ/STL import, welding, rescaling, decimation and pivot fixes
- `pack-tools` — blueprint, exploded, render styles, festive packs, dice, transfer, variants, sprites, textures, hero shots
- `blender-scene` — `scene.py` internals, axis conversion, rendering, troubleshooting
- `blender-android` — build, package, deploy and crash-debug the Blender for Android port
- `3d-model-animation` — low-poly, GLB, engine and animation conventions
- `files-and-paths` — output layout, `scene.json`, sharing and cleanup
- `reference/` — the upstream Blender for Android guides (GPL, attribution inside)

## Requirements

- AntiGem with plugin support (`manifest_version: 3`).
- Permissions: `storage`, `antigemFiles` (write generated files).
- No network access is used. Everything is generated on the phone.
- Blender is optional: the GLB/OBJ/STL work in any 3D app, and `scene.py` needs Blender 4.x/5.x to
  run. The preview needs only a WebGL-capable browser/WebView.

## Development

The plugin is built from small source files:

```
src/00-util.js       constants, colours, prompt parsing
src/10-geometry.js   mesh helpers and Scene
src/20-models.js     model family builders
src/25-materials.js  Material Lab presets and per-part colours
src/26-lod.js        LOD decimation, collision hulls, pivot fixes
src/27-animation.js  animation presets and keyframe sampler
src/28-batch.js      contact sheet and pack gallery
src/29-share.js      ZIP writer, share card, gallery and text
src/33-qr.js         dependency-free QR encoder for share cards
src/34-import.js     GLB/OBJ/STL import, weld, optimize and decimate
src/30-export.js     GLB / OBJ / STL, UVs and embedded textures
src/31-bake.js       procedural atlas, normal/ORM maps, PNG bake
src/32-prompt.js     Hinglish/Hindi prompt engine
src/35-blender.js    Blender Python generation
src/36-platform.js   Unity/Godot/Unreal/Three.js presets
src/37-pack10.js     Ten-Pack tools (blueprint, dice, transfer, …)
src/38-pack5.js      cutaway, mirror/array, brand kit, scale reference
src/39-deca.js       Deca Pack: recipes, QR3D, terrain, relief, GIFs
src/40-deca2.js      Deca 2: composite, panorama, wave, globe, compare, estimate, marker, diorama
src/40-preview.js    offline WebGL viewer (walk mode included)
src/41-pack50.js     v3 model families, geometry passes, mood, text/world/sub-animation builders
src/42-pack50b.js    v3 exporters (USD/USDZ/3MF/Minecraft/AVI), print/mesh/passport/accessibility/prompts/history/queue tools
src/50-tools.js      tool handlers, file output, Android knowledge base
src/90-entry.js      MCP listener
build.js             concatenates src/*.js -> worker.js (node build.js)
test/test.js         exporter and tool tests
test/v14.js          animation, material and batch tests
test/v15.js          LOD, bake, QR, share and Hinglish tests
test/v16.js          import, weld, optimize and preserve-mesh tests
test/v17.js          one-click game-ready pack tests
test/v18.js          platform preset tests
test/v19.js          Ten-Pack (v2.0) tests for all ten updates
test/v20.js          Pack 2.1 tests (composer 2.0, cutaway, array, brand, measure)
test/v21.js          smooth shading tests
test/v22.js          PBR renderer tests
test/v23.js          Graphics Pack tests
test/v24.js          Deca Pack tests
test/v25.js          Deca Pack 2 tests
test/v26.js          smart smooth tests
test/v27.js          v3.0.0 pack tests (kinds, passes, exporters, 10 new tools)
test/v28.js          v4.0.0 pack tests (architecture, procedural, character, vehicle, motion, material FX, mesh check, print, level, panel, recipe)
test/v29.js          v5.0.0-beta tests (subdivide, symmetry, boolean, terrain pro, SVG3D, lithophane, building, new kinds)
test/render.js       CPU rasterizer for visual checks
```

```bash
node build.js
node --check worker.js
node test/test.js
node test/render.js
```

## Privacy

The plugin does not make network requests and does not collect telemetry. It reads only the paths
you pass to it and writes only under `~/blender-forge` and `/sdcard/Download/BlenderForge` unless
you give an explicit `out_dir`.

## Credits and licence

- **Blender for Android** port by **Wanderson M. Pimenta**, continuing **Simfeo**'s alpha port.
  Source guides are bundled under `skills/blender-forge/reference/` with attribution.
- **Blender** © Blender Foundation, GPL-3.0-or-later — <https://www.blender.org>.
- The `3d-model-animation` guide is adapted from the user's own OpenCode skill collection.
- Blender Forge is an independent project, not affiliated with or endorsed by the Blender
  Foundation.

Licensed under the **GNU General Public License v3.0 or later**. See `LICENSE`.
