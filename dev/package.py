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
VERSION = "9.1.0"
ZIP = DIST / f"blender-forge-{VERSION}.zip"

manifest = json.loads((PLUGIN / "manifest.json").read_text())
meta = json.loads((PLUGIN / "plugin.json").read_text())
full = json.loads((BASE / "manifest.json").read_text())
groups = json.loads((BASE / "tool-groups.json").read_text())
assert manifest["manifest_version"] == 3
assert manifest["id"] == "blender-forge"
assert manifest["version"] == VERSION
assert meta["version"] == VERSION
assert manifest["worker"] == "worker.js"
assert "const PLUGIN_VERSION = '9.1.0';" in (PLUGIN / "worker.js").read_text()
assert (PLUGIN / "worker.js").read_bytes() == (BASE / "worker.js").read_bytes(), "worker.js not synced"
assert meta["description"] == manifest["description"], "plugin/manifest description drift"
assert manifest["tool_count"] == len(manifest["mcp_tools"]) == 8
assert meta["toolCount"] == 8
assert meta["actionCount"] == 98
assert manifest["action_count"] == 98
assert full["version"] == VERSION
assert full["tool_count"] == len(full["mcp_tools"]) == 98
names = [t["name"] for t in manifest["mcp_tools"]]
assert names == [
    "blender_core", "blender_studio", "blender_game",
    "blender_print", "blender_scene", "blender_anime_studio",
    "blender_tools", "blender_call",
], names
assert len(names) == len(set(names)) == 8
assert "8 MCP tools" in manifest["description"] and "98 actions" in manifest["description"]

all_tools = [t["name"] for t in full["mcp_tools"]]
assigned = []
for group in groups["groups"]:
    assert group["id"] and group["tool"] in names
    for tool in group["tools"]:
        assert tool in all_tools, tool
        assert tool not in assigned, f"duplicate group tool {tool}"
        assigned.append(tool)
assert len(assigned) == len(set(assigned)) == 98
assert set(assigned) == set(all_tools), "tool groups must cover all 98 actions"
for hub in manifest["mcp_tools"][:6]:
    schema = hub["inputSchema"]
    assert schema["additionalProperties"] is True
    assert "tool" in schema["properties"] and "args" in schema["properties"]
    assert len(schema["properties"]["tool"]["enum"]) >= 5
assert manifest["mcp_tools"][6]["name"] == "blender_tools"
assert manifest["mcp_tools"][7]["name"] == "blender_call"

skills = PLUGIN / "skills"
main_skills = sorted(p.stem for p in skills.glob("*.md"))
expected_skills = [
    "anime-rain", "anime-scenes", "blender-3d-model-animation", "blender-addon-development",
    "blender-android", "blender-animation", "blender-asset-qa", "blender-camera-framing",
    "blender-cameras", "blender-character-rigging", "blender-clothing", "blender-compositing",
    "blender-core", "blender-environment-kits", "blender-export-pipelines", "blender-facial-shapekeys",
    "blender-files-and-paths", "blender-forge", "blender-game-optimization", "blender-game-tools",
    "blender-gaussian-splats", "blender-geometry-nodes", "blender-hair-grooming", "blender-hardsurface-modeling",
    "blender-import-tools", "blender-interchange-qa", "blender-lighting-lookdev", "blender-modeling",
    "blender-pack-tools", "blender-pbr-materials", "blender-pipeline-automation", "blender-rendering",
    "blender-retopology-uv", "blender-scene", "blender-scene-setup", "blender-sculpting",
    "blender-simulation", "blender-studio-tools", "blender-stylized-npr", "blender-texture-baking",
    "blender-texturing", "blender-time-of-day", "blender-v4-studio", "blender-v6-studio",
    "blender-v7-studio", "blender-video-editing", "blender-weather-fx", "blender-workflow-recipes",
]
assert main_skills == expected_skills, main_skills
notice = PLUGIN / "THIRD_PARTY_NOTICES.md"
assert notice.is_file(), "third-party notices"
notice_text = notice.read_text()
assert "EL4CTEO/blender-skills" in notice_text
assert "MIT License" in notice_text
assert (skills / "LICENSE-blender-agent-skills.txt").is_file()
upstream_skills = [
    "blender-addon-development", "blender-animation", "blender-asset-qa",
    "blender-camera-framing", "blender-character-rigging", "blender-clothing",
    "blender-compositing", "blender-core", "blender-environment-kits",
    "blender-export-pipelines", "blender-facial-shapekeys", "blender-game-optimization",
    "blender-gaussian-splats", "blender-geometry-nodes", "blender-hair-grooming",
    "blender-hardsurface-modeling", "blender-interchange-qa", "blender-lighting-lookdev",
    "blender-pbr-materials", "blender-pipeline-automation", "blender-rendering",
    "blender-retopology-uv", "blender-scene-setup", "blender-sculpting",
    "blender-simulation", "blender-stylized-npr", "blender-texture-baking",
    "blender-texturing", "blender-time-of-day", "blender-video-editing",
    "blender-weather-fx", "blender-workflow-recipes",
]
assert len(upstream_skills) == 32
for name in upstream_skills:
    text = (skills / f"{name}.md").read_text()
    assert text.startswith("---\nname: " + name), name
    front = text.split("---", 2)[1]
    assert "license: MIT" in front, name
    assert (skills / name).is_dir(), name
assert (skills / "blender-core" / "scripts" / "run_in_blender.py").is_file()
assert (skills / "blender-core" / "references" / "bpy-patterns.md").is_file()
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

for required in ["manifest.json", "worker.js", "plugin.json", "icon.png", "icon.svg", "README.md", "LICENSE", "THIRD_PARTY_NOTICES.md"]:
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
    assert "skills/LICENSE-blender-agent-skills.txt" in names_in_zip
    assert "THIRD_PARTY_NOTICES.md" in names_in_zip
    for skill in upstream_skills:
        assert f"skills/{skill}.md" in names_in_zip, skill
        assert f"skills/{skill}/SKILL.md" not in names_in_zip, f"duplicate SKILL.md {skill}"
    assert "skills/blender-core/scripts/run_in_blender.py" in names_in_zip
    assert "skills/blender-addon-development/assets/addon_template/blender_manifest.toml" in names_in_zip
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
