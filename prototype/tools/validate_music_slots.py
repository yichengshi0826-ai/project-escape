from __future__ import annotations

import argparse
import json
import struct
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SLOTS_DIR = ROOT / "public" / "assets" / "music-slots"
MANIFEST = SLOTS_DIR / "manifest.json"
GLB = ROOT / "public" / "assets" / "music-sky-cabinet-v1.glb"
BASE_PATH = "/assets/music-slots/"
ALLOWED_SUFFIXES = {".avif", ".jpeg", ".jpg", ".png", ".webp"}
GLB_JSON_CHUNK = 0x4E4F534A

EXPECTED_SLOTS = {
    "album-slot-01": "album-cover",
    "album-slot-02": "album-cover",
    "album-slot-03": "album-cover",
    "album-slot-04": "album-cover",
    "album-slot-05": "album-cover",
    "album-slot-06": "album-cover",
    "poster-slot-01": "poster",
    "poster-slot-02": "poster",
    "poster-slot-03": "poster",
}

EXPECTED_SURFACES = {
    "album-slot-01": ("cabinet_frame_left_slot_art",),
    "album-slot-02": ("cabinet_frame_front_slot_art",),
    "album-slot-03": ("loose_album_stack_slot_art",),
    "album-slot-04": ("small_round_table_frame_slot_art",),
    "album-slot-05": ("crate_frame_right_slot_art",),
    "album-slot-06": ("record_crate_3_album_slot_art",),
    "poster-slot-01": ("wall_frame_tall_gold_slot_art",),
    "poster-slot-02": ("wall_frame_tall_dark_slot_art",),
    "poster-slot-03": ("wall_frame_right_wide_slot_art",),
}

EXPECTED_SLOT_CONTRACT = {
    "album-slot-01": {"displayAspect": 1.0, "sourceAspect": 1.0, "recommendedPixels": (1600, 1600)},
    "album-slot-02": {"displayAspect": 1.0, "sourceAspect": 1.0, "recommendedPixels": (1600, 1600)},
    "album-slot-03": {"displayAspect": 1.0, "sourceAspect": 1.0, "recommendedPixels": (1600, 1600)},
    "album-slot-04": {"displayAspect": 1.0, "sourceAspect": 1.0, "recommendedPixels": (1600, 1600)},
    "album-slot-05": {"displayAspect": 1.0, "sourceAspect": 1.0, "recommendedPixels": (1600, 1600)},
    "album-slot-06": {"displayAspect": 1.0, "sourceAspect": 1.0, "recommendedPixels": (1600, 1600)},
    "poster-slot-01": {"displayAspect": 0.667, "sourceAspect": 0.667, "recommendedPixels": (1200, 1800)},
    "poster-slot-02": {"displayAspect": 0.667, "sourceAspect": 0.667, "recommendedPixels": (1200, 1800)},
    "poster-slot-03": {"displayAspect": 1.5, "sourceAspect": 1.5, "recommendedPixels": (1800, 1200)},
}


def read_glb_node_names(path: Path) -> set[str]:
    data = path.read_bytes()
    if len(data) < 20:
        raise ValueError("GLB file is too short")

    magic, version, length = struct.unpack_from("<4sII", data, 0)
    if magic != b"glTF":
        raise ValueError("GLB magic header must be glTF")
    if version != 2:
        raise ValueError(f"GLB version must be 2, got {version}")
    if length != len(data):
        raise ValueError(f"GLB declared length {length} does not match file size {len(data)}")

    offset = 12
    while offset + 8 <= len(data):
        chunk_length, chunk_type = struct.unpack_from("<II", data, offset)
        offset += 8
        chunk = data[offset : offset + chunk_length]
        offset += chunk_length
        if chunk_type == GLB_JSON_CHUNK:
            gltf = json.loads(chunk.decode("utf-8"))
            nodes = gltf.get("nodes", [])
            if not isinstance(nodes, list):
                raise ValueError("GLB JSON nodes field must be a list")
            return {node.get("name", "") for node in nodes if isinstance(node, dict) and node.get("name")}

    raise ValueError("GLB JSON chunk was not found")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Validate the /music album and poster artwork slot manifest.")
    parser.add_argument(
        "--require-filled",
        action="store_true",
        help="Fail when any album/poster slot has an empty image. Use after real artwork has been imported.",
    )
    return parser.parse_args()


def nearly_equal(actual: object, expected: float, *, tolerance: float = 0.002) -> bool:
    return isinstance(actual, (int, float)) and abs(float(actual) - expected) <= tolerance


def main() -> int:
    args = parse_args()
    errors: list[str] = []

    if not MANIFEST.exists():
        print(f"Missing manifest: {MANIFEST}")
        return 1

    try:
        data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        print(f"Invalid JSON in {MANIFEST}: {exc}")
        return 1

    if data.get("version") != 1:
        errors.append("manifest version must be 1")
    if data.get("basePath") != BASE_PATH:
        errors.append(f"basePath must be {BASE_PATH!r}")

    slots = data.get("slots")
    if not isinstance(slots, dict):
        errors.append("slots must be an object")
        slots = {}

    actual_ids = set(slots)
    expected_ids = set(EXPECTED_SLOTS)
    for slot_id in sorted(expected_ids - actual_ids):
        errors.append(f"missing slot {slot_id}")
    for slot_id in sorted(actual_ids - expected_ids):
        errors.append(f"unexpected slot {slot_id}")

    if set(EXPECTED_SURFACES) != expected_ids:
        errors.append("EXPECTED_SURFACES must cover the same slot ids as EXPECTED_SLOTS")
    if set(EXPECTED_SLOT_CONTRACT) != expected_ids:
        errors.append("EXPECTED_SLOT_CONTRACT must cover the same slot ids as EXPECTED_SLOTS")

    for slot_id, expected_kind in EXPECTED_SLOTS.items():
        slot = slots.get(slot_id)
        if not isinstance(slot, dict):
            continue

        label = slot.get("label")
        if not isinstance(label, str) or not label.strip():
            errors.append(f"{slot_id} label must be a non-empty string")

        kind = slot.get("kind")
        if kind != expected_kind:
            errors.append(f"{slot_id} kind must be {expected_kind!r}")

        fit = slot.get("fit")
        if fit != "cover":
            errors.append(f"{slot_id} fit must be 'cover' so real artwork is cropped without stretching")

        contract = EXPECTED_SLOT_CONTRACT.get(slot_id, {})
        display_aspect = slot.get("displayAspect")
        if not nearly_equal(display_aspect, float(contract.get("displayAspect", 0))):
            errors.append(f"{slot_id} displayAspect must be {contract.get('displayAspect')!r}")

        source_aspect = slot.get("sourceAspect")
        if not nearly_equal(source_aspect, float(contract.get("sourceAspect", 0))):
            errors.append(f"{slot_id} sourceAspect must be {contract.get('sourceAspect')!r}")

        recommended = slot.get("recommendedPixels")
        expected_pixels = contract.get("recommendedPixels")
        if not isinstance(recommended, dict):
            errors.append(f"{slot_id} recommendedPixels must be an object")
        elif expected_pixels:
            width = recommended.get("width")
            height = recommended.get("height")
            if (width, height) != expected_pixels:
                errors.append(f"{slot_id} recommendedPixels must be width={expected_pixels[0]} height={expected_pixels[1]}")

        surfaces = slot.get("surfaces")
        expected_surfaces = list(EXPECTED_SURFACES.get(slot_id, ()))
        if surfaces != expected_surfaces:
            errors.append(f"{slot_id} surfaces must be {expected_surfaces!r}")

        image = slot.get("image", "")
        if not isinstance(image, str):
            errors.append(f"{slot_id} image must be a string")
            continue
        if not image:
            if args.require_filled:
                errors.append(f"{slot_id} image is empty")
            continue
        if image.startswith("/"):
            errors.append(f"{slot_id} image must be relative to {BASE_PATH}")
            continue
        image_path = Path(image)
        if ".." in image_path.parts:
            errors.append(f"{slot_id} image must not traverse directories")
            continue
        if image_path.suffix.lower() not in ALLOWED_SUFFIXES:
            errors.append(f"{slot_id} image must use one of: {', '.join(sorted(ALLOWED_SUFFIXES))}")
        target = SLOTS_DIR / image_path
        if not target.is_file():
            errors.append(f"{slot_id} image file does not exist: {target}")

    try:
        node_names = read_glb_node_names(GLB)
    except (OSError, ValueError, json.JSONDecodeError, struct.error) as exc:
        errors.append(f"could not read GLB slot surfaces from {GLB}: {exc}")
        node_names = set()

    for slot_id, surface_names in EXPECTED_SURFACES.items():
        for surface_name in surface_names:
            if surface_name not in node_names:
                errors.append(f"{slot_id} GLB surface is missing: {surface_name}")

    if errors:
        print("Music slot manifest validation failed:")
        for error in errors:
            print(f"- {error}")
        return 1

    filled = sum(1 for slot in slots.values() if isinstance(slot, dict) and slot.get("image"))
    surface_count = sum(len(surface_names) for surface_names in EXPECTED_SURFACES.values())
    print(f"Validated {len(EXPECTED_SLOTS)} music slots and {surface_count} GLB slot surfaces; {filled} artwork files configured.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
