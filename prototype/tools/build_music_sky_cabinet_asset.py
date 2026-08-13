from __future__ import annotations

import math
import random
from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "assets" / "music-sky-cabinet-v1.glb"
CUTOUT = ROOT / "public" / "assets" / "music-graduation-bear-cutout-v69-natural-flight-step.png"
CUTOUT_UPPER = ROOT / "public" / "assets" / "music-graduation-bear-cutout-v51-upper.png"


def clear_scene() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete()
    for block in list(bpy.data.meshes):
        if block.users == 0:
            bpy.data.meshes.remove(block)
    for block in list(bpy.data.materials):
        if block.users == 0:
            bpy.data.materials.remove(block)


def mat(
    name: str,
    color: tuple[float, float, float, float],
    *,
    roughness: float = 0.55,
    metallic: float = 0.0,
    alpha: float = 1.0,
    emission: tuple[float, float, float, float] | None = None,
    emission_strength: float = 0.0,
    coat_weight: float = 0.0,
    coat_roughness: float = 0.2,
) -> bpy.types.Material:
    material = bpy.data.materials.new(name)
    material.diffuse_color = (color[0], color[1], color[2], alpha)
    material.use_nodes = True
    bsdf = material.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        if "Base Color" in bsdf.inputs:
            bsdf.inputs["Base Color"].default_value = (color[0], color[1], color[2], alpha)
        if "Metallic" in bsdf.inputs:
            bsdf.inputs["Metallic"].default_value = metallic
        if "Roughness" in bsdf.inputs:
            bsdf.inputs["Roughness"].default_value = roughness
        if "Alpha" in bsdf.inputs:
            bsdf.inputs["Alpha"].default_value = alpha
        if emission and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = emission
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emission_strength
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = coat_weight
        elif "Clearcoat" in bsdf.inputs:
            bsdf.inputs["Clearcoat"].default_value = coat_weight
        if "Coat Roughness" in bsdf.inputs:
            bsdf.inputs["Coat Roughness"].default_value = coat_roughness
        elif "Clearcoat Roughness" in bsdf.inputs:
            bsdf.inputs["Clearcoat Roughness"].default_value = coat_roughness
    if alpha < 1:
        material.blend_method = "BLEND"
        material.use_screen_refraction = True
        material.show_transparent_back = True
    return material


def image_alpha_mat(
    name: str,
    image_path: Path,
    *,
    color: tuple[float, float, float, float] = (1, 1, 1, 1),
    use_image_color: bool = True,
    roughness: float = 0.72,
) -> bpy.types.Material:
    material = bpy.data.materials.new(name)
    material.diffuse_color = color
    material.use_nodes = True
    material.blend_method = "BLEND"
    material.show_transparent_back = False
    if hasattr(material, "alpha_threshold"):
        material.alpha_threshold = 0.02

    nodes = material.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    texture = nodes.new("ShaderNodeTexImage")
    texture.name = f"{name}_texture"
    texture.image = bpy.data.images.load(str(image_path), check_existing=True)
    texture.extension = "CLIP"

    if bsdf:
        if use_image_color and "Base Color" in bsdf.inputs:
            material.node_tree.links.new(texture.outputs["Color"], bsdf.inputs["Base Color"])
        elif "Base Color" in bsdf.inputs:
            bsdf.inputs["Base Color"].default_value = color
        if "Alpha" in bsdf.inputs:
            if color[3] < 1:
                alpha_multiply = nodes.new("ShaderNodeMath")
                alpha_multiply.name = f"{name}_alpha_strength"
                alpha_multiply.operation = "MULTIPLY"
                alpha_multiply.inputs[1].default_value = color[3]
                material.node_tree.links.new(texture.outputs["Alpha"], alpha_multiply.inputs[0])
                material.node_tree.links.new(alpha_multiply.outputs[0], bsdf.inputs["Alpha"])
            else:
                material.node_tree.links.new(texture.outputs["Alpha"], bsdf.inputs["Alpha"])
        if use_image_color and "Emission Color" in bsdf.inputs:
            material.node_tree.links.new(texture.outputs["Color"], bsdf.inputs["Emission Color"])
        if use_image_color and "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = 0.55
        if "Roughness" in bsdf.inputs:
            bsdf.inputs["Roughness"].default_value = roughness
    return material


MATS: dict[str, bpy.types.Material] = {}


def setup_materials() -> None:
    MATS.update(
        {
            "sunset_purple": mat("sunset_purple", (0.56, 0.2, 0.72, 1), roughness=0.95, emission=(0.5, 0.12, 0.65, 1), emission_strength=0.28),
            "sunset_pink": mat("sunset_pink", (1.0, 0.28, 0.5, 1), roughness=0.76, emission=(1.0, 0.14, 0.36, 1), emission_strength=0.62),
            "sunset_orange": mat("sunset_orange", (1.0, 0.53, 0.22, 1), roughness=0.78, emission=(1.0, 0.35, 0.12, 1), emission_strength=0.46),
            "sunset_gold": mat("sunset_gold", (1.0, 0.74, 0.38, 1), roughness=0.78, emission=(1.0, 0.46, 0.18, 1), emission_strength=0.34),
            "deep_sky": mat("deep_sky", (0.24, 0.08, 0.48, 1), roughness=0.94, emission=(0.12, 0.03, 0.34, 1), emission_strength=0.22),
            "wall_plaster": mat("deep_mulberry_lime_plaster", (0.255, 0.12, 0.25, 1), roughness=0.96),
            "wall_plaster_light": mat("mulberry_lime_plaster_lift", (0.39, 0.2, 0.38, 1), roughness=0.98),
            "cream_lacquer": mat("aged_ivory_gesso", (0.76, 0.67, 0.54, 1), roughness=0.68, metallic=0.0, coat_weight=0.08, coat_roughness=0.48),
            "cream_shadow": mat("aged_ivory_gesso_shadow", (0.47, 0.36, 0.29, 1), roughness=0.82, metallic=0.0),
            "dark_wood": mat("hand_rubbed_dark_walnut", (0.205, 0.095, 0.044, 1), roughness=0.48, coat_weight=0.18, coat_roughness=0.38),
            "warm_wood": mat("hand_rubbed_walnut_lift", (0.39, 0.19, 0.08, 1), roughness=0.52, coat_weight=0.12, coat_roughness=0.42),
            "wood_highlight": mat("walnut_endgrain_highlight", (0.61, 0.34, 0.14, 1), roughness=0.58),
            "brass": mat("unlacquered_antique_brass", (0.69, 0.46, 0.18, 1), roughness=0.3, metallic=0.82, coat_weight=0.08, coat_roughness=0.26),
            "dark_brass": mat("oxidized_antique_brass", (0.29, 0.18, 0.07, 1), roughness=0.42, metallic=0.68),
            "blackened_steel": mat("blackened_gallery_steel", (0.048, 0.042, 0.04, 1), roughness=0.4, metallic=0.72),
            "ebonized_wood": mat("ebonized_gallery_wood", (0.035, 0.027, 0.025, 1), roughness=0.5, coat_weight=0.14, coat_roughness=0.34),
            "linen_mat": mat("natural_linen_mount", (0.78, 0.71, 0.62, 1), roughness=0.96),
            "gesso": mat("chalk_gesso_mount", (0.9, 0.84, 0.73, 1), roughness=0.92),
            "gallery_thread": mat("waxed_gallery_hanging_thread", (0.025, 0.02, 0.018, 1), roughness=0.76, metallic=0.04),
            "warm_led": mat("concealed_warm_cabinet_light", (0.78, 0.48, 0.2, 1), roughness=0.48, emission=(0.72, 0.34, 0.1, 1), emission_strength=0.28),
            "smoked_acrylic": mat("smoked_museum_glass", (0.68, 0.61, 0.58, 0.12), roughness=0.12, alpha=0.12),
            "label_card": mat("cotton_gallery_label_card", (0.74, 0.65, 0.54, 1), roughness=0.94),
            "paper": mat("warm_cotton_rag_paper", (0.9, 0.84, 0.74, 1), roughness=0.92),
            "paper_shadow": mat("warm_cotton_rag_shadow", (0.61, 0.49, 0.43, 1), roughness=0.96),
            "album_blank_dark": mat("album_blank_dark", (0.16, 0.1, 0.12, 1), roughness=0.68),
            "album_blank_blush": mat("album_blank_blush", (0.72, 0.48, 0.52, 1), roughness=0.72),
            "frame_glass": mat("thin_gallery_frame_glass", (0.86, 0.9, 0.92, 0.09), roughness=0.1, metallic=0.0, alpha=0.09),
            "black_vinyl": mat("black_vinyl", (0.012, 0.01, 0.012, 1), roughness=0.18, metallic=0.24),
            "magenta_core": mat("magenta_core", (1.0, 0.12, 0.72, 1), roughness=0.35, emission=(1.0, 0.03, 0.56, 1), emission_strength=1.6),
            "glass": mat("warm_glass", (0.9, 0.78, 1.0, 0.34), roughness=0.05, metallic=0.0, alpha=0.34),
            "plant": mat("plant_leaf", (0.05, 0.28, 0.13, 1), roughness=0.68),
            "plant_pot": mat("plant_pot", (0.78, 0.58, 0.3, 1), roughness=0.32, metallic=0.45),
            "bear_fur": mat("mascot_fur", (0.22, 0.13, 0.052, 1), roughness=0.94),
            "bear_fur_shadow": mat("mascot_fur_shadow", (0.095, 0.047, 0.022, 1), roughness=0.96),
            "bear_muzzle": mat("mascot_muzzle", (0.68, 0.55, 0.42, 1), roughness=0.86),
            "cover_fur": mat("cover_mascot_album_taupe_fur", (0.27, 0.2, 0.13, 1), roughness=0.9),
            "cover_fur_shadow": mat("cover_mascot_album_chocolate_outline", (0.1, 0.06, 0.035, 1), roughness=0.94),
            "cover_muzzle": mat("cover_mascot_album_muzzle", (0.5, 0.42, 0.32, 1), roughness=0.88),
            "cover_jacket_gray": mat("cover_mascot_flat_gray_jacket", (0.55, 0.60, 0.61, 1), roughness=0.68),
            "cover_jacket_cream": mat("cover_mascot_flat_ivory_sleeve", (0.92, 0.9, 0.84, 1), roughness=0.58),
            "cover_denim": mat("cover_mascot_album_blue_denim", (0.05, 0.25, 0.48, 1), roughness=0.62),
            "cover_denim_light": mat("cover_mascot_album_denim_highlight", (0.18, 0.48, 0.68, 1), roughness=0.6),
            "bear_jacket": mat("mascot_gray_varsity_body", (0.48, 0.51, 0.51, 1), roughness=0.7),
            "bear_sleeve": mat("mascot_ivory_sleeve", (0.94, 0.9, 0.82, 1), roughness=0.5),
            "bear_jacket_shadow": mat("mascot_jacket_shadow", (0.31, 0.34, 0.34, 1), roughness=0.72),
            "bear_jacket_camo_light": mat("mascot_jacket_camo_light", (0.52, 0.54, 0.53, 1), roughness=0.74),
            "bear_jacket_camo_dark": mat("mascot_jacket_camo_dark", (0.44, 0.46, 0.45, 1), roughness=0.76),
            "bear_trim_blue": mat("mascot_jacket_blue_trim", (0.07, 0.31, 0.58, 1), roughness=0.46),
            "bear_trim_red": mat("mascot_jacket_red_trim", (0.42, 0.08, 0.14, 1), roughness=0.52, emission=(0.08, 0.01, 0.02, 1), emission_strength=0.02),
            "bear_patch_blue": mat("mascot_jacket_blue_patch", (0.05, 0.42, 0.68, 1), roughness=0.52),
            "bear_patch_light": mat("mascot_jacket_patch_light", (0.44, 0.76, 0.82, 1), roughness=0.56),
            "bear_denim": mat("mascot_denim", (0.035, 0.13, 0.3, 1), roughness=0.64),
            "bear_denim_light": mat("mascot_denim_light", (0.14, 0.34, 0.58, 1), roughness=0.64),
            "bear_shoe_sole": mat("mascot_shoe_sole", (0.68, 0.68, 0.63, 1), roughness=0.58),
            "bear_graphic_yellow": mat("mascot_shirt_graphic_yellow", (0.96, 0.68, 0.1, 1), roughness=0.54),
            "bear_graphic_red": mat("mascot_shirt_graphic_red", (0.86, 0.16, 0.18, 1), roughness=0.54),
            "white": mat("soft_white", (0.93, 0.9, 0.84, 1), roughness=0.45),
            "black": mat("soft_black", (0.015, 0.012, 0.011, 1), roughness=0.35),
            "iris": mat("rainbow_iris", (0.22, 0.62, 0.95, 1), roughness=0.18, metallic=0.1, emission=(0.05, 0.28, 0.55, 1), emission_strength=0.16),
            "iris_magenta": mat("iris_magenta", (0.95, 0.08, 0.38, 1), roughness=0.2, emission=(0.45, 0.02, 0.14, 1), emission_strength=0.18),
            "iris_yellow": mat("iris_yellow", (1.0, 0.88, 0.12, 1), roughness=0.24, emission=(0.65, 0.46, 0.04, 1), emission_strength=0.16),
            "lamp_warm": mat("lamp_warm", (1.0, 0.64, 0.22, 1), roughness=0.2, emission=(1.0, 0.44, 0.13, 1), emission_strength=2.4),
            "purple_rug": mat("purple_rug", (0.18, 0.08, 0.34, 1), roughness=0.9),
            "cassette": mat("cassette_purple", (0.42, 0.22, 0.62, 1), roughness=0.48),
            "bed_platform": mat("bedroom_low_platform_walnut", (0.24, 0.1, 0.045, 1), roughness=0.48),
            "bed_fabric": mat("bedroom_warm_matte_fabric", (0.78, 0.68, 0.6, 1), roughness=0.92),
            "bed_fabric_light": mat("bedroom_fabric_highlight", (0.9, 0.83, 0.74, 1), roughness=0.9),
            "bed_seam": mat("bedroom_sunken_fabric_seam", (0.36, 0.22, 0.22, 1), roughness=0.96),
            "bed_button": mat("bedroom_tufted_fabric_button", (0.64, 0.48, 0.42, 1), roughness=0.78),
            "bed_shadow_fabric": mat("bedroom_shadow_rose_fabric", (0.48, 0.28, 0.32, 1), roughness=0.96),
            "pillow": mat("bedroom_ivory_pillow", (0.9, 0.82, 0.72, 1), roughness=0.88),
            "headphone_dark": mat("headphone_dark_smoked_metal", (0.025, 0.018, 0.02, 1), roughness=0.28, metallic=0.68),
            "headphone_pad": mat("headphone_pad_soft_black", (0.05, 0.038, 0.045, 1), roughness=0.72),
        }
    )
    if CUTOUT.exists():
        MATS["graduation_bear_cutout"] = image_alpha_mat("graduation_bear_reference_cutout", CUTOUT, roughness=0.62)
        MATS["graduation_bear_cutout_shadow"] = image_alpha_mat(
            "graduation_bear_reference_cutout_shadow",
            CUTOUT,
            color=(0.035, 0.018, 0.012, 0.28),
            use_image_color=False,
            roughness=0.8,
        )
    if CUTOUT_UPPER.exists():
        MATS["graduation_bear_upper_cutout"] = image_alpha_mat("graduation_bear_reference_cutout_upper", CUTOUT_UPPER, roughness=0.62)
        MATS["graduation_bear_upper_cutout_shadow"] = image_alpha_mat(
            "graduation_bear_reference_cutout_upper_shadow",
            CUTOUT_UPPER,
            color=(0.035, 0.018, 0.012, 0.28),
            use_image_color=False,
            roughness=0.8,
        )


def assign(obj: bpy.types.Object, material: bpy.types.Material) -> bpy.types.Object:
    obj.data.materials.append(material)
    return obj


def bevel(obj: bpy.types.Object, amount: float = 0.03, segments: int = 2) -> bpy.types.Object:
    if amount <= 0:
        return obj
    modifier = obj.modifiers.new("soft_bevel", "BEVEL")
    modifier.width = amount
    modifier.segments = segments
    normal = obj.modifiers.new("weighted_normals", "WEIGHTED_NORMAL")
    normal.keep_sharp = True
    return obj


def cube(
    name: str,
    loc: tuple[float, float, float],
    scale: tuple[float, float, float],
    material: bpy.types.Material,
    *,
    rot: tuple[float, float, float] = (0, 0, 0),
    bevel_amount: float = 0.02,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    assign(obj, material)
    bevel(obj, bevel_amount)
    return obj


def sphere(
    name: str,
    loc: tuple[float, float, float],
    scale: tuple[float, float, float],
    material: bpy.types.Material,
    *,
    segments: int = 32,
    rings: int = 16,
    rot: tuple[float, float, float] = (0, 0, 0),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, radius=1, location=loc, rotation=rot)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    assign(obj, material)
    bpy.ops.object.shade_smooth()
    return obj


def cylinder(
    name: str,
    loc: tuple[float, float, float],
    radius: float,
    depth: float,
    material: bpy.types.Material,
    *,
    vertices: int = 48,
    rot: tuple[float, float, float] = (0, 0, 0),
    scale: tuple[float, float, float] = (1, 1, 1),
    bevel_amount: float = 0.0,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    assign(obj, material)
    bpy.ops.object.shade_smooth()
    bevel(obj, bevel_amount)
    return obj


def cylinder_between(
    name: str,
    start: tuple[float, float, float],
    end: tuple[float, float, float],
    radius: float,
    material: bpy.types.Material,
    *,
    vertices: int = 18,
    bevel_amount: float = 0.0,
) -> bpy.types.Object:
    start_vec = Vector(start)
    end_vec = Vector(end)
    direction = end_vec - start_vec
    depth = direction.length
    midpoint = start_vec + direction * 0.5
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=midpoint)
    obj = bpy.context.object
    obj.name = name
    if depth > 0:
        obj.rotation_euler = direction.to_track_quat("Z", "Y").to_euler()
    assign(obj, material)
    bpy.ops.object.shade_smooth()
    bevel(obj, bevel_amount)
    return obj


def torus(
    name: str,
    loc: tuple[float, float, float],
    major: float,
    minor: float,
    material: bpy.types.Material,
    *,
    rot: tuple[float, float, float] = (0, 0, 0),
    segments: int = 96,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_torus_add(major_segments=segments, minor_segments=12, major_radius=major, minor_radius=minor, location=loc, rotation=rot)
    obj = bpy.context.object
    obj.name = name
    assign(obj, material)
    bpy.ops.object.shade_smooth()
    return obj


def plane(
    name: str,
    loc: tuple[float, float, float],
    scale: tuple[float, float],
    material: bpy.types.Material,
    *,
    rot: tuple[float, float, float] = (math.pi / 2, 0, 0),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    obj = bpy.context.object
    obj.name = name
    obj.scale = (scale[0], scale[1], 1)
    assign(obj, material)
    return obj


def add_frame(
    name: str,
    loc: tuple[float, float, float],
    width: float,
    height: float,
    material: bpy.types.Material,
    *,
    rot_z: float = 0,
    rot_x: float = 0,
    rot_y: float = 0,
    depth: float = 0.08,
    thick: float = 0.055,
    paper_inset: float = 0.12,
    paper_material: bpy.types.Material | None = None,
    style: str = "walnut",
    art_aspect: float | None = None,
) -> bpy.types.Object:
    root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(root)
    max_art_width = width - paper_inset * 2
    max_art_height = height - paper_inset * 2
    if art_aspect:
        if max_art_width / max_art_height > art_aspect:
            art_height = max_art_height
            art_width = art_height * art_aspect
        else:
            art_width = max_art_width
            art_height = art_width / art_aspect
    else:
        art_width = max_art_width
        art_height = max_art_height

    style_profile = {
        "gilt": (1.28, MATS["dark_brass"], MATS["gesso"], MATS["dark_brass"]),
        "ebonized": (0.92, MATS["brass"], MATS["linen_mat"], MATS["ebonized_wood"]),
        "walnut": (1.0, MATS["dark_brass"], MATS["linen_mat"], MATS["dark_wood"]),
        "sleeve": (0.62, MATS["brass"], MATS["paper"], MATS["dark_wood"]),
    }
    rail_scale, inlay_material, mount_material, backing_material = style_profile.get(style, style_profile["walnut"])
    rail_thick = thick * rail_scale
    inlay_thick = max(0.012, rail_thick * 0.24)
    mount_width = min(width - rail_thick * 0.34, art_width + paper_inset * 1.5)
    mount_height = min(height - rail_thick * 0.34, art_height + paper_inset * 1.5)
    outer_bevel = min(0.016, rail_thick * 0.28)
    profile_bevel = min(0.006, inlay_thick * 0.34)

    parts = [
        cube(
            f"{name}_cast_shadow",
            (0.032, 0.048, -0.034),
            (width + rail_thick * 2.45, 0.014, height + rail_thick * 2.45),
            MATS["black"],
            bevel_amount=0.01,
        ),
        cube(
            f"{name}_backing_board",
            (0, 0.028, 0),
            (width + rail_thick * 1.42, 0.026, height + rail_thick * 1.42),
            backing_material,
            bevel_amount=0.012,
        ),
        cube(f"{name}_top", (0, 0, height / 2 + rail_thick / 2), (width + rail_thick * 2, depth, rail_thick), material, bevel_amount=outer_bevel),
        cube(f"{name}_bottom", (0, 0, -height / 2 - rail_thick / 2), (width + rail_thick * 2, depth, rail_thick), material, bevel_amount=outer_bevel),
        cube(f"{name}_left", (-width / 2 - rail_thick / 2, 0, 0), (rail_thick, depth, height), material, bevel_amount=outer_bevel),
        cube(f"{name}_right", (width / 2 + rail_thick / 2, 0, 0), (rail_thick, depth, height), material, bevel_amount=outer_bevel),
        cube(f"{name}_profile_top", (0, -depth * 0.37, height / 2 + inlay_thick / 2), (width + inlay_thick * 2, depth * 0.24, inlay_thick), inlay_material, bevel_amount=profile_bevel),
        cube(f"{name}_profile_bottom", (0, -depth * 0.37, -height / 2 - inlay_thick / 2), (width + inlay_thick * 2, depth * 0.24, inlay_thick), inlay_material, bevel_amount=profile_bevel),
        cube(f"{name}_profile_left", (-width / 2 - inlay_thick / 2, -depth * 0.37, 0), (inlay_thick, depth * 0.24, height), inlay_material, bevel_amount=profile_bevel),
        cube(f"{name}_profile_right", (width / 2 + inlay_thick / 2, -depth * 0.37, 0), (inlay_thick, depth * 0.24, height), inlay_material, bevel_amount=profile_bevel),
        cube(f"{name}_mount_board", (0, -depth * 0.28, 0), (mount_width, 0.018, mount_height), mount_material, bevel_amount=0.006),
        cube(f"{name}_art_recess_shadow", (0.018, -depth * 0.52, -0.018), (art_width + 0.032, 0.012, art_height + 0.032), MATS["paper_shadow"], bevel_amount=0.004),
        plane(f"{name}_slot_art", (0, -depth * 0.68, 0), (art_width, art_height), paper_material or MATS["paper"]),
        plane(f"{name}_glass_sheen", (0, -depth * 0.74, 0), (art_width * 0.992, art_height * 0.992), MATS["frame_glass"]),
        cube(f"{name}_glass_top_glint", (-art_width * 0.13, -depth * 0.77, art_height * 0.43), (art_width * 0.58, 0.004, 0.006), MATS["frame_glass"], bevel_amount=0.001),
        cube(f"{name}_glass_side_glint", (-art_width * 0.43, -depth * 0.77, art_height * 0.06), (0.006, 0.004, art_height * 0.42), MATS["frame_glass"], bevel_amount=0.001),
    ]

    if style == "sleeve":
        parts.extend(
            [
                cube(
                    f"{name}_display_ledge",
                    (0, depth * 0.16, -height / 2 - rail_thick * 1.02),
                    (width + rail_thick * 2.2, depth * 1.9, rail_thick * 0.58),
                    backing_material,
                    bevel_amount=0.012,
                ),
                cube(
                    f"{name}_display_ledge_brass_edge",
                    (0, -depth * 0.74, -height / 2 - rail_thick * 0.82),
                    (width * 0.76, 0.016, 0.018),
                    MATS["brass"],
                    bevel_amount=0.004,
                ),
            ]
        )
    for part in parts:
        part.parent = root
    root.location = loc
    root.rotation_euler = (rot_x, rot_y, rot_z)
    return root


def add_clip(name: str, loc: tuple[float, float, float], scale: float = 1.0) -> None:
    cube(f"{name}_clip_bar", loc, (0.18 * scale, 0.035 * scale, 0.032 * scale), MATS["dark_brass"], bevel_amount=0.008)
    cylinder(f"{name}_clip_knob", (loc[0], loc[1] - 0.012 * scale, loc[2] + 0.028 * scale), 0.028 * scale, 0.025 * scale, MATS["brass"], vertices=24, rot=(math.pi / 2, 0, 0))


def create_room() -> None:
    random.seed(17)
    cube("room_right_purple_plaster_wall", (1.72, 1.05, 1.2), (5.15, 0.18, 3.42), MATS["wall_plaster"], bevel_amount=0.012)
    cube("room_left_sky_panel_deep", (-2.75, 1.02, 1.42), (3.45, 0.11, 3.42), MATS["deep_sky"], bevel_amount=0.0)
    cube("room_left_sky_panel_pink", (-2.75, 0.995, 0.98), (3.45, 0.065, 1.38), MATS["sunset_pink"], bevel_amount=0.0)
    cube("room_left_sky_panel_gold", (-2.75, 0.97, 0.36), (3.45, 0.055, 0.62), MATS["sunset_gold"], bevel_amount=0.0)
    cube("room_corner_column", (-0.82, 0.82, 1.24), (0.14, 0.34, 3.5), MATS["cream_lacquer"], rot=(0, 0, -0.06), bevel_amount=0.024)
    cube("room_left_window_sill", (-2.75, 0.64, 0.12), (3.48, 0.18, 0.14), MATS["cream_lacquer"], bevel_amount=0.024)
    cube("room_top_window_beam", (-2.75, 0.76, 2.82), (3.55, 0.2, 0.16), MATS["warm_wood"], bevel_amount=0.018)
    cube("room_ceiling_plane", (0.65, 0.52, 2.95), (5.95, 2.92, 0.18), MATS["dark_wood"], rot=(0.16, 0, 0), bevel_amount=0.012)
    cube("room_floor", (0.06, -0.62, -0.055), (7.8, 5.65, 0.16), MATS["dark_wood"], bevel_amount=0.018)

    for index in range(18):
        x = -3.64 + index * 0.45
        cube(f"floor_plank_line_{index:02d}", (x, -0.7, 0.036), (0.017, 5.45, 0.019), MATS["warm_wood"], bevel_amount=0.003)
    for index in range(15):
        cube(
            f"floor_warm_grain_{index:02d}",
            (-3.45 + index * 0.48, -1.85 + (index % 5) * 0.78, 0.055),
            (0.28, 0.018, 0.012),
            MATS["wood_highlight"],
            rot=(0, 0, 0.05 * math.sin(index)),
            bevel_amount=0.002,
        )

    sky_colors = ["sunset_pink", "sunset_orange", "sunset_gold", "sunset_purple"]
    cloud_specs = [
        (-3.95, 0.82, 1.72, 0.74, 0.2),
        (-3.28, 0.8, 1.45, 0.9, 0.22),
        (-2.56, 0.78, 1.68, 0.62, 0.18),
        (-3.72, 0.78, 0.72, 0.7, 0.17),
        (-2.88, 0.75, 0.56, 1.06, 0.2),
        (-2.0, 0.76, 0.82, 0.76, 0.16),
        (-3.8, 0.79, 2.35, 0.44, 0.12),
        (-2.7, 0.76, 2.18, 0.52, 0.14),
    ]
    for index, (x, y, z, sx, sz) in enumerate(cloud_specs):
        for blob in range(4):
            sphere(
                f"sky_cloud_cluster_{index:02d}_{blob:02d}",
                (x + (blob - 1.5) * sx * 0.18, y - blob * 0.012, z + math.sin(blob) * sz),
                (sx * (0.42 + blob * 0.05), 0.04, sz * (0.55 + blob * 0.07)),
                MATS[sky_colors[(index + blob) % len(sky_colors)]],
                segments=28,
                rings=12,
            )

    for index in range(34):
        x = -0.35 + (index % 9) * 0.45
        z = 0.34 + (index // 9) * 0.63 + math.sin(index) * 0.05
        y = 0.938
        mat_key = "wall_plaster_light" if index % 3 == 0 else "wall_plaster"
        cube(
            f"wall_plaster_texture_chip_{index:02d}",
            (x, y, z),
            (0.08 + (index % 4) * 0.025, 0.012, 0.014),
            MATS[mat_key],
            rot=(0, 0, random.uniform(-0.25, 0.25)),
            bevel_amount=0.002,
        )

    for index, x in enumerate([-3.96, -3.27, -2.55]):
        cylinder(f"distant_sky_tower_{index}", (x, 0.67, 0.25 + index * 0.08), 0.055 + index * 0.018, 0.34 + index * 0.18, MATS["sunset_purple"], vertices=16)


def create_cabinet_and_crates() -> None:
    cube("cream_curved_cabinet_body", (0.76, -0.08, 0.42), (4.45, 1.04, 0.78), MATS["cream_lacquer"], bevel_amount=0.095)
    cube("cabinet_dark_top_shadow", (0.76, -0.63, 0.85), (4.58, 0.12, 0.09), MATS["dark_wood"], bevel_amount=0.035)
    cube("cabinet_left_shadow_recess", (-1.22, -0.66, 0.39), (1.0, 0.065, 0.42), MATS["cream_shadow"], bevel_amount=0.032)
    for index, x in enumerate([-1.12, 0.08, 1.34, 2.44]):
        y_push = -0.68 - (0.12 if index == 1 else 0.0)
        drawer_depth = 0.16 if index == 1 else 0.075
        cube(f"cabinet_drawer_{index}", (x, y_push, 0.39), (0.86, drawer_depth, 0.34), MATS["cream_lacquer"], bevel_amount=0.037)
        cube(f"cabinet_handle_{index}", (x, y_push - drawer_depth / 2 - 0.035, 0.42), (0.34, 0.04, 0.035), MATS["brass"], bevel_amount=0.01)
        if index == 1:
            cube("open_drawer_inner_shadow", (x, y_push - 0.095, 0.52), (0.72, 0.12, 0.08), MATS["dark_wood"], bevel_amount=0.012)

    crate_specs = [
        (-1.95, -1.04, 0.32, 0.82, 0.62, 0.5, -0.045),
        (-1.18, -0.9, 0.38, 0.68, 0.55, 0.46, 0.035),
        (2.42, -0.96, 0.34, 0.7, 0.6, 0.5, -0.02),
        (3.12, -1.2, 0.42, 0.86, 0.66, 0.56, 0.05),
    ]
    for index, (x, y, z, sx, sy, sz, rz) in enumerate(crate_specs):
        cube(f"record_crate_{index}_box", (x, y, z), (sx, sy, sz), MATS["warm_wood"], rot=(0, 0, rz), bevel_amount=0.046)
        cube(f"record_crate_{index}_front_slot", (x, y - sy * 0.49, z + 0.02), (sx * 0.48, 0.036, 0.07), MATS["dark_wood"], rot=(0, 0, rz), bevel_amount=0.012)
        for sleeve in range(9):
            dx = -sx * 0.34 + sleeve * sx * 0.085
            color = [MATS["paper"], MATS["paper_shadow"], MATS["album_blank_blush"], MATS["album_blank_dark"]][(sleeve + index) % 4]
            cube(
                f"record_crate_{index}_sleeve_{sleeve}",
                (x + dx, y + 0.02 + sleeve * 0.01, z + sz * 0.5 + 0.08 + sleeve * 0.012),
                (0.046, sy * 0.82, sz * 0.82),
                color,
                rot=(0.08 * math.sin(sleeve), 0, rz - 0.08 + sleeve * 0.018),
                bevel_amount=0.004,
            )

    cube("loose_album_stack_base", (0.14, -1.18, 0.16), (0.74, 0.5, 0.08), MATS["album_blank_dark"], rot=(0, 0, -0.06), bevel_amount=0.018)
    cube("loose_album_stack_mid", (0.2, -1.2, 0.23), (0.76, 0.52, 0.08), MATS["paper_shadow"], rot=(0, 0, 0.025), bevel_amount=0.018)
    cube("loose_album_stack_top", (0.1, -1.25, 0.31), (0.7, 0.48, 0.075), MATS["paper"], rot=(0, 0, -0.12), bevel_amount=0.018)
    plane("loose_album_stack_slot_art", (0.1, -1.25, 0.353), (0.62, 0.42), MATS["paper"], rot=(0, 0, -0.12))
    plane("record_crate_3_album_slot_art", (3.22, -1.555, 0.82), (0.58, 0.5), MATS["album_blank_dark"], rot=(math.pi / 2, 0, 0.05))

    cube("cassette_left", (-0.18, -1.62, 0.14), (0.48, 0.28, 0.12), MATS["cassette"], rot=(0, 0, 0.07), bevel_amount=0.025)
    cube("cassette_right", (0.42, -1.57, 0.14), (0.48, 0.28, 0.12), MATS["cassette"], rot=(0, 0, -0.04), bevel_amount=0.025)
    for objx in [-0.27, -0.08, 0.33, 0.52]:
        cylinder(f"cassette_reel_{objx}", (objx, -1.72, 0.15), 0.045, 0.012, MATS["black"], vertices=24, rot=(math.pi / 2, 0, 0))


def create_bedroom_zone() -> None:
    cube("bedroom_daybed_shadow_plinth", (-2.88, -1.91, 0.11), (2.18, 0.88, 0.13), MATS["dark_wood"], rot=(0, 0, -0.045), bevel_amount=0.045)
    cube("bedroom_daybed_platform", (-2.88, -1.86, 0.22), (2.12, 0.82, 0.18), MATS["bed_platform"], rot=(0, 0, -0.045), bevel_amount=0.06)
    cube("bedroom_daybed_brass_front_edge", (-2.88, -2.28, 0.34), (2.04, 0.045, 0.055), MATS["brass"], rot=(0, 0, -0.045), bevel_amount=0.012)
    cube("bedroom_daybed_mattress", (-2.9, -1.86, 0.42), (1.9, 0.68, 0.16), MATS["bed_fabric"], rot=(0, 0, -0.045), bevel_amount=0.074)
    cube("bedroom_daybed_mattress_highlight", (-2.94, -1.78, 0.515), (1.42, 0.06, 0.018), MATS["bed_fabric_light"], rot=(0, 0, -0.045), bevel_amount=0.012)
    cube("bedroom_daybed_back_roll", (-2.94, -1.45, 0.58), (1.78, 0.15, 0.18), MATS["pillow"], rot=(0, 0, -0.045), bevel_amount=0.08)
    cube("bedroom_daybed_left_bolster", (-3.86, -1.86, 0.54), (0.16, 0.64, 0.18), MATS["pillow"], rot=(0.02, 0, -0.045), bevel_amount=0.07)
    cube("bedroom_daybed_right_bolster", (-1.88, -1.91, 0.52), (0.12, 0.54, 0.14), MATS["bed_shadow_fabric"], rot=(0.02, 0, -0.045), bevel_amount=0.055)
    for index, x in enumerate([-3.42, -2.96, -2.5, -2.04]):
        cube(
            f"bedroom_daybed_channel_seam_{index}",
            (x, -1.86, 0.525),
            (0.018, 0.62, 0.012),
            MATS["bed_seam"],
            rot=(0, 0, -0.045),
            bevel_amount=0.003,
        )
    for index, y in enumerate([-2.1, -1.88, -1.66]):
        cube(
            f"bedroom_daybed_cross_seam_{index}",
            (-2.9, y, 0.532),
            (1.68, 0.016, 0.012),
            MATS["bed_seam"],
            rot=(0, 0, -0.045),
            bevel_amount=0.003,
        )
    for index, (x, y) in enumerate([(-3.32, -2.02), (-2.82, -1.86), (-2.28, -1.7)]):
        cylinder(
            f"bedroom_daybed_tuft_button_{index}",
            (x, y, 0.545),
            0.032,
            0.012,
            MATS["bed_button"],
            vertices=24,
            bevel_amount=0.002,
        )
    cube("bedroom_daybed_throw", (-2.25, -2.08, 0.59), (0.88, 0.42, 0.052), MATS["bed_shadow_fabric"], rot=(0.02, 0, 0.13), bevel_amount=0.04)
    cube("bedroom_daybed_throw_edge", (-1.83, -2.15, 0.64), (0.06, 0.42, 0.06), MATS["bear_trim_red"], rot=(0.02, 0, 0.13), bevel_amount=0.016)
    for index, x in enumerate([-3.54, -3.18]):
        cube(
            f"bedroom_daybed_pillow_{index}",
            (x, -1.52 + index * 0.04, 0.67 + index * 0.015),
            (0.42, 0.26, 0.13),
            MATS["pillow"],
            rot=(0.06, 0, -0.12 + index * 0.08),
            bevel_amount=0.06,
        )
        cube(
            f"bedroom_daybed_pillow_shadow_{index}",
            (x + 0.035, -1.55 + index * 0.04, 0.595 + index * 0.015),
            (0.36, 0.22, 0.032),
            MATS["paper_shadow"],
            rot=(0.06, 0, -0.12 + index * 0.08),
            bevel_amount=0.018,
        )
    for index, x in enumerate([-3.72, -2.02]):
        cube(f"bedroom_daybed_leg_{index}", (x, -2.23, 0.08), (0.14, 0.12, 0.2), MATS["dark_wood"], rot=(0, 0, -0.045), bevel_amount=0.02)

    cube("bedroom_side_table_body", (-3.82, -1.05, 0.34), (0.52, 0.46, 0.48), MATS["warm_wood"], rot=(0, 0, 0.035), bevel_amount=0.045)
    cube("bedroom_side_table_top", (-3.82, -1.05, 0.62), (0.62, 0.54, 0.08), MATS["brass"], rot=(0, 0, 0.035), bevel_amount=0.03)
    cube("bedroom_side_table_drawer", (-3.82, -1.285, 0.39), (0.38, 0.055, 0.16), MATS["bed_platform"], rot=(0, 0, 0.035), bevel_amount=0.012)
    cube("bedroom_side_table_handle", (-3.82, -1.325, 0.4), (0.18, 0.026, 0.025), MATS["brass"], rot=(0, 0, 0.035), bevel_amount=0.006)

    cube("bedroom_portable_player_body", (-3.8, -1.12, 0.72), (0.36, 0.24, 0.06), MATS["cassette"], rot=(0, 0, -0.18), bevel_amount=0.018)
    cube("bedroom_portable_player_window", (-3.8, -1.155, 0.73), (0.18, 0.016, 0.032), MATS["glass"], rot=(0, 0, -0.18), bevel_amount=0.004)
    for index, x in enumerate([-3.9, -3.72]):
        cylinder(f"bedroom_portable_player_button_{index}", (x, -1.16, 0.75), 0.018, 0.01, MATS["brass"], vertices=18, rot=(math.pi / 2, 0, 0))

    torus("bedroom_headphones_band", (-3.18, -1.18, 0.86), 0.24, 0.012, MATS["headphone_dark"], rot=(1.15, 0.18, -0.52), segments=72)
    cylinder("bedroom_headphones_left_cup", (-3.36, -1.28, 0.78), 0.082, 0.055, MATS["headphone_pad"], vertices=32, rot=(math.pi / 2, 0.18, -0.18), scale=(0.82, 1.0, 1))
    cylinder("bedroom_headphones_right_cup", (-3.02, -1.1, 0.76), 0.082, 0.055, MATS["headphone_pad"], vertices=32, rot=(math.pi / 2, 0.18, -0.18), scale=(0.82, 1.0, 1))
    cube("bedroom_headphones_cord", (-3.48, -1.43, 0.68), (0.42, 0.018, 0.018), MATS["black"], rot=(0, 0, -0.48), bevel_amount=0.004)


def create_frames() -> None:
    frames = [
        ("wall_frame_tall_gold", (1.42, 0.70, 2.05), 0.58, 1.24, MATS["brass"], 0.03, 0.0, MATS["paper"]),
        ("wall_frame_tall_dark", (2.16, 0.68, 2.03), 0.5, 1.38, MATS["dark_wood"], -0.018, 0.0, MATS["paper_shadow"]),
        ("wall_frame_extra_tall", (2.86, 0.67, 2.12), 0.54, 1.54, MATS["brass"], 0.025, 0.0, MATS["paper"]),
        ("wall_frame_skinny_ivory", (3.52, 0.68, 2.02), 0.42, 1.34, MATS["cream_lacquer"], -0.015, 0.0, MATS["album_blank_blush"]),
        ("wall_frame_wide", (1.43, 0.66, 1.22), 0.68, 0.48, MATS["brass"], -0.04, 0.0, MATS["paper_shadow"]),
        ("wall_frame_right_wide", (3.42, 0.65, 1.54), 0.8, 0.54, MATS["dark_wood"], 0.035, 0.0, MATS["paper"]),
        ("wall_frame_small_bottom", (3.0, 0.64, 0.88), 0.54, 0.62, MATS["brass"], -0.04, 0.0, MATS["album_blank_blush"]),
        ("cabinet_frame_left", (-1.55, -0.76, 0.92), 0.62, 0.5, MATS["dark_wood"], 0.08, math.radians(-7), MATS["paper_shadow"]),
        ("cabinet_frame_center", (0.72, -0.76, 0.78), 0.84, 0.56, MATS["brass"], -0.04, math.radians(-9), MATS["paper"]),
        ("cabinet_frame_front", (-0.28, -1.16, 0.63), 0.72, 0.68, MATS["brass"], 0.08, math.radians(-13), MATS["paper"]),
        ("crate_frame_right", (2.6, -1.22, 0.78), 0.62, 0.74, MATS["dark_wood"], -0.05, math.radians(-12), MATS["paper_shadow"]),
        ("small_round_table_frame", (1.2, -1.22, 0.7), 0.54, 0.62, MATS["brass"], 0.05, math.radians(-8), MATS["album_blank_blush"]),
    ]
    for name, loc, width, height, material, rot_z, rot_x, paper_material in frames:
        add_frame(name, loc, width, height, material, rot_z=rot_z, rot_x=rot_x, paper_material=paper_material)
    add_clip("clip_wall_gold", (1.42, 0.59, 2.74), 1.1)
    add_clip("clip_wall_tall", (2.86, 0.57, 2.9), 1.1)
    add_clip("clip_wall_dark", (2.16, 0.57, 2.78), 0.9)
    cube("thin_gallery_rail", (2.47, 0.575, 2.83), (2.42, 0.035, 0.03), MATS["dark_brass"], bevel_amount=0.006)


def create_gallery_hardware() -> None:
    # Fine physical hardware: it makes the scene feel installed without adding
    # more interactive targets or covering future album/poster artwork.
    cube("gallery_rail_shadow_line", (2.48, 0.604, 2.79), (2.64, 0.012, 0.018), MATS["black"], bevel_amount=0.003)
    cube("gallery_rail_front_brass_lip", (2.48, 0.548, 2.875), (2.54, 0.018, 0.014), MATS["brass"], bevel_amount=0.004)
    for index, x in enumerate([1.18, 1.82, 2.46, 3.1, 3.72]):
        cylinder(
            f"gallery_rail_wall_standoff_{index}",
            (x, 0.536, 2.83),
            0.026,
            0.035,
            MATS["blackened_steel"],
            vertices=20,
            rot=(math.pi / 2, 0, 0),
            bevel_amount=0.002,
        )
        sphere(
            f"gallery_rail_brass_screw_head_{index}",
            (x, 0.509, 2.83),
            (0.018, 0.006, 0.018),
            MATS["brass"],
            segments=18,
            rings=8,
            rot=(math.pi / 2, 0, 0),
        )

    hanging_specs = [
        ("tall_gold", 1.42, 2.05, 0.58, 1.24, 0.03),
        ("tall_dark", 2.16, 2.03, 0.5, 1.38, -0.018),
        ("extra_tall", 2.86, 2.12, 0.54, 1.54, 0.025),
        ("skinny_ivory", 3.52, 2.02, 0.42, 1.34, -0.015),
        ("right_wide", 3.42, 1.54, 0.8, 0.54, 0.035),
    ]
    for name, x, z, width, height, tilt in hanging_specs:
        top_z = z + height * 0.5 + 0.06
        spread = width * 0.34
        rail_spread = max(width * 0.22, 0.12)
        for side, sign in [("left", -1), ("right", 1)]:
            rail_x = x + sign * rail_spread
            frame_x = x + sign * spread
            cylinder_between(
                f"gallery_hanging_wire_{name}_{side}",
                (rail_x, 0.535, 2.835),
                (frame_x, 0.548, top_z + math.sin(tilt) * 0.025),
                0.0045,
                MATS["gallery_thread"],
                vertices=10,
            )
            sphere(
                f"gallery_hanging_wire_bead_{name}_{side}",
                (frame_x, 0.533, top_z - 0.012),
                (0.015, 0.007, 0.015),
                MATS["dark_brass"],
                segments=16,
                rings=8,
                rot=(math.pi / 2, 0, 0),
            )
        cube(
            f"gallery_label_card_{name}",
            (x - width * 0.18, 0.53, z - height * 0.5 - 0.1),
            (width * 0.36, 0.012, 0.052),
            MATS["label_card"],
            rot=(0, 0, tilt * 0.45),
            bevel_amount=0.004,
        )
        cube(
            f"gallery_label_rule_{name}",
            (x - width * 0.18, 0.519, z - height * 0.5 - 0.1),
            (width * 0.23, 0.006, 0.004),
            MATS["dark_brass"],
            rot=(0, 0, tilt * 0.45),
            bevel_amount=0.001,
        )

    cabinet_leds = [
        ("left", -1.45, 0.72),
        ("center", 0.42, 0.77),
        ("right", 2.18, 0.73),
    ]
    for name, x, z in cabinet_leds:
        cube(f"cabinet_warm_underlight_{name}", (x, -0.705, z), (1.06, 0.012, 0.018), MATS["warm_led"], bevel_amount=0.004)
        cube(f"cabinet_underlight_shadow_slot_{name}", (x, -0.692, z - 0.022), (1.1, 0.01, 0.012), MATS["dark_brass"], bevel_amount=0.003)

    for index, x in enumerate([-1.56, -0.28, 0.72, 1.2, 2.6, 3.22]):
        y = -1.06 if index in [1, 3, 4, 5] else -0.78
        z = 0.41 + (index % 3) * 0.035
        cube(f"album_slot_micro_label_{index:02d}", (x, y - 0.11, z), (0.28, 0.01, 0.048), MATS["label_card"], rot=(0, 0, 0.02 * math.sin(index)), bevel_amount=0.004)
        cube(f"album_slot_micro_label_rule_{index:02d}", (x, y - 0.118, z), (0.18, 0.006, 0.004), MATS["dark_brass"], rot=(0, 0, 0.02 * math.sin(index)), bevel_amount=0.001)

    acrylic_stands = [
        ("loose_album_left", 0.1, -1.245, 0.31, -0.12),
        ("crate_album_right", 3.22, -1.545, 0.67, 0.05),
        ("pedestal_album", 1.2, -1.22, 0.54, 0.05),
    ]
    for name, x, y, z, rz in acrylic_stands:
        cube(f"smoked_acrylic_album_backstop_{name}", (x, y + 0.025, z + 0.08), (0.54, 0.018, 0.18), MATS["smoked_acrylic"], rot=(math.radians(-8), 0, rz), bevel_amount=0.008)
        cube(f"smoked_acrylic_album_foot_{name}", (x, y - 0.16, z - 0.045), (0.58, 0.13, 0.022), MATS["smoked_acrylic"], rot=(0, 0, rz), bevel_amount=0.006)
        cylinder(f"acrylic_stand_brass_pin_{name}_left", (x - 0.24, y - 0.18, z - 0.03), 0.014, 0.012, MATS["brass"], vertices=18, rot=(math.pi / 2, 0, 0), bevel_amount=0.001)
        cylinder(f"acrylic_stand_brass_pin_{name}_right", (x + 0.24, y - 0.18, z - 0.03), 0.014, 0.012, MATS["brass"], vertices=18, rot=(math.pi / 2, 0, 0), bevel_amount=0.001)

    for index, (x, y, z, rz) in enumerate([(-1.96, -1.37, 0.64, -0.045), (-1.18, -1.21, 0.66, 0.035), (2.43, -1.3, 0.66, -0.02), (3.13, -1.55, 0.74, 0.05)]):
        cylinder(f"record_crate_brass_corner_{index}_left", (x - 0.31, y, z), 0.018, 0.014, MATS["dark_brass"], vertices=18, rot=(math.pi / 2, 0, rz), bevel_amount=0.001)
        cylinder(f"record_crate_brass_corner_{index}_right", (x + 0.31, y, z), 0.018, 0.014, MATS["dark_brass"], vertices=18, rot=(math.pi / 2, 0, rz), bevel_amount=0.001)
        cube(f"record_crate_paper_tag_{index}", (x, y - 0.024, z - 0.12), (0.24, 0.01, 0.052), MATS["label_card"], rot=(0, 0, rz), bevel_amount=0.004)


def create_vinyl_vortex() -> None:
    root = bpy.data.objects.new("vinyl_vortex_root", None)
    bpy.context.collection.objects.link(root)
    for index in range(9):
        radius = 0.46 + index * 0.035
        depth = 0.025
        disc = cylinder(
            f"vinyl_stack_disc_{index:02d}",
            (-0.25, -0.78 + index * 0.008, 1.07 + index * 0.035),
            radius,
            depth,
            MATS["black_vinyl"],
            vertices=96,
            rot=(math.pi / 2 + index * 0.02, 0.08, -0.28 + index * 0.04),
        )
        disc.parent = root
    core = sphere("vinyl_magenta_core", (-0.25, -0.78, 1.35), (0.24, 0.08, 0.24), MATS["magenta_core"], segments=48, rings=16)
    core.parent = root
    for index, scale in enumerate([0.8, 1.05, 1.32]):
        ring = torus(
            f"vinyl_orbit_ring_{index}",
            (-0.25, -0.78, 1.35),
            0.52 * scale,
            0.012,
            MATS["magenta_core"] if index != 1 else MATS["white"],
            rot=(1.1 + index * 0.18, 0.35 - index * 0.16, -0.26),
            segments=128,
        )
        ring.parent = root
    for index in range(13):
        angle = index * 0.58
        x = -0.25 + math.cos(angle) * (0.65 + index * 0.015)
        y = -0.78 + math.sin(angle * 0.7) * 0.18
        z = 1.35 + math.sin(angle) * 0.38
        bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.07 + (index % 3) * 0.02, depth=0.09, location=(x, y, z), rotation=(index * 0.2, index * 0.12, angle))
        shard = bpy.context.object
        shard.name = f"vinyl_floating_triangle_{index:02d}"
        assign(shard, MATS["sunset_orange"] if index % 2 else MATS["sunset_pink"])
        shard.parent = root


def create_props() -> None:
    cylinder("glass_dome_base", (0.9, -0.5, 0.96), 0.42, 0.08, MATS["brass"], vertices=64, bevel_amount=0.01)
    sphere("glass_dome_shell", (0.9, -0.5, 1.28), (0.42, 0.42, 0.48), MATS["glass"], segments=48, rings=18)
    for index in range(8):
        sphere(f"glass_dome_inside_{index}", (0.75 + index * 0.045, -0.52 + (index % 3) * 0.04, 1.06 + (index % 2) * 0.06), (0.025, 0.025, 0.025), MATS["brass"], segments=16, rings=8)

    cube("wall_lamp_arm", (3.95, 0.44, 2.25), (0.08, 0.5, 0.08), MATS["dark_brass"], rot=(0.25, 0, 0), bevel_amount=0.012)
    cylinder("wall_lamp_shade", (3.72, 0.18, 2.02), 0.24, 0.22, MATS["dark_brass"], vertices=32, rot=(math.pi / 2, 0, 0), scale=(1, 1, 0.55))
    sphere("wall_lamp_bulb", (3.72, 0.08, 1.94), (0.07, 0.07, 0.07), MATS["lamp_warm"], segments=24, rings=12)

    cylinder("plant_pot", (3.55, -1.07, 0.45), 0.22, 0.34, MATS["plant_pot"], vertices=36, bevel_amount=0.01)
    for index in range(12):
        angle = index * 0.52
        leaf = sphere(
            f"plant_leaf_{index:02d}",
            (3.55 + math.cos(angle) * 0.18, -1.08 + math.sin(angle) * 0.12, 0.7 + (index % 4) * 0.08),
            (0.08, 0.018, 0.22),
            MATS["plant"],
            segments=18,
            rings=8,
            rot=(0.6 + index * 0.03, 0.18, angle),
        )
        leaf.rotation_euler.rotate_axis("Z", angle)

    cylinder("round_pedestal_base", (1.15, -1.15, 0.28), 0.48, 0.16, MATS["cream_lacquer"], vertices=64, bevel_amount=0.01)
    torus("round_pedestal_brass_edge", (1.15, -1.15, 0.38), 0.46, 0.018, MATS["brass"], rot=(0, 0, 0), segments=96)
    torus("pink_orbit_small_frame", (1.15, -1.15, 0.82), 0.42, 0.01, MATS["magenta_core"], rot=(1.22, 0.08, 0.3), segments=96)

    sphere("purple_bear_rug_main", (-2.6, -1.48, 0.03), (0.95, 0.62, 0.035), MATS["purple_rug"], segments=48, rings=12)
    sphere("purple_bear_rug_left_ear", (-3.32, -1.48, 0.035), (0.32, 0.26, 0.03), MATS["purple_rug"], segments=32, rings=8)
    sphere("purple_bear_rug_right_ear", (-1.9, -1.48, 0.035), (0.32, 0.26, 0.03), MATS["purple_rug"], segments=32, rings=8)
    sphere("purple_bear_rug_muzzle", (-2.58, -1.48, 0.06), (0.36, 0.2, 0.018), MATS["wall_plaster"], segments=32, rings=8)


def create_mascot(name: str, origin: tuple[float, float, float], scale: float = 1.0, mini: bool = False) -> None:
    root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(root)

    def parent(obj: bpy.types.Object) -> bpy.types.Object:
        obj.parent = root
        return obj

    def face_disc(
        part_name: str,
        loc: tuple[float, float, float],
        scale_xyz: tuple[float, float, float],
        material: bpy.types.Material,
        *,
        tilt: float = 0.0,
        vertices: int = 48,
    ) -> bpy.types.Object:
        return parent(
            cylinder(
                f"{name}_{part_name}",
                loc,
                1,
                0.012,
                material,
                vertices=vertices,
                rot=(math.pi / 2, 0, tilt),
                scale=scale_xyz,
                bevel_amount=0.0015,
            )
        )

    def flat_plate(
        part_name: str,
        points: list[tuple[float, float, float]],
        material: bpy.types.Material,
    ) -> bpy.types.Object:
        mesh = bpy.data.meshes.new(f"{name}_{part_name}_mesh")
        mesh.from_pydata(points, [], [list(range(len(points)))])
        mesh.update()
        obj = bpy.data.objects.new(f"{name}_{part_name}", mesh)
        bpy.context.collection.objects.link(obj)
        assign(obj, material)
        return parent(obj)

    def oval_plate(
        part_name: str,
        loc: tuple[float, float, float],
        radius_x: float,
        radius_z: float,
        material: bpy.types.Material,
        *,
        tilt: float = 0.0,
        vertices: int = 36,
    ) -> bpy.types.Object:
        cx, cy, cz = loc
        points = []
        for index in range(vertices):
            angle = 2 * math.pi * index / vertices
            x = math.cos(angle) * radius_x
            z = math.sin(angle) * radius_z
            rx = x * math.cos(tilt) - z * math.sin(tilt)
            rz = x * math.sin(tilt) + z * math.cos(tilt)
            points.append((cx + rx, cy, cz + rz))
        return flat_plate(part_name, points, material)

    def strip_plate(
        part_name: str,
        loc: tuple[float, float, float],
        length: float,
        width: float,
        material: bpy.types.Material,
        *,
        angle: float = 0.0,
    ) -> bpy.types.Object:
        cx, cy, cz = loc
        ux, uz = math.cos(angle), math.sin(angle)
        vx, vz = -math.sin(angle), math.cos(angle)
        hl, hw = length * 0.5, width * 0.5
        points = [
            (cx - ux * hl - vx * hw, cy, cz - uz * hl - vz * hw),
            (cx + ux * hl - vx * hw, cy, cz + uz * hl - vz * hw),
            (cx + ux * hl + vx * hw, cy, cz + uz * hl + vz * hw),
            (cx - ux * hl + vx * hw, cy, cz - uz * hl + vz * hw),
        ]
        return flat_plate(part_name, points, material)

    detail_scale = 0.62 if mini else 1.0

    parent(sphere(f"{name}_head_big_round", (-0.025, -0.012, 0.44), (0.296, 0.222, 0.322), MATS["bear_fur"], segments=64, rings=24))
    parent(sphere(f"{name}_head_side_cheek_shadow", (0.12, -0.018, 0.344), (0.155, 0.128, 0.194), MATS["bear_fur_shadow"], segments=40, rings=14))
    parent(sphere(f"{name}_head_lower_shadow", (-0.042, 0.018, 0.242), (0.18, 0.116, 0.074), MATS["bear_fur_shadow"], segments=40, rings=14))
    parent(sphere(f"{name}_snout_large_oval", (-0.174, -0.34, 0.326), (0.142, 0.066, 0.104), MATS["bear_muzzle"], segments=42, rings=16))
    parent(sphere(f"{name}_snout_lower_puff", (-0.142, -0.346, 0.268), (0.096, 0.04, 0.047), MATS["bear_muzzle"], segments=32, rings=10))
    oval_plate("muzzle_side_cel_outline", (-0.17, -0.457, 0.326), 0.118, 0.081, MATS["black"], tilt=-0.16, vertices=48)
    oval_plate("muzzle_side_cel_fill", (-0.17, -0.464, 0.326), 0.112, 0.076, MATS["bear_muzzle"], tilt=-0.16, vertices=48)
    oval_plate("muzzle_lower_cel_softness", (-0.135, -0.469, 0.269), 0.065, 0.029, MATS["bear_muzzle"], tilt=-0.1, vertices=32)
    for side, x, z, size in [("left", -0.278, 0.664, 0.82), ("right", 0.278, 0.67, 0.92)]:
        parent(sphere(f"{name}_{side}_ear_outer", (x * 0.82, -0.01, z - 0.024), (0.082 * size, 0.062 * size, 0.076 * size), MATS["bear_fur"], segments=32, rings=14))
        parent(sphere(f"{name}_{side}_ear_inner", (x * 0.82, -0.055, z - 0.026), (0.042 * size, 0.015 * size, 0.038 * size), MATS["bear_muzzle"], segments=24, rings=10))

    eye_specs = [("left", -0.218, 0.001, 0.08), ("right", 0.018, 0.006, 0.82)]
    for side, x, iris_shift, eye_scale in eye_specs:
        tilt = -0.16 if side == "left" else 0.04
        z = 0.45 if side == "left" else 0.432
        y_offset = -0.386 if side == "left" else -0.402
        face_disc(f"{side}_eye_black_rim", (x, y_offset, z), (0.086 * eye_scale, 0.122 * eye_scale, 1), MATS["black"], tilt=tilt)
        face_disc(f"{side}_eye_white_oversized", (x, y_offset - 0.013, z), (0.078 * eye_scale, 0.111 * eye_scale, 1), MATS["white"], tilt=tilt)
        face_disc(f"{side}_iris_blue_gloss", (x + iris_shift, y_offset - 0.026, z - 0.007), (0.036 * eye_scale, 0.051 * eye_scale, 1), MATS["iris"], tilt=tilt, vertices=36)
        face_disc(f"{side}_iris_magenta_slice", (x + iris_shift - 0.008, y_offset - 0.035, z + 0.011), (0.007 * eye_scale, 0.012 * eye_scale, 1), MATS["iris_magenta"], tilt=tilt, vertices=18)
        face_disc(f"{side}_iris_yellow_slice", (x + iris_shift + 0.008, y_offset - 0.036, z - 0.025), (0.007 * eye_scale, 0.012 * eye_scale, 1), MATS["iris_yellow"], tilt=tilt, vertices=18)
        face_disc(f"{side}_pupil_black", (x + iris_shift, y_offset - 0.046, z - 0.011), (0.016 * eye_scale, 0.026 * eye_scale, 1), MATS["black"], tilt=tilt, vertices=24)
        face_disc(f"{side}_eye_catchlight", (x + iris_shift - 0.017, y_offset - 0.055, z + 0.031), (0.009 * eye_scale, 0.014 * eye_scale, 1), MATS["white"], tilt=tilt, vertices=18)

    oval_plate("right_eye_cel_rim_boost", (0.02, -0.47, 0.434), 0.068, 0.101, MATS["black"], tilt=0.04, vertices=48)
    oval_plate("right_eye_cel_white_boost", (0.02, -0.477, 0.434), 0.058, 0.089, MATS["white"], tilt=0.04, vertices=48)
    oval_plate("right_iris_cel_boost", (0.031, -0.484, 0.424), 0.032, 0.043, MATS["iris"], tilt=0.02, vertices=32)
    oval_plate("right_pupil_cel_boost", (0.036, -0.491, 0.419), 0.014, 0.022, MATS["black"], tilt=0.02, vertices=24)
    oval_plate("right_eye_catchlight_cel", (0.012, -0.497, 0.462), 0.011, 0.016, MATS["white"], tilt=0.02, vertices=18)
    oval_plate("left_side_eye_cel_rim", (-0.222, -0.468, 0.442), 0.018, 0.027, MATS["black"], tilt=-0.2, vertices=24)
    oval_plate("left_side_eye_cel_magenta", (-0.222, -0.475, 0.442), 0.012, 0.02, MATS["iris_magenta"], tilt=-0.2, vertices=24)
    oval_plate("left_side_eye_cel_glint", (-0.226, -0.482, 0.452), 0.004, 0.006, MATS["white"], tilt=-0.2, vertices=18)

    parent(sphere(f"{name}_button_nose_soft_oval", (-0.238, -0.412, 0.336), (0.038, 0.023, 0.028), MATS["black"], segments=28, rings=10))
    oval_plate("button_nose_cel_front", (-0.238, -0.49, 0.336), 0.03, 0.022, MATS["black"], tilt=-0.1, vertices=32)
    parent(cube(f"{name}_mouth_soft_line", (-0.19, -0.433, 0.281), (0.016, 0.003, 0.003), MATS["bear_fur_shadow"], rot=(0, 0, -0.1), bevel_amount=0.003))
    parent(cube(f"{name}_mouth_short_curve_hint", (-0.174, -0.454, 0.266), (0.01, 0.003, 0.003), MATS["bear_fur_shadow"], rot=(0, 0, 0.22), bevel_amount=0.002))

    strip_plate("forehead_x_shadow_a", (-0.075, -0.514, 0.585), 0.158, 0.046, MATS["paper_shadow"], angle=0.62)
    strip_plate("forehead_x_shadow_b", (-0.075, -0.516, 0.585), 0.158, 0.046, MATS["paper_shadow"], angle=-0.62)
    strip_plate("forehead_x_front_a", (-0.075, -0.526, 0.585), 0.138, 0.034, MATS["white"], angle=0.62)
    strip_plate("forehead_x_front_b", (-0.075, -0.528, 0.585), 0.138, 0.034, MATS["white"], angle=-0.62)

    parent(sphere(f"{name}_jacket_barrel_body", (0.006, 0.008, -0.096), (0.198, 0.14, 0.274), MATS["bear_jacket"], segments=48, rings=18))
    parent(sphere(f"{name}_jacket_lower_shadow", (0.012, -0.018, -0.236), (0.17, 0.118, 0.066), MATS["bear_jacket_shadow"], segments=32, rings=10))
    parent(cube(f"{name}_shirt_front_panel", (-0.012, -0.222, -0.034), (0.07, 0.018, 0.178), MATS["white"], rot=(0.04, 0, -0.02), bevel_amount=0.012))
    parent(cube(f"{name}_left_blue_placket", (-0.064, -0.237, -0.04), (0.015, 0.021, 0.188), MATS["bear_trim_blue"], rot=(0.04, 0, -0.09), bevel_amount=0.005))
    parent(cube(f"{name}_right_blue_placket", (0.054, -0.237, -0.046), (0.015, 0.021, 0.178), MATS["bear_trim_blue"], rot=(0.04, 0, 0.09), bevel_amount=0.005))
    parent(cube(f"{name}_left_red_trim", (-0.081, -0.243, -0.052), (0.006, 0.023, 0.132), MATS["bear_trim_red"], rot=(0.04, 0, -0.1), bevel_amount=0.003))
    parent(cube(f"{name}_right_red_trim", (0.078, -0.243, -0.056), (0.006, 0.023, 0.124), MATS["bear_trim_red"], rot=(0.04, 0, 0.1), bevel_amount=0.003))
    parent(cube(f"{name}_collar_left", (-0.096, -0.24, 0.164), (0.1, 0.022, 0.064), MATS["bear_trim_blue"], rot=(0.05, 0.1, -0.55), bevel_amount=0.007))
    parent(cube(f"{name}_collar_right", (0.11, -0.24, 0.164), (0.1, 0.022, 0.064), MATS["bear_trim_blue"], rot=(0.05, -0.1, 0.55), bevel_amount=0.007))
    parent(cube(f"{name}_ribbed_hem_blue", (0.026, -0.242, -0.242), (0.266, 0.024, 0.038), MATS["bear_trim_blue"], rot=(0.04, 0, 0), bevel_amount=0.008))
    for index, z in enumerate([0.074, -0.026, -0.118]):
        parent(sphere(f"{name}_jacket_button_{index}", (0.018, -0.26, z), (0.014, 0.006, 0.014), MATS["brass"], segments=16, rings=8))
    flat_plate(
        "front_blue_pocket_shield",
        [
            (-0.176, -0.307, 0.066),
            (-0.068, -0.307, 0.078),
            (-0.054, -0.307, -0.026),
            (-0.115, -0.307, -0.088),
            (-0.18, -0.307, -0.04),
        ],
        MATS["bear_patch_blue"],
    )
    flat_plate(
        "front_blue_pocket_shadow_edge",
        [
            (-0.187, -0.304, 0.075),
            (-0.06, -0.304, 0.09),
            (-0.044, -0.304, -0.032),
            (-0.114, -0.304, -0.103),
            (-0.194, -0.304, -0.045),
        ],
        MATS["black"],
    )
    flat_plate(
        "front_blue_pocket_inner_fold",
        [
            (-0.153, -0.312, 0.04),
            (-0.086, -0.312, 0.048),
            (-0.092, -0.312, 0.012),
            (-0.142, -0.312, -0.002),
        ],
        MATS["bear_patch_light"],
    )
    parent(cube(f"{name}_front_blue_pocket_red_tab", (-0.181, -0.314, -0.006), (0.009, 0.006, 0.052), MATS["bear_trim_red"], rot=(0.02, 0, -0.1), bevel_amount=0.0015))

    for index in range(15):
        angle = math.radians(205 - index * 8.2)
        x = math.cos(angle) * 0.19 + 0.03
        y = -0.275 - math.sin(index * 0.4) * 0.008
        z = 0.18 + math.sin(angle) * 0.095
        parent(sphere(f"{name}_gold_necklace_bead_{index:02d}", (x, y, z), (0.018, 0.012, 0.018), MATS["brass"], segments=14, rings=7))
    for index in range(5):
        parent(sphere(f"{name}_trailing_chain_bead_{index:02d}", (0.2 + index * 0.075, -0.21 + index * 0.015, 0.12 - index * 0.025), (0.016, 0.011, 0.016), MATS["brass"], segments=14, rings=7))
    parent(sphere(f"{name}_necklace_bear_charm_head", (0.58, -0.12, -0.02), (0.055, 0.035, 0.055), MATS["brass"], segments=22, rings=10))
    parent(sphere(f"{name}_necklace_bear_charm_left_ear", (0.535, -0.123, 0.018), (0.022, 0.014, 0.022), MATS["brass"], segments=14, rings=6))
    parent(sphere(f"{name}_necklace_bear_charm_right_ear", (0.623, -0.123, 0.018), (0.022, 0.014, 0.022), MATS["brass"], segments=14, rings=6))

    arm_specs = [
        ("left", -0.285, -0.046, -0.018, (-0.03, -0.46, 0.5), -0.455, -0.12, 0.008),
        ("right", 0.338, -0.052, 0.048, (0.04, 0.66, -0.5), 0.59, -0.12, 0.118),
    ]
    for side, x, y, z, rot, paw_x, paw_y, paw_z in arm_specs:
        parent(sphere(f"{name}_{side}_sleeve_flying", (x, y, z), (0.058, 0.046, 0.178), MATS["bear_sleeve"], segments=32, rings=14, rot=rot))
        parent(sphere(f"{name}_{side}_blue_cuff", ((x + paw_x) * 0.5, -0.116, (z + paw_z) * 0.5), (0.052, 0.03, 0.042), MATS["bear_trim_blue"], segments=24, rings=8, rot=rot))
        parent(sphere(f"{name}_{side}_paw", (paw_x, paw_y, paw_z), (0.056, 0.043, 0.052), MATS["bear_fur"], segments=24, rings=10))

    parent(sphere(f"{name}_denim_shorts_round", (0.016, -0.015, -0.356), (0.218, 0.145, 0.116), MATS["bear_denim"], segments=40, rings=14))
    parent(cube(f"{name}_denim_waistband", (0.012, -0.22, -0.29), (0.254, 0.02, 0.04), MATS["bear_denim_light"], rot=(0.04, 0, 0.0), bevel_amount=0.009))
    parent(cube(f"{name}_denim_chain", (0.106, -0.245, -0.37), (0.13, 0.009, 0.012), MATS["brass"], rot=(0, 0, -0.22), bevel_amount=0.004))

    leg_specs = [
        ("left", -0.1, -0.035, -0.545, (0.16, 0.1, 0.1), -0.178, -0.11, -0.705, -0.12),
        ("right", 0.114, -0.035, -0.53, (0.12, -0.15, -0.15), 0.214, -0.11, -0.678, 0.12),
    ]
    for side, x, y, z, rot, shoe_x, shoe_y, shoe_z, shoe_rot in leg_specs:
        parent(sphere(f"{name}_{side}_denim_leg", (x, y, z), (0.052, 0.043, 0.164), MATS["bear_denim"], segments=28, rings=10, rot=rot))
        parent(sphere(f"{name}_{side}_sock", ((x + shoe_x) * 0.5, -0.09, (z + shoe_z) * 0.5), (0.04, 0.031, 0.048), MATS["white"], segments=20, rings=8, rot=rot))
        parent(sphere(f"{name}_{side}_sneaker_body", (shoe_x, shoe_y, shoe_z), (0.108, 0.068, 0.05), MATS["white"], segments=28, rings=10, rot=(0.12, 0.0, shoe_rot)))
        parent(cube(f"{name}_{side}_sneaker_sole", (shoe_x + 0.005, shoe_y - 0.011, shoe_z - 0.03), (0.154, 0.038, 0.02), MATS["bear_shoe_sole"], rot=(0.02, 0, shoe_rot), bevel_amount=0.011))
        parent(cube(f"{name}_{side}_sneaker_blue_panel", (shoe_x + 0.004, shoe_y - 0.061, shoe_z + 0.009), (0.068, 0.015, 0.027), MATS["bear_trim_blue"], rot=(0.02, 0, shoe_rot), bevel_amount=0.005))
        parent(cube(f"{name}_{side}_sneaker_lace_a", (shoe_x - 0.016, shoe_y - 0.072, shoe_z + 0.032), (0.054, 0.007, 0.009), MATS["bear_trim_blue"], rot=(0.02, 0, shoe_rot + 0.28), bevel_amount=0.0025))
        parent(cube(f"{name}_{side}_sneaker_lace_b", (shoe_x + 0.022, shoe_y - 0.072, shoe_z + 0.032), (0.054, 0.007, 0.009), MATS["bear_trim_blue"], rot=(0.02, 0, shoe_rot - 0.28), bevel_amount=0.0025))

    root.location = origin
    root.scale = (scale, scale, scale)
    if mini:
        root.rotation_euler = (-0.22, 0.0, 0.2)
        root.scale = (scale * detail_scale, scale * detail_scale, scale * detail_scale)
    else:
        root.rotation_euler = (0.04, -0.18, -0.18)


def create_cover_mascot(name: str, origin: tuple[float, float, float], scale: float = 1.0) -> None:
    root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(root)

    def parent(obj: bpy.types.Object) -> bpy.types.Object:
        obj.parent = root
        return obj

    def oval(
        part_name: str,
        loc: tuple[float, float, float],
        radius_x: float,
        radius_z: float,
        material: bpy.types.Material,
        *,
        angle: float = 0.0,
        depth: float = 0.032,
        vertices: int = 64,
    ) -> bpy.types.Object:
        return parent(
            cylinder(
                f"{name}_{part_name}",
                loc,
                1,
                depth,
                material,
                vertices=vertices,
                rot=(math.pi / 2, 0, angle),
                scale=(radius_x, radius_z, 1),
                bevel_amount=0.0015,
            )
        )

    def strip(
        part_name: str,
        loc: tuple[float, float, float],
        length: float,
        width: float,
        material: bpy.types.Material,
        *,
        angle: float = 0.0,
        depth: float = 0.026,
    ) -> bpy.types.Object:
        return parent(
            cube(
                f"{name}_{part_name}",
                loc,
                (length, depth, width),
                material,
                rot=(0, -angle, 0),
                bevel_amount=min(width * 0.38, 0.012),
            )
        )

    def limb(
        part_name: str,
        start: tuple[float, float],
        end: tuple[float, float],
        width: float,
        material: bpy.types.Material,
        *,
        y: float,
        depth: float = 0.03,
    ) -> bpy.types.Object:
        sx, sz = start
        ex, ez = end
        cx = (sx + ex) * 0.5
        cz = (sz + ez) * 0.5
        length = math.hypot(ex - sx, ez - sz)
        angle = math.atan2(ez - sz, ex - sx)
        return strip(part_name, (cx, y, cz), length, width, material, angle=angle, depth=depth)

    def solid_poly(
        part_name: str,
        points: list[tuple[float, float]],
        y: float,
        depth: float,
        material: bpy.types.Material,
    ) -> bpy.types.Object:
        mesh = bpy.data.meshes.new(f"{name}_{part_name}_mesh")
        half_depth = depth * 0.5
        front = [(x, y - half_depth, z) for x, z in points]
        back = [(x, y + half_depth, z) for x, z in points]
        count = len(points)
        faces = [list(range(count)), list(range(count * 2 - 1, count - 1, -1))]
        for index in range(count):
            next_index = (index + 1) % count
            faces.append([index, next_index, next_index + count, index + count])
        mesh.from_pydata(front + back, [], faces)
        mesh.update()
        obj = bpy.data.objects.new(f"{name}_{part_name}", mesh)
        bpy.context.collection.objects.link(obj)
        assign(obj, material)
        bevel(obj, 0.004, 1)
        return parent(obj)

    # The cover character reads as a cel-animated low-relief object, not a round toy.
    oval("head_big_round_outline", (-0.055, -0.18, 0.485), 0.31, 0.36, MATS["black"], angle=-0.08, depth=0.04, vertices=72)
    oval("head_big_round", (-0.055, -0.218, 0.485), 0.285, 0.335, MATS["cover_fur"], angle=-0.08, depth=0.036, vertices=72)
    oval("head_lower_shadow", (-0.02, -0.238, 0.32), 0.23, 0.105, MATS["cover_fur_shadow"], angle=-0.08, depth=0.026, vertices=56)
    oval("head_cheek_highlight", (-0.115, -0.255, 0.405), 0.205, 0.17, MATS["cover_fur"], angle=-0.12, depth=0.024, vertices=56)

    for side, x, z, size in [("left", -0.255, 0.73, 0.82), ("right", 0.185, 0.735, 0.9)]:
        oval(f"{side}_ear_outer_outline", (x, -0.172, z), 0.085 * size, 0.095 * size, MATS["black"], depth=0.034, vertices=48)
        oval(f"{side}_ear_outer", (x, -0.215, z), 0.068 * size, 0.075 * size, MATS["cover_fur"], depth=0.03, vertices=48)
        oval(f"{side}_ear_inner", (x + 0.004, -0.248, z - 0.006), 0.035 * size, 0.04 * size, MATS["cover_muzzle"], depth=0.022, vertices=36)

    oval("snout_large_oval_outline", (-0.19, -0.285, 0.365), 0.157, 0.12, MATS["black"], angle=-0.16, depth=0.03, vertices=60)
    oval("snout_large_oval", (-0.19, -0.325, 0.365), 0.138, 0.104, MATS["cover_muzzle"], angle=-0.16, depth=0.028, vertices=60)
    oval("snout_lower_puff", (-0.142, -0.345, 0.292), 0.08, 0.04, MATS["cover_muzzle"], angle=-0.1, depth=0.022, vertices=40)
    oval("button_nose", (-0.267, -0.37, 0.382), 0.035, 0.025, MATS["black"], angle=-0.13, depth=0.02, vertices=32)
    strip("mouth_short_curve_hint", (-0.2, -0.374, 0.31), 0.065, 0.012, MATS["cover_fur_shadow"], angle=-0.22, depth=0.016)

    oval("right_eye_black_rim", (0.055, -0.355, 0.54), 0.091, 0.13, MATS["black"], angle=0.2, depth=0.022, vertices=60)
    oval("right_eye_white_oversized", (0.057, -0.382, 0.538), 0.076, 0.114, MATS["white"], angle=0.2, depth=0.018, vertices=60)
    oval("right_iris_blue_gloss", (0.077, -0.405, 0.527), 0.038, 0.052, MATS["iris"], angle=0.15, depth=0.014, vertices=40)
    oval("right_iris_magenta_slice", (0.059, -0.419, 0.548), 0.011, 0.019, MATS["iris_magenta"], angle=0.2, depth=0.012, vertices=24)
    oval("right_iris_yellow_slice", (0.091, -0.421, 0.505), 0.011, 0.017, MATS["iris_yellow"], angle=0.2, depth=0.012, vertices=24)
    oval("right_pupil_black", (0.08, -0.435, 0.524), 0.017, 0.026, MATS["black"], angle=0.15, depth=0.012, vertices=28)
    oval("right_eye_catchlight", (0.043, -0.448, 0.585), 0.013, 0.017, MATS["white"], angle=0.18, depth=0.01, vertices=20)

    oval("left_side_eye_cel_rim", (-0.215, -0.35, 0.515), 0.038, 0.052, MATS["black"], angle=-0.24, depth=0.016, vertices=36)
    oval("left_side_eye_cel_white", (-0.213, -0.374, 0.514), 0.03, 0.043, MATS["white"], angle=-0.24, depth=0.012, vertices=30)
    oval("left_side_eye_cel_iris", (-0.205, -0.388, 0.508), 0.014, 0.021, MATS["iris"], angle=-0.24, depth=0.01, vertices=24)
    oval("left_side_eye_cel_pupil", (-0.2, -0.397, 0.503), 0.006, 0.01, MATS["black"], angle=-0.24, depth=0.008, vertices=18)
    oval("left_side_eye_cel_glint", (-0.219, -0.403, 0.536), 0.006, 0.008, MATS["white"], angle=-0.2, depth=0.008, vertices=16)

    strip("forehead_x_shadow_a", (-0.083, -0.402, 0.638), 0.165, 0.05, MATS["cover_fur_shadow"], angle=0.66, depth=0.018)
    strip("forehead_x_shadow_b", (-0.083, -0.404, 0.638), 0.165, 0.05, MATS["cover_fur_shadow"], angle=-0.66, depth=0.018)
    strip("forehead_x_front_a", (-0.083, -0.425, 0.638), 0.132, 0.032, MATS["white"], angle=0.66, depth=0.015)
    strip("forehead_x_front_b", (-0.083, -0.427, 0.638), 0.132, 0.032, MATS["white"], angle=-0.66, depth=0.015)

    jacket_outline = [(-0.205, 0.205), (0.105, 0.225), (0.225, 0.085), (0.19, -0.175), (0.045, -0.305), (-0.155, -0.235), (-0.245, 0.03)]
    jacket_fill = [(-0.18, 0.19), (0.09, 0.205), (0.195, 0.07), (0.16, -0.15), (0.035, -0.265), (-0.13, -0.205), (-0.215, 0.025)]
    solid_poly("jacket_barrel_body_outline", jacket_outline, -0.205, 0.042, MATS["black"])
    solid_poly("jacket_barrel_body", jacket_fill, -0.25, 0.04, MATS["cover_jacket_gray"])
    solid_poly("shirt_front_panel", [(-0.045, 0.17), (0.055, 0.16), (0.075, -0.17), (0.0, -0.225), (-0.06, -0.14)], -0.3, 0.026, MATS["white"])
    strip("left_blue_placket", (-0.084, -0.328, -0.01), 0.27, 0.024, MATS["bear_trim_blue"], angle=1.74, depth=0.018)
    strip("right_blue_placket", (0.085, -0.33, -0.012), 0.25, 0.024, MATS["bear_trim_blue"], angle=1.38, depth=0.018)
    strip("left_red_trim", (-0.112, -0.345, -0.02), 0.2, 0.01, MATS["bear_trim_red"], angle=1.72, depth=0.014)
    strip("right_red_trim", (0.112, -0.347, -0.025), 0.17, 0.01, MATS["bear_trim_red"], angle=1.4, depth=0.014)
    strip("collar_left", (-0.105, -0.345, 0.18), 0.13, 0.048, MATS["bear_trim_blue"], angle=-0.65, depth=0.018)
    strip("collar_right", (0.095, -0.345, 0.18), 0.13, 0.048, MATS["bear_trim_blue"], angle=0.65, depth=0.018)
    solid_poly("front_blue_pocket_shield", [(-0.175, 0.07), (-0.075, 0.08), (-0.062, -0.028), (-0.12, -0.095), (-0.185, -0.04)], -0.335, 0.018, MATS["bear_patch_blue"])
    strip("ribbed_hem_blue", (0.005, -0.328, -0.248), 0.26, 0.044, MATS["bear_trim_blue"], angle=0.02, depth=0.018)

    limb("left_sleeve_flying_outline", (-0.2, 0.105), (-0.48, -0.03), 0.096, MATS["black"], y=-0.2, depth=0.032)
    limb("left_sleeve_flying", (-0.198, 0.102), (-0.455, -0.022), 0.074, MATS["cover_jacket_cream"], y=-0.248, depth=0.03)
    oval("left_blue_cuff", (-0.455, -0.292, -0.022), 0.052, 0.036, MATS["bear_trim_blue"], angle=-0.44, depth=0.018, vertices=32)
    oval("left_paw", (-0.515, -0.32, -0.058), 0.052, 0.047, MATS["cover_fur"], angle=-0.15, depth=0.024, vertices=36)

    limb("right_sleeve_flying_outline", (0.155, 0.12), (0.57, 0.16), 0.096, MATS["black"], y=-0.2, depth=0.032)
    limb("right_sleeve_flying", (0.155, 0.12), (0.54, 0.158), 0.072, MATS["cover_jacket_cream"], y=-0.248, depth=0.03)
    oval("right_blue_cuff", (0.54, -0.292, 0.158), 0.052, 0.036, MATS["bear_trim_blue"], angle=0.08, depth=0.018, vertices=32)
    oval("right_paw", (0.615, -0.32, 0.165), 0.05, 0.045, MATS["cover_fur"], angle=0.05, depth=0.024, vertices=36)

    oval("denim_shorts_round_outline", (0.02, -0.214, -0.34), 0.185, 0.102, MATS["black"], angle=-0.04, depth=0.03, vertices=48)
    oval("denim_shorts_round", (0.02, -0.26, -0.34), 0.158, 0.082, MATS["cover_denim"], angle=-0.04, depth=0.028, vertices=48)
    strip("denim_waistband", (0.02, -0.315, -0.278), 0.22, 0.036, MATS["cover_denim_light"], angle=0.02, depth=0.016)
    strip("denim_chain", (0.135, -0.34, -0.365), 0.13, 0.012, MATS["brass"], angle=-0.3, depth=0.014)

    limb("left_denim_leg_outline", (-0.085, -0.41), (-0.18, -0.63), 0.082, MATS["black"], y=-0.205, depth=0.03)
    limb("left_denim_leg", (-0.083, -0.4), (-0.17, -0.605), 0.058, MATS["cover_denim"], y=-0.255, depth=0.028)
    oval("left_sneaker_body", (-0.22, -0.308, -0.69), 0.115, 0.048, MATS["white"], angle=-0.12, depth=0.026, vertices=36)
    strip("left_sneaker_sole", (-0.22, -0.343, -0.73), 0.16, 0.018, MATS["bear_shoe_sole"], angle=-0.08, depth=0.014)
    strip("left_sneaker_blue_panel", (-0.215, -0.36, -0.675), 0.07, 0.02, MATS["bear_trim_blue"], angle=-0.12, depth=0.012)

    limb("right_denim_leg_outline", (0.105, -0.405), (0.225, -0.59), 0.082, MATS["black"], y=-0.205, depth=0.03)
    limb("right_denim_leg", (0.103, -0.395), (0.215, -0.565), 0.058, MATS["cover_denim"], y=-0.255, depth=0.028)
    oval("right_sneaker_body", (0.265, -0.308, -0.64), 0.112, 0.048, MATS["white"], angle=0.13, depth=0.026, vertices=36)
    strip("right_sneaker_sole", (0.265, -0.343, -0.68), 0.16, 0.018, MATS["bear_shoe_sole"], angle=0.1, depth=0.014)
    strip("right_sneaker_blue_panel", (0.262, -0.36, -0.625), 0.07, 0.02, MATS["bear_trim_blue"], angle=0.12, depth=0.012)

    for index, z in enumerate([0.085, -0.01, -0.1]):
        oval(f"jacket_button_{index}", (0.017, -0.365, z), 0.012, 0.012, MATS["brass"], depth=0.012, vertices=20)

    root.location = origin
    root.scale = (scale, scale, scale)
    root.rotation_euler = (0.0, -0.12, 0.0)


def create_reference_cutout_mascot(
    name: str,
    origin: tuple[float, float, float],
    scale: float = 1.0,
    *,
    pose_assist: bool = False,
) -> None:
    if "graduation_bear_cutout" not in MATS:
        create_cover_mascot(name, origin, scale)
        return

    root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(root)

    def parent(obj: bpy.types.Object) -> bpy.types.Object:
        obj.parent = root
        return obj

    image_path = CUTOUT_UPPER if pose_assist and CUTOUT_UPPER.exists() else CUTOUT
    cutout_material = MATS["graduation_bear_upper_cutout"] if pose_assist and "graduation_bear_upper_cutout" in MATS else MATS["graduation_bear_cutout"]
    shadow_material = (
        MATS["graduation_bear_upper_cutout_shadow"]
        if pose_assist and "graduation_bear_upper_cutout_shadow" in MATS
        else MATS["graduation_bear_cutout_shadow"]
    )

    image = bpy.data.images.load(str(image_path), check_existing=True)
    aspect = image.size[0] / image.size[1]
    height = 1.32
    width = height * aspect

    parent(
        plane(
            f"{name}_reference_cutout_shadow",
            (0.018, 0.018, -0.018),
            (width * 1.045, height * 1.045),
            shadow_material,
        )
    )
    parent(
        plane(
            f"{name}_reference_cutout_image",
            (0, -0.022, 0),
            (width, height),
            cutout_material,
        )
    )
    if pose_assist:
        create_reference_pose_assist_lower_body(name, parent)
    root.location = origin
    root.scale = (scale, scale, scale)
    root.rotation_euler = (0.0, -0.035, 0.13)


def create_reference_pose_assist_lower_body(name: str, parent: callable) -> None:
    def limb(
        part_name: str,
        start: tuple[float, float],
        end: tuple[float, float],
        radius: float,
        material: bpy.types.Material,
        *,
        y: float = -0.15,
        vertices: int = 24,
    ) -> bpy.types.Object:
        sx, sz = start
        ex, ez = end
        dx = ex - sx
        dz = ez - sz
        length = math.sqrt(dx * dx + dz * dz)
        angle = math.atan2(dx, dz)
        return parent(
            sphere(
                f"{name}_{part_name}",
                ((sx + ex) * 0.5, y, (sz + ez) * 0.5),
                (radius, 0.011, length * 0.5),
                material,
                segments=24,
                rings=10,
                rot=(0, angle, 0),
            )
        )

    def joint(
        part_name: str,
        loc: tuple[float, float, float],
        scale: tuple[float, float, float],
        material: bpy.types.Material,
        *,
        rot: tuple[float, float, float] = (0, 0, 0),
        segments: int = 22,
    ) -> bpy.types.Object:
        return parent(sphere(f"{name}_{part_name}", loc, scale, material, segments=segments, rings=8, rot=rot))

    def sneaker(
        prefix: str,
        loc: tuple[float, float, float],
        scale: tuple[float, float, float],
        rot_y: float,
        *,
        blue_width: float,
        lace_width: float,
        sole_factor: float = 1.0,
        roll: float = 0.0,
        pitch: float = 0.04,
    ) -> None:
        x, y, z = loc
        toe_x = x - math.cos(rot_y) * scale[0] * 0.2
        toe_z = z + math.sin(rot_y) * scale[0] * 0.2
        panel_x = x + math.cos(rot_y) * scale[0] * 0.12
        panel_z = z - math.sin(rot_y) * scale[0] * 0.12
        heel_x = x + math.cos(rot_y) * scale[0] * 0.36
        heel_z = z - math.sin(rot_y) * scale[0] * 0.36
        outline_scale = (scale[0] * 1.1, max(scale[1] * 0.72, 0.014), scale[2] * 1.15)
        shoe_rot = (pitch, rot_y, roll)
        parent(sphere(f"{name}_{prefix}_sneaker_body_outline", (x, y + 0.009, z - 0.002), outline_scale, MATS["black"], segments=30, rings=10, rot=shoe_rot))
        parent(sphere(f"{name}_{prefix}_sneaker_body", loc, scale, MATS["white"], segments=30, rings=10, rot=shoe_rot))
        parent(cube(f"{name}_{prefix}_sneaker_sole_outline", (x, y - 0.022, z - 0.031), (scale[0] * sole_factor * 1.08, 0.016, 0.02), MATS["black"], rot=shoe_rot, bevel_amount=0.01))
        parent(cube(f"{name}_{prefix}_sneaker_sole", (x, y - 0.028, z - 0.029), (scale[0] * sole_factor, 0.019, 0.016), MATS["bear_shoe_sole"], rot=shoe_rot, bevel_amount=0.01))
        parent(cube(f"{name}_{prefix}_sneaker_toe_cap", (toe_x, y - 0.034, toe_z + 0.006), (scale[0] * 0.3, 0.014, 0.022), MATS["white"], rot=shoe_rot, bevel_amount=0.009))
        parent(cube(f"{name}_{prefix}_sneaker_heel_collar", (heel_x, y - 0.036, heel_z + 0.017), (scale[0] * 0.26, 0.014, 0.024), MATS["bear_trim_blue"], rot=shoe_rot, bevel_amount=0.007))
        parent(cube(f"{name}_{prefix}_sneaker_blue_panel", (panel_x, y - 0.052, panel_z + 0.013), (blue_width, 0.012, 0.023), MATS["bear_trim_blue"], rot=shoe_rot, bevel_amount=0.005))
        parent(cube(f"{name}_{prefix}_lace_a", (x - lace_width * 0.18, y - 0.063, z + 0.034), (lace_width, 0.005, 0.007), MATS["bear_trim_blue"], rot=(pitch, rot_y + 0.18, roll + 0.16), bevel_amount=0.0025))
        parent(cube(f"{name}_{prefix}_lace_b", (x + lace_width * 0.18, y - 0.064, z + 0.032), (lace_width, 0.005, 0.007), MATS["bear_trim_blue"], rot=(pitch, rot_y - 0.18, roll - 0.16), bevel_amount=0.0025))

    def bent_leg(
        prefix: str,
        hip: tuple[float, float],
        knee: tuple[float, float],
        ankle: tuple[float, float],
        *,
        y: float,
        radius: float,
        foot_loc: tuple[float, float, float],
        foot_scale: tuple[float, float, float],
        foot_rot_y: float,
        cuff_rot: tuple[float, float, float],
        roll: float,
        pitch: float,
        blue_width: float,
        lace_width: float,
    ) -> None:
        outline_radius = radius * 1.34
        limb(f"{prefix}_upper_leg_outline", hip, knee, outline_radius, MATS["black"], y=y + 0.008)
        limb(f"{prefix}_upper_leg", hip, knee, radius, MATS["bear_denim"], y=y)
        limb(f"{prefix}_lower_leg_outline", knee, ankle, outline_radius * 0.94, MATS["black"], y=y + 0.005)
        limb(f"{prefix}_lower_leg", knee, ankle, radius * 0.88, MATS["bear_denim"], y=y - 0.006)
        joint(f"{prefix}_knee_round", ((knee[0]), y - 0.003, knee[1]), (radius * 1.04, 0.012, radius * 0.82), MATS["bear_denim_light"], rot=(0.03, foot_rot_y * 0.35, roll * 0.5), segments=18)
        parent(cube(f"{name}_{prefix}_pant_cuff", (ankle[0], y - 0.023, ankle[1] - 0.01), (0.052, 0.015, 0.021), MATS["bear_trim_blue"], rot=cuff_rot, bevel_amount=0.007))
        parent(sphere(f"{name}_{prefix}_sock", (ankle[0] - 0.012, y - 0.035, ankle[1] - 0.027), (0.018, 0.009, 0.013), MATS["white"], segments=18, rings=8, rot=(0.03, foot_rot_y, roll * 0.4)))
        sneaker(prefix, foot_loc, foot_scale, foot_rot_y, blue_width=blue_width, lace_width=lace_width, sole_factor=0.86, roll=roll, pitch=pitch)

    # Keep the v51 face and torso raster-faithful, but make the lower body read
    # as a bent airborne key pose instead of two long dangling parts.
    parent(sphere(f"{name}_pose_assist_denim_shorts_tuck", (-0.018, -0.012, -0.34), (0.108, 0.019, 0.038), MATS["bear_denim"], segments=36, rings=12, rot=(0.06, -0.14, -0.16)))
    parent(cube(f"{name}_pose_assist_denim_waist_shadow", (-0.008, -0.018, -0.307), (0.122, 0.01, 0.014), MATS["bear_denim_light"], rot=(0.04, -0.12, -0.08), bevel_amount=0.007))
    parent(sphere(f"{name}_pose_assist_white_shirt_tail", (-0.058, -0.03, -0.363), (0.039, 0.01, 0.019), MATS["white"], segments=24, rings=8, rot=(0.06, -0.24, -0.18)))

    bent_leg(
        "pose_assist_front",
        (-0.07, -0.362),
        (-0.17, -0.445),
        (-0.294, -0.476),
        y=-0.04,
        radius=0.033,
        foot_loc=(-0.36, -0.092, -0.5),
        foot_scale=(0.07, 0.02, 0.031),
        foot_rot_y=-0.82,
        cuff_rot=(0.04, -0.74, -0.18),
        roll=-0.22,
        pitch=0.14,
        blue_width=0.034,
        lace_width=0.033,
    )

    bent_leg(
        "pose_assist_rear",
        (0.026, -0.352),
        (-0.036, -0.405),
        (-0.146, -0.424),
        y=-0.086,
        radius=0.029,
        foot_loc=(-0.212, -0.132, -0.448),
        foot_scale=(0.059, 0.018, 0.027),
        foot_rot_y=-0.64,
        cuff_rot=(0.03, -0.55, 0.06),
        roll=0.08,
        pitch=0.1,
        blue_width=0.03,
        lace_width=0.029,
    )


def create_floating_bits() -> None:
    for index in range(11):
        angle = index * 0.62
        x = -1.35 + math.cos(angle) * (1.6 + index * 0.04)
        y = -0.4 + math.sin(angle * 0.4) * 0.25
        z = 1.45 + math.sin(angle) * 0.78
        if index % 3 == 0:
            cylinder(f"floating_record_{index}", (x, y, z), 0.18, 0.025, MATS["black_vinyl"], vertices=64, rot=(math.pi / 2 + index * 0.05, 0, angle))
        elif index % 3 == 1:
            cube(f"floating_card_{index}", (x, y, z), (0.22, 0.018, 0.16), MATS["dark_wood"], rot=(0.4, 0.2, angle), bevel_amount=0.006)
        else:
            bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.095, depth=0.11, location=(x, y, z), rotation=(0.4, 0.2, angle))
            obj = bpy.context.object
            obj.name = f"floating_triangle_{index}"
            assign(obj, MATS["sunset_pink"])
    for index in range(14):
        sphere(f"floating_brass_marble_{index}", (-1.55 + math.sin(index) * 2.7, -0.58 + math.cos(index * 0.7) * 0.28, 0.82 + math.sin(index * 0.43) * 1.1), (0.035, 0.035, 0.035), MATS["brass"], segments=18, rings=8)


def create_gallery_room() -> None:
    random.seed(23)
    cube("room_right_purple_plaster_wall", (1.6, 1.07, 1.3), (5.48, 0.22, 3.5), MATS["wall_plaster"], bevel_amount=0.012)
    cube("room_left_sky_panel_deep", (-2.74, 1.08, 1.45), (3.58, 0.1, 3.5), MATS["deep_sky"])
    cube("room_left_sky_panel_pink", (-2.74, 1.055, 0.98), (3.58, 0.05, 1.42), MATS["sunset_pink"])
    cube("room_left_sky_panel_gold", (-2.74, 1.03, 0.32), (3.58, 0.04, 0.5), MATS["sunset_gold"])

    cube("gallery_sky_window_frame_left", (-4.5, 0.72, 1.46), (0.13, 0.38, 3.54), MATS["dark_wood"], bevel_amount=0.026)
    cube("gallery_sky_window_frame_right", (-0.91, 0.72, 1.46), (0.15, 0.38, 3.54), MATS["dark_wood"], bevel_amount=0.026)
    cube("gallery_sky_window_frame_top", (-2.7, 0.72, 2.94), (3.72, 0.38, 0.16), MATS["dark_wood"], bevel_amount=0.026)
    cube("gallery_sky_window_frame_inner_right", (-0.995, 0.5, 1.48), (0.025, 0.045, 3.24), MATS["brass"], bevel_amount=0.005)
    cube("gallery_sky_window_frame_inner_top", (-2.72, 0.5, 2.855), (3.42, 0.045, 0.024), MATS["brass"], bevel_amount=0.005)
    cube("gallery_sky_window_sill", (-2.72, 0.54, 0.08), (3.76, 0.38, 0.18), MATS["dark_wood"], bevel_amount=0.034)
    cube("gallery_sky_window_sill_brass_edge", (-2.72, 0.325, 0.14), (3.46, 0.022, 0.025), MATS["dark_brass"], bevel_amount=0.005)

    cube("gallery_room_corner_shadow", (-0.78, 0.8, 1.28), (0.1, 0.42, 3.5), MATS["ebonized_wood"], rot=(0, 0, -0.025), bevel_amount=0.016)
    cube("gallery_wall_picture_rail", (1.62, 0.91, 2.78), (5.02, 0.12, 0.09), MATS["dark_wood"], bevel_amount=0.018)
    cube("gallery_wall_picture_rail_inlay", (1.62, 0.83, 2.75), (4.78, 0.018, 0.024), MATS["dark_brass"], bevel_amount=0.004)
    cube("gallery_wall_base_shadow", (1.6, 0.91, 0.12), (5.3, 0.12, 0.18), MATS["ebonized_wood"], bevel_amount=0.016)
    cube("room_ceiling_plane", (0.6, 0.54, 3.02), (6.1, 2.9, 0.16), MATS["dark_wood"], rot=(0.1, 0, 0), bevel_amount=0.012)
    cube("room_floor", (0.08, -0.62, -0.055), (7.9, 5.65, 0.16), MATS["dark_wood"], bevel_amount=0.018)

    for index in range(9):
        x = -3.45 + index * 0.86
        cube(f"gallery_floor_plank_line_{index:02d}", (x, -0.76, 0.038), (0.012, 5.3, 0.012), MATS["warm_wood"], bevel_amount=0.002)

    relief_specs = [
        (-0.28, 0.66, 0.5, 0.024),
        (0.48, 1.06, 0.72, -0.018),
        (1.36, 0.52, 0.56, 0.012),
        (2.18, 1.0, 0.68, -0.016),
        (3.14, 0.58, 0.52, 0.02),
    ]
    for index, (x, z, width, tilt) in enumerate(relief_specs):
        cube(
            f"gallery_wall_plaster_relief_{index:02d}",
            (x, 0.938, z),
            (width, 0.009, 0.012),
            MATS["wall_plaster_light"],
            rot=(0, 0, tilt),
            bevel_amount=0.002,
        )


def create_gallery_cabinet_and_album_slots() -> None:
    cube("cream_curved_cabinet_body", (0.82, -0.08, 0.43), (4.78, 1.04, 0.76), MATS["dark_wood"], bevel_amount=0.075)
    cube("cabinet_top_shadow_gap", (0.82, -0.08, 0.81), (4.62, 0.96, 0.035), MATS["ebonized_wood"], bevel_amount=0.008)
    cube("cabinet_walnut_top_slab", (0.82, -0.1, 0.875), (4.94, 1.08, 0.11), MATS["warm_wood"], bevel_amount=0.035)
    cube("cabinet_brass_top_rail", (0.82, -0.665, 0.86), (4.66, 0.026, 0.035), MATS["dark_brass"], bevel_amount=0.006)
    cube("cabinet_recessed_shadow", (0.82, -0.61, 0.43), (4.48, 0.035, 0.42), MATS["ebonized_wood"], bevel_amount=0.018)
    cube("cabinet_lower_plinth", (0.82, -0.02, 0.1), (4.42, 0.82, 0.17), MATS["ebonized_wood"], bevel_amount=0.026)
    cube("cabinet_lower_plinth_brass_reveal", (0.82, -0.48, 0.155), (4.16, 0.022, 0.024), MATS["dark_brass"], bevel_amount=0.005)

    drawer_specs = [(-0.92, 1.06, 0.075), (0.76, 1.28, 0.11), (2.47, 1.16, 0.082)]
    for index, (x, width, drawer_depth) in enumerate(drawer_specs):
        y = -0.64 - drawer_depth * 0.25
        cube(f"cabinet_drawer_{index}", (x, y, 0.45), (width, drawer_depth, 0.34), MATS["dark_wood"], bevel_amount=0.026)
        cube(f"cabinet_drawer_shadow_gap_{index}", (x, y - drawer_depth * 0.53, 0.45), (width * 0.92, 0.014, 0.25), MATS["black"], bevel_amount=0.006)
        cube(f"cabinet_handle_{index}", (x - width * 0.22, y - drawer_depth * 0.62, 0.47), (width * 0.24, 0.025, 0.026), MATS["brass"], bevel_amount=0.006)

    for index, x in enumerate([-1.3, 2.94]):
        cube(f"cabinet_tapered_foot_{index}", (x, 0.02, 0.035), (0.18, 0.58, 0.22), MATS["dark_wood"], rot=(0, 0, -0.015 if index == 0 else 0.015), bevel_amount=0.025)
        cube(f"cabinet_tapered_foot_brass_cap_{index}", (x, -0.29, 0.028), (0.2, 0.08, 0.06), MATS["dark_brass"], bevel_amount=0.012)

    plinth_specs = [
        ("left", (-1.52, -0.79, 0.81), (0.78, 0.34, 0.1), -0.055, MATS["linen_mat"]),
        ("front", (-0.68, -1.04, 0.62), (0.7, 0.38, 0.11), 0.075, MATS["dark_wood"]),
        ("center", (0.18, -0.89, 0.8), (0.76, 0.36, 0.1), -0.025, MATS["cream_shadow"]),
        ("low", (1.05, -1.0, 0.6), (0.68, 0.38, 0.1), 0.055, MATS["ebonized_wood"]),
        ("right", (1.94, -0.79, 0.82), (0.8, 0.34, 0.1), -0.045, MATS["linen_mat"]),
        ("far_right", (2.86, -1.02, 0.64), (0.72, 0.38, 0.1), 0.08, MATS["dark_wood"]),
    ]
    for name, loc, scale, rz, material in plinth_specs:
        cube(f"gallery_cabinet_{name}_plinth", loc, scale, material, rot=(0, 0, rz), bevel_amount=0.026)
        cube(
            f"gallery_cabinet_{name}_plinth_reveal",
            (loc[0], loc[1] - scale[1] * 0.51, loc[2] - scale[2] * 0.18),
            (scale[0] * 0.72, 0.014, 0.022),
            MATS["dark_brass"],
            rot=(0, 0, rz),
            bevel_amount=0.003,
        )

    album_specs = [
        ("cabinet_frame_left", (-1.52, -0.89, 1.07), MATS["dark_wood"], -0.1, math.radians(-8), MATS["paper"]),
        ("cabinet_frame_front", (-0.68, -1.16, 0.86), MATS["ebonized_wood"], 0.085, math.radians(-11), MATS["paper"]),
        ("loose_album_stack", (0.18, -1.02, 1.06), MATS["warm_wood"], -0.035, math.radians(-9), MATS["paper"]),
        ("small_round_table_frame", (1.05, -1.11, 0.84), MATS["dark_brass"], 0.06, math.radians(-10), MATS["paper"]),
        ("crate_frame_right", (1.94, -0.9, 1.08), MATS["dark_wood"], -0.055, math.radians(-8), MATS["paper"]),
        ("record_crate_3_album", (2.86, -1.14, 0.9), MATS["ebonized_wood"], 0.09, math.radians(-12), MATS["paper"]),
    ]
    for name, loc, material, rz, rx, paper_material in album_specs:
        add_frame(
            name,
            loc,
            0.62,
            0.62,
            material,
            rot_z=rz,
            rot_x=rx,
            depth=0.06,
            thick=0.048,
            paper_inset=0.048,
            paper_material=paper_material,
            style="sleeve",
            art_aspect=1.0,
        )


def create_gallery_wall_frames() -> None:
    frames = [
        ("wall_frame_tall_gold", (1.16, 0.68, 2.04), 0.82, 1.24, MATS["brass"], 0.032, MATS["paper"], "gilt", 0.667),
        ("wall_frame_tall_dark", (2.18, 0.67, 2.14), 0.78, 1.16, MATS["ebonized_wood"], -0.022, MATS["paper"], "ebonized", 0.667),
        ("wall_frame_right_wide", (3.12, 0.66, 1.32), 1.02, 0.74, MATS["dark_wood"], 0.026, MATS["paper"], "walnut", 1.5),
    ]
    for name, loc, width, height, material, rot_z, paper_material, style, art_aspect in frames:
        add_frame(
            name,
            loc,
            width,
            height,
            material,
            rot_z=rot_z,
            depth=0.075,
            thick=0.058,
            paper_inset=0.115,
            paper_material=paper_material,
            style=style,
            art_aspect=art_aspect,
        )

    add_clip("clip_wall_gold", (1.16, 0.585, 2.73), 0.82)
    add_clip("clip_wall_dark", (2.18, 0.575, 2.76), 0.78)
    cube("thin_gallery_rail", (2.14, 0.585, 2.83), (2.72, 0.028, 0.026), MATS["dark_brass"], bevel_amount=0.005)


def create_gallery_installation_hardware() -> None:
    cube("gallery_rail_shadow_line", (2.14, 0.608, 2.8), (2.84, 0.01, 0.016), MATS["black"], bevel_amount=0.003)
    cube("gallery_rail_front_brass_lip", (2.14, 0.55, 2.852), (2.7, 0.014, 0.012), MATS["brass"], bevel_amount=0.003)
    for index, x in enumerate([0.92, 1.72, 2.48, 3.28]):
        cylinder(
            f"gallery_rail_wall_standoff_{index}",
            (x, 0.536, 2.83),
            0.018,
            0.026,
            MATS["dark_brass"],
            vertices=24,
            rot=(math.pi / 2, 0, 0),
            bevel_amount=0.002,
        )
        sphere(
            f"gallery_rail_brass_screw_head_{index}",
            (x, 0.513, 2.83),
            (0.013, 0.005, 0.013),
            MATS["brass"],
            segments=18,
            rings=8,
            rot=(math.pi / 2, 0, 0),
        )

    hanging_specs = [
        ("tall_gold", 1.16, 2.04, 0.82, 1.24, 0.032),
        ("tall_dark", 2.18, 2.14, 0.78, 1.16, -0.022),
        ("right_wide", 3.12, 1.32, 1.02, 0.74, 0.026),
    ]
    for name, x, z, width, height, tilt in hanging_specs:
        top_z = z + height * 0.5 + 0.06
        rail_spread = max(width * 0.22, 0.12)
        frame_spread = width * 0.34
        for side, sign in [("left", -1), ("right", 1)]:
            cylinder_between(
                f"gallery_hanging_wire_{name}_{side}",
                (x + sign * rail_spread, 0.535, 2.835),
                (x + sign * frame_spread, 0.548, top_z + math.sin(tilt) * 0.025),
                0.0032,
                MATS["gallery_thread"],
                vertices=10,
            )
        cube(
            f"gallery_label_card_{name}",
            (x - width * 0.18, 0.53, z - height * 0.5 - 0.1),
            (width * 0.31, 0.01, 0.044),
            MATS["label_card"],
            rot=(0, 0, tilt * 0.45),
            bevel_amount=0.004,
        )

    for name, x, z in [("left", -0.86, 0.73), ("center", 0.82, 0.7), ("right", 2.5, 0.74)]:
        cube(f"cabinet_warm_underlight_{name}", (x, -0.626, z), (1.18, 0.01, 0.014), MATS["warm_led"], bevel_amount=0.003)
        cube(f"cabinet_underlight_shadow_slot_{name}", (x, -0.616, z - 0.018), (1.22, 0.008, 0.01), MATS["dark_brass"], bevel_amount=0.002)

    label_specs = [
        (-1.52, -1.1, 0.53, -0.08),
        (-0.68, -1.36, 0.45, 0.07),
        (0.18, -1.23, 0.52, -0.03),
        (1.05, -1.31, 0.44, 0.05),
        (1.94, -1.1, 0.54, -0.04),
        (2.86, -1.34, 0.46, 0.08),
    ]
    for index, (x, y, z, rz) in enumerate(label_specs):
        cube(f"album_slot_micro_label_{index:02d}", (x, y, z), (0.24, 0.009, 0.04), MATS["label_card"], rot=(0, 0, rz), bevel_amount=0.003)
        cube(f"album_slot_micro_label_rule_{index:02d}", (x - 0.025, y - 0.007, z), (0.13, 0.004, 0.003), MATS["dark_brass"], rot=(0, 0, rz), bevel_amount=0.001)


def create_gallery_sky_pins() -> None:
    for index in range(8):
        x = -3.95 + (index % 4) * 0.58
        z = 0.8 + (index // 4) * 0.92 + math.sin(index) * 0.08
        sphere(f"gallery_sky_pin_star_{index:02d}", (x, 0.585, z), (0.018, 0.006, 0.018), MATS["brass"], segments=14, rings=7)


def create_gallery_lighting() -> None:
    bpy.ops.object.light_add(type="AREA", location=(-2.6, -1.6, 2.4), rotation=(math.radians(62), 0, math.radians(-32)))
    light = bpy.context.object
    light.name = "large_sunset_area_light"
    light.data.energy = 460
    light.data.size = 4.8

    bpy.ops.object.light_add(type="POINT", location=(0.7, -0.82, 1.0))
    light = bpy.context.object
    light.name = "cabinet_warm_gallery_light"
    light.data.energy = 80
    light.data.color = (1.0, 0.64, 0.32)

    bpy.ops.object.light_add(type="POINT", location=(-2.7, -0.75, 1.8))
    light = bpy.context.object
    light.name = "sky_soft_magenta_fill"
    light.data.energy = 65
    light.data.color = (1.0, 0.16, 0.62)


def create_lighting() -> None:
    bpy.ops.object.light_add(type="AREA", location=(-2.6, -1.6, 2.4), rotation=(math.radians(62), 0, math.radians(-32)))
    light = bpy.context.object
    light.name = "large_sunset_area_light"
    light.data.energy = 550
    light.data.size = 4.5

    bpy.ops.object.light_add(type="POINT", location=(-0.28, -0.78, 1.42))
    light = bpy.context.object
    light.name = "magenta_vortex_point_light"
    light.data.energy = 140
    light.data.color = (1.0, 0.12, 0.74)

    bpy.ops.object.light_add(type="POINT", location=(3.65, -0.2, 1.9))
    light = bpy.context.object
    light.name = "warm_wall_lamp_light"
    light.data.energy = 95
    light.data.color = (1.0, 0.62, 0.25)


def export_asset() -> None:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(
        filepath=str(OUT),
        export_format="GLB",
        export_apply=True,
        export_yup=True,
        export_materials="EXPORT",
        export_lights=False,
    )


def main() -> None:
    clear_scene()
    setup_materials()
    create_gallery_room()
    create_gallery_cabinet_and_album_slots()
    create_gallery_wall_frames()
    create_gallery_installation_hardware()
    create_reference_cutout_mascot("graduation_inspired_original_mascot", (-1.34, -0.74, 1.8), 0.62, pose_assist=False)
    create_gallery_sky_pins()
    create_gallery_lighting()
    export_asset()
    print(f"exported {OUT}")


if __name__ == "__main__":
    main()
