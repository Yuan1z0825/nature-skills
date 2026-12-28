---
name: nature-figure
description: >-
  Create, revise, audit, and export manuscript scientific figures in Python or R.
  Use for 论文配图、科研绘图、多面板图 and submission-ready plots, or explicitly
  requested AI-generated graphical abstracts and mechanism schematics. Not for
  interactive dashboards, data cleaning, or statistics-only analysis.
---

# Nature Figure

Start with the question the reader needs to answer. Choose the visual form, composition and emphasis freely. Respect explicit choices and existing work. Keep a local edit local.

Make the quantity, reference and units clear. When a difference matters, show its direction and size without making readers subtract values or repeatedly decode a legend. Distinguish measured quantities from schematic elements in unfamiliar designs. Set the density and number of views by what readers need to compare and verify. Make the pattern easy to spot and the relevant values easy to look up at meaningful precision. Keep order, scales and visual cues consistent when they carry the same meaning.

Preserve the observations. Make consequential transformations, exclusions and uncertainty traceable. Check claims against the data, including evidence that qualifies the main finding. Keep private work details out of publishable material.

Render in the requested or established environment. If unclear, check the [backend preference](scripts/nature_figure_backend.py) before asking.

For new plots, default to Arial for Latin text, with bold titles and regular labels. Fall back to Helvetica, then DejaVu Sans, then the system sans-serif. Follow explicit user, template or journal typography requirements.

After every generated or revised Python/R scientific figure, run [collision checks](scripts/audit_figure_collisions.py) on the exported PDF. Check [alignment](scripts/audit_panel_alignment.py) for comparable panels. Use the [print checks](references/print-checks.md) to read the result at its intended size, correct concrete defects and verify the revision.

When useful, consult [panel roles](references/multipanel-evidence-architecture.md) or [Results structure](../nature-shared/core/nature-results-discussion.md). Apply [Nature](references/nature-article-requirements.md) or [NMI](../nature-shared/journal-formats/nature-machine-intelligence.md) requirements only for the corresponding journal.

For Nature Machine Intelligence, count the title and all panel descriptions as one figure legend. Aim for 150–250 English words. The 2018 guide advised fewer than 300 words per complete legend. Follow newer instructions from the editor or submission system.

For AI-assisted graphical abstracts, start with the [policy and workflow](references/ai-graphical-abstract-workflow.md). Skip backend selection for planning or auditing only. For schematics, image plates or a full submission audit, use the [specialized workflow](full-workflow.md).
