# Layout, process plan and figure

Run the commands from this skill's directory. Use a new destination for each run, preferably outside the installed skill. The scripts use the KLayout Python package (`python -m pip install klayout`) and, for models, a Blender executable on PATH or in the `BLENDER_BIN` environment variable. The scripts run locally. Keep audits, layouts and process notes private unless cleared for sharing. JSON audits include the file name, cell names, text and reconstructible coordinates.

## Run a complete example

```sh
python scripts/gds_figure.py demo --output demo-output --explode-step fit
```

The synthetic fixture demonstrates two datatypes on layer 61. The locator (`61/7`) disappears at release. The frame (`61/4`, five holes), guide ring (`85/1`, one hole) and base (`70/3`) remain. The source dimensions and finishes are illustrative. Remove `--explode-step fit` to generate only the four process views.

## Inspect your own geometry

```sh
python scripts/gds_figure.py audit device.gds --output audit.json
python scripts/gds_figure.py audit device.gds --cell DEVICE --output selected.json
```

Use the second command if the first reports `needs_cell_selection`. Check the requested top cell or subcell before proceeding. An audit may be the final deliverable if no process information is available.

- `source_sha256`, `selected_cell`, `dbu_um` identify the revision, cell and database unit. Coordinates are already in µm.
- `layers["layer/datatype"]` includes polygon and hole counts, net area, bounds and text annotations. Merging is confined to a single layer/datatype pair after applying instance and array transforms. Individual instance identities are lost on merge.
- `polygons[]` records each exterior in `hull_um` and each opening in `holes_um`. Text-only layers contribute no solids.

## Prepare a plan with evidence

Use the demo's `process_plan.json` as a schema example. Replace all fixture data. Confirm which polygons represent material that remains. If a mask describes an opening, partial etch or inverse tone, first derive and verify a separate retained-region layout against its documented boundary and polarity. Keep the original untouched and audit the derived layout.

| Field | Required meaning |
| --- | --- |
| `schema_version` | Integer `1` |
| `source.cell`, `source.gds_sha256` | Copy `selected_cell` and `source_sha256` from the correct audit |
| `parts[]` | One object for every layer/datatype pair containing geometry |
| `parts[].id`, `material` | Unique part identifier and explicit material or illustrative finish |
| `parts[].source` | For example `{"kind":"gds","layer_key":"61/4"}` |
| `physical_thickness_um` | Positive measured or specified value, or `null` when unknown |
| `display_z_um`, `display_thickness_um` | Finite bottom elevation and positive extrusion height for visualization |
| `initial_present` | Part IDs present before the first illustrated state |
| `steps[]` | Ordered, nonempty array of steps with unique `id`, short `title` and `phase` |
| `steps[].phase` | `fabrication`, `assembly`, `release` or `operation` |
| `steps[].add`, `steps[].remove` | Lists of IDs that enter or leave the state. Use `[]` for no change |
| `status`, `evidence` on every part and step | `confirmed`, `schematic` or `pending`, with a specific source or reason |

When only the final stack is documented, put all parts in `initial_present` and show one explicit assembly view with empty changes. Mark this schematic and disclose the missing fabrication history. A pending entry blocks building. Every part must appear in at least one displayed state, and every state must contain at least one part. Operation states change visibility only. Motion or deformation requires an independent model.

## Generate and check the result

```sh
python scripts/gds_figure.py build device.gds --plan process_plan.json --output model-output
```

Both `demo` and `build` write `audit.json`, `process_plan.json` and `process_states.json`. Only the demo writes a new GDS file. Use `--no-render` to stop after checks without Blender, or `--model-only` to save the model without PNG or SVG exports. With Blender, `--explode-step ID` adds a separate scene for a step with at least two distinct display elevations. Equal elevations move together. Exploded offsets are illustrative.

- Open `model.blend` (demo uses `fixture.blend`). Each process scene links the same part meshes, lighting and camera. Inspect `part_id`, `layer_datatype`, `through_holes`, `source_material` and `source_sha256` on mesh objects. Scene properties record the XY origin and µm per Blender unit. Colors are schematic.
- Compare each scene against `states[].present`, especially before and after removal. Check openings, contacts, cropped edges, overlap and legend readability. A successful mesh check does not establish correct material, mask polarity or manufacturability.
- Keep `step-*.png` and optional `exploded.png` beside `overview.svg`. The SVG uses editable text and linked raster views. The default 720 × 560 transparent panels are previews. Set the final resolution in Blender, render each scene and verify the figure at its intended publication size.
- Run `python -m unittest discover -s tests` for local checks. The tests use temporary directories and require the KLayout Python package.
