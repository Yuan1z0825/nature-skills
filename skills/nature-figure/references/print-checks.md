# Print checks

Inspect the final export at the requested dimensions. Look for clipping, ambiguous associations, labels that obscure data and information lost on reduction. Read the main result from the export before looking at the Results. Compare that reading with the source calculation, including units, direction and baseline. If a different denominator, time window or group changes the conclusion, make the relevant distinction visible. Check that the Results agree. For a qualitative task, check the pattern and its exceptions.

Now trace a specific observation across views to its value, unit and comparator. Can you recover a small but meaningful difference or an exception? If the reader has to keep searching, try direct labels, aligned groups or a compact key. Match precision to the evidence. Remove competing decoration and redundant steps while keeping the values, denominators and uncertainty needed to check the claim. Respect requested views.

Check the actual font families and weights in the exported figure. Look for unintended substitutions, missing glyphs and shifted labels, especially after a font change.

Use the supplied scripts from the skill directory for a manuscript plot. Replace the paths with the actual files.

```sh
python scripts/audit_pdf_text.py figure.pdf --min-pt 5 --json
python scripts/audit_figure_collisions.py figure.pdf --json-out collisions.json
python scripts/validate_figure.py plot.py --json
```

For comparable axes, check final plot geometry in the drawing backend. In Matplotlib, use `require_matplotlib_panel_alignment` from `scripts/audit_panel_alignment.py` after the final draw and save its JSON. In patchwork, export the layout with `scripts/panel_alignment.R` and inspect it with the alignment auditor. Judge spacing and alignment in the relevant groups. An intentional asymmetry can be documented without changing the tolerance for other groups.

Use a stated journal or user requirement where it differs from a tool default. Inspect flagged items on the actual export and resolve concrete defects. Keep unresolved findings visible in QA. Recheck affected output after edits. Report only checks that ran.
