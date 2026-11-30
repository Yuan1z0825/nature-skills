#!/usr/bin/env python3
"""Smoke tests for the nature-rockmech overlay.

Three properties must hold or the layer is silently broken:

1. Every path declared in manifest.yaml exists on disk, and any path leaving the
   skill directory goes only to ../nature-shared/ (upstream validator rule).
2. Every evidence ID cited in a fragment (``[E23]``) appears as a row in
   references/evidence-matrix.md, so no rule points at a paper that was never read.
3. The manifest name matches the SKILL.md frontmatter name.

Run:  python tests/test_manifest_paths.py
Exit: 0 = all pass, 1 = at least one failure (details on stdout).
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1]

PATH_RE = re.compile(r"(\.\./nature-shared/[^\s)\"']+|static/[^\s)\"']+|references/[^\s)\"']+)")
CITE_RE = re.compile(r"E(\d{2})")
ID_ROW_RE = re.compile(r"^\|\s*\*{0,2}E(\d{2})\*{0,2}\s*\|", re.MULTILINE)
CITE_N_RE = re.compile(r"\bN(\d{2})\b")
N_ROW_RE = re.compile(r"^\|\s*\*{0,2}N(\d{2})\*{0,2}\s*\|", re.MULTILINE)


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace")


def check_paths() -> list[str]:
    errors: list[str] = []
    manifest = read(SKILL / "manifest.yaml")
    raw = sorted(set(PATH_RE.findall(manifest)))
    if not raw:
        errors.append("manifest.yaml declares no route paths at all")
    for rel in raw:
        if ".." in Path(rel).parts and not rel.startswith("../nature-shared/"):
            errors.append(f"path leaves the skill directory by an illegal route: {rel}")
            continue
        if not (SKILL / rel).exists():
            errors.append(f"missing referenced path: {rel}")
    print(f"paths checked: {len(raw)}")
    return errors


def check_citations() -> list[str]:
    errors: list[str] = []
    matrix = read(SKILL / "references" / "evidence-matrix.md")
    known = set(ID_ROW_RE.findall(matrix))
    known_n = set(N_ROW_RE.findall(matrix))
    if not known:
        errors.append("evidence-matrix.md exposes no E## rows")
    cited: set[str] = set()
    cited_n: set[str] = set()
    for md in SKILL.rglob("*.md"):
        if md.name in {"evidence-matrix.md"}:
            continue
        body = read(md)
        cited |= {m for m in CITE_RE.findall(body) if int(m) <= 36}
        cited_n |= {m for m in CITE_N_RE.findall(body) if int(m) <= 12}
    unknown = sorted(cited - known)
    if unknown:
        errors.append(f"cited but absent from the matrix: {', '.join('E' + u for u in unknown)}")
    unknown_n = sorted(cited_n - known_n)
    if unknown_n:
        errors.append(f"cited but absent from the matrix: {', '.join('N' + u for u in unknown_n)}")
    print(f"evidence IDs: {len(known)} E-rows / {len(cited)} cited / "
          f"{len(known & cited)} used; {len(known_n)} N-rows / {len(cited_n)} cited")
    unused = sorted(known - cited)
    if unused:
        print(f"note: E rows never cited: {', '.join('E' + u for u in unused)}")
    unused_n = sorted(known_n - cited_n)
    if unused_n:
        print(f"note: N rows never cited: {', '.join('N' + u for u in unused_n)}")
    return errors


def check_names() -> list[str]:
    errors: list[str] = []
    skill_md = read(SKILL / "SKILL.md")
    manifest = read(SKILL / "manifest.yaml")
    fm = re.search(r"^---\s*\n(.*?)\n---", skill_md, re.DOTALL)
    if not fm:
        return ["SKILL.md has no YAML frontmatter"]
    m = re.search(r"^name:\s*(\S+)", fm.group(1), re.MULTILINE)
    if not m:
        return ["SKILL.md frontmatter has no name"]
    if m.group(1) != SKILL.name:
        errors.append(f"SKILL.md name {m.group(1)!r} != directory {SKILL.name!r}")
    m2 = re.search(r"^name:\s*(\S+)", manifest, re.MULTILINE)
    if not m2 or m2.group(1) != m.group(1):
        errors.append("manifest.yaml name does not match SKILL.md name")
    return errors


def main() -> int:
    errors = check_paths() + check_citations() + check_names()
    if errors:
        print("\nFAIL")
        for e in errors:
            print(f"- {e}")
        return 1
    print("\nPASS: paths, evidence IDs, and names are consistent")
    return 0


if __name__ == "__main__":
    sys.exit(main())
