#!/usr/bin/env python3
"""Lightweight PPTX QA for nature-paper2ppt outputs.

The script intentionally uses only the Python standard library so it can run in
minimal environments. It inspects PPTX XML for common delivery defects; it does
not replace rendered-slide visual review.
"""

from __future__ import annotations

import argparse
import json
import math
import re
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")
import zipfile
from dataclasses import dataclass, asdict
from pathlib import Path
from typing import Iterable
from xml.etree import ElementTree as ET


EMU_PER_INCH = 914400
EMU_PER_POINT = 12700
DEFAULT_SLIDE_CX = 12192000
DEFAULT_SLIDE_CY = 6858000

NS = {
    "p": "http://schemas.openxmlformats.org/presentationml/2006/main",
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
}

SHAPE_KINDS = {"sp": "text", "pic": "image", "graphicFrame": "table", "cxnSp": "connector"}

AI_PATTERNS = [
    ("一句话总结", re.compile(r"一句话总结")),
    ("最有价值的后续方向", re.compile(r"最有价值的后续方向")),
    ("不是……而是……", re.compile(r"不是.{0,18}而是")),
    ("不只是……更是……", re.compile(r"不只是.{0,18}更是")),
    ("值得注意的是", re.compile(r"值得注意的是")),
    ("总的来说", re.compile(r"总的来说")),
    ("从某种意义上", re.compile(r"从某种意义上")),
    ("提供了新的视角", re.compile(r"提供.{0,8}新的视角")),
    ("具有重要意义", re.compile(r"具有重要意义")),
    ("未来可以进一步探索", re.compile(r"未来可以进一步探索")),
]


@dataclass
class Finding:
    severity: str
    slide: int | None
    code: str
    message: str


@dataclass
class ShapeInfo:
    kind: str
    left: int
    top: int
    width: int
    height: int
    text: str
    cropped: bool = False
    crop_values: dict[str, int] | None = None

    @property
    def right(self) -> int:
        return self.left + self.width

    @property
    def bottom(self) -> int:
        return self.top + self.height

    @property
    def area_fraction(self) -> float:
        return (self.width * self.height) / (DEFAULT_SLIDE_CX * DEFAULT_SLIDE_CY)


def parse_xml(raw: bytes, path: str) -> ET.Element:
    try:
        return ET.fromstring(raw)
    except ET.ParseError as exc:
        raise SystemExit(f"Failed to parse {path}: {exc}") from exc


def local_name(tag: str) -> str:
    return tag.rsplit("}", 1)[-1]


def slide_number_from_path(path: str) -> int:
    match = re.search(r"slide(\d+)\.xml$", path)
    return int(match.group(1)) if match else 0


def get_slide_size(zf: zipfile.ZipFile) -> tuple[int, int]:
    try:
        root = parse_xml(zf.read("ppt/presentation.xml"), "ppt/presentation.xml")
    except KeyError:
        return DEFAULT_SLIDE_CX, DEFAULT_SLIDE_CY
    size = root.find(".//p:sldSz", NS)
    if size is None:
        return DEFAULT_SLIDE_CX, DEFAULT_SLIDE_CY
    return int(size.get("cx", DEFAULT_SLIDE_CX)), int(size.get("cy", DEFAULT_SLIDE_CY))


def text_from_node(node: ET.Element) -> str:
    return "".join(t.text or "" for t in node.findall(".//a:t", NS)).strip()


def shape_bounds(node: ET.Element) -> tuple[int, int, int, int] | None:
    xfrm = node.find(".//a:xfrm", NS)
    if xfrm is None:
        xfrm = node.find(".//p:xfrm", NS)
    if xfrm is None:
        return None
    off = xfrm.find("a:off", NS)
    ext = xfrm.find("a:ext", NS)
    if off is None or ext is None:
        return None
    return (
        int(off.get("x", "0")),
        int(off.get("y", "0")),
        int(ext.get("cx", "0")),
        int(ext.get("cy", "0")),
    )


def crop_info(node: ET.Element) -> tuple[bool, dict[str, int] | None]:
    src_rect = node.find(".//a:srcRect", NS)
    if src_rect is None:
        return False, None
    values = {key: int(src_rect.get(key, "0")) for key in ("l", "r", "t", "b")}
    return any(value != 0 for value in values.values()), values


IDENTITY = (1, 0, 0, 1, 0, 0)


def compose(parent, child):
    """Compose affine transforms, applying child coordinates before parent."""
    a, b, c, d, e, f = parent
    g, h, i, j, k, l = child
    return (a*g+c*h, b*g+d*h, a*i+c*j, b*i+d*j, a*k+c*l+e, b*k+d*l+f)


def orientation(xfrm, left, top, width, height):
    if xfrm is None:
        return IDENTITY
    angle = math.radians(int(xfrm.get("rot", "0")) / 60000)
    flip_x = -1 if xfrm.get("flipH") in {"1", "true"} else 1
    flip_y = -1 if xfrm.get("flipV") in {"1", "true"} else 1
    a, b = math.cos(angle)*flip_x, math.sin(angle)*flip_x
    c, d = -math.sin(angle)*flip_y, math.cos(angle)*flip_y
    x, y = left + width/2, top + height/2
    return (a, b, c, d, x-a*x-c*y, y-b*x-d*y)


def group_transform(node):
    xfrm = node.find("./p:grpSpPr/a:xfrm", NS)
    if xfrm is None:
        return IDENTITY
    off, ext = xfrm.find("a:off", NS), xfrm.find("a:ext", NS)
    child_off, child_ext = xfrm.find("a:chOff", NS), xfrm.find("a:chExt", NS)
    if any(value is None for value in (off, ext, child_off, child_ext)):
        return IDENTITY
    x, y = int(off.get("x", "0")), int(off.get("y", "0"))
    w, h = int(ext.get("cx", "0")), int(ext.get("cy", "0"))
    cw, ch = int(child_ext.get("cx", "0")), int(child_ext.get("cy", "0"))
    sx, sy = w/cw if cw else 1, h/ch if ch else 1
    mapping = (sx, 0, 0, sy, x-sx*int(child_off.get("x", "0")), y-sy*int(child_off.get("y", "0")))
    return compose(orientation(xfrm, x, y, w, h), mapping)


def transformed_bounds(bounds, transform, *, straight_connector=False):
    left, top, width, height = bounds
    a, b, c, d, e, f = transform
    # A straight connector runs along the diagonal before flips and rotation.
    # Transforming its two unused corners can falsely put it off the slide.
    vertices = [(left, top), (left + width, top + height)]
    if not straight_connector:
        vertices.extend([(left, top + height), (left + width, top)])
    points = [(a*x+c*y+e, b*x+d*y+f) for x, y in vertices]
    # Ignore sub-EMU floating-point noise at exact rotations and slide edges.
    x = math.floor(min(p[0] for p in points) + 1e-6)
    y = math.floor(min(p[1] for p in points) + 1e-6)
    right = math.ceil(max(p[0] for p in points) - 1e-6)
    bottom = math.ceil(max(p[1] for p in points) - 1e-6)
    return x, y, right-x, bottom-y


def extract_shapes(root: ET.Element) -> list[ShapeInfo]:
    shapes: list[ShapeInfo] = []

    def visit(node, transform):
        name = local_name(node.tag)
        if name == "grpSp":
            transform = compose(transform, group_transform(node))
        elif name in SHAPE_KINDS:
            bounds = shape_bounds(node)
            if bounds is None:
                return
            xfrm = node.find(".//a:xfrm", NS)
            if xfrm is None:
                xfrm = node.find(".//p:xfrm", NS)
            kind = SHAPE_KINDS[name]
            geom = node.find("./p:spPr/a:prstGeom", NS) if kind == "connector" else None
            straight = geom is not None and geom.get("prst") in {"line", "straightConnector1"}
            bounds = transformed_bounds(
                bounds, compose(transform, orientation(xfrm, *bounds)), straight_connector=straight
            )
            cropped, crops = crop_info(node)
            shapes.append(ShapeInfo(kind, *bounds, text_from_node(node), cropped, crops))
            return
        for child in node:
            visit(child, transform)

    visit(root, IDENTITY)
    return shapes


def chars_per_square_inch(text: str, width: int, height: int) -> float:
    if not text or width <= 0 or height <= 0:
        return 0.0
    area = (width / EMU_PER_INCH) * (height / EMU_PER_INCH)
    return len(text) / max(area, 0.01)


def add_bounds_findings(findings: list[Finding], slide_no: int, shapes: list[ShapeInfo], slide_cx: int, slide_cy: int) -> None:
    for shape in shapes:
        if shape.left < 0 or shape.top < 0 or shape.right > slide_cx or shape.bottom > slide_cy:
            findings.append(
                Finding(
                    "high",
                    slide_no,
                    "shape_out_of_bounds",
                    f"{shape.kind} shape extends outside slide bounds",
                )
            )


def add_text_findings(findings: list[Finding], slide_no: int, shapes: list[ShapeInfo]) -> None:
    for shape in shapes:
        if not shape.text:
            continue
        for label, pattern in AI_PATTERNS:
            if pattern.search(shape.text):
                findings.append(
                    Finding(
                        "medium",
                        slide_no,
                        "ai_template_phrase",
                        f"Template-like phrase found: {label}",
                    )
                )
        density = chars_per_square_inch(shape.text, shape.width, shape.height)
        if len(shape.text) >= 60 and density > 80:
            findings.append(
                Finding(
                    "medium",
                    slide_no,
                    "text_overload",
                    f"Text box may overflow or feel dense ({len(shape.text)} chars)",
                )
            )


def add_image_findings(findings: list[Finding], slide_no: int, shapes: list[ShapeInfo], slide_cx: int, slide_cy: int) -> None:
    slide_area = slide_cx * slide_cy
    for shape in shapes:
        if shape.kind != "image":
            continue
        fraction = (shape.width * shape.height) / max(slide_area, 1)
        if shape.cropped:
            crop_sum = sum((shape.crop_values or {}).values())
            severity = "high" if crop_sum >= 25000 else "medium"
            findings.append(
                Finding(
                    severity,
                    slide_no,
                    "image_crop_applied",
                    f"Image has PPT crop settings {shape.crop_values}; confirm axes, legends, panel labels, and scale bars are preserved",
                )
            )
        if fraction < 0.08:
            findings.append(
                Finding(
                    "medium",
                    slide_no,
                    "small_evidence_image",
                    f"Image occupies only {fraction:.1%} of slide area; main evidence may be unreadable",
                )
            )


def near_miss_pairs(values: list[tuple[int, ShapeInfo]], threshold_min: int, threshold_max: int) -> Iterable[tuple[ShapeInfo, ShapeInfo, int]]:
    for index, (value_a, shape_a) in enumerate(values):
        for value_b, shape_b in values[index + 1 :]:
            delta = abs(value_a - value_b)
            if threshold_min <= delta <= threshold_max:
                yield shape_a, shape_b, delta


def add_alignment_findings(findings: list[Finding], slide_no: int, shapes: list[ShapeInfo]) -> None:
    # Connector endpoints do not define layout edges for nearby boxes.
    meaningful = [
        s for s in shapes
        if s.kind != "connector" and s.width > EMU_PER_POINT * 20 and s.height > EMU_PER_POINT * 12
    ]
    min_delta = 2 * EMU_PER_POINT
    max_delta = 8 * EMU_PER_POINT
    emitted = 0
    for axis, values in (
        ("left", [(s.left, s) for s in meaningful]),
        ("top", [(s.top, s) for s in meaningful]),
    ):
        for _, _, delta in near_miss_pairs(values, min_delta, max_delta):
            findings.append(
                Finding(
                    "low",
                    slide_no,
                    "alignment_near_miss",
                    f"Two objects have {axis}-edge near-miss alignment ({delta / EMU_PER_POINT:.1f} pt apart)",
                )
            )
            emitted += 1
            if emitted >= 4:
                return


def audit_pptx(path: Path) -> dict:
    findings: list[Finding] = []
    slide_summaries: list[dict] = []
    with zipfile.ZipFile(path) as zf:
        slide_cx, slide_cy = get_slide_size(zf)
        slide_paths = sorted(
            (name for name in zf.namelist() if re.match(r"ppt/slides/slide\d+\.xml$", name)),
            key=slide_number_from_path,
        )
        media_count = len([name for name in zf.namelist() if name.startswith("ppt/media/")])
        notes_count = len([name for name in zf.namelist() if name.startswith("ppt/notesSlides/notesSlide") and name.endswith(".xml")])
        for slide_path in slide_paths:
            slide_no = slide_number_from_path(slide_path)
            root = parse_xml(zf.read(slide_path), slide_path)
            shapes = extract_shapes(root)
            add_bounds_findings(findings, slide_no, shapes, slide_cx, slide_cy)
            add_text_findings(findings, slide_no, shapes)
            add_image_findings(findings, slide_no, shapes, slide_cx, slide_cy)
            add_alignment_findings(findings, slide_no, shapes)
            slide_summaries.append(
                {
                    "slide": slide_no,
                    "shape_count": len(shapes),
                    "image_count": sum(1 for s in shapes if s.kind == "image"),
                    "text_chars": sum(len(s.text) for s in shapes if s.text),
                }
            )

    counts = {"high": 0, "medium": 0, "low": 0}
    for finding in findings:
        counts[finding.severity] += 1
    return {
        "file": str(path),
        "slide_count": len(slide_summaries),
        "media_count": media_count,
        "notes_count": notes_count,
        "finding_counts": counts,
        "findings": [asdict(finding) for finding in findings],
        "slides": slide_summaries,
    }


def markdown_report(result: dict) -> str:
    lines = [
        "# PPTX Quality Audit",
        "",
        f"- File: `{result['file']}`",
        f"- Slides: {result['slide_count']}",
        f"- Embedded media: {result['media_count']}",
        f"- Notes slides: {result['notes_count']}",
        f"- Findings: high={result['finding_counts']['high']}, medium={result['finding_counts']['medium']}, low={result['finding_counts']['low']}",
        "",
        "## Findings",
        "",
    ]
    if not result["findings"]:
        lines.append("No structural findings detected by the XML audit.")
    else:
        lines.append("| Severity | Slide | Code | Message |")
        lines.append("|---|---:|---|---|")
        for item in result["findings"]:
            slide = "" if item["slide"] is None else str(item["slide"])
            message = item["message"].replace("|", "\\|")
            lines.append(f"| {item['severity']} | {slide} | `{item['code']}` | {message} |")
    lines.extend(
        [
            "",
            "## Scope",
            "",
            "This XML audit checks structural risk signals. It does not verify scientific correctness or replace rendered-slide visual inspection.",
        ]
    )
    return "\n".join(lines) + "\n"


def severity_rank(name: str) -> int:
    return {"none": 99, "low": 1, "medium": 2, "high": 3}[name]


def should_fail(result: dict, fail_on: str) -> bool:
    if fail_on == "none":
        return False
    threshold = severity_rank(fail_on)
    return any(severity_rank(item["severity"]) >= threshold for item in result["findings"])


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Audit PPTX structure for nature-paper2ppt quality issues.")
    parser.add_argument("pptx", type=Path)
    parser.add_argument("--report", type=Path, help="Write a Markdown report to this path.")
    parser.add_argument("--json", type=Path, help="Write raw JSON audit data to this path.")
    parser.add_argument("--fail-on", choices=["high", "medium", "low", "none"], default="high")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if not args.pptx.exists():
        raise SystemExit(f"PPTX not found: {args.pptx}")
    result = audit_pptx(args.pptx)
    report = markdown_report(result)
    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(report, encoding="utf-8")
    else:
        print(report)
    if args.json:
        args.json.parent.mkdir(parents=True, exist_ok=True)
        args.json.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return 1 if should_fail(result, args.fail_on) else 0


if __name__ == "__main__":
    raise SystemExit(main())
