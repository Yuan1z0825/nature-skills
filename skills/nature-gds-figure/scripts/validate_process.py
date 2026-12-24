"""Validate an explicit process manifest and derive cumulative visible-part states.

Uses only the Python standard library. This does not infer materials, layer order,
assembly order, or motion. Unknown facts remain pending in the output.
"""

import math
import re

STATUSES = {"confirmed", "schematic", "pending"}
PHASES = {"fabrication", "assembly", "release", "operation"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def text(value, where):
    require(
        isinstance(value, str) and bool(value.strip()),
        f"{where}: nonempty string required",
    )
    return value


def number(value, where, positive=False):
    require(
        type(value) in (int, float) and math.isfinite(value),
        f"{where}: finite number required",
    )
    require(not positive or value > 0, f"{where}: must be greater than zero")


def identifiers(value, where):
    require(isinstance(value, list), f"{where}: array required")
    for item in value:
        text(item, where)
    require(len(value) == len(set(value)), f"{where}: duplicate identifier")
    return value


def validate_process(manifest):
    """Return a state document, or raise ValueError without changing the manifest."""
    require(isinstance(manifest, dict), "manifest: object required")
    require(
        type(manifest.get("schema_version")) is int and manifest["schema_version"] == 1,
        "schema_version: supported value is 1",
    )
    source = manifest.get("source")
    require(isinstance(source, dict), "source: object required")
    digest = source.get("gds_sha256")
    require(
        isinstance(digest, str) and bool(re.fullmatch(r"[0-9a-fA-F]{64}", digest)),
        "source.gds_sha256: 64 hexadecimal characters required",
    )
    text(source.get("cell"), "source.cell")
    parts = manifest.get("parts")
    require(isinstance(parts, list) and bool(parts), "parts: nonempty array required")
    by_id = {}
    pending = []
    for index, part in enumerate(parts):
        where = f"parts[{index}]"
        require(isinstance(part, dict), f"{where}: object required")
        part_id = text(part.get("id"), f"{where}.id")
        require(part_id not in by_id, f"{where}.id: duplicate part {part_id}")
        text(part.get("material"), f"{where}.material")
        status = part.get("status")
        require(
            isinstance(status, str) and status in STATUSES,
            f"{where}.status: invalid status",
        )
        evidence = text(part.get("evidence"), f"{where}.evidence")
        origin = part.get("source")
        require(isinstance(origin, dict), f"{where}.source: object required")
        kind = origin.get("kind")
        require(
            isinstance(kind, str) and kind in {"gds", "cad", "schematic"},
            f"{where}.source.kind: invalid source kind",
        )
        if kind == "gds":
            key = origin.get("layer_key")
            require(
                isinstance(key, str) and bool(re.fullmatch(r"[0-9]+/[0-9]+", key)),
                f"{where}.source.layer_key: layer/datatype required for GDS",
            )
        else:
            require(
                "layer_key" not in origin,
                f"{where}.source.layer_key: only applies to GDS",
            )
        require(
            "physical_thickness_um" in part,
            f"{where}.physical_thickness_um: use null if unknown",
        )
        if part["physical_thickness_um"] is not None:
            number(
                part["physical_thickness_um"],
                f"{where}.physical_thickness_um",
                positive=True,
            )
        number(
            part.get("display_thickness_um"),
            f"{where}.display_thickness_um",
            positive=True,
        )
        number(part.get("display_z_um"), f"{where}.display_z_um")
        by_id[part_id] = part
        if status == "pending":
            pending.append({"kind": "part", "id": part_id, "evidence": evidence})

    initial = identifiers(manifest.get("initial_present"), "initial_present")
    require(set(initial) <= set(by_id), "initial_present: unknown part identifier")
    present = set(initial)
    steps = manifest.get("steps")
    require(isinstance(steps, list) and bool(steps), "steps: nonempty array required")
    step_ids = set()
    states = []
    for index, step in enumerate(steps):
        where = f"steps[{index}]"
        require(isinstance(step, dict), f"{where}: object required")
        step_id = text(step.get("id"), f"{where}.id")
        require(step_id not in step_ids, f"{where}.id: duplicate step {step_id}")
        step_ids.add(step_id)
        title = text(step.get("title"), f"{where}.title")
        phase = step.get("phase")
        require(
            isinstance(phase, str) and phase in PHASES, f"{where}.phase: invalid phase"
        )
        status = step.get("status")
        require(
            isinstance(status, str) and status in STATUSES,
            f"{where}.status: invalid status",
        )
        evidence = text(step.get("evidence"), f"{where}.evidence")
        added = identifiers(step.get("add"), f"{where}.add")
        removed = identifiers(step.get("remove"), f"{where}.remove")
        require(set(added + removed) <= set(by_id), f"{where}: unknown part identifier")
        require(
            not set(added) & set(removed),
            f"{where}: cannot add and remove the same part",
        )
        require(not set(added) & present, f"{where}.add: part already present")
        require(set(removed) <= present, f"{where}.remove: part is not present")
        present.difference_update(removed)
        present.update(added)
        states.append(
            {
                "id": step_id,
                "title": title,
                "phase": phase,
                "status": status,
                "evidence": evidence,
                "added": list(added),
                "removed": list(removed),
                "present": [part_id for part_id in by_id if part_id in present],
            }
        )
        if status == "pending":
            pending.append({"kind": "step", "id": step_id, "evidence": evidence})
    return {
        "schema_version": 1,
        "source": dict(source),
        "status": "requires_confirmation" if pending else "ready_for_preview",
        "pending": pending,
        "initial_present": list(initial),
        "states": states,
        "order_inferred": False,
    }
