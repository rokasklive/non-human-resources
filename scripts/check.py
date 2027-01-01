#!/usr/bin/env python3
"""Checks that the files of each client agree. Run it from any folder."""
import json
import pathlib
import re
import sys

root = pathlib.Path(__file__).resolve().parent.parent
errors = []


def load(path):
    return json.loads((root / path).read_text())


claude = load(".claude-plugin/marketplace.json")
codex = load(".agents/plugins/marketplace.json")
if claude["name"] != codex["name"]:
    errors.append("the marketplaces have different names")
paths = {p["name"]: p["source"] for p in claude["plugins"]}
if paths != {p["name"]: p["source"]["path"] for p in codex["plugins"]}:
    errors.append("the marketplaces list different plugins")

for name, path in paths.items():
    shared, own = load(f"{path}/plugin.json"), load(f"{path}/.claude-plugin/plugin.json")
    for field in ("name", "version", "description", "license"):
        if shared.get(field) != own.get(field):
            errors.append(f"{name}: {field} differs between the two plugin.json files")
    for field in ("version", "description", "license"):
        if shared.get(field) != load(f"{path}/package.json").get(field):  # for OpenCode
            errors.append(f"{name}: {field} differs between plugin.json and package.json")
    shown = shared["extensions"]["com.openai"]["interface"]
    if shown["displayName"] != own["displayName"]:
        errors.append(f"{name}: displayName differs between the two plugin.json files")
    for icon in (own["icon"], shown["logo"], shown["composerIcon"]):
        if not (root / path / icon).is_file():
            errors.append(f"{name}: no file {icon}")
    if not (root / path / "LICENSE").is_file():  # only this folder is installed
        errors.append(f"{name}: no LICENSE")
    changelog = root / path / "CHANGELOG.md"
    if not changelog.is_file() or f"\n## [{shared['version']}] - " not in changelog.read_text():
        errors.append(f"{name}: CHANGELOG.md has no entry for {shared['version']}")
    if shared["name"] != name:
        errors.append(f"{name}: plugin.json has the name {shared['name']}")

bin = root / "plugins/opengrok/bin"
version = (bin / "VERSION").read_text().strip()
for system in ("darwin_amd64.tar.gz", "darwin_arm64.tar.gz", "linux_amd64.tar.gz", "linux_arm64.tar.gz", "windows_amd64.zip", "windows_arm64.zip"):
    if not re.search(rf"^[0-9a-f]{{64}}  opengrok-go-mcp_{re.escape(version[1:])}_{re.escape(system)}$", (bin / "checksums.txt").read_text(), re.M):
        errors.append(f"opengrok: no checksum for {version} on {system}")

if errors:
    sys.exit("\n".join(errors))
print(version)
