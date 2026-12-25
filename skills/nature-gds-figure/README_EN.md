# `nature-gds-figure` Skill

[中文说明](README.md)

Turn GDSII layouts and process records into editable Blender models. Use the same geometry for fabrication sequences, before-and-after views of release and exploded diagrams.

## What To Use It For

- Check cells, layers, holes and dimensions before illustrating MEMS, integrated photonics or chip packages.
- Follow each part through the process. For example, when the sacrificial spacer disappears, the holes and the fixed end of a cantilever should stay in place.

## Typical Requests

> Use $nature-gds-figure with the bundled cantilever. Compare the structure before and after release, check the 20 holes in the beam, add an exploded view before release and save the editable Blender project.

> Use $nature-gds-figure to inspect device.gds. List layer/datatype pairs, hole counts and dimensions, then identify what you still need to build the model.

## Example Preview

![Four process views and an exploded view before release, built from a five-layer cantilever layout](assets/cantilever.png)

Compare panels 3 and 4. The orange spacer disappears while the anchor and the metal trace remain. The rightmost panel separates the components from step 3. The example uses a [synthetic layout](examples/cantilever/cantilever.gds) and a [process plan](examples/cantilever/process_plan.json) with exaggerated heights.

[22-second bilingual tutorial](assets/tutorial.webp) · [25-second device showcase](https://github.com/czechiuu/gds-process-3d/blob/main/examples/gallery/demo.md)

## What You Need To Provide

| Goal | Input |
| --- | --- |
| Geometry check | A GDSII file and the selected cell if there are multiple top cells |
| 3D device view | Also supply retained regions, materials, base elevations and thicknesses. Identify schematic dimensions |
| Process sequence or exploded view | Also specify what enters and leaves each step, the supporting record and which step to separate |

## Outputs

- `audit.json` records the cell, layers and geometry. `process_plan.json` and `process_states.json` record the process inputs and the parts present at each step.
- Blender scenes share part meshes. Each step has a transparent PNG, with an optional exploded view.
- `overview.svg` contains editable text. Move it together with its linked PNGs.

## Runtime and Dependencies

Use Python 3.10 or later and the KLayout Python package (`python -m pip install klayout`). Model export also needs Blender. Set `BLENDER_BIN` to its executable if necessary. Tested with KLayout 0.30.12 and Blender 4.3.2.

Run either command from this skill's directory. The first creates a fixture and its assembly plan. The second reproduces the cantilever above. Choose a fresh output directory for each run.

```sh
python scripts/gds_figure.py demo --output demo-output
python scripts/gds_figure.py build examples/cantilever/cantilever.gds --plan examples/cantilever/process_plan.json --explode-step 03 --output beam-output
```

Open `overview.svg` in the output directory to review the sequence. Open `fixture.blend` or `model.blend` to edit parts. See [file formats and checks](references/contracts.md) to use your own layout.

## Boundaries

The renderer expects one retained part per layer/datatype pair with geometry. Derive retained regions first for inverse masks or partial etches. A layout alone supports geometry inspection. The released beam stays flat in this schematic. The model does not predict stress or deflection. The default PNGs are previews. Re-render at the target size before submission.

The scripts run locally. Treat the audit as confidential whenever the source layout is confidential because its coordinates can reconstruct the design.

## Related Skills

Use `nature-figure` to assemble the reviewed panels and check the page layout.

## Upstream and License

Adapted from [GDS Process 3D](https://github.com/czechiuu/gds-process-3d) with its [original MIT license](UPSTREAM-LICENSE.txt). [More reproducible device examples](https://github.com/czechiuu/gds-process-3d/tree/main/examples/gallery).
