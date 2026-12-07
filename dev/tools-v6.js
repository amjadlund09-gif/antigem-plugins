'use strict';
const S = (d) => ({ type: 'string', description: d });
const N = (d) => ({ type: 'number', description: d });
const B = (d) => ({ type: 'boolean', description: d });
const SRC = {
  prompt: S('Prompt to build the base model from (e.g. "red robot").'),
  file_path: S('Existing .glb/.obj/.stl file to use instead of a prompt.'),
  model_path: S('Blender Forge scene.json or model folder to load.'),
  out_dir: S('Output folder (defaults to ~/blender-forge/<name>-<stamp>).'),
  name: S('Output name.'), color: S('Main colour name or #hex.')
};
const P = (extra) => Object.assign({}, SRC, extra);
const RIG = P({
  rig_type: S('auto (default), humanoid, quadruped or generic.'),
  clips: S('Comma list or array: idle,walk,run,wave,jump,dance (default all five).'),
  fps: N('Animation FPS (default 24).'),
  duration: N('Optional clip duration override in seconds.')
});
const MAT = {
  file_path: S('PNG photo to scan into a seamless PBR material (required).'),
  name: S('Material name.'),
  tile_size: N('Output map size 128-1024 (default 512).'),
  contrast: N('Albedo contrast 0.2-2.5 (default 1.05).'),
  metallic: N('Metallic 0-1 (default 0).'),
  roughness: N('Roughness bias 0.05-0.98 (default 0.55).'),
  normal_strength: N('Normal map strength (default 2.6).'),
  apply_model_path: S('Optional scene.json / model folder to wrap in the material.'),
  apply_prompt: S('Optional prompt to build a model and wrap it in the material.'),
  out_dir: SRC.out_dir
};
const DIRECTOR = {
  prompt: S('Scene description, e.g. "cozy living room with sofa, table, lamp and plant".'),
  items: { type: 'array', description: 'Optional manual item list: [{kind:"sofa", color:"#B08968", position:[0,0,0]}] or ["sofa","table"].' },
  count: N('Number of items to place (default from prompt, 1-12).'),
  room: B('Add floor + back/left walls (default true).'),
  gap: N('Gap between items in metres (default 0.4).'),
  per_row: N('Items per row (default 4).'),
  floor_color: S('Floor colour (default wood #8B5A2B).'),
  seed: N('Placement seed.'),
  out_dir: SRC.out_dir, name: SRC.name
};
const GAMEEXPORT = P({
  engine: S('all (default), unity, godot, unreal, or a comma list.'),
  pivot: S('feet (default), center or none.'),
  scale: N('Uniform scale (default 1).'),
  lods: N('LOD levels 1-5 (default 4).'),
  collision: B('Generate a collision GLB (default true).'),
  sockets: B('Write sockets.json (default true).')
});
const PHOTO = {
  file_path: S('Front PNG photo (required).'),
  file_path_side: S('Optional side PNG photo for a depth profile.'),
  resolution: N('Silhouette grid 24-128 (default 64).'),
  width_m: N('Width in metres (default 1).'),
  depth_ratio: N('Depth ratio 0.2-3 (default 0.62 without side photo).'),
  texture_size: N('Texture size 256-1536 (default 768).'),
  out_dir: SRC.out_dir, name: SRC.name
};
const PRINTPRO = P({
  hollow: B('Create a hollow shell with drain holes (default true).'),
  wall_mm: N('Wall thickness in mm 0.4-8 (default 1.2).'),
  drain_holes: N('Drain holes 0-6 (default 2).'),
  clearance_mm: N('Print-in-place clearance 0.05-1.2 mm (default 0.2).'),
  supports: B('Generate support pillars (default true).'),
  max_supports: N('Maximum support pillars (default 40).'),
  test_coupon: B('Write tolerance + hinge coupons (default true).'),
  print_in_place: B('Write a print-in-place 3MF (default false).'),
  bed_x: N('Bed width mm (default 220).'),
  bed_y: N('Bed depth mm (default 220).'),
  bed_gap: N('Bed part gap mm (default 4).')
});
const DESTROY = P({
  mode: S('shatter (default), slice, bullet or drop.'),
  fragments: N('Shatter shard count 2-40 (default 9).'),
  slices: N('Grid slices per axis 2-4 (default 2).'),
  holes: N('Bullet holes 1-24 (default 6).'),
  seed: N('Random seed.'),
  force: N('Physics force multiplier 0.1-4 (default 1).'),
  duration: N('Bake duration seconds (default 2.2).'),
  fps: N('Bake FPS (default 12).'),
  physics: B('Write physics-bake.json + GIF (default true).')
});
const SEQUENCER = P({
  shots: { type: 'array', description: 'Shot list: [{view:"hero",title:"Intro",subtitle:"..."}] or ["hero","front","top"].' },
  width: N('Frame width 240-1280 (default 640).'),
  height: N('Frame height 180-1280 (default 480).'),
  fps: N('FPS 4-30 (default 12).'),
  frames_per_shot: N('Frames per shot 2-20 (default 8).'),
  transition: S('cut (default) or fade.'),
  title: S('Opening title (default model name).'),
  subtitle: S('Opening subtitle.'),
  grade: S('Colour grade for the stills.')
});
const ADDON = P({
  addon_name: S('Add-on folder/ZIP name (default blender_forge_bridge).'),
  include_model: B('Bundle model.glb + scene.py inside the add-on (default true).')
});
const RETOPO = P({
  target_tris: N('Target triangle count for decimation.'),
  voxel: N('Voxel remesh resolution 5-22 (instead of decimation).'),
  fill_holes: B('Fill boundary holes (default true).'),
  weld: B('Weld duplicate vertices (default true).'),
  unwrap: B('Smart box UV unwrap (default true).'),
  bake: B('Bake PBR textures (default true).'),
  texture_size: N('Bake size 128-1024 (default 512).'),
  smooth: B('Smooth normals (default true).'),
  smart_smooth: B('Angle-based smoothing (default false).'),
  smooth_angle: N('Smart smooth angle (default 35).')
});
module.exports = [
  { name: 'blender_rig', description: 'AUTO-RIG + SKELETAL ANIMATION. Builds a humanoid, quadruped or generic bone rig with smooth skin weights and exports model-rigged.glb with real glTF skins (JOINTS_0/WEIGHTS_0) plus idle, walk, run, wave and jump clips. Also writes rig.json and rig.py.', properties: RIG },
  { name: 'blender_materialscan', description: 'MATERIAL SCANNER. Turns a PNG photo into a seamless PBR material: albedo, normal, roughness, AO, height and ORM maps, a Blender material.py, material.mtl, an offline material.html swatch and a textured preview sphere. Optionally wraps an existing model with model-textured.glb.', properties: MAT, required: ['file_path'] },
  { name: 'blender_director', description: 'SCENE DIRECTOR 2.0. Builds a complete multi-object scene from a prompt: parses furniture/props, scales and floor-snaps them into a collision-free room layout, adds floor/walls, writes individual assets/*.glb, layout-top.png, director.json, lights/cameras and director.py.', properties: DIRECTOR },
  { name: 'blender_gameexport', description: 'GAME EXPORT 2.0. Exports Unity (Assets folder + editor prefab script), Godot (model.tscn), Unreal (unreal_import.py), an LOD ladder, collision mesh, sockets.json and game.json with triangle counts and import notes.', properties: GAMEEXPORT },
  { name: 'blender_photogram', description: 'PHOTO TO 3D. Builds a closed, UV-mapped photo statue from a front silhouette and an optional side photo: silhouette mask, depth profile, textured GLB, STL and photo3d.json. Works offline with PNG input.', properties: PHOTO, required: ['file_path'] },
  { name: 'blender_printpro', description: '3D PRINT PRO. Hollowing with drain holes, support pillars, tolerance and print-in-place hinge coupons, per-colour STL splitting, bed packing (3MF/STL/PNG) and a printpro.json report. Writes millimetre-scale STLs for slicers.', properties: PRINTPRO },
  { name: 'blender_destroy', description: 'DESTRUCTION & PHYSICS BAKE. Voronoi-style shatter, grid slice, bullet holes or drop mode, with capped fragments, individual shard GLBs, a rigid-body physics-bake.json, bake.py for Blender and a rendered physics GIF.', properties: DESTROY },
  { name: 'blender_sequencer', description: 'SHOT SEQUENCER. Multi-camera shot sequence with Ken Burns moves, crossfades, pixel titles/subtitles, PNG frame sequence, GIF/AVI, storyboard.png and shotlist.json.', properties: SEQUENCER },
  { name: 'blender_addon', description: 'BLENDER BRIDGE ADD-ON. Generates an installable Blender 4.2+ add-on ZIP with a Forge sidebar panel that imports the latest GLB, imports all GLBs and applies a Forge material. Optionally bundles model.glb and scene.py.', properties: ADDON },
  { name: 'blender_retopo', description: 'MODEL DOCTOR 2.0. Repairs holes/non-manifold edges, decimates or voxel-remeshes, smart-unwraps UVs, bakes basecolor/normal/ORM textures and writes a before/after REPORT.md plus retopo.json and retopo.py.', properties: RETOPO }
];
