# Ten-Pack v2.0: blueprint, exploded, styles, festive, dice and more

Ten extra updates. Most accept the usual sources: a `prompt`/`kind`, an existing
`model_path` (folder or `scene.json`), or a `file_path` (.glb/.obj/.stl).

## 1. Blueprint export — `blender_blueprint`

Orthographic front/side/top technical drawing as SVG, with metre dimensions.

```json
{"tool":"blender_blueprint","args":{"prompt":"a red sports car"}}
```

Writes `blueprint.svg` (coloured edges, dimension labels), `blueprint.json` and
`README-BLUEPRINT.txt`. Open the SVG in any browser/vector editor; hidden lines are shown.

## 2. Exploded view — `blender_exploded`

Moves each material group along its centroid direction so the model looks taken apart.

```json
{"tool":"blender_exploded","args":{"model_path":"~/blender-forge/red-car-20261205-112924","factor":0.5}}
```

Writes the normal export set (exploded geometry preserved in `scene.json`), `render.png`,
`exploded.json` (per-part offsets) and `README-EXPLODED.txt`. `factor` 0–1.5, default 0.35.

## 3. Render styles — `blender_render` + `render_style`

```json
{"tool":"blender_render","args":{"prompt":"a friendly robot","render_style":"clay","format":"png"}}
{"tool":"blender_render","args":{"model_path":".../scene.json","render_style":"wireframe"}}
```

Styles: `normal`, `clay` (matte grey), `wireframe` (bright edges over a dark hologram base),
`xray` (translucent), `hologram` (glowing cyan). The GIF in wireframe mode uses the dark base
without the edge overlay.

## 4. Festive packs — `blender_batch` + `festival`

```json
{"tool":"blender_batch","args":{"festival":"diwali"}}
{"tool":"blender_batch","args":{"festival":"christmas","name":"xmas-props"}}
```

Ready-made themed packs: `diwali`, `holi`, `christmas`, `eid` (5 items each with themed
colours/materials), built by the normal batch machinery. Unknown festival names error out.

## 5. Random dice — `blender_random`

```json
{"tool":"blender_random","args":{"seed":42}}
{"tool":"blender_random","args":{"game_ready":true,"material":"carbon"}}
```

Rolls kind, car style, colour, camera and animation. `seed` reproduces the exact roll.
Writes `dice.json` + `README-DICE.txt`; with `game_ready:true` it runs the full pipeline.
Pass `kind`/`color`/`camera`/`animation` to pin individual dice.

## 6. Material transfer — `blender_transfer`

```json
{"tool":"blender_transfer","args":{"model_path":"~/blender-forge/red-cube-.../scene.json","from_model_path":"~/blender-forge/gold-car-.../scene.json"}}
```

Copies colour/metallic/roughness/emissive/alpha/procedural pattern per material group
(matched by name, or `match:"index"`), rewrites the target files, and reports
matched/unmatched groups. Use `fields` to copy only some attributes.

## 7. Auto variants — `blender_variants`

```json
{"tool":"blender_variants","args":{"prompt":"a friendly robot","count":6,"seed":7}}
```

Generates seeded preset/colour variations of one model; every variant gets its own folder
(GLB by default) with `thumb.png`, plus `contact-sheet.png`, `variants.html` and
`variants.json`. Tune with `presets`, `colors`, `parts`, `count` (2–12).

## 8. Sprite sheets — `blender_sprite`

```json
{"tool":"blender_sprite","args":{"model_path":".../scene.json","mode":"views"}}
{"tool":"blender_sprite","args":{"prompt":"a red car","mode":"turntable","frames":24,"frame_size":256}}
```

`views` mode uses the six standard angles; `turntable` spins the model frame by frame.
Writes `sprite-sheet.png` plus `sprites.json` (grid, frame size, fps, views).

## 9. Texture pack — `blender_texture`

```json
{"tool":"blender_texture","args":{"material":"marble","size":1024}}
```

Bakes standalone PBR maps (`textures/basecolor.png`, `normal.png`, `orm.png`) for a
procedural pattern — wood, marble, rust, carbon, holo, ice, lava, concrete — plus a textured
plane `model-baked.glb`. With `model_path`/`prompt` it bakes that model's textures instead.
Perfect seamless tiling is not guaranteed for every preset.

## 10. Smart hero shot — `blender_hero`

```json
{"tool":"blender_hero","args":{"prompt":"a red sports car"}}
```

Renders all views, scores silhouette coverage against the background, saves the winner as
`hero.png` (others as `render-<view>.png`) with scores in `hero.json`. Tune with `width`,
`height`, `views`, `background`, `shadow`, `ss`.

## Suggested combos

```text
blender_random (seed)      -> surprise model ideas
blender_variants           -> pick a favourite look
blender_transfer           -> copy the look to another model
blender_texture            -> standalone maps for your own project
blender_blueprint/-exploded-> docs and presentation shots
blender_hero               -> best thumbnail for the share bundle
```
