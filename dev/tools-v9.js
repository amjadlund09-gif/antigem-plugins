'use strict';
/* v9 workflow tool specs: project packs, approve-then-run plans, versioned
   projects, art direction, custom timelines, modular game kits, printer
   profiles and the Bharat content pack. */
const S = (d) => ({ type: 'string', description: d });
const N = (d) => ({ type: 'number', description: d });
const B = (d) => ({ type: 'boolean', description: d });
const SRC = {
  prompt: S('Prompt to build the base model from (e.g. "a red sports car").'),
  file_path: S('Existing .glb/.obj/.stl file to use instead of a prompt.'),
  model_path: S('Blender Forge scene.json or model folder to load.'),
  out_dir: S('Output folder (defaults to ~/blender-forge/<name>-<stamp>).'),
  name: S('Output name.'), color: S('Main colour name or #hex.'),
  format: S('Export format: all (default), glb, obj, stl.'),
  camera: S('Camera preset for preview/GLB: orbit (default), static, turntable, dolly.'),
  preview: B('Write preview.html (default true).'),
  export_downloads: B('Copy files to Downloads/BlenderForge (default true).')
};
const P = (extra) => Object.assign({}, SRC, extra);

const PACKS = {
  packs: S('List packs, or select one: game, print, anime, presenter, archviz, bharat, all.'),
  pack: S('Pack id to show/apply: game, print, anime, presenter, archviz, bharat or all.'),
  apply: B('Save the pack on the active project as its default tool pack (default false).'),
  project: S('Project name to apply the pack to (default the active project).')
};

const PLAN = {
  prompt: S('What you want to make, in English or Hinglish. The planner turns it into concrete tool steps.'),
  pack: S('Optional pack id to bias the plan: game, print, anime, presenter, archviz, bharat.'),
  project: S('Project name used to store the plan and its outputs (default the active project or "default").'),
  plan_id: S('Existing plan id to show or approve.'),
  approve: B('Explicit approval flag. Required to execute a saved plan (default false).'),
  op: S('create (default when prompt is given), show, list, run or cancel.'),
  dry_run: B('Only describe the steps and estimated files; do not execute (default true until approve:true).'),
  max_steps: N('Safety cap on executed steps 1-12 (default 8).'),
  out_dir: SRC.out_dir,
  model_path: SRC.model_path,
  format: SRC.format
};

const PROJECT = {
  op: S('create, open, list, use, add, snapshot, snapshots, diff, restore, rename, status or remove_asset.'),
  project: S('Project name (default the active project).'),
  name: S('Project name for create/rename.'),
  description: S('Short project description.'),
  pack: S('Default tool pack: game, print, anime, presenter, archviz, bharat or all.'),
  asset_path: S('scene.json or model folder to register as an asset.'),
  label: S('Asset label (default the model name).'),
  tags: S('Comma list or array of asset tags.'),
  asset_id: S('Asset id for status/remove_asset.'),
  snapshot_id: S('Snapshot id for diff or restore.'),
  note: S('Snapshot note.'),
  limit: N('Max projects/snapshots to list 1-100 (default 25).')
};

const ART = P({
  view: S('Starting view: hero (default), front, side, isometric or auto.'),
  width: N('Render width 320-1280 (default 640).'),
  height: N('Render height 240-960 (default 480).'),
  background: S('studio (default), dark, light or transparent.'),
  candidates: N('Maximum candidate renders to score 3-12 (default 6).'),
  apply: B('Write the winning view/light recommendation into scene.json (default true).'),
  image_path: S('Optional existing PNG to score before rendering new A/B shots.')
});

const TIMELINE = P({
  animation: S('Base clip when no keyframes are given: spin, hover, walk, wave, jump, drop, idle, run, etc.'),
  keyframes: { type: 'array', description: 'Custom keyframes: [{t:0, translation:[0,0,0], rotation:[0,0,0], scale:[1,1,1]}, ...]. t is seconds or 0-1 fractions; rotation is in degrees.' },
  easing: S('Segment easing: linear (default), ease-in, ease-out, ease-in-out, bezier, bounce or step.'),
  duration: N('Clip length in seconds 0.5-30 (default 4).'),
  fps: N('Samples per second 8-60 (default 24).'),
  loop: B('Close the loop by matching the last key to the first (default true).'),
  amplitude: N('Motion amplitude multiplier 0.1-3 (default 1).'),
  gif: B('Render an animated GIF preview (default false).'),
  frames: N('GIF frames 6-24 (default 12).'),
  gif_width: N('GIF width 240-640 (default 360).'),
  gif_height: N('GIF height 180-480 (default 270).')
});

const KIT = {
  style: S('Kit style: dungeon (default), sci-fi, village, industrial or arena.'),
  grid: N('Grid cell size in metres 0.5-4 (default 1).'),
  cols: N('Layout columns 3-12 (default 6).'), rows: N('Layout rows 3-12 (default 6).'),
  seed: N('Deterministic layout seed.'),
  modules: S('Comma list or array of modules to build: wall, wall_door, wall_window, floor, ceiling, ramp, stairs, pillar, crate, barrel, arch, roof or all.'),
  layout: S('dungeon (default), room, corridor, arena or empty.'),
  engines: S('Comma list: unity, godot, unreal, threejs or all (default all).'),
  lods: B('Write a decimated LOD1 per module (default true).'),
  collision: B('Write a collision GLB per module and for the combined kit (default true).'),
  combine: B('Write kit.glb for the generated layout (default true).'),
  out_dir: SRC.out_dir, name: SRC.name
};

const PRINT_PROFILE = P({
  profile: S('Printer: bambu_x1c (default), prusa_mk4, ender3, resin_mars4, voron24 or custom.'),
  material: S('Material: PLA (default), PETG, ABS, TPU, resin, nylon.'),
  nozzle_mm: N('Nozzle diameter mm 0.2-1.2 (default from profile).'),
  layer_mm: N('Layer height mm 0.05-0.6 (default from profile).'),
  wall_mm: N('Shell/wall thickness mm 0.4-8 (default 1.2).'),
  infill_pct: N('Infill percentage 0-100 (default 15).'),
  hollow: B('Create a hollow shell with drain holes (default false).'),
  supports: B('Write support geometry for overhangs (default true).'),
  drain_holes: N('Drain holes 0-6 (default 2).'),
  auto_orient: B('Rotate the model to the print-friendly orientation (default true).'),
  split_plates: B('Split parts across multiple plates when the model does not fit (default true).'),
  copies: N('Number of copies to cost 1-20 (default 1).'),
  scale_pct: N('Scale percentage 10-400 (default 100).'),
  price_per_kg: N('Filament price per kg (default from material).'),
  bed_x: N('Custom bed width mm (profile default).'), bed_y: N('Custom bed depth mm.'),
  bed_z: N('Custom build height mm.')
});

const BHARAT = P({
  subject: S('auto_rickshaw (default), truck_art, temple, diya, festival, street or all.'),
  variant: S('Style variant: classic, deluxe, festive, weathered or neon.'),
  accent_color: S('Accent colour for trim, flags and panels.'),
  scale: N('Uniform scale 0.2-4 (default 1).'),
  detail: S('low, medium (default) or high.'),
  seed: N('Deterministic detail seed.'),
  preset: B('Return Hinglish prompt presets with the model (default true).'),
  globe: B('Write a presentation globe for the hero render (default false).')
});

module.exports = [
  {
    name: 'blender_packs',
    description: 'TOOL PACK PRESETS. Project-aware focused tool packs (game, print, anime, presenter, archviz, bharat, all). Lists only the categories/actions that matter for the current job, with a recommended first call and token estimate. Optionally saves the pack on the active project so plans and later calls stay focused.',
    properties: PACKS
  },
  {
    name: 'blender_plan',
    description: 'PLAN -> APPROVE -> RUN. Turns a prompt into a short, reviewable plan of real Blender Forge tool calls with time/files estimates. The plan is saved; nothing runs until you call again with plan_id and approve:true. Supports show, list, run, cancel and dry_run. This is the safe front door for multi-step jobs.',
    properties: PLAN
  },
  {
    name: 'blender_project',
    description: 'PROJECT WORKSPACE + VERSIONS. Create named projects with an asset registry, default tool pack, snapshots, inventory diff and restore. Snapshots copy scene files and key outputs so a previous version can be restored without rebuilding. Use op:create, open, add, snapshot, snapshots, diff, restore or status.',
    properties: PROJECT
  },
  {
    name: 'blender_art_director',
    description: 'AI ART DIRECTOR. Renders several camera/light candidates, scores composition, coverage, exposure, contrast, saturation, sharpness and subject placement, picks the best, and writes before/after A/B PNGs plus a fix list. Optionally applies the winning view/light to scene.json. Works from a prompt, model_path or an existing PNG.',
    properties: ART
  },
  {
    name: 'blender_timeline',
    description: 'ANIMATION TIMELINE 2.0. Custom keyframes over preset clips: translation, rotation and scale tracks, per-segment easing (linear/ease/bezier/bounce/step), perfect-loop closing, GLB export with the animation baked in, animation.json, preview.html and an optional GIF preview. Goes beyond the 16 fixed animation presets.',
    properties: TIMELINE
  },
  {
    name: 'blender_kit',
    description: 'MODULAR GAME KIT. Builds grid-snapped walls, doors, windows, floors, ramps, stairs, pillars, arches, roofs and props, then generates a dungeon/room/corridor/arena layout, a combined kit.glb, per-module LODs and collision meshes, a palette atlas, layout JSON and ready Unity/Godot/Unreal/Three.js import folders.',
    properties: KIT
  },
  {
    name: 'blender_print_profile',
    description: '3D PRINT PROFILES 2.0. Printer-aware plans for Bambu X1C, Prusa MK4, Ender 3, resin or custom machines: build-volume fit, auto orientation, supports, hollowing with drain holes, material/mass/cost, print-time ranges, multi-plate packing and slicer-ready STL/3MF files with a print-plan JSON.',
    properties: PRINT_PROFILE
  },
  {
    name: 'blender_bharat',
    description: 'BHARAT CONTENT PACK. Builds India-inspired low-poly assets: auto-rickshaw, truck-art truck, temple, diya, festival props and a street scene, with Hinglish prompt presets and presentation renders. Great for games, dioramas, posters and festival packs.',
    properties: BHARAT
  },
  {
    name: 'blender_queue',
    description: 'RENDER QUEUE 2.0. Two modes: pass prompts:[...] for the classic 9-prompt contact sheet, or pass op:"add" with prompts/jobs to build a persistent, resumable job queue. Job ops: add, run, status, cancel, retry, clear. Jobs survive worker restarts, run through the approve-first planner and report per-step results.',
    properties: Object.assign({}, SRC, {
      prompts: { type: 'array', items: { type: 'string' }, description: 'Classic mode: up to 9 prompts for one contact sheet. Job mode: prompts to enqueue.' },
      items: { type: 'array', description: 'Alternative list of prompts or {prompt, name, pack, project} job objects.' },
      model_options: { type: 'object', description: 'Options merged into every classic contact-sheet buildModel call.' },
      grade: { type: 'string', enum: ['normal', 'filmic', 'vivid', 'cinematic', 'pastel', 'noir'] },
      out_dir: SRC.out_dir,
      op: { type: 'string', enum: ['add', 'enqueue', 'run', 'next', 'status', 'list', 'cancel', 'retry', 'clear'], description: 'Job-queue operation. Omit for the classic contact-sheet mode.' },
      mode: { type: 'string', description: 'Alias for op; use "jobs" to force queue mode.' },
      jobs: { type: 'array', description: 'Job objects: {prompt, name, pack, project, plan_id, max_steps}.' },
      id: { type: 'string', description: 'Job id for cancel/retry/run.' },
      job_id: { type: 'string', description: 'Alias for id.' },
      pack: { type: 'string', description: 'Tool pack for queued jobs: game, print, anime, presenter, archviz, bharat, auto.' },
      project: { type: 'string', description: 'Project name for queued jobs.' },
      limit: { type: 'number', description: 'Jobs to list/run 1-120 (default 1 for run, 20 for status).' },
      max_steps: { type: 'number', description: 'Safety cap on plan steps per job 1-12 (default 8).' }
    })
  }
];
