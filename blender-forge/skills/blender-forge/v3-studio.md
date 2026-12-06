# v3.0.0 studio pack: worlds, print, repair, history and the 50-item upgrade

Everything here is real output on disk. Use these tools when the user asks for a world, a printable
model, a papercraft craft sheet, a model spec card, accessibility advice, 3D lettering, a batch of
render ideas or a remix of an earlier model.

## New model families

`blender_model` understands 24 new `kind` values (plus `text3d`):

| Group | Kinds |
| --- | --- |
| Animals | `dog`, `cat`, `horse`, `bird` |
| Nature | `palm`, `cactus`, `rock`, `bush`, `flower` |
| Food | `burger`, `pizza`, `cake`, `cupcake` |
| Furniture | `sofa`, `bed`, `bookshelf`, `tvstand` |
| Weapons | `axe`, `bow`, `hammer`, `mace` |
| Scenes | `city`, `loft`, `text3d` |

Hinglish detection is extended: `kutta` → dog, `billi` → cat, `ghoda` → horse, `chidiya` → bird,
`khajoor` → palm, `kikar`/`cactus`, `burger`, `pizza`, `cake`, `sofa`, `palang` → bed, `almari` →
bookshelf, `kulhadi` → axe, `dhanush` → bow, `hathoda` → hammer, `gada` → mace, `sheher` → city.

```json
{"tool":"blender_model","args":{"prompt":"a cute brown puppy with a red collar"}}
{"tool":"blender_model","args":{"prompt":"ek neeli billi banao"}}
{"tool":"blender_model","args":{"prompt":"a low-poly pizza slice","kind":"pizza"}}
```

## Geometry and look options on `blender_model`

All of these also work on `blender_camera`, `blender_script`, `blender_render`, `blender_animation`,
`blender_paint`, `blender_style`, `blender_batch` items and the new tools that build a model.

| Option | Values | Effect |
| --- | --- | --- |
| `detail` | `low`, `medium`, `high` | Decimate, default, or subdivide once |
| `bevel` | `true` or `0.01`–`0.3` | Chamfer box edges; size stays the same |
| `voxel` | `true` (=12) or `4`–`48` | Rebuild the silhouette from cubes |
| `clean_topology` | `true` | Weld duplicates, drop degenerate triangles |
| `outline` | `true` | Inverted-hull shell for toon/game looks |
| `shade_bands` | `2`–`8` | Quantise shading into toon bands in renders |
| `fake_ao` | `true` or strength | Screen-space contact shadows |
| `mood` | `auto`, `happy`, `calm`, `dark`, `scary`, `epic` | Palette + colour grade from the prompt |
| `proportions` | `realistic`, `cartoon`, `chibi` | Human/character body ratios |
| `character` | `{hat, hair, backpack, cape, glasses, beard}` | Add character extras |
| `vehicle_options` | `{spoiler, roof_rack, underglow, sunroof, bullbar, wheel_style}` | Vehicle kit |
| `detail_pass` | `true` | Grille/handles/lights/roof details for car, house, robot, human |
| `loft_sections` | `[{y,w,d}, …]` or `[[y,w,d], …]` | Custom lofted profile (use `kind:"loft"`) |
| `camera_waypoints` | `[{t,pos,target}, …]` | Exact camera path |
| `sub_animations` | `{part:"motion", …}` | Per-part motion on top of the main clip |
| `spin_page` | `true` | Write `spin.html` (self-contained 360° orbit) |
| `ar_page` | `true` | Write `ar.html` (model-viewer AR/Quick Look) |
| `video` | `true` | Write `turntable.avi` |

```json
{"tool":"blender_model","args":{"prompt":"a scary haunted cottage","mood":"scary","shade_bands":4,"fake_ao":true}}
{"tool":"blender_model","args":{"prompt":"a red sports car","bevel":true,"voxel":12,"outline":true,"detail_pass":true}}
{"tool":"blender_model","args":{"prompt":"a hero","kind":"human","proportions":"chibi","character":{"cape":true,"glasses":true}}}
{"tool":"blender_model","args":{"prompt":"a custom vase","kind":"loft","loft_sections":[{"y":0,"w":0.3,"d":0.3},{"y":0.5,"w":0.5,"d":0.5},{"y":1,"w":0.2,"d":0.2}]}}
```

## Camera waypoints

`camera_waypoints` accepts a list of keys with normalised time `t` (0–1), camera `pos` and optional
`target`. The path is written into `scene.py` as `BF_CameraWaypoints` and stored in `scene.json`.

```json
{"tool":"blender_camera","args":{"model_path":"~/blender-forge/car-.../scene.json","camera_waypoints":[{"t":0,"pos":[4,2,4],"target":[0,0,0]},{"t":0.5,"pos":[0,3,5]},{"t":1,"pos":[-3,3,2]}]}}
```

## Sub-animations

`sub_animations` animates matching material groups independently: `{target:"motion"}` or
`[{target,motion}]`. Motions include `spin`, `bob`, `wave`, `pulse`, `sway` and `none`.
The main clip still plays on the root.

```json
{"tool":"blender_animation","args":{"model_path":"~/blender-forge/car-.../scene.json","animation":"spin","sub_animations":{"wheel":"spin","flag":"wave"}}}
```

## Animation clips

New clips: `idle`, `run`, `wave`, `jump`, `drop`. Existing: `spin`, `hover`, `bob`, `pulse`,
`tumble`, `sway`, `drive`, `walk`, `float`, `pop`, `none`.

## Render FX

| Option | Output |
| --- | --- |
| `shade_bands:4` | Toon-banded stills/turntable |
| `fake_ao:true` | Contact shadow darkening |
| `motion:"grow"` | Scale-in GIF (`grow.gif`) |
| `motion:"drop"` | Drop-and-settle GIF (`drop.gif`) |
| `motion:"storyboard"` | Four-view labelled GIF (`storyboard.gif`) |
| `motion:"shadow"` | Shadow-art PNG (`shadow.png`) |
| `format:"avi"` | `turntable.avi` uncompressed BI_RGB video |

```json
{"tool":"blender_render","args":{"model_path":"~/blender-forge/car-.../scene.json","format":"avi","gif_frames":12}}
{"tool":"blender_render","args":{"model_path":"~/blender-forge/car-.../scene.json","motion":"storyboard"}}
```

## Export formats

| `format` | Files |
| --- | --- |
| `usd` | `model.usda` (USD text) |
| `usdz` | `model.usdz` (64-byte-aligned store ZIP with `model.usda`) |
| `minecraft` | `model-minecraft.json` + `MINECRAFT.txt` |
| `3mf` | `model.3mf` (slicer package) |
| `all` | GLB + OBJ/MTL + STL (as before) |

```json
{"tool":"blender_model","args":{"prompt":"a low-poly dog","format":"usdz"}}
{"tool":"blender_model","args":{"prompt":"a red cube","format":"minecraft"}}
```

## `blender_world` — themed world builder

Builds a ground plane, roads, buildings with windows, trees and rocks, a walkable preview and a
collision STL.

- `theme`: `city`, `farm`, `scifi`, `fantasy` (also accepts the batch themes).
- `size` (world width), `buildings`, `trees`, `rocks`, `seed`, `color`, `accent_color`.
- Writes `model.glb`, `collision.stl`, `preview.html`, `scene.py`, `scene.json`, `world.json`,
  `README.txt`.
- `preview.html` has a **Walk (WASD)** button. Arrow keys work too; drag to look.

```json
{"tool":"blender_world","args":{"theme":"fantasy","size":12,"buildings":2,"trees":4,"rocks":2}}
```

## `blender_papercraft` — A4 cut-and-fold net

Unfolds the biggest material groups into a printable A4 SVG with numbered parts and glue tabs.

- `parts` 1–8 (default 4), `model_path` or `prompt`.
- Writes `papercraft-net.svg`, `papercraft.json`, `README-PAPERCRAFT.txt`.
- Print at 100%, cut solid lines, score dashed folds.

```json
{"tool":"blender_papercraft","args":{"model_path":"~/blender-forge/cottage-.../scene.json","parts":3}}
```

## `blender_printcheck` — printability report

Checks watertightness, non-manifold edges, overhang %, thin walls (<0.8 mm) and surface area.

- `target_height_mm` scales to an exact print height.
- `three_mf:true` writes `model.3mf`.
- `split_parts:true` writes one STL per material group under `parts/`.
- `bed_layout:true` arranges parts on a `bed_x` × `bed_z` bed (mm) with `gap`, writes
  `bed-layout.stl` and `bed-layout.json`.
- `multi_size:true` writes a `sizes.zip` with 25/50/75/100/150 mm copies.
- Always writes `print-report.json` and `model-print.stl`.

```json
{"tool":"blender_printcheck","args":{"model_path":"~/blender-forge/car-.../scene.json","target_height_mm":100,"three_mf":true,"split_parts":true,"bed_layout":true}}
```

## `blender_meshdoctor` — repair

Welds vertices, removes duplicate/degenerate triangles, unifies normals, fills boundary holes and
re-runs the print check. Writes `model-repaired.glb`, `model-repaired.stl`, `mesh-doctor.json`.

```json
{"tool":"blender_meshdoctor","args":{"model_path":"~/blender-forge/broken-.../scene.json"}}
```

## `blender_passport` — model spec sheet

A4 PNG with a hero render, palette swatches, triangle/vertex counts, bounds, prompt and a scannable
QR. Options: `width` (default 900), `accent`, `background`, `grade`, `notes`, `qr_text`.
Writes `model-passport.png` and `model-passport.json`.

```json
{"tool":"blender_passport","args":{"model_path":"~/blender-forge/car-.../scene.json","width":900,"notes":"Hero asset"}}
```

## `blender_accessibility` — palette check

Scores WCAG AA contrast, simulates protanopia/deuteranopia/tritanopia and lists hard-to-tell colour
pairs with suggested fixes. Writes `accessibility.json` and `accessibility.txt`.

```json
{"tool":"blender_accessibility","args":{"model_path":"~/blender-forge/robot-.../scene.json"}}
```

## `blender_prompts` — gallery + daily challenge

- `mode:"gallery"` returns 45 prompts grouped by category; `filter` matches category/tag/keyword.
- `mode:"daily"` returns a deterministic challenge for `date` (YYYY-MM-DD).
- `mode:"challenge"` returns a random challenge.

```json
{"tool":"blender_prompts","args":{"mode":"daily","date":"2026-12-06"}}
{"tool":"blender_prompts","args":{"mode":"gallery","filter":"animals"}}
```

## `blender_history` — list, search, remix

Every `blender_model` call appends to `~/blender-forge/history.json`.

- `action:"list"` with `limit`.
- `action:"search"` with `query` (name/prompt/kind).
- `action:"remix"` with `id` or `index`, optional `color`, `out_dir`; rebuilds the model with the new
  colour and writes a fresh folder.

```json
{"tool":"blender_history","args":{"action":"search","query":"sports"}}
{"tool":"blender_history","args":{"action":"remix","id":"mdl_...","color":"#00AAFF"}}
```

## `blender_text3d` — real 3D lettering

Extrudes pixel-font letters into a sign. `text` (max 24 chars), `size`, `depth`, `color`,
`accent_color`, `format`, `camera`. Writes the normal model set with `kind:"text3d"`.

```json
{"tool":"blender_text3d","args":{"text":"FORGE","size":0.2,"depth":0.2}}
```

## `blender_queue` — render moodboard

Builds and renders up to 9 prompts in one call. `model_options` is merged into every build.
Writes `render-0.png`…, `contact-sheet.png` (960 px wide) and `queue.json`.

```json
{"tool":"blender_queue","args":{"prompts":["a red car","a blue robot","a pine tree"],"model_options":{"mood":"epic"}}}
```

## Themed batch packs

`blender_batch` accepts `theme`: `city`, `farm`, `scifi`, `fantasy`, `food`, `furniture`, `animals`,
`weapons`. Each builds 8 matching models with the normal pack files.

```json
{"tool":"blender_batch","args":{"theme":"animals","name":"animal-pack"}}
```

## Scene persistence

Every v3 option is stored in `scene.json` and replayed by `blender_camera`, `blender_script`,
`blender_preview`, `blender_render`, `blender_animation` and `blender_paint`:
`detail`, `bevel`, `voxel`, `outline`, `clean_topology`, `shade_bands`, `fake_ao`, `mood`,
`loft_sections`, `camera_waypoints`, `sub_animations`, `world`, `text` and `palette`.
