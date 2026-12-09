'use strict';
const S = (d) => ({ type: 'string', description: d });
const N = (d) => ({ type: 'number', description: d });
const B = (d) => ({ type: 'boolean', description: d });
const SRC = {
  prompt: S('Prompt to build the base model from (e.g. "sakura tree at sunset").'),
  file_path: S('Existing .glb/.obj/.stl file to use instead of a prompt.'),
  model_path: S('Blender Forge scene.json or model folder to load.'),
  out_dir: S('Output folder (defaults to ~/blender-forge/<name>-<stamp>).'),
  name: S('Output name.'), color: S('Main colour name or #hex.'),
  format: S('Export format: all (default), glb, obj, stl or glb_obj.'),
  camera: S('Camera preset for preview/GLB: orbit (default), hero, front, top.'),
  duration: N('Turntable duration seconds.'), fps: N('Animation FPS.'),
  resolution: N('Resolution for preview/video.'), preview: B('Write preview.html (default true).'),
  export_downloads: B('Copy files to Downloads/BlenderForge (default true).')
};
const P = (extra) => Object.assign({}, SRC, extra);

const ANIME = P({
  asset: S('Asset: tree, grove, grass, bush, cloud, pole, fence, pack (default auto from prompt).'),
  species: S('Tree species: sakura, pine, cedar, birch, maple, oak, willow, palm, bamboo, cypress, poplar, acacia, baobab, dead, bonsai, or mixed.'),
  season: S('Season: spring, summer, autumn, winter (default auto from prompt).'),
  count: N('Number of assets/trees 1-24 (default 1, grove 5).'),
  scale: N('Uniform scale 0.2-4 (default 1).'),
  seed: N('Deterministic seed.'),
  ground: B('Add a ground disc for trees/groves (default true).'),
  flowers: B('Add spring flowers to grass/bushes (default true).'),
  outline: B('Add inverted-hull outline geometry (default true).'),
  outline_thickness: N('Outline thickness 0.004-0.08 (default 0.018).'),
  shade_bands: N('Toon shade bands 2-5 (default 3).'),
  wind: B('Write wind keyframes in wind.py (default true).'),
  wind_amplitude: N('Wind sway degrees (default 4.5).'),
  toon_preset: S('Preview preset: anime (default), ghibli, shonen, cyberpunk, pastel, manga.'),
  width: N('Preview width (default 960).'), height: N('Preview height (default 720).')
});

const TOON = P({
  preset: S('Preset: anime (default), ghibli, shonen, cyberpunk, pastel, manga.'),
  accent_color: S('Accent/trim colour.'),
  shade_bands: N('Cel bands 2-8 (default from preset).'),
  outline: B('Add inverted-hull outline geometry (default true).'),
  outline_thickness: N('Outline thickness 0.002-0.09.'),
  sky: S('Sky: anime, day, sunset, night, storm, paper, pastel.'),
  speed_lines: B('Draw anime speed lines in the preview (default from preset).'),
  speed_strength: N('Speed line strength 0-1 (default 0.7).'),
  bloom: B('Apply bloom in the preview (default true).'),
  ink: N('Ink/edge strength 0-1 (default from preset).'),
  shadow: B('Draw a ground contact shadow (default false).'),
  wind: B('Add wind keyframes for canopy/grass groups (default false).'),
  view: S('Preview view: hero (default), front, rear, left, right, top, isometric.'),
  width: N('Preview width (default 960).'), height: N('Preview height (default 720).')
});

const BRIDGE = P({
  action: S('addon (default), send, sync/delta or status.'),
  job_action: S('Job type: import (default), sync, toon, render, toon_render.'),
  id: S('Job id for status lookup.'),
  bridge_dir: S('Bridge root folder (default ~/blender-forge/.forge-bridge).'),
  folder: S('Folder to delta-sync (sync action). Only changed GLBs are imported.'),
  models_folder: S('Alias for folder.'),
  model_key: S('Stable key for delta sync (default from the model or folder name).'),
  force: B('Resend/sync even when the model hash/mtime is unchanged (default false).'),
  addon_name: S('Add-on folder/ZIP name (default blender_forge_bridge).'),
  include_model: B('Bundle model.glb inside the add-on (default true).'),
  toon: B('Apply toon materials to imported meshes (default false).'),
  bands: N('Toon bands for the bridge (default 3).'),
  frame: B('Frame the imported model (default true).'),
  render: B('Render a PNG after import (default true for render jobs).'),
  transparent: B('Transparent render background (default false).'),
  width: N('Render width (default 1080).'), height: N('Render height (default 1080).')
});

const LIBRARY = {
  action: S('register (default when a source is given), list, search, tag, favorite, collection, remix, update, remove, pack or stats.'),
  id: S('Library asset id, hash or name for tag/favorite/remix/remove.'),
  hash: S('Mesh hash to find.'),
  query: S('Search text for list/search.'),
  tag: S('Filter by tag.'),
  tags: S('Tags to add or set (comma list or array).'),
  remove_tags: S('Tags to remove (comma list or array).'),
  favorite: B('Filter favourites or set favourite state.'),
  collection: S('Collection name (default "default").'),
  notes: S('Notes for the asset.'),
  allow_duplicate: B('Store even when the mesh hash already exists (default false).'),
  scale: N('Remix scale factor 0.2-4 (default 1).'),
  triangles: N('Optional remix target triangle count.'),
  registry_path: S('Registry JSON path (default ~/blender-forge/.forge-library/index.json).'),
  sort: S('Sort: created (default), updated, name, triangles.'),
  limit: N('Max entries 1-500 (default 50).'), offset: N('Result offset.'),
  source: S('Source label: generated, prompt, file, remix.'),
  prompt: SRC.prompt, file_path: SRC.file_path, model_path: SRC.model_path,
  kind: S('Model kind when registering from a prompt.'),
  name: SRC.name, color: SRC.color, accent_color: S('Accent colour for register/remix.'),
  out_dir: SRC.out_dir
};

const PHOTO = {
  file_path: S('Front PNG photo (required, PNG only).'),
  file_path_side: S('Optional side PNG silhouette for depth.'),
  file_path_back: S('Optional back PNG for depth and a front/back texture atlas.'),
  quality: S('Quality preset: draft, fast, standard (default), high, ultra.'),
  resolution: N('Silhouette grid 24-128 (default from quality / 64).'),
  decimate: N('Reduce grid resolution by 0-0.75 for fewer triangles (default 0).'),
  fill_holes: B('Fill enclosed silhouette holes (default true).'),
  cleanup: B('Remove tiny disconnected islands (default true).'),
  width_m: N('Width in metres (default auto from target height).'),
  target_height_m: N('Target height for auto-scale 0.2-10 m (default 1.75).'),
  depth_ratio: N('Depth ratio 0.2-3 (default 1 with side photo, else 0.62).'),
  texture_size: N('Texture size 256-1536 (default 768).'),
  out_dir: SRC.out_dir, name: SRC.name
};

const SCATTER = {
  preset: S('Preset: meadow (default), forest, autumn, winter, desert, tropical, night, mountain, cherry.'),
  prompt: SRC.prompt,
  seed: N('Deterministic seed.'),
  density: N('Density multiplier 0.3-2.5 (default 1).'),
  grid: N('Terrain grid 21-81 (default from preset).'),
  width_m: N('Terrain width in metres 6-120.'), depth_m: N('Terrain depth in metres.'),
  height_m: N('Terrain height in metres 0.4-40.'),
  trees: N('Tree count 0-80.'), grass: N('Grass clumps 0-400.'),
  bushes: N('Bush count 0-80.'), rocks: N('Rock count 0-100.'),
  hills: N('Background hills 0-10.'), clouds: N('Clouds 0-8.'),
  path: B('Add a winding path (default true for most presets).'),
  path_width: N('Path width metres 0.8-4 (default 1.8).'),
  water: B('Add a pond (default from preset).'),
  fence: B('Add a fence along the path (default from preset).'),
  wind: B('Write wind keyframes (default true).'),
  outline: B('Add an outline shell to the whole environment (default false).'),
  toon_preset: S('Preview preset: anime, ghibli, shonen, cyberpunk, pastel, manga.'),
  sky: S('Sky override: day, sunset, night, storm, paper, pastel, anime.'),
  view: S('Preview view (default hero).'),
  width: N('Preview width (default 960).'), height: N('Preview height (default 640).'),
  name: SRC.name, out_dir: SRC.out_dir, format: SRC.format,
  camera: SRC.camera, preview: SRC.preview, export_downloads: SRC.export_downloads
};

module.exports = [
  { name: 'blender_anime', description: 'ANIME 3D PACK. Builds low-poly anime trees (15 species incl. sakura, pine, maple, bamboo, palm, bonsai), grass, bushes, clouds, poles and fences with spring/summer/autumn/winter palettes, inverted-hull outlines, wind keyframes, an anime render, anime.json and wind.py.', properties: ANIME },
  { name: 'blender_bridge', description: 'LIVE BLENDER BRIDGE 3.0. Generates a Blender 4.2+ add-on with delta sync, a watched job queue, 2-second auto-import, camera/lights/ground setup, optional toon pass and render status; action:"send" queues a model, action:"sync" delta-syncs a model or whole folder (only changed GLBs), action:"status" reads Blender results.', properties: BRIDGE },
  { name: 'blender_toon', description: 'TOON & OUTLINE STUDIO. Cel-band shading, inverted-hull outlines, anime sky gradients, speed lines, bloom and rim light in six presets (anime, ghibli, shonen, cyberpunk, pastel, manga). Writes model-toon.glb, render-toon.png, toon.py and toon.json.', properties: TOON },
  { name: 'blender_library', description: 'ASSET LIBRARY 2.0. Persistent registry with tags, favourites, collections, mesh-hash duplicate detection, search, stats, remix/variants, portable library ZIP and automatic registration of every generated model.', properties: LIBRARY },
  { name: 'blender_scatter', description: 'ENVIRONMENT SCATTER. Builds a complete low-poly environment in one call: terrain bands, scattered trees/grass/bushes/rocks, winding path, fence, pond, background hills, clouds and fireflies with nine presets (meadow, forest, autumn, winter, desert, tropical, night, mountain, cherry). Writes GLB, preview render, top-down map, scatter.py and scatter.json.', properties: SCATTER },
  { name: 'blender_photogram', description: 'MULTI-VIEW PHOTO TO 3D. Front + optional side + optional back PNGs, asymmetric depth profiles, silhouette hole filling, tiny-island cleanup, front/back texture atlas, auto-scale and decimating quality presets. Writes textured GLB, STL, photo3d.json and a README. PNG only.', properties: PHOTO, required: ['file_path'] }
];
