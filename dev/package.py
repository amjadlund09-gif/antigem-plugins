#!/usr/bin/env python3
"""Validate the plugin package and build the release ZIP."""
import hashlib
import json
import os
import shutil
import zipfile
from pathlib import Path

BASE = Path(__file__).resolve().parent
PLUGIN = BASE / "blender-forge"
if not PLUGIN.is_dir():
    PLUGIN = BASE.parent / "blender-forge"
DIST = BASE / "dist"
OUT = DIST / "blender-forge"
VERSION = "7.1.1"
ZIP = DIST / f"blender-forge-{VERSION}.zip"

manifest = json.loads((PLUGIN / "manifest.json").read_text())
meta = json.loads((PLUGIN / "plugin.json").read_text())
assert manifest["manifest_version"] == 3
assert manifest["id"] == "blender-forge"
assert manifest["version"] == VERSION
assert meta["version"] == VERSION
assert manifest["worker"] == "worker.js"
assert manifest["tool_count"] == len(manifest["mcp_tools"]) == 90
assert meta["toolCount"] == 90
names = [t["name"] for t in manifest["mcp_tools"]]
assert len(names) == len(set(names)) == 90
for required_tool in ["blender_animation", "blender_paint", "blender_batch", "blender_lod", "blender_bake", "blender_share", "blender_prompt", "blender_import", "blender_game_ready", "blender_platform", "blender_blueprint", "blender_exploded", "blender_random", "blender_transfer", "blender_variants", "blender_sprite", "blender_texture", "blender_hero", "blender_cutaway", "blender_array", "blender_brand", "blender_measure", "blender_qr3d", "blender_storyboard", "blender_sticker", "blender_terrain", "blender_relief", "blender_assembly", "blender_timelapse", "blender_lod_demo", "blender_composite", "blender_panorama", "blender_wave", "blender_snowglobe", "blender_compare", "blender_estimate", "blender_marker", "blender_diorama", "blender_world", "blender_papercraft", "blender_printcheck", "blender_meshdoctor", "blender_passport", "blender_prompts", "blender_history", "blender_accessibility", "blender_text3d", "blender_queue", "blender_architecture", "blender_procedural", "blender_character", "blender_vehicle", "blender_motion", "blender_materialfx", "blender_meshcheck", "blender_printx", "blender_level", "blender_panel", "blender_recipe", "blender_subdivide", "blender_symmetry", "blender_boolean", "blender_terrainpro", "blender_svg3d", "blender_lithophane", "blender_building", "blender_rig", "blender_materialscan", "blender_director", "blender_gameexport", "blender_photogram", "blender_printpro", "blender_destroy", "blender_sequencer", "blender_addon", "blender_retopo", "blender_anime", "blender_bridge", "blender_toon", "blender_library", "blender_scatter"]:
    assert required_tool in names, required_tool

skills = PLUGIN / "skills"
main_skills = sorted(p.stem for p in skills.glob("*.md"))
expected_skills = [
    "anime-rain",
    "anime-scenes",
    "blender-3d-model-animation", "blender-android", "blender-cameras",
    "blender-files-and-paths", "blender-forge", "blender-game-tools",
    "blender-import-tools", "blender-modeling", "blender-pack-tools",
    "blender-scene", "blender-studio-tools", "blender-v4-studio",
    "blender-v6-studio", "blender-v7-studio",
]
assert main_skills == expected_skills, main_skills
assert (skills / "blender-forge").is_dir()
reference = sorted(p.name for p in (skills / "blender-forge" / "reference").glob("*.md"))
assert "README.md" in reference, reference
assert "ANDROID_AI_GUIDE.md" in reference, reference

anime = skills / "anime-scenes"
anime_files = [
    "README.md", "LICENSE", "SKILL.md",
    "anime-trees/SKILL.md", "anime-grass/SKILL.md", "anime-bushes/SKILL.md",
    "anime-clouds/SKILL.md", "anime-poles/SKILL.md",
    "engine/Root.example.tsx",
    "engine/anime/WindScene.tsx",
    "engine/anime/tree/paintTree2.ts", "engine/anime/tree/species.ts",
    "engine/anime/hillside/paintHillside.ts", "engine/anime/hillside/wind.ts",
    "engine/anime/forest/paintForest.ts",
]
for rel in anime_files:
    assert (anime / rel).is_file(), f"anime-scenes/{rel}"
assert (anime / "SKILL.md").read_text().startswith("---\nname: anime-scenes")
for rel in ["anime-trees", "anime-grass", "anime-bushes", "anime-clouds", "anime-poles"]:
    text = (anime / rel / "SKILL.md").read_text()
    assert text.startswith("---\nname: "), f"frontmatter {rel}"

rain = skills / "anime-rain"
rain_files = [
    "README.md", "LICENSE", "SKILL.md",
    "engine/Root.example.tsx",
    "engine/anime/rain/PondScene.tsx", "engine/anime/rain/RainScene.tsx",
    "engine/anime/rain/cam.ts", "engine/anime/rain/rain.ts",
    "engine/anime/rain/pond/pond.ts", "engine/anime/rain/cozy/paintCozy.ts",
    "engine/anime/rain/cozy/compositeCozy.ts",
    "engine/anime/tree/paintTree2.ts", "engine/anime/tree/species.ts",
    "engine/anime/hillside/wind.ts", "engine/anime/hillside/trees.ts",
]
for rel in rain_files:
    assert (rain / rel).is_file(), f"anime-rain/{rel}"
assert (rain / "SKILL.md").read_text().startswith("---\nname: anime-rain")

for required in ["manifest.json", "worker.js", "plugin.json", "icon.png", "icon.svg", "README.md", "LICENSE"]:
    assert (PLUGIN / required).is_file(), required

if DIST.exists():
    shutil.rmtree(DIST)
OUT.mkdir(parents=True)
for item in PLUGIN.iterdir():
    if item.name.startswith("."):
        continue
    if item.is_dir():
        shutil.copytree(item, OUT / item.name)
    else:
        shutil.copy2(item, OUT / item.name)

entries = []
for path in sorted(OUT.rglob("*")):
    if path.is_file():
        entries.append((path.relative_to(OUT).as_posix(), path))

with zipfile.ZipFile(ZIP, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    for name, path in entries:
        info = zipfile.ZipInfo(name, date_time=(2026, 12, 5, 12, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        zf.writestr(info, path.read_bytes())

with zipfile.ZipFile(ZIP) as zf:
    bad = zf.testzip()
    assert bad is None, bad
    names_in_zip = zf.namelist()
    assert "manifest.json" in names_in_zip
    assert "worker.js" in names_in_zip
    assert "skills/blender-forge.md" in names_in_zip
    for skill in expected_skills:
        assert f"skills/{skill}.md" in names_in_zip, skill
    assert "skills/blender-forge/reference/README.md" in names_in_zip
    for rel in anime_files:
        assert f"skills/anime-scenes/{rel}" in names_in_zip, f"anime-scenes/{rel}"
    for rel in rain_files:
        assert f"skills/anime-rain/{rel}" in names_in_zip, f"anime-rain/{rel}"
    assert not any(n.startswith("/") or ".." in n.split("/") for n in names_in_zip)

size = ZIP.stat().st_size
digest = hashlib.sha256(ZIP.read_bytes()).hexdigest()
(DIST / f"blender-forge-{VERSION}.sha256").write_text(f"{digest}  {ZIP.name}\n")
assert size < 128 * 1024 * 1024
assert len(entries) <= 5000

print(f"package OK: {len(entries)} files, {size} bytes")
print(f"zip: {ZIP}")
print(f"sha256: {digest}")
print("top-level:", ", ".join(n for n in sorted(names_in_zip) if "/" not in n))
