# Tutorials — Nature Figure Making

## Contents

- [Tutorial 1: Grouped bar chart (multi-metric comparison)](#tutorial-1-grouped-bar-chart-multi-metric-comparison)
- [Tutorial 2: Ablation bar chart (alpha-graduated, horizontal)](#tutorial-2-ablation-bar-chart-alpha-graduated-horizontal)
- [Tutorial 3: Multi-panel trend with shared legend](#tutorial-3-multi-panel-trend-with-shared-legend)
- [Tutorial 4: Heatmap of paired errors and signed reductions](#tutorial-4-heatmap-of-paired-errors-and-signed-reductions)
- [Related files](#related-files)


End-to-end walkthroughs for the most common publication figure types.
All examples use helpers from [api.md](api.md) and patterns from [common-patterns.md](common-patterns.md).
For the retained third-party demo map, copyright boundary, and original reimplementation guidance, open [demos.md](demos.md).

Tutorials 1–3 use display-sized canvases. At 89 or 183 mm use 7 pt text,
8 pt panel titles, `axes.titlepad = 3` and `layout="constrained"`. The
`pad=24` and `pad=36` title offsets in historical `figures4papers` examples
are for large artwork. Keep the numbered heading in the manuscript caption.

---

## Tutorial 1: Grouped bar chart (multi-metric comparison)

**Goal**: Several methods compared across multiple metrics. Legend in a dedicated panel.
When methods belong to related families, use one coherent baseline family plus one coherent hero family.

```python
import os
import numpy as np
import matplotlib.pyplot as plt

# --- Style ---
plt.rcParams['font.family'] = 'sans-serif'
plt.rcParams['font.sans-serif'] = ['Arial']
plt.rcParams['svg.fonttype'] = 'none'
plt.rcParams['font.size'] = 24
plt.rcParams['axes.spines.right'] = False
plt.rcParams['axes.spines.top'] = False
plt.rcParams['axes.linewidth'] = 3

# --- Data ---
methods = ['ResNet1d18', 'ResNet1d34', 'ECGFounder', 'CSFM-Tiny', 'CSFM-Base', 'CSFM-Large']
colors  = ['#484878', '#7884B4', '#B4C0E4', '#E4E4F0', '#E4CCD8', '#F0C0CC']
metrics = ['Metric 1', 'Metric 2', 'Metric 3']
mean = {
    'Metric 1': np.array([0.81, 0.83, 0.86, 0.89, 0.91, 0.92]),
    'Metric 2': np.array([0.63, 0.67, 0.71, 0.74, 0.77, 0.79]),
    'Metric 3': np.array([0.41, 0.45, 0.49, 0.53, 0.56, 0.58]),
}
std  = {k: v * 0.03 for k, v in mean.items()}  # placeholder

# --- Figure ---
fig = plt.figure(figsize=(28, 6), layout="constrained")
gs = fig.add_gridspec(1, len(metrics) + 1)  # +1 for legend panel

handles, labels = None, None
for col, metric in enumerate(metrics):
    ax = fig.add_subplot(gs[col])
    bars = ax.bar(
        range(len(methods)),
        mean[metric],
        yerr=std[metric],
        capsize=5,
        color=colors,
        label=methods,
        error_kw={'elinewidth': 2, 'capthick': 2},
    )
    if col == 0:
        handles, labels = ax.get_legend_handles_labels()
    ax.set_xticks([])
    y_vals = mean[metric]
    margin = (y_vals.max() - y_vals.min()) * 0.15
    ax.set_ylim([y_vals.min() - margin, y_vals.max() + margin])
    ax.set_ylabel(metric, fontsize=32)

# Legend-only panel
ax_leg = fig.add_subplot(gs[-1])
ax_leg.legend(handles, labels, fontsize=28, loc='center', frameon=False)
ax_leg.set_axis_off()

os.makedirs('./figures', exist_ok=True)
fig.savefig('./figures/comparison.png', dpi=300)
fig.savefig('./figures/comparison.pdf', dpi=300)
plt.close(fig)
```

---

## Tutorial 2: Ablation bar chart (alpha-graduated, horizontal)

**Goal**: Same method with components progressively added; alpha encodes completeness.

```python
import os
import numpy as np
import matplotlib.pyplot as plt

plt.rcParams['font.family'] = 'sans-serif'
plt.rcParams['font.sans-serif'] = ['Arial']
plt.rcParams['svg.fonttype'] = 'none'
plt.rcParams['font.size'] = 24
plt.rcParams['axes.spines.right'] = False
plt.rcParams['axes.spines.top'] = False
plt.rcParams['axes.linewidth'] = 3

configs = ['None', '+ Module A', '+ Module B', '+ Module C', 'Full']
values  = np.array([0.72, 0.78, 0.81, 0.84, 0.88])
stds    = np.array([0.02, 0.02, 0.01, 0.01, 0.01])

n = len(configs)
blue_rgb = (0.215686, 0.458824, 0.729412)   # #3775BA
alphas = np.linspace(0.2, 1.0, n)
colors = [(blue_rgb[0], blue_rgb[1], blue_rgb[2], a) for a in alphas]

fig, ax = plt.subplots(figsize=(12, 6), layout="constrained")
ax.barh(range(n), values, xerr=stds,
        color=colors, ecolor='k', capsize=5)
ax.set_yticks(range(n))
ax.set_yticklabels(configs)
ax.set_xlim([values.min() - 0.05, values.max() + 0.03])
ax.set_xlabel('Score', fontsize=32)

os.makedirs('./figures', exist_ok=True)
fig.savefig('./figures/ablation.png', dpi=300)
plt.close(fig)
```

---

## Tutorial 3: Multi-panel trend with shared legend

**Goal**: Two trend panels (e.g., train/val curves) and a legend-only third panel.

```python
import os
import numpy as np
import matplotlib.pyplot as plt

plt.rcParams['font.family'] = 'sans-serif'
plt.rcParams['font.sans-serif'] = ['Arial']
plt.rcParams['svg.fonttype'] = 'none'
plt.rcParams['font.size'] = 15
plt.rcParams['axes.spines.right'] = False
plt.rcParams['axes.spines.top'] = False
plt.rcParams['axes.linewidth'] = 2

methods = ['Baseline', 'CSFM-Tiny', 'CSFM-Base', 'CSFM-Large']
colors  = ['#7884B4', '#E4E4F0', '#E4CCD8', '#F0C0CC']
x = np.arange(0, 100, 5)

fig, axes = plt.subplots(1, 3, figsize=(18, 5), layout="constrained")

for panel_idx, (ax, panel_name) in enumerate(zip(axes[:2], ['Training', 'Validation'])):
    for method, color in zip(methods, colors):
        y = 0.48 + 0.42 * (1 - np.exp(-x / 30)) + np.random.randn(len(x)) * 0.01
        if method == 'Baseline':
            y -= 0.03
        elif method == 'CSFM-Tiny':
            y += 0.00
        elif method == 'CSFM-Base':
            y += 0.02
        elif method == 'CSFM-Large':
            y += 0.03
        ax.plot(x, y, color=color, lw=2.5, marker='o', markersize=6, label=method)
    ax.set_title(panel_name, fontsize=18)
    ax.set_xlabel('Epoch', fontsize=16)
    ax.set_ylabel('Loss', fontsize=16)
    if panel_idx == 0:
        handles, labels = ax.get_legend_handles_labels()

# Legend-only panel
axes[2].legend(handles, labels, fontsize=14, loc='center', frameon=False)
axes[2].set_axis_off()

os.makedirs('./figures', exist_ok=True)
fig.savefig('./figures/trends.png', dpi=300)
fig.savefig('./figures/trends.pdf', dpi=300)
plt.close(fig)
```

---

## Tutorial 4: Heatmap of paired errors and signed reductions

Which cases account for a change in mean error? In this illustrative benchmark,
the first two columns share one scale so equal errors have the same fill.
The third shows baseline minus candidate in percentage points (pp). A positive
value means the candidate reduced error.

Keep case D visible. The baseline achieved zero error, while the candidate
timed out. The paired difference is undefined (—). Case B has a genuine
zero difference. In a real analysis, take the timeout label from the run
log. A missing value alone cannot identify the reason.

```python
from pathlib import Path

import matplotlib as mpl
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Rectangle

# Illustrative errors in percent. Both methods had the same time limit.
cases = ["A", "B", "C", "D"]
baseline = np.array([9, 4, 2, 0])
candidate = np.array([5, 4, 3, np.nan])
status = {("D", "Candidate"): "Timeout"}
gain = baseline - candidate
values = np.column_stack((baseline, candidate, gain))

# Keep vmin <= vmax. To reverse the colour order, reverse the colormap.
error_norm = mpl.colors.Normalize(0, np.nanmax(values[:, :2], initial=0) or 1)
limit = np.nanmax(np.abs(gain), initial=0) or 1
gain_norm = mpl.colors.Normalize(-limit, limit)
error_map = mpl.colors.LinearSegmentedColormap.from_list("error", ["#e8f1fa", "#214c80"])
gain_map = mpl.colors.LinearSegmentedColormap.from_list("gain", ["#a44613", "#faf6ef", "#00695c"])

mpl.rcParams.update({
    "font.family": "sans-serif", "font.sans-serif": ["Arial", "DejaVu Sans"],
    "font.size": 7, "svg.fonttype": "none", "pdf.fonttype": 42,
})
fig, ax = plt.subplots(figsize=(89 / 25.4, 50 / 25.4))
fig.subplots_adjust(left=0.10, right=0.98, bottom=0.04, top=0.76)
columns = ["Baseline", "Candidate", "Reduction"]
for (i, j), value in np.ndenumerate(values):
    if np.isnan(value):
        fill = mpl.colors.to_rgba("#dedfe1")
        label = status.get((cases[i], columns[j]), "—")
    elif j == 2:
        fill = gain_map(gain_norm(value))
        label = f"{value:+g}".replace("-", "−") if value != 0 else "0"
    else:
        fill = error_map(error_norm(value))
        label = f"{value:g}"
    r, g, b, _ = fill
    ink = "white" if 0.299 * r + 0.587 * g + 0.114 * b < 0.5 else "black"
    ax.add_patch(Rectangle((j, i), 1, 1, facecolor=fill, edgecolor="white", linewidth=1))
    ax.text(j + 0.5, i + 0.5, label, color=ink, ha="center", va="center")

ax.set(xlim=(0, len(columns)), ylim=(len(cases), 0), frame_on=False)
ax.set_xticks(np.arange(len(columns)) + 0.5,
              ["Baseline\nerror (%)", "Candidate\nerror (%)", "Error reduction\n(pp)"])
ax.set_yticks(np.arange(len(cases)) + 0.5, cases)
ax.xaxis.tick_top()
ax.tick_params(length=0, pad=4)

out = Path("figures")
out.mkdir(exist_ok=True)
fig.savefig(out / "heatmap.svg")
fig.savefig(out / "heatmap.pdf")
fig.savefig(out / "heatmap.png", dpi=600)
fig.savefig(out / "heatmap.tiff", dpi=600, pil_kwargs={"compression": "tiff_lzw"})
plt.close(fig)
```

At column width, check that both zeros, the minus sign in C and the two
different labels in D survive export. For a sanity check, the three available
reductions sum to 3 pp. Dividing by the three complete pairs gives 1 pp.
The completion counts still use all four cases.

---

## Related files

- [SKILL.md](../SKILL.md) — When to use this skill
- [api.md](api.md) — Reusable helper implementations
- [common-patterns.md](common-patterns.md) — Layout and encoding patterns used above
- [design-theory.md](design-theory.md) — Why these choices exist
- [chart-types.md](chart-types.md) — Radar, 3D sphere, scatter, fill_between
