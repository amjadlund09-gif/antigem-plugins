/* ===== 4z-v5-dispatch.js ===== */

const V5_TOOL_TABLE = {
  blender_subdivide: toolSubdivide,
  blender_symmetry: toolSymmetry,
  blender_boolean: toolBoolean,
  blender_terrainpro: toolTerrainPro,
  blender_svg3d: toolSvg3d,
  blender_lithophane: toolLithophane,
  blender_building: toolBuilding,
  blender_rig: toolRig,
  blender_materialscan: toolMaterialScan,
  blender_director: toolDirector,
  blender_gameexport: toolGameExport,
  blender_photogram: toolPhotogram,
  blender_printpro: toolPrintPro,
  blender_destroy: toolDestroy,
  blender_sequencer: toolSequencer,
  blender_addon: toolAddon,
  blender_retopo: toolRetopo,
  blender_anime: toolAnime,
  blender_bridge: toolBridge,
  blender_toon: toolToon,
  blender_library: toolLibrary,
  blender_scatter: toolScatter,
  blender_packs: toolPacks,
  blender_plan: toolPlan,
  blender_project: toolProject,
  blender_art_director: toolArtDirector,
  blender_timeline: toolTimeline,
  blender_kit: toolKit,
  blender_print_profile: toolPrintProfile,
  blender_bharat: toolBharat
};

async function runTool(name, args, io) {
  const input = args || {};
  if (name === 'blender_tools') return forgeCatalog(input);
  if (name === 'blender_call') return await forgeCall(input, io);
  if (FORGE_HUB_BY_NAME[name]) return await forgeRunHub(name, input, io);
  const fn = V5_TOOL_TABLE[name];
  if (fn) return await fn(input, io || defaultIO());
  return await runToolBase(name, input, io);
}
