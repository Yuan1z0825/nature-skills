"""Exercise the installed CLI without writing logs into the skill."""

import json
from pathlib import Path
import subprocess
import sys

import pytest

SKILLS = Path(__file__).resolve().parents[2] / "skills"
CLI = SKILLS / "nature-shared/scripts/reading_coverage.py"


@pytest.fixture
def run(tmp_path):
    def invoke(*args, ok=True):
        result = subprocess.run(
            [sys.executable, str(CLI), "coverage.jsonl", *args],
            cwd=tmp_path,
            capture_output=True,
            text=True,
        )
        assert (result.returncode == 0) == ok, result.stderr
        return result.stdout

    return invoke


def test_review_is_separate_from_output(tmp_path, run):
    paper = tmp_path / "paper.txt"
    paper.write_text("a\nb\nc\nd\n", encoding="utf8")
    run("read", paper, "1-3")
    assert json.loads(run("report"))["percent"] == 0
    run("confirm", "4", "--note", "not shown", ok=False)
    run("confirm", "1", ok=False)
    run("confirm", "1-2", "--note", "methods")
    run("confirm", "2,3", "--note", "results")
    run("rendered", "2", ok=False)
    paper.write_text("new version", encoding="utf8")
    run("read", paper, "1", ok=False)
    report = json.loads(run("report"))
    assert report["checked"] == "1-3"
    assert report["missing"] == "4"
    assert report["percent"] == 75


def test_exhibits_and_external_review(tmp_path, run):
    run("init", "4", "--note", "v1")
    run("init", "2", "--note", "v2", ok=False)
    run("rendered", "1-3")
    run("viewed", "2", "--note", "Fig 2, latency")
    run("external", "1", "--note", "viewer 4, intro")
    log = tmp_path / "coverage.jsonl"
    before = log.read_bytes()
    report = json.loads(run("report"))
    assert log.read_bytes() == before
    assert report["rendered_only"] == "1,3"
    assert report["checked"] == "1"
    assert report["percent"] == 25


def test_blank_and_invalid_ranges(tmp_path, run):
    paper = tmp_path / "pages.txt"
    paper.write_text("a\f\fc\f", encoding="utf8")
    for bad in ("0", "2-1", "1-4"):
        run("read", paper, bad, ok=False)
    assert not (tmp_path / "coverage.jsonl").exists()
    run("read", paper, "1-3")
    run("confirm", "2", "--note", "empty", ok=False)
    assert json.loads(run("report"))["read"] == "1,3"


def test_pdf(tmp_path, run):
    pdf = pytest.importorskip("pymupdf")
    with pdf.open() as doc:
        doc.new_page().insert_text((40, 40), "Methods")
        doc.new_page()
        doc.save(tmp_path / "sample.pdf")
    assert "Methods" in run("read", "sample.pdf", "1-2")
    assert json.loads(run("report"))["read"] == "1"


def test_shared_rule_is_reachable():
    for name in ("reader", "paper-card", "paper-xray", "academic-search"):
        root = SKILLS / f"nature-{name}"
        ref = "../nature-shared/core/reading-audit.md"
        assert ref in (root / "SKILL.md").read_text(encoding="utf8")
        assert (root / ref).is_file()
