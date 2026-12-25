# QA Contract

## Contents

- [Current official references to verify](#current-official-references-to-verify)
- [Pre-submission checklist](#pre-submission-checklist)
- [Statistics legend minimum](#statistics-legend-minimum)
- [Image-integrity minimum](#image-integrity-minimum)
- [Automated source preflight](#automated-source-preflight)
- [Automatic multi-panel alignment gate](#automatic-multi-panel-alignment-gate)
- [Automatic rendered collision audit](#automatic-rendered-collision-audit)
- [Rendered panel-by-panel audit](#rendered-panel-by-panel-audit)
- [Typography and PDF glyph floor](#typography-and-pdf-glyph-floor)
- [Printed size in the manuscript](#printed-size-in-the-manuscript)
- [Multi-line labels](#multi-line-labels)
- [Uncertainty consistency](#uncertainty-consistency)
- [Geometry and annotation placement](#geometry-and-annotation-placement)
- [Color separation and salience](#color-separation-and-salience)
- [Transformation and paired-effect checks](#transformation-and-paired-effect-checks)
- [Export checks](#export-checks)


Use this before final delivery, before a revision package, and whenever the figure
contains microscopy, blots, gels, clinical subgroup analysis, or statistical claims.
Journal rules change, so verify the latest target journal author guide for final
submission. The values below are conservative defaults for Nature-family style work.
For the flagship journal Nature, load `nature-article-requirements.md` and use
its stage-specific main-figure, Extended Data and legend contracts.

## Current official references to verify

- Nature research figure guide: `https://research-figure-guide.nature.com/`
- Nature building/exporting panels: `https://research-figure-guide.nature.com/figures/building-and-exporting-figure-panels/`
- Nature preparing figures/specifications: `https://research-figure-guide.nature.com/figures/preparing-figures-our-specifications/`
- Nature initial submission and statistics guidance: `https://www.nature.com/nature/for-authors/initial-submission`
- Nature formatting guide: `https://www.nature.com/nature/for-authors/formatting-guide`
- Journal of Cell Biology figure/video guidelines for microscopy-oriented image QA: `https://rupress.org/jcb/pages/fig-vid-guidelines`
- Elsevier/Cell-family image-manipulation baseline: `https://www.sciencedirect.com/journal/the-cell-surface/publish/guide-for-authors`

## Pre-submission checklist

| Check | Pass condition |
|---|---|
| Core conclusion | One-sentence claim exists and every panel maps to it |
| Archetype | Figure has a declared archetype and panel hierarchy |
| Backend exclusivity | The selected backend produced all plotting, previews, exports, and visual QA renders |
| Final size | Single-column about 89 mm or double-column about 183 mm, height not above target journal limit |
| Text size | Body/tick/legend text is readable at final size, usually 5-7 pt for dense journal figures |
| Rendered glyph floor | Every PDF text run, including math superscripts/subscripts, is at least 5 pt |
| Panel labels | Lowercase, bold, near top-left, typically 8 pt at final size |
| Editable text | SVG/PDF text remains editable; no outlined text unless unavoidable for special symbols |
| Font | Arial/Helvetica/sans-serif fallback is used consistently |
| Color | No rainbow color maps; red/green is not the only encoding; grayscale print remains interpretable |
| Legend strategy | Shared or direct labels where possible; no repeated redundant legends |
| Display terminology | Legend labels use display-style initial capitalization and preserve canonical model names |
| Statistics | `n`, biological/technical repeat definition, center, spread, test, correction, and exact comparison are documented |
| Comparable uncertainty | Every comparable seed/fold/split aggregate panel shows the same variability definition or documents an exemption |
| Annotation clearance | Automatic PDF collision audit has no FAIL findings; every WARN is reviewed at final size and justified or fixed |
| Panel alignment | Every multi-panel figure has a fresh alignment JSON; comparable row/column edges, dimensions, labels and repeated gutters are within 1.5 pt or carry a reasoned exemption |
| Visual hierarchy | Hero evidence remains more salient than neutral baselines after rendering |
| Numerical transforms | Interpolation/normalization direction and monotonicity assumptions are asserted in code |
| Source data | Quantitative panels can be traced to a clean CSV/TSV/XLSX or script output |
| Raster resolution | Photos/microscopy are high-resolution enough for final size; line art uses vector where possible |
| Microscopy scale | Scale bar is present, calibrated, and not only a magnification factor |
| Image integrity | Crop, contrast, pseudo-color, stitching, reuse, and raw-file provenance are recorded |
| Export bundle | Script, source data, SVG, PDF, TIFF/PNG preview, and QA notes are delivered together when requested; previews are not mislabeled as accepted main-figure upload formats |

## Statistics legend minimum

For each quantitative panel, capture:

```text
n definition:
biological replicates:
technical replicates:
center statistic:
spread/interval:
test:
multiple-comparison correction:
p-value display:
source-data file:
```

For machine-learning/model figures, also capture:

```text
train/validation/test split:
number of seeds or folds:
metric definition:
confidence interval or variability definition:
baseline definition:
```

## Image-integrity minimum

For each image panel, capture:

```text
raw file:
processed file:
crop:
brightness/contrast/gamma:
pseudo-color:
scale calibration:
stitching:
reuse in other figures:
quantification link:
```

Global adjustments are generally safer than local selective edits. If an adjustment
changes the visibility of relevant background or bands, flag it instead of silently
normalizing it away.

## Automated source preflight

Run the dependency-free validator on the final plotting source before rendering the delivery bundle:

```bash
# Python source
python skills/nature-figure/scripts/validate_figure.py path/to/figure.py

# R, R Markdown, or Quarto source
python skills/nature-figure/scripts/validate_figure.py path/to/figure.R

# Machine-readable report or stricter warning gate
python skills/nature-figure/scripts/validate_figure.py path/to/figure.py --json
python skills/nature-figure/scripts/validate_figure.py path/to/figure.py --strict

# Exported-PDF glyph-size audit
python skills/nature-figure/scripts/audit_pdf_text.py path/to/figure.pdf --min-pt 5
python skills/nature-figure/scripts/audit_pdf_text.py path/to/figure.pdf --min-pt 5 --json

# Backend-neutral audit of the render-time Python/R panel-layout manifest
python skills/nature-figure/scripts/audit_panel_alignment.py path/to/figure.alignment-layout.json \
  --json-out path/to/figure.alignment.json \
  --overlay-svg path/to/figure.alignment.svg \
  --strict

# Mandatory rendered collision audit for Python and R figures
python skills/nature-figure/scripts/audit_figure_collisions.py path/to/figure.pdf \
  --json-out path/to/figure.collision-audit.json \
  --overlay-pdf path/to/figure.collision-audit.pdf

# Optional: make ambiguous WARN findings blocking
python skills/nature-figure/scripts/audit_figure_collisions.py path/to/figure.pdf --strict
```

The source preflight checks syntax, font configuration and size floor, mathtext shrinkage risk, literal legend-label capitalization, unsafe color maps, editable-text settings, vector/raster exports, DPI, common journal widths, potential sampling or unreported missing-data exclusion, simulated-data leakage, log guards, interpolation monotonicity, stochastic uncertainty encoding, rotated-text anchoring, risky annotation workarounds, and obvious cross-backend plotting references. The panel-alignment gate reads final axes/grob rectangles measured by the selected backend and applies one physical-point contract to Python and R. The PDF text audit scans supported content streams for actual `Tf` font-size operators and catches reduced script glyphs that source-level `fontsize` checks miss. The rendered collision audit uses PyMuPDF geometry from the final PDF and therefore applies equally to Python- and R-generated figures.

Treat the result as a deterministic source audit, not as evidence that the analysis or rendered figure is correct. Resolve all `FAIL` findings before delivery. Review every `WARN`, then run the selected backend and inspect the actual SVG/PDF/TIFF/PNG outputs at final size. A warning may be acceptable only when the QA notes state the reason.

## Automatic multi-panel alignment gate

Run the gate for every figure with at least two comparable panels and for
titled Matplotlib single panels, after the
final layout engine has drawn fonts, legends, colorbars and constrained/tight
layout, and before exporting submission files. Rerun it after any change that
can affect panel geometry. A single panel skips alignment comparisons.
Multi-panel figures without declared or inferable comparison groups are
`NOT AUDITABLE`.

For Python figures up to 189 mm wide (183 mm plus the width tolerance),
the source check warns on literal `axes.titlepad` or `set_title` padding
above 6 pt and `tight_layout(pad=...)` at 1.5 or more. The latter is in
font-size units. Inspect the rendered distances even for computed settings.

The Matplotlib manifest records optional `title_gaps_pt` per panel and
`suptitle_gap_pt` for the figure. The export helpers target 8 pt below
an automatic shared title with default constrained layout. The baseline of a title can differ from
the bottom of its text box. The audit flags two cases for review with `WARN`.

- A left, center or right title sits more than 6 pt above the plot area
  after allowing for an intervening top axis or legend.
- A shared title sits more than 12 pt above the highest row content, including
  panel headings and shared legends, or intersects a panel title.

These are review thresholds. Check intentional spacing at print size and use
a reasoned `title-gap` panel exemption where needed. Use the PDF collision
audit for text, strokes and cropping. Older manifests and R layouts without
title measurements retain the existing alignment checks.

The default tolerance is `1.5 pt` (about `0.53 mm`) at final physical size. The
auditor checks:

- panels in one row: common top and bottom edges plus equal plot-area height;
- three or four same-row panels with equal grid spans: equal final plot-area
  widths within `1.5 pt`;
- panels in one column: common left and right edges plus equal plot-area width;
- unequal-span grid panels: shared outer start/stop edges, including automatic
  `left two + right one` and `left one + right two` arrangements;
- three or more comparable panels: uniform repeated horizontal/vertical gutters;
- detectable bold lowercase top-left panel labels: common y anchors within rows
  and common x anchors within columns;
- plot-area rectangles do not overlap.

For Matplotlib, copy `audit_panel_alignment.py` beside the plotting script or
add the skill scripts directory to `PYTHONPATH`, then call this after the last
layout change:

```python
from audit_panel_alignment import require_matplotlib_panel_alignment

require_matplotlib_panel_alignment(
    fig,
    json_out="figure.alignment.json",
    overlay_svg="figure.alignment.svg",
    tolerance_pt=1.5,
    gutter_tolerance_pt=1.5,
    require_panel_labels=True,
    strict=True,
)
```

Ordinary `subplots`/`GridSpec` row and column groups are inferred from
`SubplotSpec`. A panel spanning both grid rows is automatically compared with
the upper small panel at their shared top boundary and the lower small panel at
their shared bottom boundary; this works whether the spanning panel is in the
left or right column. The spanning panel is not incorrectly required to equal
either small panel's height. Position outside panel letters with a fixed point
offset from the axes corner rather than a shared axes-fraction offset, because
`y=1.02` produces different physical displacements for tall and short panels.
For a horizontal row of three or four panels, equal column spans imply equal
final widths. Intentional unequal `width_ratios` must use a narrow exemption
such as `{"panels": ["b"], "checks": ["panel-width"], "reason": "middle hero panel"}`;
do not exempt the entire row or increase the tolerance.
Pass explicit `row_groups` and `column_groups` when axes come from nested grids
or separately created containers. Exclude a
colorbar or inset with `exclude_axes=[...]`, or add an exemption containing the
affected panel, the exact checks and a non-empty scientific/layout reason.

For R/patchwork, source `panel_alignment.R` and call
`require_patchwork_panel_alignment()` with the same width/height used for final
export. Common patchwork groups and structured unequal-span designs are inferred
from gtable cells, including two stacked panels beside a two-row spanning panel
in either column. Same-row groups of three or four equal gtable spans must also
have equal final widths. Nested or manually positioned designs must provide explicit
`row_groups` / `column_groups`. The R helper requires `patchwork`, `grid` and
`jsonlite`; it measures in R and invokes the Python CLI only to audit the
resulting JSON, so it does not redraw or replace the R figure.

| Result | Required action |
|---|---|
| `NOT APPLICABLE`, exit `0` | Single plot area without title warnings. Preserve the JSON and continue |
| `PASS`, exit `0` | Preserve the alignment JSON and continue to export/PDF QA |
| `FIX BEFORE DELIVERY`, exit `1` | Correct the selected-backend layout and rerun; do not export the delivery bundle |
| `REVIEW REQUIRED` | Resolve WARN or document it; `--strict` makes WARN blocking |
| `NOT AUDITABLE`, exit `2` | Supply valid measured geometry and comparison groups; do not claim alignment passed |

The QA-only alignment SVG shows measured panel rectangles, not scientific
content. It must not replace the selected backend's figure. Do not weaken the
global tolerance to hide one exception. Structured grid spanning is audited
automatically; a free-positioned hero panel, inset, legend-only axis or colorbar
should be omitted from unrelated groups or carry a specific exemption reason.

## Automatic rendered collision audit

Run `audit_figure_collisions.py` after **every generated figure and every
revision that can change layout**, including edits to text, fonts, legend,
annotations, axes, data, uncertainty, panel size or arrangement. Do not reuse a
report from an earlier render. Preserve the JSON report with the delivery QA;
the marked PDF is diagnostic only.

| Result | Meaning | Required action |
|---|---|---|
| `text-text` FAIL | Two rendered text boxes materially overlap | Separate, shorten, rotate or resize the labels and rerun |
| `text-stroke` FAIL | A line, curve, marker edge, error bar or other stroked path crosses the interior of text | Move the text or alter the layout; do not hide the path with an opaque white box |
| `text-page-clipping` FAIL | A rendered text trace extends beyond the final PDF page | Expand/reposition the layout and re-export |
| `text-fill-edge` WARN | Text only partly overlaps a bar, heatmap cell or other fill | Inspect at final size; fix unless the edge overlap is intentional and legible |
| `text-image-edge` WARN | Text only partly overlaps a raster image boundary | Inspect panel labels, scale bars and image annotations at final size |
| contained overlay count | Text is fully inside a fill or image | Informational because in-bar labels, heatmap values and image annotations can be intentional |

Exit code `1` and verdict `FIX BEFORE DELIVERY` block delivery. Exit code `2`
or `NOT AUDITABLE` means the PDF/dependency could not be checked and must not be
reported as a pass. `REVIEW REQUIRED` does not silently pass: inspect each WARN
and record the reason, or use `--strict` to make WARN blocking. PyMuPDF is
declared in `requirements.txt`; install it with:

```bash
python -m pip install -r skills/nature-figure/requirements.txt
```

The detector deliberately separates reliable geometry failures from ambiguous
fill/image overlays. It does not prove visual quality, semantic correctness,
adequate contrast or accessibility, so the final-size panel audit remains
mandatory.

## Rendered panel-by-panel audit

Do not approve a figure from a whole-page glance. Inspect each panel at final physical size, then inspect the assembled figure. Record one row per panel:

| Panel | Unique claim | Center/summary | Spread/interval | Replicate unit | Labels/legend | Alignment group/result | Collision check | Pass |
|---|---|---|---|---|---|---|---|---|
| a | What question only this panel answers | mean/median/raw | SD/SE/CI/none + reason | seeds/folds/subjects/etc. | exact display labels | row/column group, deviation or exemption | collision report findings + data/error extent + text bbox | yes/no |

Cover each panel mentally. If the figure's argument remains complete, merge or remove that panel. Compare repeated panels side by side for consistent terminology, uncertainty, axes, and color mapping. After adding error bars or uncertainty bands, remove arrows, brackets, or fills that encode the same gap and occupy the same geometry.

## Typography and PDF glyph floor

- The 5 pt floor applies to every rendered glyph, not only the parent `fontsize` in source code.
- Matplotlib mathtext commonly scales superscripts/subscripts to about 0.7 of the parent. A 7 pt `$R^2$` can therefore contain a 4.9 pt glyph. Prefer a Unicode glyph such as `R²` when it preserves the intended notation, or increase the parent size and confirm the PDF audit.
- Measure long labels against their allocated group width at final size. Compare rendered text bounding-box width in millimetres with the available slot; do not rely on the source font number alone.
- Keep canonical capitalization such as `XGBoost`, `DeepSeek`, `GPT-5.2`, and `RF`. Legend labels start with display-style capitalization, while prose follows normal sentence grammar. Do not use blind string title-casing.

## Printed size in the manuscript

The size that matters is the size a reader sees on the typeset page, not the
`fontsize` in the source. Measure it there.

- Read the caption and body sizes from the compiled manuscript (for example the
  document class's `\f@size` inside a caption) rather than assuming them. Elsevier's
  `elsarticle` preprint at 12 pt sets captions at 10 pt.
- Set figure text relative to the caption, a little smaller (for example 0.8 to 0.9
  of the caption) unless the journal states a size. Text larger than the caption
  reads as larger than the paper.
- Three things change the printed size without changing the source number:
  1. **Rescaling on placement.** A tight bounding box crops the drawing narrower than
     it was drawn; `\includegraphics[width=\textwidth]` then enlarges it, and every
     glyph with it. Draw at the text width, save with zero padding, and place the
     figure at its natural size (`\includegraphics{...}` without a width).
  2. **Units.** TeX's point is 1/72.27 in; PDF and Matplotlib use 1/72 in. A 390 pt
     text width is 388.5 PDF points. Convert before drawing at the text width.
  3. **Typeface.** Fonts of one family differ in x-height: Times New Roman at 10 pt
     is visibly larger than the `newtx` Times of the text at 10 pt. A monospace face
     reads a size larger than the text face at the same nominal size.
- Verify by measurement: render the compiled page at 300 to 600 dpi, take words of
  x-height letters only (a, c, e, m, n, o, r, s, u, v, w, x, z), and compare their
  ink height inside the figure with the caption's and the body's. Adjust the
  source size by the measured ratio, regenerate every figure, and measure again.
- Check every figure's PDF width against the text width after a style change; one
  figure a few points too wide is an overfull box or an unwanted rescale.
- Keep the shape consistent across a paper's figures when the author asks for it
  (for example every figure 4:3 or 1:1 at the text width), and rearrange panels to
  fit rather than letting each figure take its own height. Let the content set the
  height within that rule: a row of two bar charts reads too tall at 4:3 and is
  better wider than high (for example 5:3); a schematic with stacked rows may need
  1:1. Ask before breaking a ratio the author set.

## Multi-line labels

- Matplotlib's `linespacing` does not give one leading for every alignment: the same
  value printed 1.19 times the font size for top-aligned labels and 1.09 times for
  centre-aligned ones in one figure. Where labels of several lines sit side by side,
  set each line separately on its own baseline with one leading (for example 1.2
  times the font size), and measure the baseline distances in the PDF.
- Break two-line labels where the words break naturally, and give every label of a
  kind the same number of lines when they sit in one row.

## Uncertainty consistency

- If a line or bar is a mean/median across random seeds, folds, splits, subjects, or repeated experiments, encode the requested spread in every comparable panel.
- State the exact definition, for example `median ± one seed SD`, in the legend or panel notes. Do not infer or invent it.
- Presence of one `fill_between`, `errorbar`, `yerr`, or `geom_errorbar` call does not prove coverage. Use the panel audit table to verify every comparable panel.
- Recompute label clearance from the upper uncertainty extent after error bars are added.

## Geometry and annotation placement

- Measure spacing between the actual objects being compared. Use rendered/tight bounding boxes for panel-to-legend or legend-row gaps; scanning an entire raster row can mix unrelated objects at different horizontal positions.
- Use plot-area rectangles for axes alignment and tight bounding boxes for outer-content clearance; do not confuse unequal tick-label widths with a shifted data rectangle.
- Derive label positions from data and uncertainty bounds, for example `max(center + spread) + margin`, rather than a fixed `LABEL_Y`.
- For rotated Matplotlib text, use `rotation_mode="anchor"` and verify the final bounding box.
- If a curve crosses a label, reposition the label beyond the local data envelope. Avoid opaque white `bbox` masks that cut a conspicuous hole in a line.
- Equal pixel y-coordinates can still look uneven when bar heights create unequal whitespace. Diagnose the perceived gap before moving already aligned labels.
- Remove a panel title when the caption and the legend already say what the panel shows; it costs height and repeats the caption.
- Keep the gaps between panels to what their tick labels, axis titles and panel letters need. Give any space left over to the plot areas, not to the gutters.
- Use tick values in the data's own steps: whole numbers for counts, and round steps (0, 5, 10) for lengths, never 2.5 or 17.5 that an automatic locator chooses after a resize. Set the ticks explicitly and check them after every change of size.
- Follow the target journal's convention for labelling panels, (a) in the artwork or sub-captions under each panel. Verify it in the journal's guide for authors before changing it; if the guide is silent, keep the paper's existing convention and say that it could not be confirmed.
- Place a legend where it reads with its panel, usually directly below or above it and close to the axis; a legend far from the plot area, or one panel's legend floating over another panel, costs eye travel. Prefer one row when it fits; break into two rows rather than shrinking the type.
- When two panels need colour encodings, keep their colours distinct across panels but at the same saturation and lightness, so the figure reads as one palette.

## Color separation and salience

- Pairwise ΔE and white-background contrast are necessary checks, not a complete design test.
- Verify hierarchy after rendering: neutral baselines should not appear stronger than the proposed method or primary evidence.
- Do not repurpose a sequential light-to-dark palette as unrelated categorical colors merely because the hues look attractive.
- Check grayscale and color-vision robustness, then inspect the actual figure because metrics do not encode which series should dominate attention.
- At column width, trace the boundary between adjacent fills. If two categories merge, add a direct label, a contrasting outline or a different line style. Keep the same category recognisable across panels.

## Transformation and paired-effect checks

- `numpy.interp` requires increasing `xp`. Use `scripts/figure_safety.py::interp_monotone`, or explicitly assert monotonicity and reverse/sort `xp` and `fp` together. Plausible-looking output is not evidence of correctness.
- Do not plan one figure per source table. Group panels by the distinct claims they support.
- When repeated units are matched, inspect paired differences. Broad between-dataset or between-subject heterogeneity can make four marginal distributions overlap even when the within-unit effect is strong; use a paired-difference view when the scientific claim is paired.
- Match rows by case identifier before subtracting. Check one gain, one loss, a tie and an incomplete pair against the source wherever available. Use the same units, sign convention and set of pairs in the plot, caption and Results. See [the paired heatmap](tutorials.md#tutorial-4-heatmap-of-paired-errors-and-signed-reductions).
- Reopen the exported figure at its intended width. Check a measured zero, a rounded small value and a missing entry separately. Increase precision or label a threshold if rounding changes the interpretation. Retain the source values, plotting code and a vector version with editable text for revisions.

## Export checks

Run only the export block for the selected backend. If that backend is unavailable,
stop and report the missing runtime/package instead of producing a substitute export
with the other language.

### Python

```python
import matplotlib as mpl
mpl.rcParams["svg.fonttype"] = "none"
mpl.rcParams["pdf.fonttype"] = 42
# Keep the specified physical size for journal figures.
fig.savefig("figure.svg")
fig.savefig("figure.pdf")
fig.savefig("figure.tiff", dpi=600)
```

### R

```r
svglite::svglite("figure.svg", width = width_mm / 25.4, height = height_mm / 25.4)
print(plot)
dev.off()

grDevices::cairo_pdf("figure.pdf", width = width_mm / 25.4, height = height_mm / 25.4, family = "Arial")
print(plot)
dev.off()

ragg::agg_tiff("figure.tiff", width = width_mm / 25.4, height = height_mm / 25.4, units = "in", res = 600)
print(plot)
dev.off()
```

Open the SVG/PDF after export and verify that text can be selected, labels do not
overlap, and the figure still reads at final printed size.
