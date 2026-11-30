"""Render portfolio imagery from the checked-in CAD exports with Blender's bpy."""

from argparse import ArgumentParser
from math import pi, tau
from tempfile import TemporaryDirectory
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

OUT = Path(__file__).resolve().parent / "assets"
PUCK = OUT.parent.parent / "mechanical" / "puck"
CASE = PUCK / "compact-case/motor-beside-cell/centered/straight-wall"
VIEWS = {
    "shell": ("closed", (-0.57, -1.0, 0.83), (0, 0, 1), 1580, 990),
    "shell-side": ("closed", (-0.22, -1.0, 0.31), (0, 0, 1), 1500, 830),
    "wrist": ("closed", (-0.32, -0.40, -1.0), (0, -1, 0), 1500, 950),
    "open": ("open", (-0.15, -0.50, 1.0), (0, 1, 0), 1600, 1260),
    "internals": ("open", (-0.36, -0.54, 1.0), (0, 1, 0), 1600, 1000),
}
UPPER_PARTS = (
    "One_piece_upper_housing",
    "Under_band_silicone_membrane",
    "Finger_sensor_backing",
)
UPPER_SENSOR = ("Local_under_band_FSR", "Finger_FSR_solder_tab")
UPPER_LEADS = (
    "_V3__F_3V3_to_D_VCC",
    "A0__F_A0_to_T_R1A",
    "FSR_tinned_lead_3V3__F_3V3_to_D_VCC",
    "FSR_tinned_lead_A0__F_A0_to_T_R1A",
)
UPPER_OFFSET_METERS = 0.031


def material(name, tone, roughness):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = (*tone, 1)
    shader.inputs["Roughness"].default_value = roughness
    return mat


def prepare_scene(name, source):
    pose, direction, up_axis, width, height = VIEWS[name]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.usd_import(filepath=str(source / f"{pose}.usdz"), import_materials=True)
    scene = bpy.context.scene
    # Remove the Quick Look tilt but keep Blender's Y-up to Z-up conversion.
    bpy.data.objects["Bracelet"].rotation_euler = (pi / 2, 0, 0)
    bpy.context.view_layer.update()

    graphite = material("Graphite PETG", (0.038, 0.036, 0.044), 0.45)
    sole = material("Graphite sole", (0.025, 0.023, 0.029), 0.52)
    silicone = material("Dark silicone", (0.077, 0.068, 0.073), 0.64)
    visible = []
    for obj in (o for o in scene.objects if o.type == "MESH"):
        if obj.name.startswith("One_piece_upper_housing"):
            swatch = graphite
        elif obj.name.startswith("Curved_wrist_sole"):
            swatch = sole
        elif obj.name.startswith(("Wrist_silicone_diaphragm", "Under_band_silicone_membrane")):
            swatch = silicone
        else:
            swatch = None
        if swatch:
            obj.data.materials.clear()
            obj.data.materials.append(swatch)
        # For the opened illustrations, separate the upper's two flying
        # leads and keep the film with its membrane and backing.
        if pose == "open" and obj.name.startswith(UPPER_SENSOR):
            offset = obj.parent.matrix_world.to_3x3().inverted() @ Vector(
                (0, UPPER_OFFSET_METERS, 0)
            )
            obj.location += offset
        obj.hide_render = (
            name == "internals" and obj.name.startswith(UPPER_PARTS + UPPER_SENSOR)
        ) or (pose == "open" and obj.name.startswith(UPPER_LEADS))
        if not obj.hide_render:
            visible.append(obj)

    bpy.context.view_layer.update()

    points = [obj.matrix_world @ Vector(p) for obj in visible for p in obj.bound_box]
    normal = Vector(direction).normalized()
    up = Vector(up_axis)
    right = up.cross(normal).normalized()
    vertical = normal.cross(right).normalized()
    u, v, d = ([p.dot(axis) for p in points] for axis in (right, vertical, normal))
    def midpoint(axis):
        return (max(axis) + min(axis)) * 0.5

    target = midpoint(u) * right + midpoint(v) * vertical + midpoint(d) * normal
    span = max(max(u) - min(u), (max(v) - min(v)) * width / height)

    camera = bpy.data.objects.new("Portfolio camera", bpy.data.cameras.new("Portfolio camera"))
    scene.collection.objects.link(camera)
    scene.camera = camera
    camera.location = target + normal * 0.22
    camera.rotation_euler = Matrix((right, vertical, normal)).transposed().to_euler()
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = span * 1.18
    camera.data.clip_start = 0.001

    scene.world = bpy.data.worlds.new("Studio")
    scene.world.use_nodes = True
    background = scene.world.node_tree.nodes["Background"]
    background.inputs["Color"].default_value = (0.97, 0.87, 0.91, 1)
    background.inputs["Strength"].default_value = 0.31

    for label, offset, energy, size, tone in (
        ("Key", (-0.055, 0.095, 0.06), 2.7, 0.086, (1, 0.91, 0.79)),
        ("Rim", (0.045, 0.060, -0.062), 3.2, 0.060, (1, 0.83, 0.91)),
        ("Front", (0.070, -0.035, 0.095), 2.1, 0.096, (1, 0.98, 0.95)),
        ("Bounce", (-0.050, -0.09, -0.038), 1.30, 0.085, (0.81, 0.86, 1)),
    ):
        light = bpy.data.lights.new(label, type="AREA")
        light.energy, light.size, light.color = energy * 0.29, size, tone
        box = bpy.data.objects.new(label, light)
        scene.collection.objects.link(box)
        box.location = target + Vector(offset)
        box.rotation_euler = (target - box.location).to_track_quat("-Z", "Y").to_euler()

    scene.render.engine = "CYCLES"
    scene.cycles.samples = 24
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.exposure = -0.38
    scene.render.resolution_x, scene.render.resolution_y = width, height
    scene.render.resolution_percentage = 100
    scene.render.image_settings.color_mode = "RGBA"
    return scene, camera, target, normal, points


def render_view(name, source):
    scene, *_ = prepare_scene(name, source)
    scene.render.filepath = str(OUT / (name + ".png"))
    bpy.ops.render.render(write_still=True)


def render_turntable(source):
    from PIL import Image

    scene, camera, _, starting_direction, points = prepare_scene("shell", source)
    center = Vector([(min(p[i] for p in points) + max(p[i] for p in points)) / 2
                     for i in range(3)])
    directions = [Matrix.Rotation(tau * i / 24, 3, "Z") @ starting_direction for i in range(24)]
    width, height = 720, 456
    scale = 0
    for direction in directions:
        side = Vector((0, 0, 1)).cross(direction).normalized()
        vertical = direction.cross(side)
        for point in points:
            offset = point - center
            scale = max(scale, abs(offset.dot(side)), abs(offset.dot(vertical)) * width / height)

    camera.data.ortho_scale = scale * 2.08
    scene.render.resolution_x, scene.render.resolution_y = width, height
    scene.cycles.samples = 8
    output = OUT / "projects/casing"
    output.mkdir(exist_ok=True, parents=True)
    atlas = Image.new("RGBA", (width * 6, height * 4))
    with TemporaryDirectory() as temp:
        frame_path = Path(temp) / "frame.png"
        scene.render.filepath = str(frame_path)
        for index, direction in enumerate(directions):
            camera.location = center + direction * 0.22
            camera.rotation_euler = (-direction).to_track_quat("-Z", "Y").to_euler()
            bpy.ops.render.render(write_still=True)
            with Image.open(frame_path) as frame:
                atlas.paste(frame, (index % 6 * width, index // 6 * height))
                if index == 0:
                    frame.save(output / "turntable-cover.webp", quality=90)
    atlas.save(output / "turntable.webp", quality=90, method=6)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=CASE, help="Directory containing closed.usdz and open.usdz")
    parser.add_argument("views", nargs="*", help="Named views or turntable")
    args = parser.parse_args()
    OUT.mkdir(exist_ok=True)
    for view in args.views or VIEWS:
        if view == "turntable":
            render_turntable(args.source)
        elif view in VIEWS:
            render_view(view, args.source)
        else:
            parser.error(f"Unknown view {view}")
