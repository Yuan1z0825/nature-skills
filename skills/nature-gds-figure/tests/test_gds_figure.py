"""Run with python -m unittest discover -s tests from the skill directory."""

import json
import sys
import tempfile
import unittest
from pathlib import Path
from xml.etree import ElementTree

from klayout import db

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from gds_figure import check_plan, overview, write_json
from inspect_gds import digest, inspect
from make_demo import make_demo
from validate_process import validate_process


class LayoutTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name)
        self.path = self.dir / "test.gds"
        self.audit, self.plan = make_demo(self.path)

    def validate(self):
        states = validate_process(self.plan)
        check_plan(self.plan, self.audit, states)
        return states

    def test_datatypes_holes_and_release(self):
        self.assertEqual(self.audit["layers"]["61/4"]["hole_count"], 5)
        self.assertEqual(self.audit["layers"]["85/1"]["hole_count"], 1)
        self.assertEqual(self.audit["layers"]["61/7"]["hole_count"], 0)
        self.assertFalse(self.audit["material_or_process_inferred"])
        steps = self.validate()["states"]
        self.assertEqual(steps[2]["present"], ["base", "marker", "frame", "guide"])
        self.assertEqual(steps[3]["present"], ["base", "frame", "guide"])

    def test_cantilever_release(self):
        base = Path(__file__).resolve().parents[1] / "examples" / "cantilever"
        audit = inspect(base / "cantilever.gds")
        plan = json.loads((base / "process_plan.json").read_text(encoding="utf-8"))
        states = validate_process(plan)
        check_plan(plan, audit, states)
        self.assertEqual(audit["selected_cell"], "MEMS_CANTILEVER")
        self.assertEqual(audit["layers"]["4/0"]["hole_count"], 20)
        before, after = states["states"][-2:]
        self.assertEqual(before["id"], "03")
        self.assertEqual(after["phase"], "release")
        self.assertEqual(after["removed"], ["spacer"])
        self.assertEqual(set(before["present"]) - {"spacer"}, set(after["present"]))
        self.assertEqual(
            set(after["present"]), {"substrate", "anchor", "beam", "trace"}
        )

    def test_hierarchy_units_and_text(self):
        layout = db.Layout()
        layout.dbu = 0.002
        top = layout.create_cell("TOP")
        child = layout.create_cell("CHILD")
        child.shapes(layout.layer(8, 0)).insert(db.Box(0, 0, 10, 20))
        child.shapes(layout.layer(9, 0)).insert(db.Text("mark", db.Trans(5, 6)))
        top.insert(
            db.CellInstArray(
                child.cell_index(),
                db.Trans(1, True, 200, 200),
                db.Vector(50, 0),
                db.Vector(0, 70),
                2,
                2,
            )
        )
        layout.create_cell("SECOND").shapes(layout.layer(11, 0)).insert(
            db.Polygon([db.Point(0, 0), db.Point(1, 0), db.Point(0, 1)])
        )
        path = self.dir / "multi.gds"
        layout.write(str(path))
        self.assertEqual(inspect(path)["status"], "needs_cell_selection")
        layers = inspect(path, "TOP")["layers"]
        self.assertEqual(layers["8/0"]["polygon_count"], 4)
        self.assertAlmostEqual(layers["8/0"]["area_um2"], 0.0032)
        self.assertEqual(layers["8/0"]["bbox_um"], [0.4, 0.4, 0.54, 0.56])
        self.assertEqual(layers["9/0"]["polygon_count"], 0)
        self.assertEqual(len(layers["9/0"]["texts"]), 4)
        self.assertAlmostEqual(
            inspect(path, "SECOND")["layers"]["11/0"]["area_um2"], 2e-6
        )
        with self.assertRaisesRegex(ValueError, "Cell not found"):
            inspect(path, "MISSING")

    def test_plan_must_match_source(self):
        for field, bad in [("cell", "Other"), ("gds_sha256", "0" * 64)]:
            with self.subTest(field=field):
                old = self.plan["source"][field]
                self.plan["source"][field] = bad
                with self.assertRaisesRegex(ValueError, "digest and cell"):
                    self.validate()
                self.plan["source"][field] = old

    def test_incomplete_or_duplicate_map(self):
        for key in ("61/4", "42/0"):
            self.plan["parts"][0]["source"]["layer_key"] = key
            with self.assertRaisesRegex(ValueError, "layer/datatype exactly once"):
                self.validate()

    def test_pending_material_blocks_render(self):
        self.plan["parts"][1]["status"] = "pending"
        with self.assertRaisesRegex(ValueError, "pending evidence"):
            self.validate()

    def test_invalid_transitions(self):
        for field, change in [
            ("add", ["base"]),
            ("add", ["unknown"]),
            ("remove", ["frame"]),
            ("add", ["marker", "marker"]),
            ("remove", ["marker"]),
        ]:
            with self.subTest(field=field, change=change):
                old = self.plan["steps"][0][field]
                self.plan["steps"][0][field] = change
                with self.assertRaises(ValueError):
                    self.validate()
                self.plan["steps"][0][field] = old

    def test_invalid_thickness(self):
        for value in (0, -1, float("inf"), True, None):
            self.plan["parts"][0]["display_thickness_um"] = value
            with self.assertRaises(ValueError):
                self.validate()

    def test_svg_links_and_escaped_text(self):
        steps = self.validate()["states"]
        steps[0]["title"] = "Locator & frame <A>"
        overview(self.dir, steps, "fit")
        root = ElementTree.parse(self.dir / "overview.svg")
        self.assertEqual(len(root.findall(".//{*}image")), 5)
        self.assertEqual(root.find(".//{*}text").text, steps[0]["title"])

    def test_exclusive_output(self):
        before = digest(self.path)
        with self.assertRaises(FileExistsError):
            write_json(self.path, self.audit)
        self.assertEqual(digest(self.path), before)
        target = self.dir / "audit.json"
        write_json(target, self.audit)
        with self.assertRaises(FileExistsError):
            write_json(target, {})
        self.assertEqual(json.loads(target.read_text(encoding="utf-8")), self.audit)
