/* ===== 4z-v5-dispatch.js ===== */

const V5_TOOL_TABLE = {
  blender_subdivide: toolSubdivide,
  blender_symmetry: toolSymmetry,
  blender_boolean: toolBoolean,
  blender_terrainpro: toolTerrainPro,
  blender_svg3d: toolSvg3d,
  blender_lithophane: toolLithophane,
  blender_building: toolBuilding
};

async function runTool(name, args, io) {
  const fn = V5_TOOL_TABLE[name];
  if (fn) return await fn(args || {}, io || defaultIO());
  return await runToolBase(name, args, io);
}
