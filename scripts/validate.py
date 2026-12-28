#!/usr/bin/env python3
"""Validates the plugin repository. Standard library only.

Checks manifests, frontmatter, cross-references between commands, agents,
skills and templates, the board's agent list, and hook scripts.
Exit code 0 when everything holds, 1 otherwise.
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
errors = []


def err(msg):
    errors.append(msg)


def frontmatter(path):
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        err(f"{path.relative_to(ROOT)}: missing frontmatter")
        return {}, text
    head, _, body = text[4:].partition("\n---\n")
    fields = {}
    for line in head.splitlines():
        if ":" in line and not line.startswith(" "):
            key, _, value = line.partition(":")
            fields[key.strip()] = value.strip()
    return fields, body


# Manifests
plugin = json.loads((ROOT / ".claude-plugin/plugin.json").read_text())
market = json.loads((ROOT / ".claude-plugin/marketplace.json").read_text())
for key in ("name", "version", "description", "license"):
    if not plugin.get(key):
        err(f"plugin.json: missing {key}")
for key in ("agents", "hooks"):
    if key in plugin:
        err(f"plugin.json: do not declare '{key}'; it is auto-discovered")
entry = market["plugins"][0]
if entry.get("name") != plugin.get("name"):
    err("marketplace.json: plugin name differs from plugin.json")
if entry.get("version") != plugin.get("version"):
    err("marketplace.json: version differs from plugin.json")
ns = plugin["name"]
changelog = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
if f"## [{plugin['version']}]" not in changelog:
    err(f"CHANGELOG.md: no entry for version {plugin['version']}")

# DeepSeek Harness bundle and index
bundle = json.loads((ROOT / "package.json").read_text())
if bundle.get("version") != plugin.get("version"):
    err("package.json: version differs from plugin.json")
patch = bundle.get("dsh", {}).get("bundle", {}).get("patch", "")
if not patch or not (ROOT / patch).is_file():
    err("package.json: dsh.bundle.patch does not name a file")
index_path = ROOT / "index.json"
if index_path.is_file():
    index = json.loads(index_path.read_text())
    if index.get("format") != 1:
        err("index.json: format must be 1")
    listed = index.get("plugins") or [{}]
    if listed[0].get("name") != bundle.get("name"):
        err("index.json: plugin name differs from package.json")
    if plugin.get("version") not in [v.get("version") for v in listed[0].get("versions", [])]:
        err(f"index.json: no version {plugin.get('version')}")

# Agents
agents = {}
for path in sorted((ROOT / "agents").glob("*.md")):
    fields, body = frontmatter(path)
    name = fields.get("name")
    if name != path.stem:
        err(f"{path.name}: name '{name}' differs from the file name")
    for key in ("description", "tools", "model"):
        if not fields.get(key):
            err(f"agents/{path.name}: missing {key}")
    if fields.get("model") not in ("opus", "sonnet", "haiku", "inherit", None):  # tiers: strong, standard, light
        err(f"agents/{path.name}: unexpected model '{fields.get('model')}'")
    agents[path.stem] = (fields, body)

# Skills
skills = set()
for path in sorted((ROOT / "skills").glob("*/SKILL.md")):
    fields, _ = frontmatter(path)
    if fields.get("name") != path.parent.name:
        err(f"skills/{path.parent.name}: name differs from the folder name")
    if len(fields.get("description", "")) < 40:
        err(f"skills/{path.parent.name}: description too short to trigger reliably")
    skills.add(path.parent.name)

for name, (fields, _) in agents.items():
    for ref in filter(None, (s.strip() for s in fields.get("skills", "").split(","))):
        if not ref.startswith(ns + ":") or ref.split(":", 1)[1] not in skills:
            err(f"agents/{name}.md: skill '{ref}' is not a '{ns}:<skill>' of this plugin")

# Commands and cross-references
texts = {}
for folder in ("agents", "commands", "skills"):
    for path in (ROOT / folder).rglob("*.md"):
        texts[path] = path.read_text(encoding="utf-8")
for path in sorted((ROOT / "commands").glob("*.md")):
    fields, _ = frontmatter(path)
    if not fields.get("description"):
        err(f"commands/{path.name}: missing description")
commands = {p.stem for p in (ROOT / "commands").glob("*.md")}

for path, text in texts.items():
    rel = path.relative_to(ROOT)
    for ref in re.findall(rf"`{ns}:([a-z0-9-]+)`", text):
        if ref not in agents and ref not in skills:
            err(f"{rel}: `{ns}:{ref}` is neither an agent nor a skill")
    for ref in re.findall(rf"/{ns}:([a-z0-9-]+)", text):
        if ref not in commands:
            err(f"{rel}: /{ns}:{ref} is not a command")
    for ref in re.findall(r"\$\{CLAUDE_PLUGIN_ROOT\}/([A-Za-z0-9_./-]+)", text):
        if not (ROOT / ref.rstrip("/.")).exists():
            err(f"{rel}: ${{CLAUDE_PLUGIN_ROOT}}/{ref} does not exist")
    for ref in re.findall(r"scripts/([a-z-]+\.sh)", text):
        if not (ROOT / "scripts" / ref).exists():
            err(f"{rel}: script {ref} does not exist")
    for ref in re.findall(r"\.develop/templates/([a-z-]+\.(?:md|yml))", text):
        if not (ROOT / "templates" / ref).exists():
            err(f"{rel}: template {ref} does not exist")

readme = "\n".join((ROOT / p).read_text(encoding="utf-8") for p in ("README.md", "docs/guide.md"))
for name in commands:
    if f"/{ns}:{name}" not in readme:
        err(f"README.md or docs/guide.md: command /{ns}:{name} is not documented")
for name in agents:
    if f"`{name}`" not in readme:
        err(f"README.md or docs/guide.md: agent {name} is not documented")

# Every relative link and anchor of the pages people read
def anchors(text):
    return {re.sub(r"[^\w\- ]", "", h.lower()).replace(" ", "-") for h in re.findall(r"^#+ (.+)$", text, re.M)}


for path in [ROOT / "README.md", *sorted((ROOT / "docs").glob("*.md"))]:
    text = path.read_text(encoding="utf-8")
    for ref in re.findall(r"\]\(([^)\s]+)\)", text) + re.findall(r'(?:src|href)="([^"]+)"', text):
        if re.match(r"[a-z]+:", ref):
            continue
        file, _, anchor = ref.partition("#")
        target = (path.parent / file).resolve() if file else path
        if not target.exists():
            err(f"{path.relative_to(ROOT)}: broken link {ref}")
        elif anchor and target.suffix == ".md" and anchor not in anchors(target.read_text(encoding="utf-8")):
            err(f"{path.relative_to(ROOT)}: no such section {ref}")

# Board shows every agent
board = (ROOT / "board/index.html").read_text(encoding="utf-8")
board_ids = set(re.findall(r"\{ id: '([a-z-]+)', label:", board))
specialties = {s for s in skills if s.startswith("dev-")}
roles = (set(agents) - {"dev"}) | specialties
if board_ids != roles:
    err(f"board/index.html: miners differ from the roles: {sorted(board_ids ^ roles)}")
for name in specialties:
    if f"`{name}`" not in readme:
        err(f"README.md or docs/guide.md: specialty {name} is not documented")

role_skills = dict(re.findall(r"(\w+): \[([^\]]*)\]", board[board.index("var ROLE_SKILLS"):board.index("var SKILLS")]))
for name, (fields, _) in agents.items():
    want = [s.strip().split(":")[1] for s in fields.get("skills", "").split(",") if s.strip()]
    if re.findall(r"'([^']+)'", role_skills.get(name, "")) != want:
        err(f"board/index.html: ROLE_SKILLS of {name} differs from agents/{name}.md")

# Context budget: what every run pays for. Raise a limit only on purpose.
def words(path):
    return len((ROOT / path).read_text(encoding="utf-8").split())


for name, (fields, _) in agents.items():
    preloaded = [s.strip().split(":")[1] for s in fields.get("skills", "").split(",") if s.strip()]
    total = words(f"agents/{name}.md") + sum(words(f"skills/{s}/SKILL.md") for s in preloaded)
    if total > 3500:
        err(f"agents/{name}.md: loads {total} words on every run (limit 3500); move something to an on-demand skill")

# The page is built from board/src: whatever changes there must be rebuilt
def lines(text):
    return "\n".join(line.rstrip() for line in text.splitlines())


template = (ROOT / "board/src/template.html").read_text(encoding="utf-8")
css = (ROOT / "board/src/scene.css").read_text(encoding="utf-8")
built = lines(board)
for part in re.split(r"/\*(?:bundle|scene-css)\*/", template) + [css]:
    if lines(part).strip() not in built:
        err("board/index.html: not rebuilt after a change in board/src (npm ci && npm run build there)")
        break
if len(board.encode()) > 5_000_000:
    err("board/index.html: over 5 MB")

# Hooks
hooks = json.loads((ROOT / "hooks/hooks.json").read_text())
if list(hooks) != ["hooks"]:
    err("hooks/hooks.json: the event map must be wrapped in a top-level 'hooks' key")
for event, groups in hooks.get("hooks", {}).items():
    for group in groups:
        for hook in group["hooks"]:
            for ref in re.findall(r"\$\{CLAUDE_PLUGIN_ROOT\}/([A-Za-z0-9_./-]+)", hook["command"]):
                if not (ROOT / ref).exists():
                    err(f"hooks.json ({event}): script {ref} does not exist")

if errors:
    print("\n".join(f"FAIL  {e}" for e in errors))
    sys.exit(1)
print(f"OK  {len(agents)} agents, {len(commands)} commands, {len(skills)} skills, {len(hooks['hooks'])} hook events")
