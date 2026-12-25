"""Audit a GDS layout or turn an explicit retained-layer plan into a figure."""

import argparse
import json
import os
import shutil
import subprocess
import unicodedata
from pathlib import Path
from xml.sax.saxutils import escape

from inspect_gds import inspect
from make_demo import make_demo
from validate_process import validate_process


def write_json(path, obj):
    payload = json.dumps(obj, ensure_ascii=False, allow_nan=False, indent=2)
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("x", encoding="utf-8") as stream:
        stream.write(payload + "\n")


def check_plan(plan, audit, states):
    source = plan["source"]
    if (
        audit["status"] != "ready"
        or source["cell"] != audit["selected_cell"]
        or source["gds_sha256"].lower() != audit["source_sha256"]
    ):
        raise ValueError("Plan and audit must have the same GDS digest and cell")
    geometries = {k for k, layer in audit["layers"].items() if layer["polygon_count"]}
    keys = []
    for part in plan["parts"]:
        if part["source"]["kind"] != "gds":
            raise ValueError(
                "This renderer requires retained GDS polygons for each part"
            )
        keys.append(part["source"]["layer_key"])
    if set(keys) != geometries or len(keys) != len(geometries):
        raise ValueError(
            "Map each nonempty layer/datatype exactly once. "
            f"Expected {sorted(geometries)}, got {keys}"
        )
    if states["status"] != "ready_for_preview":
        raise ValueError(
            f"Resolve pending evidence before building: {states['pending']}"
        )
    shown = {name for state in states["states"] for name in state["present"]}
    if shown != {p["id"] for p in plan["parts"]}:
        raise ValueError("Every part must appear in at least one displayed state")
    if any(not state["present"] for state in states["states"]):
        raise ValueError("Empty states cannot be rendered")


def overview(folder, steps, exploded):
    panels = [
        (s["title"], s["phase"], f"step-{i:02d}.png") for i, s in enumerate(steps, 1)
    ]
    if exploded:
        panels.append((f"Exploded · {exploded}", "schematic", "exploded.png"))
    cols = min(5, len(panels))
    w = 400 * cols
    h = 408 * ((len(panels) + cols - 1) // cols) + 44
    svg = [
        (
            '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
            f'width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
        ),
        '<rect width="100%" height="100%" fill="#f5f7f7"/>',
        '<g font-family="Arial, Helvetica, sans-serif" fill="#142f35">',
    ]
    for i, (title, phase, image) in enumerate(panels):
        row, col = divmod(i, cols)
        title = " ".join(title.split())
        if any(ord(c) < 32 for c in title):
            raise ValueError("Use printable step titles")
        units = sum(
            2 if unicodedata.east_asian_width(c) in ("W", "F") else 1 for c in title
        )
        font_size = min(28, 490 / max(units, 1))
        svg += [
            f'<g transform="translate({400 * col} {408 * row})" id="panel-{i + 1:02d}">',
            f'<image x="20" y="22" width="360" height="280" xlink:href="{image}"/>',
            (
                f'<text x="200" y="340" text-anchor="middle" font-size="{font_size:.1f}" '
                f'font-weight="bold">{escape(title)}</text>'
            ),
            (
                f'<text x="200" y="379" text-anchor="middle" fill="#48676c" font-size="17" '
                f'letter-spacing="2">{i + 1:02d}  /  {phase.upper()}</text>'
            ),
            "</g>",
        ]
    svg += [
        (
            f'<text x="{w // 2}" y="{h - 17}" text-anchor="middle" font-size="15" '
            'fill="#48676c">Schematic · Display heights in process_plan.json</text>'
        ),
        "</g></svg>",
    ]
    with (folder / "overview.svg").open("x", encoding="utf-8") as out:
        out.write("\n".join(svg) + "\n")


def run(args):
    if args.command == "audit":
        audit = inspect(args.gds, args.cell)
        write_json(args.output, audit)
        print(
            audit["status"],
            audit["selected_cell"] or audit["top_cell_candidates"],
            f"({len(audit['layers'])} layer/datatype pairs)",
        )
        return
    folder = args.output
    if folder.exists() or folder.is_symlink():
        raise FileExistsError("Choose a new output directory")
    demo = args.command == "demo"
    if demo:
        folder.mkdir(parents=True)
        audit, plan = make_demo(folder / "fixture.gds")
        states = validate_process(plan)
    else:
        plan = json.loads(args.plan.read_text(encoding="utf-8-sig"))
        states = validate_process(plan)
        audit = inspect(args.gds, plan["source"]["cell"])
    check_plan(plan, audit, states)
    steps = states["states"]
    if args.explode_step is not None:
        if args.no_render:
            raise ValueError("--explode-step requires Blender")
        if not args.explode_step.strip() or args.explode_step not in {
            s["id"] for s in steps
        }:
            raise ValueError("Choose an existing --explode-step ID from the plan")
        present = next(s["present"] for s in steps if s["id"] == args.explode_step)
        if len({p["display_z_um"] for p in plan["parts"] if p["id"] in present}) < 2:
            raise ValueError(
                "An exploded view needs at least two distinct display heights"
            )
    if not demo:
        folder.mkdir(parents=True)
    write_json(folder / "audit.json", audit)
    write_json(folder / "process_plan.json", plan)
    write_json(folder / "process_states.json", states)
    print(
        f"{audit['selected_cell']} · {len(plan['parts'])} parts · {len(steps)} states",
        flush=True,
    )
    if args.no_render:
        return
    blender = shutil.which(os.environ.get("BLENDER_BIN") or "blender")
    if not blender:
        raise ValueError(
            "Audit completed. Set BLENDER_BIN to a Blender executable and use a new output directory"
        )
    stem = "fixture" if demo else "model"
    script = Path(__file__).resolve().with_name("render.py")
    # Only pass internal flags and a numeric index to Blender, never plan text.
    index = next((i for i, s in enumerate(steps) if s["id"] == args.explode_step), -1)
    subprocess.run(
        [
            blender,
            "--background",
            "--factory-startup",
            "--disable-autoexec",
            "--python-exit-code",
            "1",
            "--python",
            str(script),
            "--",
            str(folder.resolve()),
            stem,
            str(index),
            "model" if args.model_only else "render",
        ],
        check=True,
    )
    expected = [f"{stem}.blend"]
    if not args.model_only:
        expected += [f"step-{i + 1:02d}.png" for i in range(len(steps))]
        if args.explode_step:
            expected.append("exploded.png")
    for name in expected:
        if not (folder / name).stat().st_size:
            raise ValueError("Empty Blender output: " + name)
    if not args.model_only:
        overview(folder, steps, args.explode_step)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    audit = sub.add_parser("audit", help="Inspect a GDS file without a process plan")
    audit.add_argument("gds", type=Path)
    audit.add_argument("--cell", help="Explicit top cell or subcell")
    audit.add_argument("--output", required=True, type=Path, help="New JSON file")
    demo = sub.add_parser(
        "demo", help="Create a synthetic fixture and show its assembly"
    )
    build = sub.add_parser(
        "build", help="Build the selected retained-region stack from a plan"
    )
    build.add_argument("gds", type=Path)
    build.add_argument(
        "--plan", required=True, type=Path, help="Explicit process_plan.json"
    )
    for p in (demo, build):
        p.add_argument("--output", type=Path, required=True, help="New directory")
        p.add_argument("--explode-step", help="Step ID for an additional exploded view")
        mode = p.add_mutually_exclusive_group()
        mode.add_argument(
            "--no-render", action="store_true", help="Stop after audit and plan checks"
        )
        mode.add_argument(
            "--model-only",
            action="store_true",
            help="Save an editable Blender model without rendering PNGs",
        )
    args = parser.parse_args()
    try:
        run(args)
    except (ValueError, OSError, RuntimeError, subprocess.CalledProcessError) as exc:
        parser.exit(2, f"Cannot complete {args.command}: {exc}\n")
    print("Output:", args.output)


if __name__ == "__main__":
    main()
