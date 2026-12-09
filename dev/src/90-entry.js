/* ===== 90-entry.js ===== */

/* MCP entry point. */

if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (!message || message.type !== 'mcp_tool_call') return false;
    (async () => {
      return await runTool(message.tool, message.args || {}, defaultIO());
    })()
      .then((result) => sendResponse({
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        structuredContent: result,
        isError: false,
        ...(result && typeof result === 'object' ? result : { value: result })
      }))
      .catch((err) => sendResponse({
        isError: true,
        error: err && err.message ? err.message : String(err),
        content: [{
          type: 'text',
          text: JSON.stringify({
            success: false,
            stop_loop: true,
            error: err && err.message ? err.message : String(err)
          }, null, 2)
        }]
      }));
    return true;
  });
  console.log('[' + PLUGIN_ID + '] worker ready v' + PLUGIN_VERSION);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    PLUGIN_ID, PLUGIN_VERSION, runTool, buildModel, normalizeSpec,
    exportGLB, exportOBJ, exportSTL, exportBlenderPython, buildPreviewHtml,
    RENDER_VIEWS, rRenderStills, rRenderTurntable, rEncodePNG, rEncodeGIF, writeRenderOutputs,
    RENDER_GRADES, normalizeRenderGrade, rBoxBlur, rApplyBloom, rApplyGrade, rApplyDOF, rDownsampleDepth, rApplyInk, rApplyPixelate, rApplyGlitch, rApplyFilm,
    ANIMATION_PRESETS, normalizeAnimation, buildAnimation, animationCatalog, animationSummary,
    MATERIAL_PRESETS, applyMaterialLab, materialLabCatalog,
    parseBatchItems, composeContactSheet, buildPackHtml,
    buildLODSet, decimateModel, buildCollisionModel, applyPivot,
    groupComponents, decimateComponent, gridDecimateComponent,
    bakeTextures, bakeAtlas, bakeModelWithUVs,
    zipStore, zipCrc32, buildShareHtml, shareText,
    qrEncode, qrEncodePng, qrDrawOnImage,
    translateHinglishPrompt, detectPromptCamera, detectPromptAnimation, hinglishMatches, toolPrompt,
    parseGLB, parseOBJ, parseSTL, parseImported, importedToModel, modelFromImportedGroups,
    optimizeImportedModel, impWeldGroup, smoothModel, smartSmoothModel,
    toolModel, toolCamera, toolScript, toolPreview, toolRender, toolAnimation, toolPaint, toolBatch,
    PLATFORM_PRESETS, normalizePlatform, platformPreset, platformCatalog, applyPlatformPreset,
    toolLOD, toolBake, toolShare, toolImport, toolGameReady, toolPlatform,
    toolBlueprint, toolExploded, toolRandom, toolTransfer, toolVariants, toolSprite, toolTexture, toolHero,
    toolCutaway, toolArray, toolBrand, toolMeasure,
    toolQr3d, toolStoryboard, toolSticker, toolTerrain, toolRelief, toolAssembly, toolTimelapse, toolLodDemo,
    toolComposite, toolPanorama, toolWave, toolSnowGlobe, toolCompare, toolEstimate, toolMarker, toolDiorama,
    decodePngRgba, decodeWav, estimateFilament, buildSnowGlobeModel, buildDioramaModel, buildWaveModel,
    seasonalRecipeId, seasonalInfo,
    toolComposite, toolPanorama, toolWave, toolSnowGlobe, toolCompare, toolEstimate, toolMarker, toolDiorama,
    decodePngRgba, decodeWav, estimateFilament, buildSnowGlobeModel, buildDioramaModel, buildWaveModel,
    normalizeRecipe, styleRecipe, recipeCatalog, applyStyleRecipe,
    buildQr3dModel, buildHeightfieldModel, proceduralHeights, sampleLuminanceGrid,
    decodePngImage, decodePgm, decodeHeightImage, encodeGifFromFrames, applyStickerOutline,
    buildCutModel, buildArrayModel, buildScaleReferenceModel,
    PIXEL_FONT, pixelTextWidth, drawPixelText, applyBrandOverlay,
    normalizeRenderStyle, applyRenderStyle, drawWireframeOnPixels,
    buildBlueprintSvg, buildExplodedModel,
    rollDice, composeSpriteSheet, makeTextureModel, scoreStillPixels,
    FESTIVAL_PRESETS, normalizeFestival, festivalItems, festivalCatalog,
    exportUSDA, exportUSDZ, exportMinecraftModel, export3MF, encodeAVI,
    p50RecalcModel, p50CleanTopology, p50VoxelizeModel, p50AddOutline, p50DetectMood,
    p50BuildTextModel, p50BuildWorldModel, p50BuildSubAnimations,
    analyzePrintModel, p50DoctorModel, p50BedLayout, p50SplitParts, p50PaperNet,
    p50BuildPassport, p50AccessibilityReport, p50PromptGallery, p50DailyPrompt,
    toolWorld, toolPapercraft, toolPrintcheck, toolMeshdoctor, toolPassport,
    toolPrompts, toolHistory, toolAccessibility, toolText3d, toolQueue,
    toolArchitecture, toolProcedural, toolCharacter, toolVehicle, toolMotion,
    toolMaterialfx, toolMeshcheck, toolPrintx, toolLevel, toolPanel, toolRecipe,
    toolAndroid, toolCatalog, toolSelftest,
    forgeCatalog, forgeCall, forgeRunHub, forgeSearch,
    FORGE_TOOL_GROUPS, FORGE_TOOL_SPECS, FORGE_PUBLIC_TOOL_NAMES
  };
}
