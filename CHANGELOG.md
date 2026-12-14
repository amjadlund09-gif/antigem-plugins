# Changelog

## 9.1.0 (2026-12-14)

**32 bundled Blender agent skills.** 8 exposed tools, 98 actions, 48 skills.

- Bundles **Blender Agent Skills v2.0.0** from
  [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills), MIT licensed: 32 specialist
  guides plus their scripts, references, assets and agent metadata.
- Adds deep Blender coverage: core bpy discovery, scene setup, hard-surface modeling, sculpting,
  retopology/UV, PBR materials, texturing, texture baking, geometry nodes, Gaussian splats, character
  rigging, facial shape keys, animation, clothing, hair grooming, game optimization, export
  pipelines, interchange QA, camera framing, lighting/lookdev, rendering, compositing, stylized NPR,
  environment kits, time of day, weather FX, simulation, video editing, add-on development, pipeline
  automation, asset QA and workflow recipes.
- Upstream `skills/<name>/SKILL.md` files are exposed as top-level `skills/<name>.md` for AntiGem's
  loader; each skill keeps its detail folder, so `get_skill_file` can open the bundled scripts and
  references. `__pycache__` and `.pyc` files are excluded.
- Adds `THIRD_PARTY_NOTICES.md` and `skills/LICENSE-blender-agent-skills.txt` with the upstream MIT
  licence and attribution. The 16 existing Forge skills and anime engines are unchanged.
- **No MCP tool or action changes** — still 8 exposed tools and 98 actions.
- New `dev/test/v32.js` validates the 32 skills, frontmatter, detail files and MIT notices; `v6`,
  `v7` and `v31` were updated to the 48-skill / 9.1.0 metadata.
- Description and keywords now mention the bundled skill pack; README badges and counts updated.

## 9.0.0 (2026-12-09)

**Studio OS update.** 8 exposed tools, 98 actions, 16 skills.

- **Tool packs:** `blender_core({tool:"packs"})` plus `blender_tools({pack})` focus discovery on game,
  print, anime, presenter, archviz or Bharat work.
- **Approve-first plans:** `blender_core({tool:"plan"})` builds a step list, waits for `approve:true`,
  resolves `@step-01.scene_json`/`@workdir` tokens and reports per-step results. `dry_run:true` reviews
  without executing; `op:"execute"`, `"run"` and `"approve"` are aliases.
- **Projects and versions:** `blender_core({tool:"project"})` stores assets, file inventories,
  snapshots, diff summaries and confirmed restores under `~/blender-forge/projects`.
- **Job Queue 2.0:** `blender_core({tool:"queue"})` keeps the classic 9-prompt contact sheet when `op`
  is omitted, and adds persistent `add`, `run`, `next`, `status`, `cancel`, `retry` and `clear` jobs.
- **AI art director:** renders candidate camera/light setups, scores coverage, centering, exposure,
  contrast, saturation and sharpness, writes `ab-compare.png`, `before.png`, `after.png`,
  `hero.png` and `art-direction.json`, and optionally stores the winning look in `scene.json`.
- **Timeline 2.0:** custom keyframes, easing (ease-in/out, bezier, bounce, step), loop closure,
  sampled GLB animation and an optional `timeline.gif` preview.
- **Bridge 3.0:** the generated Blender add-on is version 9.0.0 with delta sync, a Sync Folder
  operator, `sync-state.json` and folder-level sync jobs; `action:"send"`/`"status"` are unchanged.
- **Modular game kits:** `blender_game({tool:"kit"})` writes wall/floor/ramp/pillar/prop modules, LOD1 and
  collision meshes, grid layouts (dungeon/room/corridor/arena), `layout.json`, a palette and
  Unity/Godot/Unreal/Three.js drop-in folders.
- **Print profiles 2.0:** printer and material presets, auto-orientation, fit checks, hollowing,
  supports, plate packing, mass, time and cost estimates, plus STL/3MF/GLB outputs.
- **Bharat content pack:** `blender_scene({tool:"bharat"})` builds an auto-rickshaw, truck-art truck, temple,
  diya, festival rangoli or street scene with five palettes and Hinglish prompt presets.
- New `dev/test/v31.js` covers all ten additions; `v30` and earlier suites were updated to the
  98-action count. Public manifest: **10,311 bytes (~2.6k tokens)**.

## 8.0.0 (2026-12-09)

**Progressive MCP tool gateway.** 8 exposed tools, 90 actions, 16 skills.

- The public manifest used to expose 90 flat tool schemas (~315 KB, roughly 79k tokens). It now
  exposes six category hubs plus two meta tools:
  - `blender_core` (16), `blender_studio` (23), `blender_game` (10), `blender_print` (15),
    `blender_scene` (21), `blender_anime_studio` (5).
  - `blender_tools` for categories → actions → full schema, and free-text search.
  - `blender_call` for exact legacy names such as `blender_model` with an `args` object.
- Hub calls accept `{ tool: "<action>", ...params }` or `{ tool, args: {...} }`.
- The full 90-action catalog stays in `dev/manifest.json` for regression tests; the packaged
  `manifest.json` is the 8-tool gateway. Worker dispatch keeps every legacy handler.
- Public manifest: **9,841 bytes (~2.5k tokens)**, down from ~315 KB — about 97% less context.
- New `dev/test/v30.js` covers category coverage, token budget, discovery, hub dispatch, nested
  args, search, unknown actions and legacy compatibility.
- No model, render, export or skill behaviour changed. Version major-bumped because the exposed
  MCP tool surface changed.

## 7.1.2 (2026-12-08)

**Plugin-card description fixed.** 90 tools, 16 skills.

- `manifest.json` still carried the v6.0.0 description ending "85 MCP tools, 14 skills", while
  `plugin.json` and the actual tool/skill counts were current. The manifest description is now
  synced from `plugin.json` during `node build.js`.
- Rewrote the store description as a current summary ending "90 MCP tools, 16 skills".
- No MCP tool, skill or engine changes.

## 7.1.1 (2026-12-08)

**Upstream anime-scenes bundle completed.** 90 tools, 16 skills.

- Added the original Code Frames `SKILL.md` to `skills/anime-scenes/`, completing the 23-file
  upstream bundle. Every engine and sub-skill file was verified byte-identical to the attached
  `codeframes-anime-scenes-main.zip`; only the plugin README and top-level guide are adapted for
  AntiGem paths.
- No MCP tool, engine or skill-count changes.

## 7.1.0 (2026-12-08)

**Bundled anime-rain skill.** 90 tools, 16 skills.

- Added the free Code Frames **`anime-rain`** skill with its full Remotion engine: rain as a 3D volume of
  streaks in depth layers, splash crowns, spreading rings that bend a live mirror reflection, leaf and eave
  drips, koi under the surface, lantern light on wet ground, mist and one gust shared by rain, trees and
  reeds. Includes the rainy forest pond and engawa scenes, camera/projection code, the tree and hillside
  engine it reuses, plus `SKILL.md`, `README.md` and the MIT licence.
- New top-level guide `skills/anime-rain.md` (paths adapted to the bundled engine).
- No MCP tool changes. `blender_anime` remains the native 3D counterpart; `anime-scenes` remains the
  2D landscape skill.

## 7.0.0 (2026-12-08)

**The anime, lighting and environment update.** 5 new MCP tools, `blender_photogram`
upgraded, 90 tools total, 15 skills.

1. **`blender_anime`** — anime 3D pack: low-poly trees in 15 species (sakura, pine, cedar, birch,
   maple, oak, willow, palm, bamboo, cypress, poplar, acacia, baobab, dead, bonsai), grass,
   bushes, clouds, poles, fences, groves and mixed packs. Four season palettes, spring blossoms,
   snow, inverted-hull outlines, toon bands, wind metadata and a `wind.py` generator.
2. **`blender_bridge`** — Live Blender Bridge 2.0: an installable Blender 4.2+ add-on with a
   two-second watched job queue, automatic GLB import, camera/sun/ground setup, optional toon
   materials, render previews and `status/<id>.json`; `send`/`status` actions manage jobs from the
   plugin.
3. **`blender_toon`** — Toon & Outline Studio: six presets (`anime`, `ghibli`, `shonen`,
   `cyberpunk`, `pastel`, `manga`), 2–8 cel bands, inverted-hull outlines, sky gradients, speed
   lines, bloom, ink and rim light, with `model-toon.glb`, `render-toon.png`, `toon.py` and
   `toon.json`.
4. **`blender_photogram` (upgraded)** — Multi-view photo to 3D: front + optional side + optional
   back PNGs, asymmetric depth profiles, silhouette hole filling, tiny-island cleanup, a
   front/back texture atlas, auto-scale from `target_height_m`, decimating quality presets and
   a `README-PHOTO3D.txt`. Still PNG only; JPG fails with a clear error.
5. **`blender_library`** — Asset Library 2.0: persistent registry
   (`~/blender-forge/.forge-library/index.json`), mesh-hash duplicate detection, tags,
   favourites, collections, notes, search, stats, remix/variants, removal and portable ZIP packs.
   Every generated model is auto-registered best-effort.
6. **`blender_scatter`** — Environment Scatter: terrain bands, trees, grass, bushes, rocks, a
   winding path, fence, pond, background hills, clouds and fireflies in nine biomes (`meadow`,
   `forest`, `autumn`, `winter`, `desert`, `tropical`, `night`, `mountain`, `cherry`), with a
   preview render, top-down map, `scatter.py` and `scatter.json`.

New skill: **`blender-v7-studio`** (15 top-level skills total).

Fixes: `blender_library` tag updates can set favourites, collections and notes in the same call;
multi-view photogram reports min/max depth and auto-scale metadata.

## 6.0.0 (2026-12-07)

**The rigging, scanning, directing and finishing update.** 10 new MCP tools, 85 tools total,
14 skills.

1. **`blender_rig`** — auto-rig humanoid/quadruped/generic skeletons, four-influence skin weights,
   skinned GLB (`JOINTS_0`/`WEIGHTS_0`) and `BF_Idle`, `BF_Walk`, `BF_Run`, `BF_Wave`, `BF_Jump`,
   `BF_Dance` clips, plus `rig.json` and `rig.py`.
2. **`blender_materialscan`** — photo to seamless PBR material: albedo, normal, roughness, AO,
   height and ORM maps, Blender node script, MTL, swatch page and textured preview sphere.
3. **`blender_director`** — Scene Director 2.0 multi-object room layouts with individual assets,
   lights, cameras and a top-down render.
4. **`blender_gameexport`** — Game Export 2.0: Unity Assets folder + prefab editor script, Godot
   `model.tscn`, Unreal import script, LOD ladder, collision mesh and sockets.
5. **`blender_photogram`** — photo-to-3D silhouette visual hull with optional side profile and a
   photo-textured GLB.
6. **`blender_printpro`** — hollowing with drain holes, support pillars, tolerance and
   print-in-place hinge coupons, per-colour STLs and bed packing.
7. **`blender_destroy`** — Voronoi-style shatter, grid slice, bullet holes, drop mode, capped
   fragments, `physics-bake.json`, `bake.py` and a rendered physics GIF.
8. **`blender_sequencer`** — multi-shot sequence with Ken Burns moves, crossfades, pixel titles,
   PNG frames, GIF/AVI, storyboard and `shotlist.json`.
9. **`blender_addon`** — generated Blender 4.2+ bridge add-on ZIP with a Forge sidebar panel.
10. **`blender_retopo`** — Model Doctor 2.0 repair, decimate/voxel remesh, smart UV unwrap, PBR
    texture bake and a before/after report.

New skill: `blender-v6-studio` (13 Blender guides).

The 14th skill is **`anime-scenes`** — the free Code Frames anime-landscape skill, bundled with
its five sub-guides and the full Remotion engine (`skills/anime-scenes/`, MIT). One sentence
becomes a code-drawn anime scene: 15 tree species, grass, cloth-like bushes, cumulus clouds,
poles and fences, all in a layered wind.

Fixes: `blender_materialscan` and `blender_photogram` now accept **PNG only** and return a clear
error for JPG/JPEG input.

## 5.0.0-beta (2026-12-07)

- manifest.json minified (484 KB -> ~285 KB)
- worker.js now built from src/ modules (`node build.js`)
- New kinds: ladder, bridge, tower, boat, train; new parametric `blender_building` (roof/window/door styles)
- New tools: blender_subdivide, blender_symmetry, blender_boolean, blender_terrainpro, blender_svg3d, blender_lithophane
- Text3D fonts: pixel-bevel, stroke, bold, round, italic, neon, block

## 4.0.0 — 2026-12-06

**The next-gen studio expansion.** 11 new grouped MCP tools, 6 new model families, boolean cutting,
character creature parts, vehicle labs and motion clips on top of the v3.0.0 50-item pack.
**68 MCP tools.**

1. **`blender_architecture`** — parametric buildings, interiors, stairs and fences with real geometry,
   walls, windows, doors, roofs and furniture. Actions: `building`, `interior`, `stairs`, `fence`.
2. **`blender_procedural`** — boolean cutter boxes, rope/chain, gears, kitbash snaps and cave/tunnel
   generators. Actions: `boolean`, `rope`, `gear`, `kitbash`, `cave`.
3. **`blender_character`** — poses, expressions, wardrobe variants and creature parts.
4. **`blender_vehicle`** — conversion and damage states.
5. **`blender_motion`** — procedural walk/run/idle/wave/jump/drop clips.
6. **`blender_materialfx`** — material blends, decals, vertex AO, procedural skies, volumetric light,
   lens FX.
7. **`blender_meshcheck`** — UV and glTF structural validation.
8. **`blender_printx`** — resin, orientation, snap-fit, functional, lithophane, stamp and mold kits.
9. **`blender_level`** — navmesh plus collision, dungeon/race track generator.
10. **`blender_panel`** — interactive parameter panel (panel.html).
11. **`blender_recipe`** — pipeline recipe runner.

Plus: `building`, `interior`, `stairs`, `fence`, `cave`, `furniture` model families, boolean cutter
support and scene metadata fixes.

## 3.0.0 — 2026-12-06

**The 50-item studio pack.** 24 new model families, 10 new tools, new geometry/render passes,
USD/USDZ/Minecraft/3MF/AVI output, worlds, print repair, papercraft, passports and history.
**57 MCP tools.**

1. **`dog`** — low-poly dog with muzzle, ears, tail, collar and legs.
2. **`cat`** — cat with pointed ears, tail, whiskers and eyes.
3. **`horse`** — horse with neck, mane, tail and four legs.
4. **`bird`** — body, wings, beak, tail and eyes.
5. **`palm`** — curved trunk with drooping fronds and coconuts.
6. **`cactus`** — ribbed body, arms and optional flower.
7. **`rock`** — faceted boulder cluster.
8. **`bush`** — layered rounded shrub.
9. **`flower`** — stem, leaves and petal ring.
10. **`burger`** — bun, patty, cheese, lettuce and sesame seeds.
11. **`pizza`** — slice with crust, sauce, cheese and toppings.
12. **`cake`** — layered cake with frosting and cherries.
13. **`cupcake`** — wrapper, sponge, frosting swirl and sprinkles.
14. **`sofa`** — seat, back, arms and cushions.
15. **`bed`** — frame, mattress, pillow and blanket.
16. **`bookshelf`** — frame, shelves and books.
17. **`tvstand`** — cabinet, legs and TV screen.
18. **`axe`** — handle, head and blade.
19. **`bow`** — curved limbs, grip and string.
20. **`hammer`** — handle and double head.
21. **`mace`** — shaft, grip and spiked head.
22. **`city`** — skyline of towers with windows.
23. **`loft`** — custom lofted mesh from `loft_sections`.
24. **`text3d`** — extruded pixel-font 3D lettering (dedicated `blender_text3d`).
25. **`blender_world`** — themed world builder (city/farm/scifi/fantasy) with roads, buildings,
    trees, rocks, `world.json`, collision STL and a **walkable WASD preview**.
26. **`blender_papercraft`** — A4 cut-and-fold net with numbered parts and glue tabs.
27. **`blender_printcheck`** — watertight/non-manifold/overhang/thin-wall analysis, 3MF, split
    parts, build-bed layout and multi-size pack.
28. **`blender_meshdoctor`** — weld, hole fill, duplicate/degenerate removal, normal unify, then
    print re-check.
29. **`blender_passport`** — A4 spec sheet with hero render, palette, stats, prompt and QR.
30. **`blender_prompts`** — 45-prompt gallery by category + deterministic daily challenge.
31. **`blender_history`** — list/search every build and remix by id/index with a new colour.
32. **`blender_accessibility`** — WCAG contrast score + three colour-blindness simulations.
33. **`blender_text3d`** — dedicated 3D lettering tool with GLB/OBJ/STL/USD output.
34. **`blender_queue`** — render up to 9 prompts with individual PNGs and a contact sheet.
35. **Bevel** (`bevel`) — chamfered box edges without changing overall size.
36. **Voxelize** (`voxel`) — rebuild the silhouette from cubes at a chosen resolution.
37. **Clean topology** (`clean_topology`) — weld duplicates and drop degenerate triangles.
38. **Outline shell** (`outline`) — inverted hull for toon/game looks.
39. **Detail levels** (`detail:"low"|"high"`) — decimate or subdivide once.
40. **Proportions** (`proportions`) — realistic, cartoon or chibi body ratios.
41. **Character extras** (`character`) — hat, hair, backpack, cape, glasses and beard.
42. **Vehicle kits** (`vehicle_options`) — spoiler, roof rack, bullbar, underglow, sunroof and
    offroad/sport wheels.
43. **Detail pass** (`detail_pass`) — grille, handles, lights and roof details for car/house/robot/human.
44. **Mood grading** (`mood`) — happy/calm/dark/scary/epic palette + colour grade, with palette
    extraction stored in `scene.json`.
45. **Camera waypoints** (`camera_waypoints`) — exact timed camera path written as
    `BF_CameraWaypoints` in `scene.py`.
46. **Sub-animations + new clips** (`sub_animations`) — per-part spin/bob/wave/pulse/sway, plus
    `idle`, `run`, `wave`, `jump` and `drop` clips.
47. **Toon bands + fake AO** (`shade_bands`, `fake_ao`) — quantised shading and screen-space
    contact shadows in stills and turntables.
48. **Motion renders + AVI** — `grow`, `drop`, `storyboard` and `shadow` outputs, plus uncompressed
    BI_RGB `turntable.avi`.
49. **New exporters and web pages** — `model.usda`, 64-byte-aligned `model.usdz`,
    `model-minecraft.json` + `MINECRAFT.txt`, `model.3mf`, `spin.html` and `ar.html`.
50. **Themed batch packs** — `blender_batch` themes: city, farm, scifi, fantasy, food, furniture,
    animals and weapons (8 models each).

Also: all new options persist in `scene.json` and replay through camera/script/preview/render/
animation/paint; Hinglish detection extended to the new animals, food, furniture and weapons;
`blender_selftest` now runs 94 checks; test suites v1.4–v2.7 updated and a new `v27.js` covers the
whole v3 surface.

## 2.8.0 — 2026-12-06
Graphics/deca refresh: glitch & film FX, holofoil, depth/ID passes, wireframe GIFs, seasonal recipes and exact print fit.

- **Glitch FX** (`glitch` on renders): RGB-split + torn slice offsets, seeded.
- **Film grain + vignette** (`film` on renders): deterministic grain and corner darkening.
- **Holographic foil** (`render_style:"holofoil"`): rainbow Fresnel environment in CPU renderer and WebGL preview.
- **Wireframe GIFs**: turntable frames now draw spin-accurate edges when the wireframe style is used.
- **Depth map export** (`depth_map:true` on `blender_render`): grayscale depth PNG per view.
- **ID / normal passes** (`pass_mode:"id"|"normal"`): flat per-group ID colours or view-space normals for compositing.
- **Exact print fit** (`blender_estimate` + `target_height_mm`/`target_width_mm`/`target_depth_mm`): scales to an exact millimetre size and writes `model-print.stl` in millimetres.
- **Seasonal auto recipe**: `recipe:"auto"` picks showroom/toy/matte by date (Diwali/Holi/Christmas/Eid/monsoon windows) on game-ready/paint/render and shuffle.
- Composite/panorama/wave/snow-globe/compare/estimate/marker/diorama tools refreshed (estimate print-fit, seasonal recipes).
- 47 MCP tools (unchanged), version bumped across all metadata.


## 2.7.0 — 2026-12-06

Smart Smooth (angle-based smoothing).

- New `smart_smooth` (true or degrees) + `smooth_angle` options on generating tools:
  vertices weld, faces union only across edges shallower than the angle threshold
  (default 35°), and sharp-edge vertices split so creases stay flat. Curves shade
  smooth while panel edges and cube corners stay crisp.
- Stored as `smart_smooth:<degrees>` in `scene.json` and preserved by paint, render,
  bake, LOD, share, transfer and the scene composer. Takes precedence over `smooth:true`.
- Cube: 24 verts with axis-aligned normals (vs 8 blobby global-smooth corners);
  car: 2840 verts at 35° (vs 1214 fully smooth, 5708 faceted).
- 47 MCP tools (unchanged), version bumped across all metadata.


## 2.5.0 — 2026-12-06

Deca Pack: ten more updates.

1. **Style recipes** — `recipe` (showroom/rusty/toy/cyberpunk/matte) bundles material+clearcoat+wear+grade defaults on game-ready/paint/render.
2. **Weather FX** — `weather` rain/snow/dust overlay (seeded) on renders, share, hero and brand stills.
3. **3D QR plaque** (`blender_qr3d`) — QR codes as extruded scannable geometry + 2D reference PNG.
4. **Storyboard** (`blender_storyboard`) — labelled multi-view contact sheet with title header.
5. **Sticker pack** (`blender_sticker`) — transparent renders with white outline dilation.
6. **Heightmap terrain** (`blender_terrain`) — PNG/PGM heightmap (in-worker DEFLATE+PNG decoder) or seeded procedural noise, biome colours by height/slope.
7. **Assembly GIF** (`blender_assembly`) — exploded factor ping-pong animation.
8. **Day-night timelapse** (`blender_timelapse`) — orbiting key light (`light_angle` in the renderer) as a GIF.
9. **LOD demo** (`blender_lod_demo`) — LOD levels ping-pong GIF with burnt-in triangle labels.
10. **Bas-relief** (`blender_relief`) — photo/PNG luminance → relief plaque mesh.
- 39 MCP tools, version bumped across the manifest, plugin metadata and marketplace indexes.

## 2.4.0 — 2026-12-05

Graphics Pack: the remaining nine graphics updates (with PBR from 2.3.0, the full list of ten is complete).

- **Soft shadows**: layered three-step falloff contact shadow in CPU renders.
- **Bloom**: bright/emissive threshold glow on stills (default on, `bloom:false` disables).
- **Colour grades + tone mapping**: `grade` (filmic default ACES-style curve, vivid, cinematic, pastel, noir) on render/share/hero/brand/game-ready.
- **Environment sky in Blender scenes**: gradient world nodes (`BF_SkyRamp`) for reflections.
- **Edge wear & grunge bakes**: `wear` (default 0.55) lightens triangle edges, dirties low areas, adds scratches; padding now bleeds pattern to cell edges.
- **Clearcoat**: `clearcoat` on paint/bake/import/game-ready — GLB `KHR_materials_clearcoat` + Blender Principled coat.
- **Depth of field**: opt-in `dof`/`dof_strength` depth-based blur in stills.
- **Fog**: opt-in `fog`/`fog_density` distance haze in stills and turntable GIFs.
- **4K bakes**: size 4096 accepted everywhere texture sizes are (with the seam-bleed fix).
- 31 MCP tools (unchanged), version bumped across all metadata.

## 2.3.0 — 2026-12-05

PBR Renderer Upgrade.

- CPU renderer (`blender_render`, share cards, batch thumbs, hero shots) now uses
  Cook-Torrance GGX direct lighting with Schlick-GGX geometry and Schlick Fresnel,
  hemisphere ambient and procedural gradient-sky environment reflections.
- WebGL preview shader upgraded to the same PBR model (new `uMetallic`/`uRoughness`
  uniforms per material group).
- Chrome, glass and polished metal now show tight highlights and sky reflections
  instead of flat grey; roughness visibly spreads or tightens highlights.
- GLB/OBJ output unchanged — files always carried metallic/roughness factors;
  the renderers now honour them properly.
- 31 MCP tools (unchanged), version bumped across all metadata.

## 2.2.0 — 2026-12-05

Smooth Mode for low-poly models.

- `smooth:true` on generating tools welds duplicate vertices and rebuilds area-weighted
  smooth normals: same silhouette and triangle count (minus a few degenerate triangles),
  no facets. Implemented as `smoothModel()` reusing the import weld/smooth pipeline.
- The flag is stored in `scene.json` (`smooth:true`) and preserved by paint, render, bake,
  LOD, share, transfer and the scene composer; `blender_import` accepts `smooth:true` as an
  alias for `normals:"smooth"`.
- `blender_catalog` documents the option; `blender_selftest` checks cube welding
  (36 -> 8 vertices) and car vertex reduction.
- Version bumped across the manifest, plugin metadata and marketplace indexes (31 tools unchanged).

## 2.1.0 — 2026-12-05

Pack 2.1: five more updates.

- **Scene Composer 2.0** (`blender_sceneComposer` rewritten): auto-layout (row/grid/circle/manual)
  for up to 8 objects from a multi-object prompt, an explicit `objects` array, scenes or files;
  gap spacing, ground alignment, per-object scale/rotation, `layout.json` + hero render.
  The old merge bug (NaN positions) is fixed.
- **Cutaway view** (`blender_cutaway`): plane clipping by axis/fraction/metres with kept-side
  choice, triangle stats in `cutaway.json`.
- **Mirror & Array** (`blender_array`): mirror/flip across an axis plane or a centred
  cols×rows grid of copies with gap spacing.
- **Brand kit** (`blender_brand`): hero render with a burnt-in name/tagline bar (Latin pixel font).
- **Scale reference** (`blender_measure`): model beside a 1.87 m human silhouette and a
  0.5 m-tick ruler; size reported in metres and in humans.
- 31 MCP tools, version bumped across the manifest, plugin metadata and marketplace indexes.

## 2.0.0 — 2026-12-05

Ten-Pack: ten updates in one release.

1. **Blueprint export** (`blender_blueprint`): orthographic front/side/top SVG drawings with metre dimensions.
2. **Exploded view** (`blender_exploded`): per-group centroid offsets, hero render and `exploded.json`.
3. **Render styles** (`blender_render` + `render_style`): clay, wireframe (edge overlay), xray and hologram.
4. **Festive packs** (`blender_batch` + `festival`): ready-made Diwali, Holi, Christmas and Eid packs.
5. **Random dice** (`blender_random`): seeded kind/style/colour/camera/animation rolls, optional game-ready pipeline.
6. **Material transfer** (`blender_transfer`): copy material groups between scenes with matched/unmatched report.
7. **Auto variants** (`blender_variants`): seeded preset/colour variations with contact sheet and gallery.
8. **Sprite sheets** (`blender_sprite`): turntable or six-view sprite atlas PNG + `sprites.json`.
9. **Texture pack** (`blender_texture`): standalone procedural basecolor/normal/ORM maps and a textured plane GLB.
10. **Smart hero shot** (`blender_hero`): best view chosen by silhouette coverage, all angles saved.
- New `pack-tools` skill detail file; catalog documents every addition.
- 27 MCP tools, version bumped across the manifest, plugin metadata and marketplace indexes.

## 1.8.0 — 2026-12-05

Platform Presets for Unity, Godot, Unreal and Three.js.

- New `blender_platform` tool (19th): applies an engine profile and runs the game-ready
  pipeline; with no source it writes `platform.json` + `PLATFORM.txt`.
- `blender_game_ready` accepts `platform`: unity/godot (feet pivot, 4 LODs, 1024px bake),
  unreal (feet, 5 LODs, 2048px), threejs (centre pivot, 3 LODs, no collision by default).
  Explicit arguments always override preset defaults; effective profile is saved in
  `game-ready.json` and printed in `GAME-READY.txt`.
- Aliases (`ue5`, `three`, `webgl`) are normalised; unknown platforms fall back to generic.
- `blender_catalog` lists all presets; `blender_selftest` checks aliases and override rules.
- 19 MCP tools, version bumped across the manifest, plugin metadata and marketplace indexes.

## 1.7.0 — 2026-12-05

One-Click Game-Ready Pack.

- New `blender_game_ready` tool (18th): runs source (prompt, existing scene.json, or imported
  GLB/OBJ/STL file) → paint → animation → texture bake → LOD + collision → share ZIP in one call.
- Writes `game-ready.json` (machine-readable step report) and `GAME-READY.txt` next to the
  baked textures, `lod/` set and share bundle. Steps can be skipped with `bake`/`lod`/`share: false`.
- Step failures are reported with the failed step name; earlier outputs stay on disk.
- `blender_catalog` documents the pipeline; `blender_selftest` runs a lightweight pack end to end.
- 18 MCP tools, version bumped across the manifest, plugin metadata and marketplace indexes.

## 1.6.0 — 2026-12-05

Import & Optimize: existing GLB/OBJ/STL files become Blender Forge scenes.

- New `blender_import` tool (17th): parses GLB (nodes/matrices/materials/UVs), OBJ+MTL and
  binary/ASCII STL in the bare worker VM — no dependencies.
- Optimize pipeline: vertex welding, degenerate-triangle cleanup, `keep`/`flat`/`smooth`
  normals, `scale` and `target_size` rescaling, `target_tris` decimation, and `feet`/`center`/
  `none` pivot fixes.
- Imported meshes are stored in `scene.json` (`imported_groups`), so `blender_paint`,
  `blender_lod`, `blender_bake`, `blender_share`, `blender_render` and camera tools reuse the
  exact imported geometry instead of regenerating a procedural model.
- `README-IMPORT.txt` with before/after stats; `blender_catalog` documents the import options;
  `blender_selftest` checks OBJ/GLB/STL round-trips, welding and target-triangle decimation.
- New `import-tools` skill detail file.
- 17 MCP tools, version bumped across the manifest, plugin metadata and marketplace indexes.

## 1.5.1 — 2026-12-05

Scannable QR codes in share bundles.

- `blender_share` now writes `qr.png` and prints a scannable QR badge on `card.png`.
- New `qr` (default true) and `qr_text` arguments; `qr_text` can encode a URL (about 100 bytes).
- `share.html` shows the QR with a caption, and `share.txt` mentions it.
- Dependency-free QR encoder (byte mode, ECC L, versions 1–5) in `dev/src/33-qr.js`; verified against jsQR.
- `blender_selftest` checks QR PNG output and the 21×21 matrix.

## 1.5.0 — 2026-12-05

Game Dev Pack: LODs, texture baking, share bundles and Hinglish prompts.

- New `blender_lod` tool: `model-lod0..3.glb`, a box-hull `collision.glb`, `lod.json` and
  `README-LOD.txt`. Vertex-clustered decimation with connected-component welding, a triangle budget,
  optional OBJ copies and engine pivots (`feet`, `center`, `none`).
- New `blender_bake` tool: per-triangle UV atlas, procedural pattern rasterisation (wood, marble,
  rust, carbon, holo, ice, lava, concrete), and `basecolor.png` / `normal.png` / `orm.png` plus
  `model-baked.glb` with `TEXCOORD_0` and embedded PNG textures.
- New `blender_share` tool: hero `render.png`, padded `card.png`, optional `turntable.gif`,
  `share.html`, `share.txt` and a dependency-free store-mode ZIP with CRC32 for WhatsApp/Telegram.
- New `blender_prompt` tool: Hinglish/Hindi prompt engine. Detects `gaadi`, `kursi`, `mez`, `ghar`,
  `ped`, `talwar`, `batti`, `hawai jahaz`, `insaan`, `laal`, `neela`, `hara`, `peela`, `kaala`,
  `safed`, `sunehra` and Devanagari spellings; returns a ready-to-use `blender_model` call.
- GLB exporter writes `TEXCOORD_0`, `images`, `textures`, `samplers`, normal/ORM maps and
  `KHR_materials_emissive_strength`.
- `blender_catalog` lists LOD, bake, share and prompt capabilities; `blender_selftest` checks the
  LOD ladder, collision mesh, baked UVs, PNG output, ZIP magic and Hinglish parsing.
- New `game-tools` skill detail file.
- 16 MCP tools, version bumped across the manifest, plugin metadata and marketplace indexes.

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
