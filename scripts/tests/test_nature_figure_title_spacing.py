"""Reproduce #312 at final journal widths using real text extents."""

import importlib.util
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

try:
    import matplotlib as mpl
    from matplotlib.backends.backend_agg import FigureCanvasAgg
    from matplotlib.figure import Figure
except ImportError as exc:
    raise unittest.SkipTest("requires Matplotlib") from exc


SKILL = Path(__file__).resolve().parents[2] / "skills/nature-figure"


with patch.object(sys, "path", [str(SKILL / "scripts"), *sys.path]):
    import audit_panel_alignment as audit
    import validate_figure as validate
    import plot_templates as templates
    from figure_safety import apply_journal_suptitle_spacing
    import audit_figure_collisions as collisions


class TitleSpacingTests(unittest.TestCase):
    def setUp(self):
        self.enterContext(mpl.rc_context())
        templates.configure_style()

    def figure(self, width=89, height=60, **kwargs):
        fig = Figure(figsize=(width / 25.4, height / 25.4), **kwargs)
        FigureCanvasAgg(fig)
        return fig

    def test_templates_and_constrained_layout(self):
        self.assertEqual(mpl.rcParams["axes.titlepad"], 3)
        self.assertEqual(mpl.rcParams["axes.titlesize"], 8)
        for width, height, n in [(89, 60, 1), (183, 68, 2), (183, 170, 3)]:
            with self.subTest(width=width, height=height):
                fig = self.figure(width, height, layout="constrained")
                fig.suptitle("Overall title")
                for ax in fig.subplots(3 if n == 3 else 1, n, squeeze=False).flat:
                    ax.set_title("A two-line\npanel title")
                apply_journal_suptitle_spacing(fig)
                report = audit.require_matplotlib_panel_alignment(fig, strict=True)
                self.assertFalse(report["findings"])
                self.assertAlmostEqual(report["layout"]["figure"]["suptitle_gap_pt"], 8, delta=0.1)

    def test_shared_title_spacing_preserves_other_layouts(self):
        for case in ("untitled", "hidden", "manual", "custom", "slide"):
            with self.subTest(case=case):
                fig = self.figure(width=710 if case == "slide" else 89, layout="constrained")
                fig.subplots().set_title("Panel")
                if case != "untitled":
                    fig.suptitle("Heading", visible=case != "hidden", y=0.95 if case == "manual" else None)
                engine = fig.get_layout_engine()
                if case == "custom":
                    engine.set(h_pad=5 / 72)
                original = engine.get()
                apply_journal_suptitle_spacing(fig)
                self.assertEqual(engine.get(), original)

    def test_export_measures_shared_title_after_spacing(self):
        fig = self.figure(layout="constrained")
        fig.subplots().set_title("Panel")
        fig.suptitle("Heading")
        with tempfile.TemporaryDirectory() as tmp:
            paths = templates.save_bundle(fig, Path(tmp) / "titled")
            report = json.loads(Path(paths["alignment"]).read_text(encoding="utf-8"))
            self.assertAlmostEqual(report["layout"]["figure"]["suptitle_gap_pt"], 8, delta=0.1)

    def test_single_panel_titles_are_measured_in_points(self):
        for dpi, loc in [(100, "left"), (300, "center"), (144, "right")]:
            with self.subTest(dpi=dpi, loc=loc):
                fig = self.figure(dpi=dpi)
                ax = fig.subplots()
                title = ax.set_title("Panel", pad=24, loc=loc)
                manifest = audit.matplotlib_layout_manifest(fig)
                report = audit.audit_layout_manifest(json.loads(json.dumps(manifest)))
                self.assertEqual(report["verdict"], "REVIEW REQUIRED")
                self.assertEqual(audit.exit_code(report), 0)
                self.assertEqual(audit.exit_code(report, strict=True), 1)
                self.assertEqual(report["findings"][0]["kind"], "title-gap")
                expected = (title.get_window_extent().y0 - ax.bbox.y1) * 72 / dpi
                self.assertAlmostEqual(report["layout"]["panels"][0]["title_gaps_pt"][loc], expected)

    def test_overpadded_suptitle_is_independent_of_panel_alignment(self):
        fig = self.figure(183, 68)
        fig.suptitle("Overall title")
        for ax in fig.subplots(1, 2):
            ax.set_title("Panel")
        fig.tight_layout(pad=2)
        report = audit.require_matplotlib_panel_alignment(fig)
        self.assertEqual([f["kind"] for f in report["findings"]], ["suptitle-gap"])
        self.assertGreater(report["layout"]["figure"]["suptitle_gap_pt"], 20)
        with self.assertRaises(audit.PanelAlignmentError):
            audit.require_matplotlib_panel_alignment(fig, strict=True)

    def test_occupied_space_is_not_blank(self):
        fig = self.figure()
        ax = fig.subplots()
        ax.plot([0, 1], label="Observed")
        ax.set_title("Panel", pad=16)
        ax.legend(loc="lower center", bbox_to_anchor=(0.5, 1), borderaxespad=0)
        fig.suptitle("Overall title")
        fig.legend(loc="upper center", bbox_to_anchor=(0.5, .91))
        fig.subplots_adjust(top=.64)
        self.assertFalse(audit.require_matplotlib_panel_alignment(fig)["findings"])

    def test_hidden_and_slide_titles_are_ignored(self):
        for width, visible in [(89, False), (710, True)]:
            fig = self.figure(width)
            fig.subplots().set_title("Title", pad=36, visible=visible)
            fig.suptitle("Heading", visible=visible)
            fig.subplots_adjust(top=.5)
            self.assertFalse(audit.require_matplotlib_panel_alignment(fig)["findings"])

    def test_top_colorbar_uses_real_space(self):
        fig = self.figure(183, 85, layout="constrained")
        ax = fig.subplots()
        bar = fig.colorbar(ax.imshow([[1, 2], [2, 3]]), ax=ax, location="top")
        heading = fig.suptitle("Overall title")
        report = audit.require_matplotlib_panel_alignment(fig, strict=True)
        self.assertEqual(len(report["layout"]["panels"]), 1)
        gap = (heading.get_window_extent().y0 - bar.ax.get_tightbbox().y1) * 72 / fig.dpi
        self.assertAlmostEqual(report["layout"]["figure"]["suptitle_gap_pt"], gap)

    def test_exemption_and_invalid_manifest(self):
        fig = self.figure()
        fig.subplots().set_title("Group", pad=24)
        manifest = audit.matplotlib_layout_manifest(
            fig, exemptions=[{"panels": ["a"], "checks": ["title-gap"], "reason": "Group heading"}],
        )
        self.assertFalse(audit.audit_layout_manifest(manifest)["findings"])
        manifest["panels"][0]["title_gaps_pt"] = {"center": "bad"}
        self.assertEqual(audit.audit_layout_manifest(manifest)["verdict"], "NOT AUDITABLE")

    def test_tall_grid_can_have_overlapping_titles_despite_small_pad(self):
        fig = self.figure(183, 170)
        fig.suptitle("Overall title")
        for ax in fig.subplots(3, 3).flat:
            ax.set_title("Panel")
        fig.tight_layout(pad=0.6)
        report = audit.require_matplotlib_panel_alignment(fig)
        self.assertLess(report["layout"]["figure"]["suptitle_gap_pt"], 0)
        self.assertEqual(report["findings"][0]["kind"], "suptitle-gap")

    def test_preflight_is_literal_and_width_sensitive(self):
        journal = "fig, ax = plt.subplots(figsize=(89 / 25.4, 3))\n"
        for call in ["ax.set_title('A', pad=24)", "fig.tight_layout(pad=1.5)",
                     "mpl.rcParams['axes.titlepad'] = 36", "mpl.rcParams.update({'axes.titlepad': 12})"]:
            self.assertEqual(validate.check_title_spacing(journal + call, "python").level, "WARN")
            self.assertEqual(validate.check_title_spacing("width_mm = 710\n" + call, "python").level, "PASS")
        safe = journal + "ax.set_title('A', pad=3)\n# fig.tight_layout(pad=2)\nfig.colorbar(im, pad=2)"
        self.assertEqual(validate.check_title_spacing(safe, "python").level, "PASS")

    @unittest.skipUnless(importlib.util.find_spec("pymupdf"), "requires PyMuPDF")
    def test_volcano_export_keeps_size_and_labels_below_title(self):
        import pymupdf

        with tempfile.TemporaryDirectory() as tmp:
            args = templates.build_parser().parse_args([
                "volcano", "--demo", "--title", "A two-line\npanel title", "--output", str(Path(tmp) / "plot"),
            ])
            paths, qa = args.plotter(args)
            self.assertEqual(qa["rows_plotted"], 1200)
            report = json.loads(Path(paths["alignment"]).read_text(encoding="utf-8"))
            self.assertFalse(report["findings"])
            self.assertIn("center", report["layout"]["panels"][0]["title_gaps_pt"])
            with pymupdf.open(paths["pdf"]) as pdf:
                page = pdf[0]
                self.assertAlmostEqual(page.rect.width * 25.4 / 72, args.width_mm, places=2)
                self.assertEqual(page.get_text().count("Gene_"), args.top_labels)
            self.assertEqual(collisions.audit_pdf(Path(paths["pdf"]))["summary"]["fail"], 0)
