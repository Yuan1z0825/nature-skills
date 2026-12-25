"""Build one editable Blender scene per process state. Called by gds_figure.py."""

import json
import math
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Vector, geometry

PALETTE = {
    "graphite": "3C4B5D",
    "navy": "365571",
    "teal": "3B8B98",
    "gold": "D5A668",
    "aqua": "68B5BA",
    "copper": "BE7854",
    "silver": "ADC1D3",
    "blue": "557FAD",
    "violet": "916EB4",
    "amber": "CA7C49",
}


def pigment(name):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True

    def linear(i):
        value = int(PALETTE[name][i : i + 2], 16) / 255
        return value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4

    mat.diffuse_color = tuple(linear(i) for i in (0, 2, 4)) + (1.0,)
    mat.metallic = {"gold": 0.78, "copper": 0.72, "graphite": 0.52, "silver": 0.76}.get(
        name, 0.31
    )
    mat.roughness = 0.26 if mat.metallic >= 0.7 else 0.34
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = mat.diffuse_color
    shader.inputs["Metallic"].default_value = mat.metallic
    shader.inputs["Roughness"].default_value = mat.roughness
    return mat


def area(ring):
    x, y = np.asarray(ring, float).T
    return abs(np.sum(x * np.roll(y, -1) - y * np.roll(x, -1))) / 2


def contains(ring, centers):
    """Test triangle centroids by ray crossing. The CDT respects every ring edge."""
    x, y = centers.T
    inside = np.zeros(len(x), dtype=bool)
    a, b = ring[-1]
    for c, d in ring:
        if b != d:
            inside ^= ((b > y) != (d > y)) & (x < a + (c - a) * (y - b) / (d - b))
        a, b = c, d
    return inside


def triangulate(rings):
    """Keep triangles inside the outer boundary and outside every hole."""
    expected = area(rings[0]) - sum(map(area, rings[1:]))
    if not math.isfinite(expected) or expected <= 0:
        raise ValueError("Invalid polygon area")
    points, edges = [], []
    for ring in rings:
        offset = len(points)
        points.extend(map(Vector, ring))
        edges.extend(
            (offset + i, offset + (i + 1) % len(ring)) for i in range(len(ring))
        )
    verts, _, faces, *_ = geometry.delaunay_2d_cdt(points, edges, [], 1, 1e-6, False)
    xy = np.asarray(verts, float)
    triangles = np.asarray(faces, int)
    if not triangles.size:
        raise ValueError("Triangulation produced no faces")
    centers = xy[triangles].mean(axis=1)
    keep = contains(rings[0], centers)
    for hole in rings[1:]:
        keep &= ~contains(hole, centers)
    triangles = triangles[keep]
    if not triangles.size:
        raise ValueError("The retained polygon has no interior faces")
    a, b, c = xy[triangles].transpose(1, 0, 2)
    twice = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (
        b[:, 1] - a[:, 1]
    )
    if not math.isclose(abs(twice).sum() / 2, expected, rel_tol=1e-5, abs_tol=0.001):
        raise ValueError("Triangulation changed the polygon area")
    triangles[twice < 0] = triangles[twice < 0, ::-1]
    # Shared edges cancel. The remainder includes both outer and hole walls.
    boundary = set()
    for tri in triangles.tolist():
        for start, end in zip(tri, tri[1:] + tri[:1]):
            if (end, start) in boundary:
                boundary.remove((end, start))
            else:
                boundary.add((start, end))
    return xy, triangles.tolist(), boundary, expected


def measure(mesh, scale):
    tmp = bmesh.new()
    try:
        tmp.from_mesh(mesh)
        valid = all(e.is_manifold and e.is_contiguous for e in tmp.edges) and all(
            v.is_manifold for v in tmp.verts
        )
        return (
            valid,
            tmp.calc_volume(signed=True) / scale**3,
            min(f.calc_area() for f in tmp.faces),
        )
    finally:
        tmp.free()


def build_part(part, layer, origin_um, scale, pigment_name):
    name = part["id"]
    z0 = part["display_z_um"]
    z1 = z0 + part["display_thickness_um"]
    if not math.isfinite(z1 - z0) or z1 <= z0:
        raise ValueError(f"Invalid height for {name}")
    verts, faces = [], []
    total, holes = 0, 0
    for record in layer["polygons"]:
        polygon = [
            (np.asarray(r) - origin_um).tolist()
            for r in [record["hull_um"], *record["holes_um"]]
        ]
        points, triangles, boundary, footprint = triangulate(polygon)
        start, n = len(verts), len(points)
        holes += len(polygon) - 1
        total += footprint
        verts.extend(
            (x * scale, y * scale, z * scale) for z in (z0, z1) for x, y in points
        )
        faces.extend([start + i for i in reversed(tri)] for tri in triangles)
        faces.extend([start + n + i for i in tri] for tri in triangles)
        faces.extend(
            (start + a, start + b, start + b + n, start + a + n) for a, b in boundary
        )

    if not math.isclose(total, layer["area_um2"], rel_tol=1e-6):
        raise ValueError(f"Layer area changed during projection for {name}")
    expected = total * (z1 - z0)
    origin = (np.min(verts, axis=0) + np.max(verts, axis=0)) / 2
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata((np.asarray(verts) - origin).tolist(), [], faces)
    mesh.update()
    valid, volume, min_area = measure(mesh, scale)
    # A connected extruded polygon with h holes has Euler characteristic 2 - 2h.
    euler = len(mesh.vertices) - len(mesh.edges) + len(mesh.polygons)
    if min_area <= 0 or euler != 2 * (layer["polygon_count"] - layer["hole_count"]):
        raise ValueError(f"Topology changed during extrusion for {name}")
    if not valid or not math.isclose(volume, expected, rel_tol=1e-4):
        raise ValueError(f"Invalid extrusion for {name}")
    obj = bpy.data.objects.new(name, mesh)
    obj.location = tuple(origin)
    mesh.materials.append(pigment(pigment_name))
    obj["z_min_um"], obj["z_max_um"] = float(z0), float(z1)
    obj["planar_area_um2"], obj["through_holes"] = float(total), holes
    obj["schematic"] = True

    obj["part_id"] = name
    obj["layer_datatype"] = part["source"]["layer_key"]
    obj["source_material"] = part["material"]
    obj["status"] = part["status"]
    return obj


def studio(objects):
    corners = [Vector(p) + obj.location for obj in objects for p in obj.bound_box]
    pivot = Vector((np.min(corners, axis=0) + np.max(corners, axis=0)) / 2)
    eye = Vector((0.42, -0.82, 0.86)).normalized()
    rotation = (-eye).to_track_quat("-Z", "Y")
    projected = [rotation.inverted() @ (p - pivot) for p in corners]
    camera = bpy.data.cameras.new("Oblique")
    camera.type = "ORTHO"
    camera.ortho_scale = max(max(abs(p.x), abs(p.y) * 9 / 7) for p in projected) * 2.21
    obj = bpy.data.objects.new("Oblique", camera)
    obj.location = pivot + eye * 30
    obj.rotation_euler = rotation.to_euler()
    equipment = [obj]
    for label, pos, energy, size, color in [
        ("Key", (-9, -8, 20), 4800, 12, (1, 0.94, 0.84)),
        ("Fill", (14, -3, 10), 1800, 9, (0.8, 0.92, 1)),
        ("Rim", (2, 14, 15), 2400, 8, (1, 1, 1)),
    ]:
        light = bpy.data.lights.new(label, "AREA")
        light.energy, light.shape, light.size, light.color = energy, "DISK", size, color
        obj = bpy.data.objects.new(label, light)
        obj.location = pivot + Vector(pos)
        obj.rotation_euler = (-Vector(pos)).to_track_quat("-Z", "Y").to_euler()
        equipment.append(obj)
    return equipment


def separate(parts, distance):
    heights = sorted({o["z_min_um"] for o in parts})
    copies = []
    for obj in parts:
        clone = obj.copy()
        clone.location.z += heights.index(obj["z_min_um"]) * distance
        copies.append(clone)
    return copies


def export(folder, stem, exploded, render):
    def read(name):
        return json.loads((folder / name).read_text(encoding="utf-8"))

    plan = read("process_plan.json")
    states = read("process_states.json")
    audit = read("audit.json")
    if (
        states["status"] != "ready_for_preview"
        or audit["status"] != "ready"
        or (
            states["source"] != plan["source"]
            or plan["source"]["cell"] != audit["selected_cell"]
            or plan["source"]["gds_sha256"].lower() != audit["source_sha256"]
        )
    ):
        raise ValueError("Expected a matching, resolved layout and plan")
    dest = folder / (stem + ".blend")
    if dest.exists() or dest.is_symlink():
        raise FileExistsError(dest)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene0 = bpy.context.scene
    world = bpy.data.worlds.new("Softbox")
    world.use_nodes = True
    sky = world.node_tree.nodes.get("Background")
    sky.inputs[0].default_value = (0.75, 0.84, 0.97, 1)
    sky.inputs[1].default_value = 0.58
    boxes = np.array(
        [l["bbox_um"] for l in audit["layers"].values() if l["polygon_count"]]
    )
    lo, hi = boxes[:, :2].min(axis=0), boxes[:, 2:].max(axis=0)
    center = (lo + hi) / 2
    z0 = min(p["display_z_um"] for p in plan["parts"])
    z1 = max(p["display_z_um"] + p["display_thickness_um"] for p in plan["parts"])
    scale = 13.2 / max(max(hi - lo), z1 - z0)
    order = (
        "silver",
        "amber",
        "teal",
        "gold",
        "aqua",
        "copper",
        "violet",
        "blue",
        "navy",
        "graphite",
    )
    # Keep the bundled beam illustration consistent across the release sequence.
    finishes = {
        "Si": "graphite",
        "permanent support": "navy",
        "sacrificial film": "amber",
        "structural film": "teal",
        "Au": "gold",
    }
    parts = {}
    for i, p in enumerate(plan["parts"]):
        layer = audit["layers"][p["source"]["layer_key"]]
        finish = finishes.get(p["material"], p["material"])
        color = finish if finish in PALETTE else order[i % len(order)]
        obj = build_part(p, layer, center, scale, color)
        obj["source_cell"] = audit["selected_cell"]
        obj["source_sha256"] = audit["source_sha256"]
        parts[p["id"]] = obj
        scene0.collection.objects.link(obj)
    bpy.context.view_layer.update()
    studio_gear = studio(list(parts.values()))
    for obj in parts.values():
        scene0.collection.objects.unlink(obj)
    panels = [(s, f"step-{i:02d}.png") for i, s in enumerate(states["states"], 1)]
    if exploded >= 0:
        panels.append((states["states"][exploded], "exploded.png"))
    for i, (state, filename) in enumerate(panels, 1):
        split = filename == "exploded.png"
        scene = scene0 if i == 1 else bpy.data.scenes.new("State")
        title = state["title"]
        scene.name = f"{i:02d} " + ("Exploded · " if split else "") + title
        scene.unit_settings.system = "METRIC"
        scene.unit_settings.scale_length = 1e-6 / scale
        scene.unit_settings.length_unit = "MICROMETERS"
        scene["origin_xy_um"] = center.tolist()
        scene["micrometres_per_unit"] = 1 / scale
        scene["step_id"] = state["id"]
        scene["display_units"] = "Schematic heights in process_plan.json"
        scene["schematic"] = True
        scene["exploded"] = split
        body = [parts[n] for n in state["present"]]
        if split:
            body = separate(body, 6 / len(body))
            for obj in body:
                scene.collection.objects.link(obj)
            bpy.context.view_layer.update()
            gear = studio(body)
        else:
            gear = studio_gear
            for obj in body:
                scene.collection.objects.link(obj)
        for obj in gear:
            scene.collection.objects.link(obj)
        scene.world, scene.camera = world, gear[0]
        scene.render.engine = "CYCLES"
        scene.cycles.samples = 24
        scene.cycles.use_denoising = False
        scene.cycles.max_bounces = 4
        scene.render.resolution_x, scene.render.resolution_y = 720, 560
        scene.render.resolution_percentage = 100
        scene.render.film_transparent = True
        scene.render.image_settings.file_format = "PNG"
        scene.render.image_settings.color_mode = "RGBA"
        scene.render.use_overwrite = False
        path = folder / filename
        if render:
            if path.exists() or path.is_symlink():
                raise FileExistsError(path)
            scene.render.filepath = str(path)
            bpy.ops.render.render(scene=scene.name, write_still=True)
        scene.render.filepath = "//" + path.name
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                space = area.spaces.active
                space.region_3d.view_perspective = "CAMERA"
                space.overlay.show_overlays = False
                space.shading.color_type = "MATERIAL"
                space.shading.show_cavity = True
    bpy.ops.wm.save_as_mainfile(filepath=str(dest), relative_remap=False, compress=True)


if __name__ == "__main__":
    if not bpy.app.background or bpy.data.filepath or "--" not in sys.argv:
        raise RuntimeError("Use a fresh background session via gds_figure.py")
    folder, stem, index, mode = sys.argv[sys.argv.index("--") + 1 :]
    if stem not in {"fixture", "model"} or mode not in {"model", "render"}:
        raise ValueError("Invalid output mode")
    export(Path(folder).resolve(strict=True), stem, int(index), mode == "render")
