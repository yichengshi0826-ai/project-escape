from __future__ import annotations

import importlib.util
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(__file__).with_name("build_music_sky_cabinet_asset.py")
OUT = ROOT / "tmp" / "music-v69-natural-flight-step-blender-render.png"


def load_asset_module():
    spec = importlib.util.spec_from_file_location("music_sky_cabinet_asset", SOURCE)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Could not load Blender asset source from {SOURCE}")
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


def look_at(obj: bpy.types.Object, target: tuple[float, float, float]) -> None:
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def setup_camera() -> None:
    bpy.ops.object.camera_add(location=(0.08, -4.4, 0.0))
    camera = bpy.context.object
    camera.name = "mascot_reference_camera"
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = 1.82
    look_at(camera, (0.03, 0.0, -0.04))
    bpy.context.scene.camera = camera


def setup_lighting() -> None:
    world = bpy.context.scene.world or bpy.data.worlds.new("Mascot QA World")
    bpy.context.scene.world = world
    world.color = (0.32, 0.12, 0.45)

    bpy.ops.object.light_add(type="AREA", location=(-1.9, -2.8, 2.2))
    key = bpy.context.object
    key.name = "large_soft_gallery_key"
    key.data.energy = 440
    key.data.size = 4.0

    bpy.ops.object.light_add(type="AREA", location=(2.0, -2.0, 1.2))
    fill = bpy.context.object
    fill.name = "warm_album_fill"
    fill.data.energy = 110
    fill.data.size = 3.0

    bpy.ops.object.light_add(type="POINT", location=(-0.7, -1.2, 0.75))
    rim = bpy.context.object
    rim.name = "small_magenta_eye_rim"
    rim.data.energy = 75
    rim.data.color = (1.0, 0.22, 0.62)


def render() -> None:
    asset = load_asset_module()
    asset.clear_scene()
    asset.setup_materials()
    asset.create_reference_cutout_mascot("graduation_inspired_original_mascot", (0, 0, 0), 1.0, pose_assist=False)

    setup_camera()
    setup_lighting()

    scene = bpy.context.scene
    scene.render.resolution_x = 900
    scene.render.resolution_y = 900
    scene.render.film_transparent = False
    scene.render.filepath = str(OUT)
    scene.render.use_freestyle = False
    scene.eevee.taa_render_samples = 96
    scene.view_settings.view_transform = "Filmic"
    scene.view_settings.look = "Medium High Contrast"
    scene.view_settings.exposure = 0
    scene.view_settings.gamma = 1
    line_sets = bpy.context.view_layer.freestyle_settings.linesets
    if line_sets:
        line_style = line_sets[0].linestyle
        line_style.color = (0.045, 0.025, 0.012)
        line_style.thickness = 1.6

    OUT.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.render.render(write_still=True)
    print(f"rendered {OUT}")


if __name__ == "__main__":
    render()
